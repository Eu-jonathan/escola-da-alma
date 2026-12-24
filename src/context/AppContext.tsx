import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  authService,
  computePlanExpiration,
  LoginAttemptResult,
} from '../services/authService';
import {
  dataService,
  EMPTY_DAILY_REFLECTION,
  EMPTY_PROGRESS,
} from '../services/dataService';
import {
  AccessPlanType,
  AppNotification,
  Course,
  CourseCategory,
  CourseLesson,
  DailyReflection,
  DigitalBook,
  NavTab,
  StudentAccessStatus,
  StudentFreeNote,
  StudentProgressState,
  StudentRecord,
  TccJournalEntry,
  ThemeMode,
  UserSession,
} from '../types';

interface AppContextValue {
  user: UserSession | null;
  authLoading: boolean;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  // Navegação profunda (Player de Curso / Leitor de Livro)
  selectedCourseId: string | null;
  selectedLessonId: string | null;
  openCoursePlayer: (courseId: string, lessonId?: string) => void;
  closeCoursePlayer: () => void;

  selectedBookReaderId: string | null;
  openBookReader: (bookId: string) => void;
  closeBookReader: () => void;

  // Modal de Anotação Livre / Expressão Emocional
  isNotebookOpen: boolean;
  isNotebookModalOpen: boolean;
  openNotebookModal: () => void;
  closeNotebookModal: () => void;

  // Sistema de Notificações
  notifications: AppNotification[];
  myNotifications: AppNotification[];
  unreadNotificationsCount: number;
  liveToastNotification: AppNotification | null;
  dismissLiveToast: () => void;
  markNotificationAsRead: (notifId: string) => void;
  markAllNotificationsAsRead: () => void;
  markAllMyNotificationsAsRead: () => void;
  openNotificationTarget: (notif: AppNotification) => void;

  // Permissões de acesso
  isCourseUnlocked: (courseId: string) => boolean;
  isBookUnlocked: (bookId: string) => boolean;

  // Autenticação
  loginWithEmail: (email: string, password: string) => Promise<LoginAttemptResult>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;

  // Personalização (Avatar & Tema)
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => Promise<void>;
  updateAvatar: (avatarDataUrl: string | null) => Promise<void>;

  // Dados da plataforma
  categories: CourseCategory[];
  courses: Course[];
  books: DigitalBook[];
  students: StudentRecord[];
  progress: StudentProgressState;
  freeNotes: StudentFreeNote[];
  dailyReflection: DailyReflection;
  journalEntries: TccJournalEntry[];

  // Progresso da Aluna
  toggleLessonComplete: (lessonId: string) => void;
  toggleFavoriteCourse: (courseId: string) => void;
  toggleFavoriteBook: (bookId: string) => void;
  setLastWatched: (courseId: string, moduleId: string, lessonId: string) => void;
  setBookBookmark: (bookId: string, chapterIndex: number) => void;
  getCourseProgress: (course: Course) => {
    completed: number;
    total: number;
    percent: number;
  };

  // Anotações Livres & Ocorrências
  addFreeNote: (feeling: string, text: string) => void;
  deleteFreeNote: (noteId: string) => void;
  toggleFreeNoteReviewed: (noteId: string) => void;

  // Reflexão do Dia
  updateDailyReflection: (title: string, message: string) => void;

  // Diário Prático TCC (privado no dispositivo)
  addJournalEntry: (entry: Omit<TccJournalEntry, 'id' | 'createdAt'>) => void;
  deleteJournalEntry: (entryId: string) => void;

