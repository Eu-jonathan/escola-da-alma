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
} from '../types';

export const STORAGE_KEYS = {
  COURSES: 'escola_alma_courses_v1',
  BOOKS: 'escola_alma_books_v1',
  PROGRESS: 'escola_alma_progress_v2',
  JOURNAL: 'escola_alma_journal_v1',
  STUDENTS: 'escola_alma_students_v3',
  FREE_NOTES: 'escola_alma_free_notes_v1',
  DAILY_REFLECTION: 'escola_alma_daily_reflection_v1',
  NOTIFICATIONS: 'escola_alma_notifications_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('Não foi possível salvar no armazenamento local:', err);
  }
}

export const dataService = {
  getCourses(): Course[] {
    return readStorage<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
  },

  saveCourses(courses: Course[]): void {
    writeStorage(STORAGE_KEYS.COURSES, courses);
  },

  getBooks(): DigitalBook[] {
    return readStorage<DigitalBook[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
  },

  saveBooks(books: DigitalBook[]): void {
    writeStorage(STORAGE_KEYS.BOOKS, books);
  },

  getProgress(): StudentProgressState {
    return readStorage<StudentProgressState>(STORAGE_KEYS.PROGRESS, INITIAL_PROGRESS);
  },

  saveProgress(progress: StudentProgressState): void {
    writeStorage(STORAGE_KEYS.PROGRESS, progress);
  },

  getJournalEntries(): TccJournalEntry[] {
    return readStorage<TccJournalEntry[]>(
      STORAGE_KEYS.JOURNAL,
      INITIAL_JOURNAL_ENTRIES
    );
  },

  saveJournalEntries(entries: TccJournalEntry[]): void {
    writeStorage(STORAGE_KEYS.JOURNAL, entries);
  },

  getStudents(): StudentRecord[] {
    return readStorage<StudentRecord[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
  },

  saveStudents(students: StudentRecord[]): void {
    writeStorage(STORAGE_KEYS.STUDENTS, students);
  },

  getFreeNotes(): StudentFreeNote[] {
    return readStorage<StudentFreeNote[]>(
      STORAGE_KEYS.FREE_NOTES,
      INITIAL_FREE_NOTES
    );
  },

  saveFreeNotes(notes: StudentFreeNote[]): void {
    writeStorage(STORAGE_KEYS.FREE_NOTES, notes);
  },

  getDailyReflection(): DailyReflection {
    return readStorage<DailyReflection>(
      STORAGE_KEYS.DAILY_REFLECTION,
      INITIAL_DAILY_REFLECTION
    );
  },

  saveDailyReflection(reflection: DailyReflection): void {
    writeStorage(STORAGE_KEYS.DAILY_REFLECTION, reflection);
  },

  getNotifications(): AppNotification[] {
    return readStorage<AppNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_NOTIFICATIONS
    );
  },

  saveNotifications(notifications: AppNotification[]): void {
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  },

  resetDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  },
};
