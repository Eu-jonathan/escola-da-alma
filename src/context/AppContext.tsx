import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  authService,
  computePlanExpiration,
  generateAccessCode,
  generateInviteToken,
  LoginAttemptResult,
  normalizeBirthDate,
} from '../services/authService';
import { dataService, STORAGE_KEYS } from '../services/dataService';
import {
  AccessPlanType,
  AppNotification,
  Course,
  DailyReflection,
  DigitalBook,
  NavTab,
  StudentAccessStatus,
  StudentFreeNote,
  StudentProgressState,
  StudentRecord,
  TccJournalEntry,
  UserSession,
} from '../types';

interface ActiveLessonSelection {
  courseId: string;
  moduleId?: string;
  lessonId?: string;
}

export interface CreateMinimalStudentPayload {
  name: string;
  birthDate: string;
  planType: AccessPlanType;
}

function nowFormattedLabel(): string {
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
  const timeStr = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${dateStr} • ${timeStr}`;
}

function truncateText(text: string, maxLen = 105): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trimEnd()}...`;
}

function triggerBrowserNotificationIfAllowed(notif: AppNotification) {
  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  ) {
    try {
      new Notification(notif.title, {
        body: notif.message,
        icon: '/brand/icon-192.svg',
      });
    } catch {
      // Silencioso em navegadores mobile que exigem SW registration para showNotification
    }
  }
}

interface AppContextValue {
  user: UserSession | null;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  courses: Course[];
  books: DigitalBook[];
  progress: StudentProgressState;
  journalEntries: TccJournalEntry[];
  students: StudentRecord[];
  freeNotes: StudentFreeNote[];
  dailyReflection: DailyReflection;
  notifications: AppNotification[];
  myNotifications: AppNotification[];
  unreadNotificationsCount: number;
  liveToastNotification: AppNotification | null;
  dismissLiveToast: () => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllMyNotificationsAsRead: () => void;
  openNotificationTarget: (notif: AppNotification) => void;
  isNotebookModalOpen: boolean;
  openNotebookModal: () => void;
  closeNotebookModal: () => void;
  selectedCourseView: ActiveLessonSelection | null;
  openCoursePlayer: (courseId: string, moduleId?: string, lessonId?: string) => void;
  closeCoursePlayer: () => void;
  selectedBookReaderId: string | null;
  openBookReader: (bookId: string) => void;
  closeBookReader: () => void;
  attemptCodeLogin: (params: {
    accessCode: string;
    confirmName?: string;
    confirmBirthDate?: string;
    inviteToken?: string | null;
  }) => LoginAttemptResult;
  loginAsStudentDemo: () => void;
  loginAsAdmin: (password?: string) => LoginAttemptResult;
  logout: () => void;
  toggleLessonComplete: (courseId: string, moduleId: string, lessonId: string) => void;
  markLastWatched: (courseId: string, moduleId: string, lessonId: string) => void;
  toggleFavoriteCourse: (courseId: string) => void;
  toggleFavoriteBook: (bookId: string) => void;
  setBookBookmark: (bookId: string, chapterIndex: number) => void;
  addFreeNote: (feeling: string, text: string) => void;
  deleteFreeNote: (noteId: string) => void;
  toggleFreeNoteReviewed: (noteId: string) => void;
  updateDailyReflection: (title: string, message: string) => void;
  addJournalEntry: (entry: Omit<TccJournalEntry, 'id' | 'createdAt'>) => void;
  deleteJournalEntry: (id: string) => void;
  upsertCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  upsertBook: (book: DigitalBook) => void;
  deleteBook: (bookId: string) => void;
  createStudentInvite: (payload: CreateMinimalStudentPayload) => StudentRecord;
  regenerateStudentCode: (studentId: string) => StudentRecord | undefined;
  updateStudentAccess: (
    studentId: string,
    status: StudentAccessStatus,
    planType: AccessPlanType
  ) => void;
  deleteStudent: (studentId: string) => void;
  getCourseStats: (
    courseId: string
  ) => { totalLessons: number; completedLessons: number; percent: number };
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<StudentRecord[]>(() =>
    dataService.getStudents()
  );