  // Ações Admin
  upsertCategory: (category: CourseCategory) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveCourseWithLessons: (course: Course, lessons: CourseLesson[]) => Promise<void>;
  deleteCourse: (courseId: string) => Promise<void>;
  upsertBook: (book: DigitalBook) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  createStudent: (payload: {
    name: string;
    email: string;
    planType: AccessPlanType;
    unlockedCourseIds: string[];
    unlockedBookIds: string[];
    allBooksUnlocked: boolean;
  }) => Promise<{
    ok: boolean;
    message?: string;
    student?: StudentRecord;
    setupLink?: string;
    emailSent?: boolean;
    emailError?: string;
  }>;
  updateStudentAccess: (
    studentId: string,
    status: StudentAccessStatus,
    planType?: AccessPlanType
  ) => Promise<void>;
  updateStudentPermissions: (
    studentId: string,
    perms: {
      unlockedCourseIds: string[];
      unlockedBookIds: string[];
      allBooksUnlocked: boolean;
    }
  ) => Promise<void>;
  deleteStudent: (studentId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const THEME_STORAGE_KEY = 'escola_alma_theme';
const ADMIN_AVATAR_STORAGE_KEY = 'escola_alma_admin_avatar';

function readInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'floral' || raw === 'light') return raw;
  } catch {
    // ignore
  }
  return 'light';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserSession | null>(() =>
    authService.getCurrentUser()
  );
  const [theme, setThemeState] = useState<ThemeMode>(() => readInitialTheme());
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTabState] = useState<NavTab>(() => {
    const existing = authService.getCurrentUser();
    return existing?.role === 'admin' ? 'admin' : 'inicio';
  });

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedBookReaderId, setSelectedBookReaderId] = useState<string | null>(
    null
  );
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);

  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [books, setBooks] = useState<DigitalBook[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [freeNotes, setFreeNotes] = useState<StudentFreeNote[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [liveToastNotification, setLiveToastNotification] =
    useState<AppNotification | null>(null);
  const [dailyReflection, setDailyReflection] = useState<DailyReflection>(
    EMPTY_DAILY_REFLECTION
  );
  const [progress, setProgress] = useState<StudentProgressState>(EMPTY_PROGRESS);
  const [journalEntries, setJournalEntries] = useState<TccJournalEntry[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    let resolved = false;
    const timer = setTimeout(() => {
      if (!resolved) setAuthLoading(false);
    }, 1500);

    const unsubscribe = authService.subscribeAuthChanges((fbUser) => {
      resolved = true;
      clearTimeout(timer);
      if (!fbUser) {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setCategories([]);
      setCourses([]);
      setBooks([]);
      setStudents([]);
      setFreeNotes([]);
      setNotifications([]);
      setDailyReflection(EMPTY_DAILY_REFLECTION);
      setProgress(EMPTY_PROGRESS);
      setJournalEntries([]);
      return;
    }

    setJournalEntries(dataService.getJournalEntries(user.id));

    const unsubs: Array<() => void> = [];
    unsubs.push(dataService.subscribeCategories(setCategories));
    unsubs.push(dataService.subscribeCourses(setCourses));
    unsubs.push(dataService.subscribeBooks(setBooks));
    unsubs.push(dataService.subscribeDailyReflection(setDailyReflection));
    unsubs.push(dataService.subscribeOccurrences(user.role, user.id, setFreeNotes));
    unsubs.push(dataService.subscribeNotifications(user.role, setNotifications));
    unsubs.push(dataService.subscribeStudentProgress(user.id, setProgress));

    if (user.role === 'admin') {
      unsubs.push(dataService.subscribeStudentsForAdmin(setStudents));
    } else {
      // Aluna acompanha em tempo real suas próprias liberações de cursos/livros e status
      unsubs.push(
        dataService.subscribeOwnStudentDoc(user.id, (studentDoc) => {
          if (!studentDoc) return;
          if (studentDoc.status !== 'active') {
            authService.logout();
            setUser(null);
            return;
          }
          setUser((prev) => {
            if (!prev || prev.id !== studentDoc.id) return prev;
            const updated: UserSession = {
              ...prev,
              name: studentDoc.name || prev.name,
              firstName:
                (studentDoc.name || prev.name).trim().split(' ')[0] || 'Aluna',
              avatarUrl: studentDoc.avatarUrl || undefined,
              theme: studentDoc.theme || prev.theme,
              planType: studentDoc.planType,
              expiresAtLabel: studentDoc.expiresAtLabel,
              status: studentDoc.status,
              unlockedCourseIds: studentDoc.unlockedCourseIds ?? [],
              unlockedBookIds: studentDoc.unlockedBookIds ?? [],
              allBooksUnlocked: Boolean(studentDoc.allBooksUnlocked),
            };
            authService.updateCachedSession(updated);
            return updated;
          });
          if (
            studentDoc.theme === 'light' ||
            studentDoc.theme === 'dark' ||
            studentDoc.theme === 'floral'
          ) {
            setThemeState(studentDoc.theme);
          }
        })
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [user?.id, user?.role]);

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
    if (tab !== 'cursos') {
      setSelectedCourseId(null);
      setSelectedLessonId(null);
    }
    if (tab !== 'livros') {
      setSelectedBookReaderId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCoursePlayer = useCallback(
    (courseId: string, lessonId?: string) => {
      const targetCourse = courses.find((c) => c.id === courseId);
      const firstLessonId =
        targetCourse?.modules[0]?.lessonIds[0] ?? null;

      setSelectedCourseId(courseId);
      setSelectedLessonId(lessonId ?? firstLessonId);
      setActiveTabState('cursos');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [courses]
  );

  const closeCoursePlayer = useCallback(() => {
    setSelectedCourseId(null);
    setSelectedLessonId(null);
  }, []);

  const openBookReader = useCallback((bookId: string) => {
    setSelectedBookReaderId(bookId);
    setActiveTabState('livros');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeBookReader = useCallback(() => {
    setSelectedBookReaderId(null);
  }, []);

  const isCourseUnlocked = useCallback(
    (courseId: string) => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      return Boolean(user.unlockedCourseIds?.includes(courseId));
    },
    [user]
  );

  const isBookUnlocked = useCallback(
    (bookId: string) => {
      if (!user) return false;
      if (user.role === 'admin' || user.allBooksUnlocked) return true;
      return Boolean(user.unlockedBookIds?.includes(bookId));
    },
    [user]
  );

  const readerKey = user?.id ?? 'anon';
  const visibleNotifications = useMemo(() => {
    if (!user) return [];
    return notifications.filter((n) =>
      user.role === 'admin' ? n.audience === 'admin' : n.audience === 'students'
    );
  }, [notifications, user]);

  const unreadNotificationsCount = useMemo(
    () => visibleNotifications.filter((n) => !n.readByIds.includes(readerKey)).length,
    [visibleNotifications, readerKey]
  );

  const markNotificationAsRead = useCallback(
    (notifId: string) => {
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notifId && !n.readByIds.includes(readerKey)
            ? { ...n, readByIds: [...n.readByIds, readerKey] }
            : n
        )
      );
      void dataService.markNotificationRead(notifId, readerKey);
    },
    [readerKey]
  );

  const markAllNotificationsAsRead = useCallback(() => {
    const targets = visibleNotifications.filter(
      (n) => !n.readByIds.includes(readerKey)
    );
    if (targets.length === 0) return;

    setNotifications((prev) =>
      prev.map((n) =>
        targets.some((t) => t.id === n.id)
          ? { ...n, readByIds: [...n.readByIds, readerKey] }
          : n
      )
    );
    void dataService.markAllNotificationsRead(targets, readerKey);
  }, [visibleNotifications, readerKey]);

  const openNotificationTarget = useCallback(
    (notif: AppNotification) => {
      markNotificationAsRead(notif.id);
      if (notif.audience === 'admin' && user?.role === 'admin') {
        setActiveTabState('admin');
        return;
      }
      if (notif.targetCourseId && isCourseUnlocked(notif.targetCourseId)) {
        openCoursePlayer(notif.targetCourseId);
        return;
      }
      if (notif.targetBookId) {
        openBookReader(notif.targetBookId);
        return;
      }
      setActiveTabState('inicio');
    },
    [
      markNotificationAsRead,
      user?.role,
      isCourseUnlocked,
      openCoursePlayer,
      openBookReader,
    ]
  );

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const result = await authService.loginWithEmail(email, password);
    if (result.ok) {
      setUser(result.session);
      if (result.session.theme) {
        setThemeState(result.session.theme);
      }
      setActiveTabState(result.session.role === 'admin' ? 'admin' : 'inicio');
    }
    return result;
  }, []);

  const setTheme = useCallback(
    async (mode: ThemeMode) => {
      setThemeState(mode);
      if (!user) return;
      const nextSession: UserSession = { ...user, theme: mode };
      setUser(nextSession);
      authService.updateCachedSession(nextSession);
      if (user.role === 'student') {
        await dataService.updateStudentRecord(user.id, { theme: mode });
      }
    },
    [user]
  );

  const updateAvatar = useCallback(
    async (avatarDataUrl: string | null) => {
      if (!user) return;
      const normalized = avatarDataUrl || '';
      const nextSession: UserSession = {
        ...user,
        avatarUrl: avatarDataUrl || undefined,
      };
      setUser(nextSession);
      authService.updateCachedSession(nextSession);

      if (user.role === 'student') {
        await dataService.updateStudentRecord(user.id, {
          avatarUrl: normalized,
        });
      } else {
        try {
          if (avatarDataUrl) {
            localStorage.setItem(ADMIN_AVATAR_STORAGE_KEY, avatarDataUrl);
          } else {
            localStorage.removeItem(ADMIN_AVATAR_STORAGE_KEY);
          }
        } catch {
          // ignore storage quota errors
        }
      }
    },
    [user]
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    return authService.sendPasswordReset(email);
  }, []);

  const logout = useCallback(() => {
    void authService.logout();
    setUser(null);
    setSelectedCourseId(null);
    setSelectedLessonId(null);
    setSelectedBookReaderId(null);
    setIsNotebookOpen(false);
    setActiveTabState('inicio');
  }, []);

  const persistProgress = useCallback(
    (next: StudentProgressState) => {
      setProgress(next);
      if (user) {
        void dataService.saveStudentProgress(user.id, next);
      }
    },
    [user]
  );

  const toggleLessonComplete = useCallback(
    (lessonId: string) => {
      const exists = progress.completedLessonIds.includes(lessonId);
      const next: StudentProgressState = {
        ...progress,
        completedLessonIds: exists
          ? progress.completedLessonIds.filter((id) => id !== lessonId)
          : [...progress.completedLessonIds, lessonId],
      };
      persistProgress(next);
    },
    [progress, persistProgress]
  );

  const toggleFavoriteCourse = useCallback(
    (courseId: string) => {
      const exists = progress.favoriteCourseIds.includes(courseId);
      const next: StudentProgressState = {
        ...progress,
        favoriteCourseIds: exists
          ? progress.favoriteCourseIds.filter((id) => id !== courseId)
          : [...progress.favoriteCourseIds, courseId],
      };
      persistProgress(next);
    },
    [progress, persistProgress]
  );

  const toggleFavoriteBook = useCallback(
    (bookId: string) => {
      const exists = progress.favoriteBookIds.includes(bookId);
      const next: StudentProgressState = {
        ...progress,
        favoriteBookIds: exists
          ? progress.favoriteBookIds.filter((id) => id !== bookId)
          : [...progress.favoriteBookIds, bookId],
      };
      persistProgress(next);
    },
    [progress, persistProgress]
  );

  const setLastWatched = useCallback(
    (courseId: string, moduleId: string, lessonId: string) => {
      const next: StudentProgressState = {
        ...progress,
        lastWatched: { courseId, moduleId, lessonId, partialOffset: 0.45 },
      };
      persistProgress(next);
    },
    [progress, persistProgress]
  );

  const setBookBookmark = useCallback(
    (bookId: string, chapterIndex: number) => {
      const next: StudentProgressState = {
        ...progress,
        bookBookmarks: { ...progress.bookBookmarks, [bookId]: chapterIndex },
      };
      persistProgress(next);
    },
    [progress, persistProgress]
  );

  const getCourseProgress = useCallback(
    (course: Course) => {
      const lessonIds = course.modules.flatMap((m) => m.lessonIds ?? []);
      const total = lessonIds.length || course.lessonCount || 0;
      const completed = lessonIds.filter((id) =>
        progress.completedLessonIds.includes(id)
      ).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { completed, total, percent };
    },
    [progress.completedLessonIds]
  );

  const addFreeNote = useCallback(
    (feeling: string, text: string) => {
      if (!user || !text.trim()) return;
      const now = new Date();
      const dateStr = now.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      const timeStr = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newNote: StudentFreeNote = {
        id: `ocor-${Date.now()}`,
        studentId: user.id,
        studentName: user.name,
        feeling: feeling.trim() || 'Expressão livre',
        text: text.trim(),
        createdAt: `${dateStr} às ${timeStr}`,
        createdAtMs: Date.now(),
        reviewedByPsychologist: false,
      };

      setFreeNotes((prev) => [newNote, ...prev]);
      void dataService.addOccurrence(newNote);

      const snippet =
        text.trim().length > 90 ? `${text.trim().slice(0, 90)}...` : text.trim();
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        audience: 'admin',
        category: 'ocorrencia_aluna',
        title: `${user.name} fez uma nova anotação`,
        message: `Sentimento: ${feeling.trim() || 'Livre'} — “${snippet}”`,
        createdAt: `Hoje às ${timeStr}`,
        createdAtMs: Date.now(),
        studentName: user.name,
        readByIds: [],
      };
      void dataService.createNotification(notif);
    },
    [user]
  );

  const deleteFreeNote = useCallback((noteId: string) => {
    setFreeNotes((prev) => prev.filter((n) => n.id !== noteId));
    void dataService.deleteOccurrence(noteId);
  }, []);

  const toggleFreeNoteReviewed = useCallback(
    (noteId: string) => {
      const target = freeNotes.find((n) => n.id === noteId);
      const nextValue = !target?.reviewedByPsychologist;
      setFreeNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, reviewedByPsychologist: nextValue } : n
        )
      );
      void dataService.setOccurrenceReviewed(noteId, nextValue);
    },
    [freeNotes]
  );

  const updateDailyReflection = useCallback((title: string, message: string) => {
    const now = new Date();
    const updated: DailyReflection = {
      title: title.trim() || 'Reflexão do Dia',
      message: message.trim(),
      updatedAt: `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString(
        'pt-BR',
        { hour: '2-digit', minute: '2-digit' }
      )}`,
      author: 'Dra. Fernanda Machado',
    };
    setDailyReflection(updated);
    void dataService.saveDailyReflection(updated);

    const timeStr = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      audience: 'students',
      category: 'reflexao',
      title: 'Nova Reflexão do Dia da Dra. Fernanda',
      message:
        message.trim().length > 100
          ? `${message.trim().slice(0, 100)}...`
          : message.trim(),
      createdAt: `Hoje às ${timeStr}`,
      createdAtMs: Date.now(),
      readByIds: [],
    };
    void dataService.createNotification(notif);
  }, []);

  const addJournalEntry = useCallback(
    (entry: Omit<TccJournalEntry, 'id' | 'createdAt'>) => {
      const newEntry: TccJournalEntry = {
        ...entry,
        id: `entry-${Date.now()}`,
        createdAt: new Date().toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      };
      setJournalEntries((prev) => {
        const next = [newEntry, ...prev];
        if (user) dataService.saveJournalEntries(next, user.id);
        return next;
      });
    },
    [user]
  );

  const deleteJournalEntry = useCallback(
    (entryId: string) => {
      setJournalEntries((prev) => {
        const next = prev.filter((e) => e.id !== entryId);
        if (user) dataService.saveJournalEntries(next, user.id);
        return next;
      });
    },
    [user]
  );

  const upsertCategory = useCallback(async (category: CourseCategory) => {
    await dataService.upsertCategory(category);
  }, []);

  const deleteCategory = useCallback(async (categoryId: string) => {
    await dataService.deleteCategory(categoryId);
  }, []);

  const saveCourseWithLessons = useCallback(
    async (course: Course, lessons: CourseLesson[]) => {
      const isNew = !courses.some((c) => c.id === course.id);
      await dataService.saveCourseWithLessons(course, lessons);

      const timeStr = new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        audience: 'students',
        category: 'curso',
        title: isNew
          ? `Novo curso publicado: ${course.title}`
          : `Curso atualizado: ${course.title}`,
        message: isNew
          ? 'A Dra. Fernanda publicou um novo curso na Escola da Alma.'
          : 'Novas aulas ou materiais foram adicionados a este curso.',
        createdAt: `Hoje às ${timeStr}`,
        createdAtMs: Date.now(),
        targetCourseId: course.id,
        readByIds: [],
      };
      void dataService.createNotification(notif);
    },
    [courses]
  );

  const deleteCourse = useCallback(async (courseId: string) => {
    await dataService.deleteCourse(courseId);
  }, []);

  const upsertBook = useCallback(
    async (book: DigitalBook) => {
      const isNew = !books.some((b) => b.id === book.id);
      await dataService.upsertBook(book);

      if (isNew) {
        const timeStr = new Date().toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        const notif: AppNotification = {
          id: `notif-${Date.now()}`,
          audience: 'students',
          category: 'livro',
          title: `Novo livro na Biblioteca: ${book.title}`,
          message: 'Já disponível na Biblioteca Digital para leitura.',
          createdAt: `Hoje às ${timeStr}`,
          createdAtMs: Date.now(),
          targetBookId: book.id,
          readByIds: [],
        };
        void dataService.createNotification(notif);
      }
    },
    [books]
  );

  const deleteBook = useCallback(async (bookId: string) => {
    await dataService.deleteBook(bookId);
  }, []);

  const createStudent = useCallback(
    async (payload: {
      name: string;
      email: string;
      planType: AccessPlanType;
      unlockedCourseIds: string[];
      unlockedBookIds: string[];
      allBooksUnlocked: boolean;
    }) => {
      return dataService.createStudentViaApi(payload);
    },
    []
  );

  const updateStudentAccess = useCallback(
    async (
      studentId: string,
      status: StudentAccessStatus,
      planType?: AccessPlanType
    ) => {
      const current = students.find((s) => s.id === studentId);
      const nextPlan = planType ?? current?.planType ?? 'Vitalício';
      const exp = computePlanExpiration(nextPlan);
      await dataService.updateStudentRecord(studentId, {
        status,
        planType: nextPlan,
        expiresAtIso: exp.expiresAtIso,
        expiresAtLabel: exp.expiresAtLabel,
      });
    },
    [students]
  );

  const updateStudentPermissions = useCallback(
    async (
      studentId: string,
      perms: {
        unlockedCourseIds: string[];
        unlockedBookIds: string[];
        allBooksUnlocked: boolean;
      }
    ) => {
      await dataService.updateStudentRecord(studentId, perms);
    },
    []
  );

  const deleteStudent = useCallback(async (studentId: string) => {
    await dataService.deleteStudentRecord(studentId);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      authLoading,
      activeTab,
      setActiveTab,
      selectedCourseId,
      selectedLessonId,
      openCoursePlayer,
      closeCoursePlayer,
      selectedBookReaderId,
      openBookReader,
      closeBookReader,
      isNotebookOpen,
      isNotebookModalOpen: isNotebookOpen,
      openNotebookModal: () => setIsNotebookOpen(true),
      closeNotebookModal: () => setIsNotebookOpen(false),
      notifications: visibleNotifications,
      myNotifications: visibleNotifications,
      unreadNotificationsCount,
      liveToastNotification,
      dismissLiveToast: () => setLiveToastNotification(null),
      markNotificationAsRead,
      markAllNotificationsAsRead,
      markAllMyNotificationsAsRead: markAllNotificationsAsRead,
      openNotificationTarget,
      isCourseUnlocked,
      isBookUnlocked,
      loginWithEmail,
      sendPasswordReset,
      logout,
      theme,
      setTheme,
      updateAvatar,
      categories,
      courses,
      books,
      students,
      progress,
      freeNotes,
      dailyReflection,
      journalEntries,
      toggleLessonComplete,
      toggleFavoriteCourse,
      toggleFavoriteBook,
      setLastWatched,
      setBookBookmark,
      getCourseProgress,
      addFreeNote,
      deleteFreeNote,
      toggleFreeNoteReviewed,
      updateDailyReflection,
      addJournalEntry,
      deleteJournalEntry,
      upsertCategory,
      deleteCategory,
      saveCourseWithLessons,
      deleteCourse,
      upsertBook,
      deleteBook,
      createStudent,
      updateStudentAccess,
      updateStudentPermissions,
      deleteStudent,
    }),
    [
      user,
      authLoading,
      activeTab,
      setActiveTab,
      selectedCourseId,
      selectedLessonId,
      openCoursePlayer,
      closeCoursePlayer,
      selectedBookReaderId,
      openBookReader,
      closeBookReader,
      isNotebookOpen,
      visibleNotifications,
      unreadNotificationsCount,
      liveToastNotification,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      openNotificationTarget,
      isCourseUnlocked,
      isBookUnlocked,
      loginWithEmail,
      sendPasswordReset,
      logout,
      theme,
      setTheme,
      updateAvatar,
      categories,
      courses,
      books,
      students,
      progress,
      freeNotes,
      dailyReflection,
      journalEntries,
      toggleLessonComplete,
      toggleFavoriteCourse,
      toggleFavoriteBook,
      setLastWatched,
      setBookBookmark,
      getCourseProgress,
      addFreeNote,
      deleteFreeNote,
      toggleFreeNoteReviewed,
      updateDailyReflection,
      addJournalEntry,
      deleteJournalEntry,
      upsertCategory,
      deleteCategory,
      saveCourseWithLessons,
      deleteCourse,
      upsertBook,
      deleteBook,
      createStudent,
      updateStudentAccess,
      updateStudentPermissions,
      deleteStudent,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp deve ser utilizado dentro de um AppProvider.');
  }
  return ctx;
};
