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
  AccessPlanType,
  AppNotification,
  Course,
  CourseCategory,
  CourseLesson,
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
  firebaseAuth,
  FIRESTORE_COLLECTIONS,
  firestoreDb,
  isFirebaseConfigured,
} from './firebaseConfig';

const JOURNAL_STORAGE_PREFIX = 'escola_alma_journal_private_v2';

export const EMPTY_DAILY_REFLECTION: DailyReflection = {
  title: 'Reflexão do Dia',
  message: '',
  updatedAt: '',
  author: 'Dra. Fernanda Machado',
};

export const EMPTY_PROGRESS: StudentProgressState = {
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

function sanitizeForFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export const dataService = {
  // =========================================================================
  // DIÁRIO PRÁTICO DE TCC (SEMPRE PRIVADO NO DISPOSITIVO DA PRÓPRIA ALUNA)
  // =========================================================================
  getJournalEntries(userId = 'local'): TccJournalEntry[] {
    try {
      const raw = localStorage.getItem(`${JOURNAL_STORAGE_PREFIX}_${userId}`);
      if (!raw) return [];
      return JSON.parse(raw) as TccJournalEntry[];
    } catch {
      return [];
    }
  },

  saveJournalEntries(entries: TccJournalEntry[], userId = 'local'): void {
    try {
      localStorage.setItem(
        `${JOURNAL_STORAGE_PREFIX}_${userId}`,
        JSON.stringify(entries)
      );
    } catch {
      // ignore storage quota errors
    }
  },

  // =========================================================================
  // ASSINATURAS EM TEMPO REAL (FIRESTORE onSnapshot)
  // =========================================================================
  subscribeCategories(onData: (categories: CourseCategory[]) => void): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData([]);
      return () => {};
    }

    return onSnapshot(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.CATEGORIES),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ ...(d.data() as CourseCategory), id: d.id }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        onData(items);
      },
      (err) => console.warn('[Firestore categories]', err)
    );
  },

  subscribeCourses(onData: (courses: Course[]) => void): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData([]);
      return () => {};
    }

    return onSnapshot(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.COURSES),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ ...(d.data() as Course), id: d.id }))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        onData(items);
      },
      (err) => console.warn('[Firestore courses]', err)
    );
  },

  /**
   * Busca as aulas privadas (`courses/{courseId}/lessons/{lessonId}`).
   * Protegida pelo Firestore Rules: só retorna se for Admin ou aluna ativa com acesso ao curso.
   */
  async fetchCourseLessons(courseId: string): Promise<CourseLesson[]> {
    if (!isFirebaseConfigured() || !firestoreDb || !courseId) return [];
    const snap = await getDocs(
      collection(
        firestoreDb,
        FIRESTORE_COLLECTIONS.COURSES,
        courseId,
        FIRESTORE_COLLECTIONS.LESSONS_SUBCOLLECTION
      )
    );
    return snap.docs
      .map((d) => ({ ...(d.data() as CourseLesson), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  subscribeCourseLessons(
    courseId: string,
    onData: (lessons: CourseLesson[]) => void,
    onError?: (err: unknown) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb || !courseId) {
      onData([]);
      return () => {};
    }

    return onSnapshot(
      collection(
        firestoreDb,
        FIRESTORE_COLLECTIONS.COURSES,
        courseId,
        FIRESTORE_COLLECTIONS.LESSONS_SUBCOLLECTION
      ),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ ...(d.data() as CourseLesson), id: d.id }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        onData(items);
      },
      (err) => {
        console.warn('[Firestore lessons]', err);
        onError?.(err);
      }
    );
  },

  subscribeBooks(onData: (books: DigitalBook[]) => void): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData([]);
      return () => {};
    }

    return onSnapshot(
      collection(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ ...(d.data() as DigitalBook), id: d.id }))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        onData(items);
      },
      (err) => console.warn('[Firestore books]', err)
    );
  },

  subscribeDailyReflection(
    onData: (reflection: DailyReflection) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData(EMPTY_DAILY_REFLECTION);
      return () => {};
    }

    return onSnapshot(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.DAILY_REFLECTIONS, 'current'),
      (snap) => {
        if (snap.exists()) {
          onData(snap.data() as DailyReflection);
        } else {
          onData(EMPTY_DAILY_REFLECTION);
        }
      },
      (err) => console.warn('[Firestore dailyReflections]', err)
    );
  },

  subscribeStudentsForAdmin(
    onData: (students: StudentRecord[]) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData([]);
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

  subscribeOwnStudentDoc(
    studentId: string,
    onData: (student: StudentRecord | null) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb || !studentId) {
      onData(null);
      return () => {};
    }

    return onSnapshot(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENTS, studentId),
      (snap) => {
        if (snap.exists()) {
          onData({ ...(snap.data() as StudentRecord), id: snap.id });
        } else {
          onData(null);
        }
      },
      (err) => console.warn('[Firestore own student]', err)
    );
  },

  subscribeOccurrences(
    role: UserRole,
    userId: string,
    onData: (notes: StudentFreeNote[]) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData([]);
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

  subscribeNotifications(
    role: UserRole,
    onData: (notifications: AppNotification[]) => void
  ): () => void {
    if (!isFirebaseConfigured() || !firestoreDb) {
      onData([]);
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
    if (!isFirebaseConfigured() || !firestoreDb || !userId) {
      onData(EMPTY_PROGRESS);
      return () => {};
    }

    return onSnapshot(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENT_PROGRESS, userId),
      (snap) => {
        if (snap.exists()) {
          onData(snap.data() as StudentProgressState);
        } else {
          onData(EMPTY_PROGRESS);
        }
      },
      (err) => console.warn('[Firestore studentProgress]', err)
    );
  },

  // =========================================================================
  // MUTAÇÕES NO FIRESTORE
  // =========================================================================
  async upsertCategory(category: CourseCategory): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.CATEGORIES, category.id),
      sanitizeForFirestore(category)
    );
  },

  async deleteCategory(categoryId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await deleteDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.CATEGORIES, categoryId)
    );
  },

  async saveCourseWithLessons(
    course: Course,
    lessons: CourseLesson[]
  ): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;

    const batch = writeBatch(firestoreDb);
    const courseRef = doc(firestoreDb, FIRESTORE_COLLECTIONS.COURSES, course.id);
    batch.set(courseRef, sanitizeForFirestore(course));

    // Remove aulas antigas que foram excluídas no formulário
    const lessonsCol = collection(
      firestoreDb,
      FIRESTORE_COLLECTIONS.COURSES,
      course.id,
      FIRESTORE_COLLECTIONS.LESSONS_SUBCOLLECTION
    );
    const existingSnap = await getDocs(lessonsCol);
    const incomingIds = new Set(lessons.map((l) => l.id));
    existingSnap.docs.forEach((d) => {
      if (!incomingIds.has(d.id)) {
        batch.delete(d.ref);
      }
    });

    lessons.forEach((lesson) => {
      const normalizedLesson: CourseLesson = {
        ...lesson,
        courseId: course.id,
        videoUrl: toYoutubeNoCookieEmbed(lesson.videoUrl),
      };
      batch.set(
        doc(lessonsCol, normalizedLesson.id),
        sanitizeForFirestore(normalizedLesson)
      );
    });

    await batch.commit();
  },

  async deleteCourse(courseId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    const batch = writeBatch(firestoreDb);
    const lessonsCol = collection(
      firestoreDb,
      FIRESTORE_COLLECTIONS.COURSES,
      courseId,
      FIRESTORE_COLLECTIONS.LESSONS_SUBCOLLECTION
    );
    const lessonsSnap = await getDocs(lessonsCol);
    lessonsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(firestoreDb, FIRESTORE_COLLECTIONS.COURSES, courseId));
    await batch.commit();
  },

  async upsertBook(book: DigitalBook): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS, book.id),
      sanitizeForFirestore(book)
    );
  },

  async deleteBook(bookId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.BOOKS, bookId));
  },

  async saveDailyReflection(reflection: DailyReflection): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.DAILY_REFLECTIONS, 'current'),
      sanitizeForFirestore(reflection)
    );
  },

  async saveStudentProgress(
    userId: string,
    progress: StudentProgressState
  ): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb || !userId) return;
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENT_PROGRESS, userId),
      sanitizeForFirestore(progress),
      { merge: true }
    );
  },

  async addOccurrence(note: StudentFreeNote): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES, note.id),
      sanitizeForFirestore(note)
    );
  },

  async deleteOccurrence(noteId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES, noteId));
  },

  async setOccurrenceReviewed(noteId: string, reviewed: boolean): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await updateDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.OCCURRENCES, noteId), {
      reviewedByPsychologist: reviewed,
    });
  },

  async createNotification(notif: AppNotification): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await setDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.NOTIFICATIONS, notif.id),
      sanitizeForFirestore(notif)
    );
  },

  async markNotificationRead(
    notifId: string,
    readerKey: string
  ): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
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
    if (unread.length === 0 || !isFirebaseConfigured() || !firestoreDb) return;

    const batch = writeBatch(firestoreDb);
    unread.forEach((n) => {
      batch.update(
        doc(firestoreDb!, FIRESTORE_COLLECTIONS.NOTIFICATIONS, n.id),
        { readByIds: arrayUnion(readerKey) }
      );
    });
    await batch.commit();
  },

  async updateStudentRecord(
    studentId: string,
    updates: Partial<StudentRecord>
  ): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await updateDoc(
      doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENTS, studentId),
      sanitizeForFirestore(updates)
    );
  },

  async deleteStudentRecord(studentId: string): Promise<void> {
    if (!isFirebaseConfigured() || !firestoreDb) return;
    await deleteDoc(doc(firestoreDb, FIRESTORE_COLLECTIONS.STUDENTS, studentId));
  },

  /**
   * Cria a conta da aluna no Firebase Auth via Serverless Function protegida
   * e retorna o link oficial de 1º acesso (e status de envio via Resend).
   */
  async createStudentViaApi(payload: {
    name: string;
    email: string;
    planType: AccessPlanType;
    unlockedCourseIds: string[];
    unlockedBookIds: string[];
    allBooksUnlocked: boolean;
  }): Promise<{
    ok: boolean;
    message?: string;
    student?: StudentRecord;
    setupLink?: string;
    emailSent?: boolean;
    emailError?: string;
  }> {
    if (!isFirebaseConfigured() || !firebaseAuth?.currentUser) {
      return {
        ok: false,
        message: 'Sessão administrativa expirada. Faça login novamente.',
      };
    }
    const idToken = await firebaseAuth.currentUser.getIdToken();
    const res = await fetch('/api/admin/create-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as {
      ok: boolean;
      message?: string;
      student?: StudentRecord;
      setupLink?: string;
      emailSent?: boolean;
      emailError?: string;
    };
    return data;
  },
};
