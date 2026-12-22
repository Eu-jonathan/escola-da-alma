import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_BOOKS,
  INITIAL_COURSES,
  INITIAL_DAILY_REFLECTION,
  INITIAL_FREE_NOTES,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROGRESS,
  INITIAL_STUDENTS,
} from '../data/mockData';
import {
  AppNotification,
  Course,
  DailyReflection,
  DigitalBook,
  StudentFreeNote,
  StudentProgressState,
  StudentRecord,
  TccJournalEntry,
  UserRole,
} from '../types';
import { toYoutubeNoCookieEmbed } from './authService';
import {
  FIRESTORE_COLLECTIONS,
  firestoreDb,
  isFirebaseConfigured,
} from './firebaseConfig';

export const STORAGE_KEYS = {
  COURSES: 'escola_alma_courses_v1',
  BOOKS: 'escola_alma_books_v1',
  PROGRESS: 'escola_alma_progress_v2',
  JOURNAL_PREFIX: 'escola_alma_journal_private_v2',
  STUDENTS: 'escola_alma_students_v3',
  FREE_NOTES: 'escola_alma_free_notes_v1',
  DAILY_REFLECTION: 'escola_alma_daily_reflection_v1',
  NOTIFICATIONS: 'escola_alma_notifications_v1',
} as const;

function sanitizeForFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function normalizeCourseVideos(course: Course): Course {
  return {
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
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export const dataService = {
  // =========================================================================
  // DIÁRIO PRÁTICO DE TCC (SEMPRE PRIVADO NO DISPOSITIVO DA PRÓPRIA ALUNA)
  // =========================================================================
  getJournalEntries(userId = 'local'): TccJournalEntry[] {
    const key = `${STORAGE_KEYS.JOURNAL_PREFIX}_${userId}`;
    return readLocal<TccJournalEntry[]>(
      key,
      import.meta.env.DEV ? INITIAL_JOURNAL_ENTRIES : []
    );
  },

  saveJournalEntries(entries: TccJournalEntry[], userId = 'local'): void {
    const key = `${STORAGE_KEYS.JOURNAL_PREFIX}_${userId}`;
    writeLocal(key, entries);
  },

  // =========================================================================
  // SEED INICIAL DO CATÁLOGO QUANDO A DRA. FERNANDA ENTRA NO FIRESTORE VAZIO
  // =========================================================================
  async ensureInitialCatalogSeeded(): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    try {
      const [coursesSnap, booksSnap, reflSnap] = await Promise.all([
        getDocs(collection(firestoreDb, FIRESTORE_COLLECTIONS.COURSES)),
        getDocs(collection(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS)),
        getDocs(collection(firestoreDb, FIRESTORE_COLLECTIONS.DAILY_REFLECTIONS)),
      ]);

      const batch = writeBatch(firestoreDb);
      let hasWrites = false;

      if (coursesSnap.empty) {
        INITIAL_COURSES.forEach((course) => {
          const clean = sanitizeForFirestore(normalizeCourseVideos(course));
          batch.set(
            doc(firestoreDb!, FIRESTORE_COLLECTIONS.COURSES, clean.id),
            clean
          );
          hasWrites = true;
        });
      }

      if (booksSnap.empty) {
        INITIAL_BOOKS.forEach((book) => {
          const clean = sanitizeForFirestore(book);
          batch.set(doc(firestoreDb!, FIRESTORE_COLLECTIONS.BOOKS, clean.id), clean);
          hasWrites = true;
        });
      }

      if (reflSnap.empty) {
        batch.set(
          doc(firestoreDb, FIRESTORE_COLLECTIONS.DAILY_REFLECTIONS, 'current'),
          sanitizeForFirestore(INITIAL_DAILY_REFLECTION)
        );
        hasWrites = true;
      }

      if (hasWrites) {
        await batch.commit();
      }
    } catch (err) {
      console.warn('[dataService] Seed inicial ignorado:', err);
    }
  },

  // =========================================================================
  // ASSINATURAS EM TEMPO REAL (FIRESTORE onSnapshot)
  // =========================================================================
  subscribeCourses(onData: (courses: Course[]) => void): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData(
        readLocal(STORAGE_KEYS.COURSES, INITIAL_COURSES).map(normalizeCourseVideos)
      );
      return () => {};
    }

    return onSnapshot(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.COURSES),
      (snap) => {
        const items = snap.docs.map((d) =>
          normalizeCourseVideos(d.data() as Course)
        );
        onData(items);
      },
      (err) => console.warn('[Firestore courses]', err)
    );
  },

  subscribeBooks(onData: (books: DigitalBook[]) => void): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData(readLocal(STORAGE_KEYS.BOOKS, INITIAL_BOOKS));
      return () => {};
    }

    return onSnapshot(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as DigitalBook);
        onData(items);
      },
      (err) => console.warn('[Firestore books]', err)
    );
  },

  subscribeDailyReflection(
    onData: (reflection: DailyReflection) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData(readLocal(STORAGE_KEYS.DAILY_REFLECTION, INITIAL_DAILY_REFLECTION));
      return () => {};
    }

    return onSnapshot(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.DAILY_REFLECTIONS, 'current'),
      (snap) => {
        if (snap.exists()) {
          onData(snap.data() as DailyReflection);
        } else {
          onData(INITIAL_DAILY_REFLECTION);
        }
      },
      (err) => console.warn('[Firestore dailyReflections]', err)
    );
  },

  /**
   * Lista de alunas: assinada SOMENTE quando `role === 'admin'`.
   * Jamais é consultada pelo navegador de uma aluna.
   */
  subscribeStudentsForAdmin(
    onData: (students: StudentRecord[]) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData(
        import.meta.env.DEV
          ? readLocal(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS)
          : []
      );
      return () => {};
    }

    return onSnapshot(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.STUDENTS),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as StudentRecord), id: d.id }))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        onData(list);
      },
      (err) => console.warn('[Firestore students]', err)
    );
  },

  /**
   * Ocorrências ("Como você está se sentindo hoje?"):
   * - Admin lê todas para acompanhamento clínico;
   * - Aluna consulta estritamente `where('studentId', '==', userId)`.
   */
  subscribeOccurrences(
    role: UserRole,
    userId: string,
    onData: (notes: StudentFreeNote[]) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const all = readLocal(
        STORAGE_KEYS.FREE_NOTES,
        import.meta.env.DEV ? INITIAL_FREE_NOTES : []
      );
      onData(
        role === 'admin' ? all : all.filter((n) => n.studentId === userId)
      );
      return () => {};
    }

    const colRef = collection(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES);
    const q =
      role === 'admin' ? colRef : query(colRef, where('studentId', '==', userId));

    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as StudentFreeNote), id: d.id }))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        onData(list);
      },
      (err) => console.warn('[Firestore occurrences]', err)
    );
  },

  /**
   * Notificações bidirecionais em tempo real entre Dra. Fernanda e Alunas.
   */
  subscribeNotifications(
    role: UserRole,
    onData: (notifications: AppNotification[]) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const all = readLocal(
        STORAGE_KEYS.NOTIFICATIONS,
        import.meta.env.DEV ? INITIAL_NOTIFICATIONS : []
      );
      const target = role === 'admin' ? 'admin' : 'students';
      onData(all.filter((n) => n.audience === target));
      return () => {};
    }

    const targetAudience = role === 'admin' ? 'admin' : 'students';
    const q = query(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.NOTIFICATIONS),
      where('audience', '==', targetAudience)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as AppNotification), id: d.id }))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0))
          .slice(0, 50);
        onData(list);
      },
      (err) => console.warn('[Firestore notifications]', err)
    );
  },

  subscribeStudentProgress(
    userId: string,
    onData: (progress: StudentProgressState) => void
  ): () => void {
    const emptyProgress: StudentProgressState = {
      completedLessonIds: [],
      favoriteCourseIds: [],
      favoriteBookIds: [],
      lastWatched: {
        courseId: INITIAL_COURSES[0]?.id ?? '',
        moduleId: INITIAL_COURSES[0]?.modules[0]?.id ?? '',
        lessonId: INITIAL_COURSES[0]?.modules[0]?.lessons[0]?.id ?? '',
        partialOffset: 0,
      },
      bookBookmarks: {},
    };

    if (!isFirebaseConfigured() || !firestoreDb) {
      onData(
        readLocal(
          `${STORAGE_KEYS.PROGRESS}_${userId}`,
          import.meta.env.DEV ? INITIAL_PROGRESS : emptyProgress
        )
      );
      return () => {};
    }

    return onSnapshot(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENT_PROGRESS, userId),
      (snap) => {
        if (snap.exists()) {
          onData(snap.data() as StudentProgressState);
        } else {
          onData(emptyProgress);
        }
      },
      (err) => console.warn('[Firestore studentProgress]', err)
    );
  },

  // =========================================================================
  // MUTAÇÕES NO FIRESTORE (COM FALLBACK LOCAL APENAS EM DEV)
  // =========================================================================
  async saveStudentProgress(
    userId: string,
    progress: StudentProgressState
  ): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      writeLocal(`${STORAGE_KEYS.PROGRESS}_${userId}`, progress);
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENT_PROGRESS, userId),
      sanitizeForFirestore(progress),
      { merge: true }
    );
  },

  async upsertCourse(course: Course): Promise<void> {
    const normalized = normalizeCourseVideos(course);
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
      const exists = prev.some((c) => c.id === normalized.id);
      const next = exists
        ? prev.map((c) => (c.id === normalized.id ? normalized : c))
        : [normalized, ...prev];
      writeLocal(STORAGE_KEYS.COURSES, next);
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.COURSES, normalized.id),
      sanitizeForFirestore(normalized)
    );
  },

  async deleteCourse(courseId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
      writeLocal(
        STORAGE_KEYS.COURSES,
        prev.filter((c) => c.id !== courseId)
      );
      return;
    }
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.COURSES, courseId));
  },

  async upsertBook(book: DigitalBook): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<DigitalBook[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
      const exists = prev.some((b) => b.id === book.id);
      const next = exists
        ? prev.map((b) => (b.id === book.id ? book : b))
        : [book, ...prev];
      writeLocal(STORAGE_KEYS.BOOKS, next);
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS, book.id),
      sanitizeForFirestore(book)
    );
  },

  async deleteBook(bookId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<DigitalBook[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
      writeLocal(
        STORAGE_KEYS.BOOKS,
        prev.filter((b) => b.id !== bookId)
      );
      return;
    }
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS, bookId));
  },

  async saveDailyReflection(reflection: DailyReflection): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      writeLocal(STORAGE_KEYS.DAILY_REFLECTION, reflection);
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.DAILY_REFLECTIONS, 'current'),
      sanitizeForFirestore(reflection)
    );
  },

  async addOccurrence(note: StudentFreeNote): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<StudentFreeNote[]>(
        STORAGE_KEYS.FREE_NOTES,
        INITIAL_FREE_NOTES
      );
      writeLocal(STORAGE_KEYS.FREE_NOTES, [note, ...prev]);
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES, note.id),
      sanitizeForFirestore(note)
    );
  },

  async deleteOccurrence(noteId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<StudentFreeNote[]>(
        STORAGE_KEYS.FREE_NOTES,
        INITIAL_FREE_NOTES
      );
      writeLocal(
        STORAGE_KEYS.FREE_NOTES,
        prev.filter((n) => n.id !== noteId)
      );
      return;
    }
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES, noteId));
  },

  async setOccurrenceReviewed(noteId: string, reviewed: boolean): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<StudentFreeNote[]>(
        STORAGE_KEYS.FREE_NOTES,
        INITIAL_FREE_NOTES
      );
      writeLocal(
        STORAGE_KEYS.FREE_NOTES,
        prev.map((n) =>
          n.id === noteId ? { ...n, reviewedByPsychologist: reviewed } : n
        )
      );
      return;
    }
    await updateDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES, noteId), {
      reviewedByPsychologist: reviewed,
    });
  },

  async createNotification(notif: AppNotification): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<AppNotification[]>(
        STORAGE_KEYS.NOTIFICATIONS,
        INITIAL_NOTIFICATIONS
      );
      writeLocal(STORAGE_KEYS.NOTIFICATIONS, [notif, ...prev].slice(0, 50));
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.NOTIFICATIONS, notif.id),
      sanitizeForFirestore(notif)
    );
  },

  async markNotificationRead(
    notifId: string,
    readerKey: string
  ): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<AppNotification[]>(
        STORAGE_KEYS.NOTIFICATIONS,
        INITIAL_NOTIFICATIONS
      );
      writeLocal(
        STORAGE_KEYS.NOTIFICATIONS,
        prev.map((n) =>
          n.id === notifId && !n.readByIds.includes(readerKey)
            ? { ...n, readByIds: [...n.readByIds, readerKey] }
            : n
        )
      );
      return;
    }
    await updateDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.NOTIFICATIONS, notifId),
      {
        readByIds: arrayUnion(readerKey),
      }
    );
  },

  async markAllNotificationsRead(
    notifications: AppNotification[],
    readerKey: string
  ): Promise<void> {
    const unread = notifications.filter((n) => !n.readByIds.includes(readerKey));
    if (unread.length === 0) return;

    if (!isFirebaseConfigured() || !firestoreDb) {
      for (const n of unread) {
        await this.markNotificationRead(n.id, readerKey);
      }
      return;
    }

    const batch = writeBatch(firestoreDb);
    unread.forEach((n) => {
      batch.update(
        doc(firestoreDb!, FIRESTORE_COLLECTIONS.NOTIFICATIONS, n.id),
        { readByIds: arrayUnion(readerKey) }
      );
    });
    await batch.commit();
  },

  async upsertStudentRecord(student: StudentRecord): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<StudentRecord[]>(
        STORAGE_KEYS.STUDENTS,
        INITIAL_STUDENTS
      );
      const exists = prev.some((s) => s.id === student.id);
      const next = exists
        ? prev.map((s) => (s.id === student.id ? student : s))
        : [student, ...prev];
      writeLocal(STORAGE_KEYS.STUDENTS, next);
      return;
    }
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENTS, student.id),
      sanitizeForFirestore(student)
    );
  },

  async deleteStudentRecord(studentId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) {
      const prev = readLocal<StudentRecord[]>(
        STORAGE_KEYS.STUDENTS,
        INITIAL_STUDENTS
      );
      writeLocal(
        STORAGE_KEYS.STUDENTS,
        prev.filter((s) => s.id !== studentId)
      );
      return;
    }
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENTS, studentId));
  },

  resetDemoData(): void {
    if (!import.meta.env.DEV) return;
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  },
};
