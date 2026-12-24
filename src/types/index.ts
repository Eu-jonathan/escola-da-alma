export type UserRole = 'student' | 'admin';

export type NavTab = 'inicio' | 'cursos' | 'livros' | 'exercicios' | 'perfil' | 'admin';

export type AccessPlanType = 'Mensal' | 'Anual' | 'Vitalício';

export type StudentAccessStatus = 'active' | 'paused';

export type ThemeMode = 'light' | 'dark' | 'floral';

export interface UserSession {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  theme?: ThemeMode;
  joinedAt: string;
  bio?: string;
  planType?: AccessPlanType;
  expiresAtLabel?: string;
  status?: StudentAccessStatus;
  unlockedCourseIds?: string[];
  unlockedBookIds?: string[];
  allBooksUnlocked?: boolean;
}

export interface CourseCategory {
  id: string;
  name: string;
  order: number;
  description?: string;
}

export interface SupportMaterial {
  id: string;
  title: string;
  type: 'pdf' | 'worksheet' | 'audio';
  sizeLabel: string;
  description: string;
  contentPreview: string;
  fileUrl?: string;
}

/**
 * Aula completa armazenada na subcoleção privada `courses/{courseId}/lessons/{lessonId}`.
 * Leitura protegida pelo Firestore Rules: apenas Admin ou aluna ativa com o curso em `unlockedCourseIds`.
 */
export interface CourseLesson {
  id: string;
  courseId: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  title: string;
  duration: string;
  videoUrl: string;
  summary: string;
  gentleNote?: string;
  materials: SupportMaterial[];
}

/**
 * Estrutura pública resumida de módulos/aulas (sem links de vídeo ou materiais privados)
 * exibida na vitrine de `courses/{courseId}`.
 */
export interface CourseModuleSummary {
  id: string;
  title: string;
  subtitle?: string;
  lessonCount: number;
  lessonIds: string[];
}

/**
 * Metadados públicos de vitrine armazenados em `courses/{courseId}`.
 * Qualquer usuária autenticada pode ver a capa, descrição e categoria.
 */
export interface Course {
  id: string;
  title: string;
  subtitle: string;
  categoryId: string;
  description: string;
  coverUrl: string;
  coverFileName?: string;
  instructor: string;
  gentleBadge?: string;
  lessonCount: number;
  modules: CourseModuleSummary[];
  createdAtMs?: number;
}

export type BookCoverTheme =
  | 'river-path'
  | 'botanical-bloom'
  | 'sun-arch'
  | 'lotus-sanctuary'
  | 'custom';

export interface BookChapter {
  id: string;
  title: string;
  readingTime: string;
  paragraphs: string[];
  reflectionPrompt?: string;
}

export interface DigitalBook {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  pages: number;
  category: string;
  synopsis: string;
  coverTheme: BookCoverTheme;
  coverUrl?: string;
  coverFileName?: string;
  fileUrl?: string;
  pdfFileName?: string;
  chapters: BookChapter[];
  createdAtMs?: number;
}

export interface TccField {
  id: string;
  label: string;
  placeholder: string;
  helperText?: string;
  multiline?: boolean;
}

export interface TccExerciseTemplate {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  estimatedTime: string;
  introduction: string;
  tccPrinciple: string;
  fields: TccField[];
}

export interface TccJournalEntry {
  id: string;
  exerciseId: string;
  exerciseTitle: string;
  createdAt: string;
  moodTag: string;
  answers: Record<string, string>;
}

export interface StudentProgressState {
  completedLessonIds: string[];
  favoriteCourseIds: string[];
  favoriteBookIds: string[];
  lastWatched: {
    courseId: string;
    moduleId: string;
    lessonId: string;
    partialOffset?: number;
  };
  bookBookmarks: Record<string, number>;
}

/**
 * Anotação / expressão emocional livre da aluna.
 */
export interface StudentFreeNote {
  id: string;
  studentId: string;
  studentName: string;
  feeling: string;
  text: string;
  createdAt: string;
  createdAtMs?: number;
  reviewedByPsychologist?: boolean;
}

/**
 * Reflexão do Dia publicada pela Dra. Fernanda Machado para todas as alunas.
 */
export interface DailyReflection {
  title: string;
  message: string;
  updatedAt: string;
  author: string;
}

export type NotificationAudience = 'students' | 'admin';

export type NotificationCategory =
  | 'reflexao'
  | 'curso'
  | 'livro'
  | 'ocorrencia_aluna';

export interface AppNotification {
  id: string;
  audience: NotificationAudience;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  createdAtMs?: number;
  targetCourseId?: string;
  targetBookId?: string;
  studentName?: string;
  readByIds: string[];
}

/**
 * Cadastro da aluna no Firestore (`students/{uid}`), onde `id` é o UID real do Firebase Auth.
 */
export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  theme?: ThemeMode;
  status: StudentAccessStatus;
  planType: AccessPlanType;
  unlockedCourseIds: string[];
  unlockedBookIds: string[];
  allBooksUnlocked: boolean;
  joinedAt: string;
  lastAccess: string;
  progressPercent: number;
  expiresAtIso?: string;
  expiresAtLabel?: string;
  createdAtMs?: number;
}
