import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { INITIAL_DAILY_REFLECTION } from '../data/mockData';
import {
  authService,
  computePlanExpiration,
  generateAccessCode,
  generateInviteToken,
  LoginAttemptResult,
  normalizeBirthDate,
  toYoutubeNoCookieEmbed,
} from '../services/authService';
import { dataService } from '../services/dataService';
import { isFirebaseConfigured } from '../services/firebaseConfig';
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
      // Silencioso em navegadores mobile que exigem SW registration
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
    termsAccepted?: boolean;
  }) => Promise<LoginAttemptResult>;
  loginAsStudentDemo: () => void;
  loginAsAdmin: (email?: string, password?: string) => Promise<LoginAttemptResult>;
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

const EMPTY_PROGRESS: StudentProgressState = {
  completedLessonIds: [],
  favoriteCourseIds: [],
  favoriteBookIds: [],
  lastWatched: {
    courseId: '',
    moduleId: '',
    lessonId: '',
    partialOffset: 0,
  },
  bookBookmarks: {},
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const hasInviteParamInUrl =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('convite');

  const [user, setUser] = useState<UserSession | null>(() => {
    if (hasInviteParamInUrl) {
      void authService.logout();
      return null;
    }
    return authService.getCurrentUser();
  });

  const [activeTab, setActiveTabState] = useState<NavTab>(() =>
    authService.getCurrentUser()?.role === 'admin' ? 'admin' : 'inicio'
  );

  // `students` só existe em memória para a Psicóloga Admin; para alunas permanece sempre vazio `[]`.
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [books, setBooks] = useState<DigitalBook[]>([]);
  const [progress, setProgress] = useState<StudentProgressState>(EMPTY_PROGRESS);
  const [journalEntries, setJournalEntries] = useState<TccJournalEntry[]>([]);
  const [freeNotes, setFreeNotes] = useState<StudentFreeNote[]>([]);
  const [dailyReflection, setDailyReflection] = useState<DailyReflection>(
    INITIAL_DAILY_REFLECTION
  );
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [liveToastNotification, setLiveToastNotification] =
    useState<AppNotification | null>(null);
  const [isNotebookModalOpen, setIsNotebookModalOpen] = useState(false);

  const [selectedCourseView, setSelectedCourseView] =
    useState<ActiveLessonSelection | null>(null);
  const [selectedBookReaderId, setSelectedBookReaderId] = useState<string | null>(null);

  const seenNotificationIdsRef = useRef<Set<string>>(new Set());
  const initialNotifLoadRef = useRef<boolean>(true);

  // Sincroniza estado do Firebase Auth caso a sessão expire no servidor
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    let resolvedInitial = false;
    const unsub = authService.subscribeAuthChanges((fbUser) => {
      if (!fbUser && resolvedInitial) {
        setUser(null);
      }
      resolvedInitial = true;
    });
    return unsub;
  }, []);

  // Assinaturas em tempo real do Firestore condicionadas ao usuário autenticado
  useEffect(() => {
    if (!user) {
      setStudents([]);
      setFreeNotes([]);
      setNotifications([]);
      setJournalEntries([]);
      seenNotificationIdsRef.current.clear();
      initialNotifLoadRef.current = true;
      return;
    }

    // Carrega Diário Prático de TCC estritamente local deste dispositivo/usuária
    setJournalEntries(dataService.getJournalEntries(user.id));

    if (user.role === 'admin') {
      void dataService.ensureInitialCatalogSeeded();
    }

    const readerKey = user.role === 'admin' ? 'admin-fernanda-01' : user.id;

    const unsubs: Array<() => void> = [
      dataService.subscribeCourses(setCourses),
      dataService.subscribeBooks(setBooks),
      dataService.subscribeDailyReflection(setDailyReflection),
      dataService.subscribeOccurrences(user.role, user.id, setFreeNotes),
      dataService.subscribeStudentProgress(user.id, setProgress),
      dataService.subscribeNotifications(user.role, (list) => {
        setNotifications(list);

        if (initialNotifLoadRef.current) {
          list.forEach((n) => seenNotificationIdsRef.current.add(n.id));
          initialNotifLoadRef.current = false;
          return;
        }

        const brandNew = list.find(
          (n) =>
            !seenNotificationIdsRef.current.has(n.id) &&
            !n.readByIds.includes(readerKey)
        );
        list.forEach((n) => seenNotificationIdsRef.current.add(n.id));

        if (brandNew) {
          setLiveToastNotification(brandNew);
          triggerBrowserNotificationIfAllowed(brandNew);
        }
      }),
    ];

    if (user.role === 'admin') {
      unsubs.push(dataService.subscribeStudentsForAdmin(setStudents));
    } else {
      setStudents([]);
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [user?.id, user?.role]);

  // Limpa o toast flutuante automaticamente após 6,5 segundos
  useEffect(() => {
    if (!liveToastNotification) return;
    const timer = setTimeout(() => setLiveToastNotification(null), 6500);
    return () => clearTimeout(timer);
  }, [liveToastNotification]);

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

  const pushNotification = (
    payload: Omit<AppNotification, 'id' | 'createdAt' | 'createdAtMs' | 'readByIds'>
  ) => {
    const newNotif: AppNotification = {
      ...payload,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: nowFormattedLabel(),
      createdAtMs: Date.now(),
      readByIds: [],
    };
    seenNotificationIdsRef.current.add(newNotif.id);
    if (!isFirebaseConfigured()) {
      setNotifications((prev) => [newNotif, ...prev].slice(0, 50));
    }
    void dataService.createNotification(newNotif);
  };

  const markNotificationAsRead = (notificationId: string) => {
    if (!readerKey) return;
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId && !n.readByIds.includes(readerKey)
          ? { ...n, readByIds: [...n.readByIds, readerKey] }
          : n
      )
    );
    void dataService.markNotificationRead(notificationId, readerKey);
  };

  const markAllMyNotificationsAsRead = () => {
    if (!readerKey || !user) return;
    const unreadList = myNotifications.filter((n) => !n.readByIds.includes(readerKey));
    setNotifications((prev) =>
      prev.map((n) =>
        !n.readByIds.includes(readerKey)
          ? { ...n, readByIds: [...n.readByIds, readerKey] }
          : n
      )
    );
    void dataService.markAllNotificationsRead(unreadList, readerKey);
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

  const attemptCodeLogin = async (params: {
    accessCode: string;
    confirmName?: string;
    confirmBirthDate?: string;
    inviteToken?: string | null;
    termsAccepted?: boolean;
  }): Promise<LoginAttemptResult> => {
    // Em modo DEV sem Firebase configurado, permite testar com lista mock local
    let devStudents: StudentRecord[] | undefined;
    if (import.meta.env.DEV && !isFirebaseConfigured()) {
      const { INITIAL_STUDENTS } = await import('../data/mockData');
      try {
        const raw = localStorage.getItem('escola_alma_students_v3');
        devStudents = raw ? (JSON.parse(raw) as StudentRecord[]) : INITIAL_STUDENTS;
      } catch {
        devStudents = INITIAL_STUDENTS;
      }
    }

    const result = await authService.attemptCodeLogin({
      ...params,
      devFallbackStudents: devStudents,
    });

    if (result.ok) {
      if (import.meta.env.DEV && !isFirebaseConfigured() && devStudents) {
        const nowStr = new Date().toLocaleDateString('pt-BR');
        const updated = devStudents.map((s) =>
          s.id === result.session.id
            ? {
                ...s,
                firstAccessConfirmed: true,
                activatedAt: s.activatedAt ?? nowStr,
                termsAcceptedAt: s.termsAcceptedAt ?? new Date().toISOString(),
                lastAccess: nowFormattedLabel(),
              }
            : s
        );
        localStorage.setItem('escola_alma_students_v3', JSON.stringify(updated));
      }

      if (typeof window !== 'undefined' && window.location.search.includes('convite')) {
        window.history.replaceState({}, '', window.location.pathname);
      }

      setUser(result.session);
      setActiveTabState('inicio');
    }

    return result;
  };

  const loginAsStudentDemo = () => {
    if (import.meta.env.DEV && !isFirebaseConfigured()) {
      void attemptCodeLogin({
        accessCode: 'ALMA-2026',
        confirmName: 'Mariana Costa',
        confirmBirthDate: '14/05/1991',
        termsAccepted: true,
      });
      return;
    }
    // Em produção, direciona com segurança para a tela real de login da aluna
    logout();
  };

  const loginAsAdmin = async (
    email?: string,
    password?: string
  ): Promise<LoginAttemptResult> => {
    if (!email || !password) {
      // Quando acionado sem credenciais (ex.: botão de alternar em ProfilePage), exige login real
      try {
        sessionStorage.setItem('escola_alma_open_admin_login', '1');
      } catch {
        // ignore
      }
      logout();
      return {
        ok: false,
        reason: 'admin_auth',
        message: 'Informe seu e-mail e senha administrativos para continuar.',
      };
    }

    const res = await authService.loginAsAdmin(email, password);
    if (res.ok) {
      setUser(res.session);
      setActiveTabState('admin');
    }
    return res;
  };

  const logout = () => {
    void authService.logout();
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
      if (user) {
        void dataService.saveStudentProgress(user.id, next);
      }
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

  const addFreeNote = (feeling: string, text: string) => {
    if (!text.trim() || !user) return;
    const studentName = user.name;
    const cleanFeeling = feeling || 'Expressão livre';

    const newNote: StudentFreeNote = {
      id: `occ-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentId: user.id,
      studentName,
      feeling: cleanFeeling,
      text: text.trim(),
      createdAt: nowFormattedLabel(),
      createdAtMs: Date.now(),
      reviewedByPsychologist: false,
    };

    if (!isFirebaseConfigured()) {
      setFreeNotes((prev) => [newNote, ...prev]);
    }
    void dataService.addOccurrence(newNote);

    pushNotification({
      audience: 'admin',
      category: 'ocorrencia_aluna',
      studentName,
      title: `${studentName} fez uma nova anotação`,
      message: `Sentimento: ${cleanFeeling} — “${truncateText(text)}”`,
    });
  };

  const deleteFreeNote = (noteId: string) => {
    if (!isFirebaseConfigured()) {
      setFreeNotes((prev) => prev.filter((n) => n.id !== noteId));
    }
    void dataService.deleteOccurrence(noteId);
  };

  const toggleFreeNoteReviewed = (noteId: string) => {
    const target = freeNotes.find((n) => n.id === noteId);
    const nextVal = !target?.reviewedByPsychologist;
    if (!isFirebaseConfigured()) {
      setFreeNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, reviewedByPsychologist: nextVal } : n
        )
      );
    }
    void dataService.setOccurrenceReviewed(noteId, nextVal);
  };

  const updateDailyReflection = (title: string, message: string) => {
    const cleanTitle = title.trim() || 'Reflexão do Dia';
    const cleanMsg = message.trim();
    const updated: DailyReflection = {
      title: cleanTitle,
      message: cleanMsg,
      updatedAt: nowFormattedLabel(),
      author: 'Dra. Fernanda Machado',
    };
    if (!isFirebaseConfigured()) {
      setDailyReflection(updated);
    }
    void dataService.saveDailyReflection(updated);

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
      dataService.saveJournalEntries(next, user?.id ?? 'local');
      return next;
    });
  };

  const deleteJournalEntry = (id: string) => {
    setJournalEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      dataService.saveJournalEntries(next, user?.id ?? 'local');
      return next;
    });
  };

  const upsertCourse = (course: Course) => {
    const isExisting = courses.some((c) => c.id === course.id);
    const normalized: Course = {
      ...course,
      modules: course.modules.map((m) => ({
        ...m,
        lessons: m.lessons.map((l) => ({
          ...l,
          videoUrl: toYoutubeNoCookieEmbed(l.videoUrl),
          videoSource: 'external',
        })),
      })),
    };

    if (!isFirebaseConfigured()) {
      setCourses((prev) =>
        isExisting
          ? prev.map((c) => (c.id === normalized.id ? normalized : c))
          : [normalized, ...prev]
      );
    }
    void dataService.upsertCourse(normalized);

    pushNotification({
      audience: 'students',
      category: 'curso',
      targetCourseId: normalized.id,
      title: isExisting
        ? `Novidades no curso: ${normalized.title}`
        : `Novo curso publicado: ${normalized.title}`,
      message: isExisting
        ? 'No seu tempo: a Dra. Fernanda atualizou aulas neste curso para você.'
        : 'Um novo percurso terapêutico com a Dra. Fernanda já está disponível.',
    });
  };

  const deleteCourse = (courseId: string) => {
    if (!isFirebaseConfigured()) {
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
    }
    void dataService.deleteCourse(courseId);
  };

  const upsertBook = (book: DigitalBook) => {
    const isExisting = books.some((b) => b.id === book.id);
    if (!isFirebaseConfigured()) {
      setBooks((prev) =>
        isExisting
          ? prev.map((b) => (b.id === book.id ? book : b))
          : [book, ...prev]
      );
    }
    void dataService.upsertBook(book);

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
    if (!isFirebaseConfigured()) {
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
    }
    void dataService.deleteBook(bookId);
  };

  const createStudentInvite = (payload: CreateMinimalStudentPayload): StudentRecord => {
    const code = generateAccessCode(students.map((s) => s.accessCode));
    const token = generateInviteToken();
    const exp = computePlanExpiration(payload.planType);

    const newStudent: StudentRecord = {
      id: `aluna-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
      createdAtMs: Date.now(),
    };

    if (!isFirebaseConfigured()) {
      setStudents((prev) => [newStudent, ...prev]);
    }
    void dataService.upsertStudentRecord(newStudent);
    return newStudent;
  };

  const regenerateStudentCode = (studentId: string): StudentRecord | undefined => {
    const existing = students.find((s) => s.id === studentId);
    if (!existing) return undefined;

    const newCode = generateAccessCode(students.map((s) => s.accessCode));
    const newToken = generateInviteToken();
    const updatedRecord: StudentRecord = {
      ...existing,
      accessCode: newCode,
      inviteToken: newToken,
      firstAccessConfirmed: false,
      lastAccess: 'Novo código gerado • Aguardando 1º acesso',
    };

    if (!isFirebaseConfigured()) {
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? updatedRecord : s))
      );
    }
    void dataService.upsertStudentRecord(updatedRecord);
    return updatedRecord;
  };

  const updateStudentAccess = (
    studentId: string,
    status: StudentAccessStatus,
    planType: AccessPlanType
  ) => {
    const existing = students.find((s) => s.id === studentId);
    if (!existing) return;

    const exp =
      status === 'Ativo'
        ? computePlanExpiration(planType)
        : {
            expiresAtIso: undefined,
            expiresAtLabel: 'Acesso pausado',
          };

    const updated: StudentRecord = {
      ...existing,
      status,
      planType,
      expiresAtIso: exp.expiresAtIso,
      expiresAtLabel: exp.expiresAtLabel,
    };

    if (!isFirebaseConfigured()) {
      setStudents((prev) => prev.map((s) => (s.id === studentId ? updated : s)));
    }
    void dataService.upsertStudentRecord(updated);
  };

  const deleteStudent = (studentId: string) => {
    if (!isFirebaseConfigured()) {
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
    }
    void dataService.deleteStudentRecord(studentId);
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