  const hasInviteParamInUrl =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('convite');

  const [user, setUser] = useState<UserSession | null>(() => {
    if (hasInviteParamInUrl) {
      authService.logout();
      return null;
    }
    const current = authService.getCurrentUser();
    if (!current) return null;
    if (current.role === 'student') {
      const list = dataService.getStudents();
      const match = list.find((s) => s.id === current.id);
      if (!match || match.status !== 'Ativo') {
        authService.logout();
        return null;
      }
    }
    return current;
  });

  const [activeTab, setActiveTabState] = useState<NavTab>(() =>
    authService.getCurrentUser()?.role === 'admin' ? 'admin' : 'inicio'
  );
  const [courses, setCourses] = useState<Course[]>(() => dataService.getCourses());
  const [books, setBooks] = useState<DigitalBook[]>(() => dataService.getBooks());
  const [progress, setProgress] = useState<StudentProgressState>(() =>
    dataService.getProgress()
  );
  const [journalEntries, setJournalEntries] = useState<TccJournalEntry[]>(() =>
    dataService.getJournalEntries()
  );
  const [freeNotes, setFreeNotes] = useState<StudentFreeNote[]>(() =>
    dataService.getFreeNotes()
  );
  const [dailyReflection, setDailyReflection] = useState<DailyReflection>(() =>
    dataService.getDailyReflection()
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    dataService.getNotifications()
  );
  const [liveToastNotification, setLiveToastNotification] =
    useState<AppNotification | null>(null);
  const [isNotebookModalOpen, setIsNotebookModalOpen] = useState(false);

  const [selectedCourseView, setSelectedCourseView] =
    useState<ActiveLessonSelection | null>(null);
  const [selectedBookReaderId, setSelectedBookReaderId] = useState<string | null>(null);

