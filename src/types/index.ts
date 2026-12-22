export type UserRole = 'student' | 'admin';

export type NavTab = 'inicio' | 'cursos' | 'livros' | 'exercicios' | 'perfil' | 'admin';

export type AccessPlanType = 'Mensal' | 'Anual' | 'Vitalício';

export type StudentAccessStatus = 'Ativo' | 'Pausado';

export interface UserSession {
  id: string;
  name: string;
  firstName: string;
  email?: string;
  role: UserRole;
  avatarUrl?: string;
  joinedAt: string;
  bio?: string;
  planType?: AccessPlanType;
  expiresAtLabel?: string;
  accessCode?: string;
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

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  videoSource?: 'device' | 'external';
  videoFileName?: string;
  summary: string;
  gentleNote?: string;
  materials: SupportMaterial[];
}

export interface CourseModule {
  id: string;
  title: string;
  subtitle?: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: 'Traumas & Cura' | 'Autoestima & TCC' | 'Timidez & Voz' | 'Limites & Vínculos';
  description: string;
  coverUrl: string;
  coverFileName?: string;
  instructor: string;
  gentleBadge?: string;
  modules: CourseModule[];
}

export type BookCoverTheme = 'river-path' | 'botanical-bloom' | 'sun-arch' | 'lotus-sanctuary' | 'custom';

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
 * Pode ser escrita a qualquer momento na página principal ou no caderno livre,
 * e aparece imediatamente para a psicóloga como ocorrência ("Fulana anotou que...").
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
 * Cadastro minimalista (privacidade por padrão):
 * Apenas Nome, Data de Nascimento (para confirmação no 1º acesso),
 * Código de Acesso, Token do Link e Plano (Vitalício / Mensal / Anual).
 */
export interface StudentRecord {
  id: string;
  name: string;
  birthDate: string; // Formato DD/MM/AAAA
  accessCode: string; // Ex.: ALMA-7K9P-2X4M
  inviteToken: string; // Token para link de 1º acesso (?convite=...)
  firstAccessConfirmed: boolean;
  activatedAt?: string;
  termsAcceptedAt?: string;
  joinedAt: string;
  lastAccess: string;
  progressPercent: number;
  status: StudentAccessStatus;
  planType: AccessPlanType;
  expiresAtIso?: string;
  expiresAtLabel?: string;
  createdAtMs?: number;
}