  // Sincronização em tempo real entre abas abertas (ex.: Aba 1 Aluna <-> Aba 2 Dra. Fernanda)
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.FREE_NOTES) {
        setFreeNotes(dataService.getFreeNotes());
      } else if (e.key === STORAGE_KEYS.DAILY_REFLECTION) {
        setDailyReflection(dataService.getDailyReflection());
      } else if (e.key === STORAGE_KEYS.COURSES) {
        setCourses(dataService.getCourses());
      } else if (e.key === STORAGE_KEYS.BOOKS) {
        setBooks(dataService.getBooks());
      } else if (e.key === STORAGE_KEYS.STUDENTS) {
        setStudents(dataService.getStudents());
      } else if (e.key === STORAGE_KEYS.NOTIFICATIONS) {
        const updatedList = dataService.getNotifications();
        setNotifications(updatedList);

        const newest = updatedList[0];
        const expectedAudience = user?.role === 'admin' ? 'admin' : 'students';
        if (user && newest && newest.audience === expectedAudience) {
          setLiveToastNotification(newest);
          triggerBrowserNotificationIfAllowed(newest);
        }
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [user]);

  // Limpa o toast flutuante automaticamente após 6 segundos
  useEffect(() => {
    if (!liveToastNotification) return;
    const timer = setTimeout(() => setLiveToastNotification(null), 6500);
    return () => clearTimeout(timer);
  }, [liveToastNotification]);

  const pushNotification = (
    payload: Omit<AppNotification, 'id' | 'createdAt' | 'readByIds'>
  ) => {
    const newNotif: AppNotification = {
      ...payload,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: nowFormattedLabel(),
      readByIds: [],
    };

    setNotifications((prev) => {
      const next = [newNotif, ...prev].slice(0, 50);
      dataService.saveNotifications(next);
      return next;
    });

    // Se o destinatário estiver ativo ou permitir notificações nativas
    const currentAudience = user?.role === 'admin' ? 'admin' : 'students';
    if (user && newNotif.audience === currentAudience) {
      setLiveToastNotification(newNotif);
      triggerBrowserNotificationIfAllowed(newNotif);
    }
  };

  const readerKey = user?.role === 'admin' ? 'admin-fernanda-01' : user?.id ?? '';

  const myNotifications = useMemo(() => {
    if (!user) return [];
    const targetAudience = user.role === 'admin' ? 'admin' : 'students';
    return notifications.filter((n) => n.audience === targetAudience);
  }, [notifications, user]);

  const unreadNotificationsCount = useMemo(() => {
    if (!readerKey) return 0;
    return myNotifications.filter((n) => !n.readByIds.includes(readerKey)).length;
  }, [myNotifications, readerKey]);

  const markNotificationAsRead = (notificationId: string) => {
    if (!readerKey) return;
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.id === notificationId && !n.readByIds.includes(readerKey)
          ? { ...n, readByIds: [...n.readByIds, readerKey] }
          : n
      );
      dataService.saveNotifications(next);
      return next;
    });
  };

  const markAllMyNotificationsAsRead = () => {
    if (!readerKey || !user) return;
    const targetAudience = user.role === 'admin' ? 'admin' : 'students';
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.audience === targetAudience && !n.readByIds.includes(readerKey)
          ? { ...n, readByIds: [...n.readByIds, readerKey] }
          : n
      );
      dataService.saveNotifications(next);
      return next;
    });
  };

  const dismissLiveToast = () => setLiveToastNotification(null);

  const setActiveTab = (tab: NavTab) => {
    setSelectedCourseView(null);
    setSelectedBookReaderId(null);
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNotebookModal = () => setIsNotebookModalOpen(true);
  const closeNotebookModal = () => setIsNotebookModalOpen(false);

  const openCoursePlayer = (courseId: string, moduleId?: string, lessonId?: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const resolvedModule =
      course.modules.find((m) => m.id === moduleId) ?? course.modules[0];
    const resolvedLesson =
      resolvedModule?.lessons.find((l) => l.id === lessonId) ??
      resolvedModule?.lessons[0];

    setActiveTabState('cursos');
    setSelectedCourseView({
      courseId,
      moduleId: resolvedModule?.id,
      lessonId: resolvedLesson?.id,
    });

    if (resolvedModule && resolvedLesson) {
      markLastWatched(courseId, resolvedModule.id, resolvedLesson.id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCoursePlayer = () => setSelectedCourseView(null);
  const openBookReader = (bookId: string) => setSelectedBookReaderId(bookId);
  const closeBookReader = () => setSelectedBookReaderId(null);

  const openNotificationTarget = (notif: AppNotification) => {
    markNotificationAsRead(notif.id);
    setLiveToastNotification(null);

    if (notif.audience === 'admin') {
      setActiveTab('admin');
      return;
    }

    if (notif.category === 'curso' && notif.targetCourseId) {
      openCoursePlayer(notif.targetCourseId);
      return;
    }

    if (notif.category === 'livro' && notif.targetBookId) {
      setActiveTabState('livros');
      openBookReader(notif.targetBookId);
      return;
    }

    setActiveTab('inicio');
  };

  const attemptCodeLogin = (params: {
    accessCode: string;
    confirmName?: string;
    confirmBirthDate?: string;
    inviteToken?: string | null;
  }): LoginAttemptResult => {
    const result = authService.attemptCodeLogin({
      ...params,
      students,
    });

    if (result.ok) {
      const nowStr = new Date().toLocaleDateString('pt-BR');
      const timeStr = new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      setStudents((prev) => {
        const next = prev.map((s) =>
          s.id === result.session.id
            ? {
                ...s,
                firstAccessConfirmed: true,
                activatedAt: s.activatedAt ?? nowStr,
                lastAccess: `Hoje, ${timeStr}`,
              }
            : s
        );
        dataService.saveStudents(next);
        return next;
      });

      if (typeof window !== 'undefined' && window.location.search.includes('convite')) {
        window.history.replaceState({}, '', window.location.pathname);
      }

      setUser(result.session);
      setActiveTabState('inicio');
    }

    return result;
  };

  const loginAsStudentDemo = () => {
    const activeStudent =
      students.find((s) => s.status === 'Ativo' && s.firstAccessConfirmed) ??
      students.find((s) => s.status === 'Ativo');
    if (!activeStudent) return;
    const res = attemptCodeLogin({
      accessCode: activeStudent.accessCode,
      confirmName: activeStudent.name,
      confirmBirthDate: activeStudent.birthDate,
    });
    if (res.ok) {
      setUser(res.session);
      setActiveTabState('inicio');
    }
  };

  const loginAsAdmin = (password?: string): LoginAttemptResult => {
    const res = authService.loginAsAdmin(password);
    if (res.ok) {
      setUser(res.session);
      setActiveTabState('admin');
    }
    return res;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setSelectedCourseView(null);
    setSelectedBookReaderId(null);
    setIsNotebookModalOpen(false);
    setLiveToastNotification(null);
    setActiveTabState('inicio');
  };

  const updateProgress = (
    updater: (prev: StudentProgressState) => StudentProgressState
  ) => {
    setProgress((prev) => {
      const next = updater(prev);
      dataService.saveProgress(next);
      return next;
    });
  };

  const markLastWatched = (courseId: string, moduleId: string, lessonId: string) => {
    updateProgress((prev) => ({
      ...prev,
      lastWatched: {
        courseId,
        moduleId,
        lessonId,
        partialOffset:
          prev.lastWatched.courseId === courseId &&
          prev.lastWatched.lessonId === lessonId
            ? prev.lastWatched.partialOffset
            : 0.35,
      },
    }));
  };

  const toggleLessonComplete = (courseId: string, moduleId: string, lessonId: string) => {
    updateProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      return {
        ...prev,
        completedLessonIds,
        lastWatched: {
          courseId,
          moduleId,
          lessonId,
          partialOffset: 0,
        },
      };
    });
  };

  const toggleFavoriteCourse = (courseId: string) => {
    updateProgress((prev) => {
      const exists = prev.favoriteCourseIds.includes(courseId);
      return {
        ...prev,
        favoriteCourseIds: exists
          ? prev.favoriteCourseIds.filter((id) => id !== courseId)
          : [...prev.favoriteCourseIds, courseId],
      };
    });
  };

  const toggleFavoriteBook = (bookId: string) => {
    updateProgress((prev) => {
      const exists = prev.favoriteBookIds.includes(bookId);
      return {
        ...prev,
        favoriteBookIds: exists
          ? prev.favoriteBookIds.filter((id) => id !== bookId)
          : [...prev.favoriteBookIds, bookId],
      };
    });
  };

  const setBookBookmark = (bookId: string, chapterIndex: number) => {
    updateProgress((prev) => ({
      ...prev,
      bookBookmarks: {
        ...prev.bookBookmarks,
        [bookId]: chapterIndex,
      },
    }));
  };

  /**
   * Quando uma aluna faz uma anotação -> salva a ocorrência E envia notificação para a Dra. Fernanda!
   */
  const addFreeNote = (feeling: string, text: string) => {
    if (!text.trim()) return;
    const studentName = user?.name ?? 'Mariana Costa';
    const cleanFeeling = feeling || 'Expressão livre';

    const newNote: StudentFreeNote = {
      id: `nota-livre-${Date.now()}`,
      studentId: user?.id ?? 'aluna-mariana-01',
      studentName,
      feeling: cleanFeeling,
      text: text.trim(),
      createdAt: nowFormattedLabel(),
      reviewedByPsychologist: false,
    };

    setFreeNotes((prev) => {
      const next = [newNote, ...prev];
      dataService.saveFreeNotes(next);
      return next;
    });

    pushNotification({
      audience: 'admin',
      category: 'ocorrencia_aluna',
      studentName,
      title: `${studentName} fez uma nova anotação`,
      message: `Sentimento: ${cleanFeeling} — “${truncateText(text)}”`,
    });
  };

  const deleteFreeNote = (noteId: string) => {
    setFreeNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      dataService.saveFreeNotes(next);
      return next;
    });
  };

  const toggleFreeNoteReviewed = (noteId: string) => {
    setFreeNotes((prev) => {
      const next = prev.map((n) =>
        n.id === noteId
          ? { ...n, reviewedByPsychologist: !n.reviewedByPsychologist }
          : n
      );
      dataService.saveFreeNotes(next);
      return next;
    });
  };

  /**
   * Quando a Dra. Fernanda publica uma Reflexão do Dia -> notifica todas as Alunas!
   */
  const updateDailyReflection = (title: string, message: string) => {
    const cleanTitle = title.trim() || 'Reflexão do Dia';
    const cleanMsg = message.trim();
    const updated: DailyReflection = {
      title: cleanTitle,
      message: cleanMsg,
      updatedAt: nowFormattedLabel(),
      author: 'Dra. Fernanda Machado',
    };
    setDailyReflection(updated);
    dataService.saveDailyReflection(updated);

    pushNotification({
      audience: 'students',
      category: 'reflexao',
      title: `Nova ${cleanTitle} da Dra. Fernanda`,
      message: `“${truncateText(cleanMsg)}”`,
    });
  };

  const addJournalEntry = (entry: Omit<TccJournalEntry, 'id' | 'createdAt'>) => {
    const newEntry: TccJournalEntry = {
      ...entry,
      id: `entry-${Date.now()}`,
      createdAt: nowFormattedLabel(),
    };
    setJournalEntries((prev) => {
      const next = [newEntry, ...prev];
      dataService.saveJournalEntries(next);
      return next;
    });
  };

  const deleteJournalEntry = (id: string) => {
    setJournalEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      dataService.saveJournalEntries(next);
      return next;
    });
  };

  /**
   * Quando a Dra. Fernanda cria ou atualiza um Curso -> notifica todas as Alunas!
   */
  const upsertCourse = (course: Course) => {
    const isExisting = courses.some((c) => c.id === course.id);
    setCourses((prev) => {
      const idx = prev.findIndex((c) => c.id === course.id);
      const next =
        idx >= 0 ? prev.map((c) => (c.id === course.id ? course : c)) : [course, ...prev];
      dataService.saveCourses(next);
      return next;
    });

    pushNotification({
      audience: 'students',
      category: 'curso',
      targetCourseId: course.id,
      title: isExisting
        ? `Novidades no curso: ${course.title}`
        : `Novo curso publicado: ${course.title}`,
      message: isExisting
        ? 'No seu tempo: a Dra. Fernanda atualizou aulas neste curso para você.'
        : 'Um novo percurso terapêutico com a Dra. Fernanda já está disponível.',
    });
  };

  const deleteCourse = (courseId: string) => {
    setCourses((prev) => {
      const next = prev.filter((c) => c.id !== courseId);
      dataService.saveCourses(next);
      return next;
    });
  };

  /**
   * Quando a Dra. Fernanda adiciona ou atualiza um Livro Digital -> notifica todas as Alunas!
   */
  const upsertBook = (book: DigitalBook) => {
    const isExisting = books.some((b) => b.id === book.id);
    setBooks((prev) => {
      const idx = prev.findIndex((b) => b.id === book.id);
      const next =
        idx >= 0 ? prev.map((b) => (b.id === book.id ? book : b)) : [book, ...prev];
      dataService.saveBooks(next);
      return next;
    });

    pushNotification({
      audience: 'students',
      category: 'livro',
      targetBookId: book.id,
      title: isExisting
        ? `Livro atualizado: ${book.title}`
        : `Novo livro na Biblioteca: ${book.title}`,
      message:
        'Uma leitura acolhedora da Dra. Fernanda está pronta para você ler ou baixar.',
    });
  };

  const deleteBook = (bookId: string) => {
    setBooks((prev) => {
      const next = prev.filter((b) => b.id !== bookId);
      dataService.saveBooks(next);
      return next;
    });
  };

  const createStudentInvite = (payload: CreateMinimalStudentPayload): StudentRecord => {
    const code = generateAccessCode(students.map((s) => s.accessCode));
    const token = generateInviteToken();
    const exp = computePlanExpiration(payload.planType);

    const newStudent: StudentRecord = {
      id: `aluna-${Date.now()}`,
      name: payload.name.trim(),
      birthDate: normalizeBirthDate(payload.birthDate),
      accessCode: code,
      inviteToken: token,
      firstAccessConfirmed: false,
      joinedAt: new Date().toLocaleDateString('pt-BR'),
      lastAccess: 'Aguardando 1º acesso pelo link/código',
      progressPercent: 0,
      status: 'Ativo',
      planType: payload.planType,
      expiresAtIso: exp.expiresAtIso,
      expiresAtLabel: exp.expiresAtLabel,
    };

    setStudents((prev) => {
      const next = [newStudent, ...prev];
      dataService.saveStudents(next);
      return next;
    });

    return newStudent;
  };

  const regenerateStudentCode = (studentId: string): StudentRecord | undefined => {
    const newCode = generateAccessCode(students.map((s) => s.accessCode));
    const newToken = generateInviteToken();
    let updatedRecord: StudentRecord | undefined;

    setStudents((prev) => {
      const next = prev.map((s) => {
        if (s.id !== studentId) return s;
        updatedRecord = {
          ...s,
          accessCode: newCode,
          inviteToken: newToken,
          firstAccessConfirmed: false,
          lastAccess: 'Novo código gerado • Aguardando 1º acesso',
        };
        return updatedRecord;
      });
      dataService.saveStudents(next);
      return next;
    });

    return updatedRecord;
  };

  const updateStudentAccess = (
    studentId: string,
    status: StudentAccessStatus,
    planType: AccessPlanType
  ) => {
    const exp =
      status === 'Ativo'
        ? computePlanExpiration(planType)
        : {
            expiresAtIso: undefined,
            expiresAtLabel: 'Acesso pausado',
          };

    setStudents((prev) => {
      const next: StudentRecord[] = prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              status,
              planType,
              expiresAtIso: exp.expiresAtIso,
              expiresAtLabel: exp.expiresAtLabel,
            }
          : s
      );
      dataService.saveStudents(next);
      return next;
    });
  };

  const deleteStudent = (studentId: string) => {
    setStudents((prev) => {
      const next = prev.filter((s) => s.id !== studentId);
      dataService.saveStudents(next);
      return next;
    });
  };

  const getCourseStats = useMemo(() => {
    return (courseId: string) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return { totalLessons: 0, completedLessons: 0, percent: 0 };
      const allLessons = course.modules.flatMap((m) => m.lessons);
      const totalLessons = allLessons.length;
      if (totalLessons === 0)
        return { totalLessons: 0, completedLessons: 0, percent: 0 };

      const completedLessons = allLessons.filter((l) =>
        progress.completedLessonIds.includes(l.id)
      ).length;

      const isActiveCourse = progress.lastWatched.courseId === courseId;
      const activeNotCompleted =
        isActiveCourse &&
        !progress.completedLessonIds.includes(progress.lastWatched.lessonId);
      const partial = activeNotCompleted
        ? progress.lastWatched.partialOffset ?? 0
        : 0;

      const percent = Math.min(
        100,
        Math.round(((completedLessons + partial) / totalLessons) * 100)
      );

      return { totalLessons, completedLessons, percent };
    };
  }, [courses, progress]);

  return (
    <AppContext.Provider
      value={{
        user,
        activeTab,
        setActiveTab,
        courses,
        books,
        progress,
        journalEntries,
        students,
        freeNotes,
        dailyReflection,
        notifications,
        myNotifications,
        unreadNotificationsCount,
        liveToastNotification,
        dismissLiveToast,
        markNotificationAsRead,
        markAllMyNotificationsAsRead,
        openNotificationTarget,
        isNotebookModalOpen,
        openNotebookModal,
        closeNotebookModal,
        selectedCourseView,
        openCoursePlayer,
        closeCoursePlayer,
        selectedBookReaderId,
        openBookReader,
        closeBookReader,
        attemptCodeLogin,
        loginAsStudentDemo,
        loginAsAdmin,
        logout,
        toggleLessonComplete,
        markLastWatched,
        toggleFavoriteCourse,
        toggleFavoriteBook,
        setBookBookmark,
        addFreeNote,
        deleteFreeNote,
        toggleFreeNoteReviewed,
        updateDailyReflection,
        addJournalEntry,
        deleteJournalEntry,
        upsertCourse,
        deleteCourse,
        upsertBook,
        deleteBook,
        createStudentInvite,
        regenerateStudentCode,
        updateStudentAccess,
        deleteStudent,
        getCourseStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp deve ser utilizado dentro de <AppProvider>');
  }
  return ctx;
}
