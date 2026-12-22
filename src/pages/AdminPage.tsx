import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  FileUp,
  Film,
  FolderKanban,
  HeartHandshake,
  ImagePlus,
  KeyRound,
  Link2,
  MessageSquareHeart,
  PauseCircle,
  PlayCircle,
  Plus,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BookCoverArt } from '../components/brand/BookCoverArt';
import { ResolvedImage } from '../components/common/ResolvedImage';
import { useApp } from '../context/AppContext';
import { toYoutubeNoCookieEmbed } from '../services/authService';
import { dataService } from '../services/dataService';
import { mediaStorageService } from '../services/mediaStorageService';
import {
  AccessPlanType,
  BookCoverTheme,
  Course,
  CourseCategory,
  CourseLesson,
  CourseModuleSummary,
  DigitalBook,
  StudentRecord,
} from '../types';

interface EditableLesson {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  summary: string;
  gentleNote?: string;
}

interface EditableModule {
  id: string;
  title: string;
  subtitle?: string;
  lessons: EditableLesson[];
}

export const AdminPage: React.FC = () => {
  const {
    categories,
    courses,
    books,
    students,
    freeNotes,
    dailyReflection,
    toggleFreeNoteReviewed,
    updateDailyReflection,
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
  } = useApp();

  const [section, setSection] = useState<
    'acompanhamento' | 'alunas' | 'categorias' | 'cursos' | 'livros'
  >('acompanhamento');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Reflexão do Dia
  const [reflectionTitle, setReflectionTitle] = useState(
    dailyReflection.title || 'Reflexão do Dia'
  );
  const [reflectionMessage, setReflectionMessage] = useState(
    dailyReflection.message || ''
  );
  const [selectedStudentOccurrenceFilter, setSelectedStudentOccurrenceFilter] =
    useState<string>('todas');

  // Categorias
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CourseCategory | null>(
    null
  );
  const [catName, setCatName] = useState('');
  const [catOrder, setCatOrder] = useState(1);
  const [catDescription, setCatDescription] = useState('');

  // Cursos
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [loadingCourseEdit, setLoadingCourseEdit] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategoryId, setCourseCategoryId] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseCoverUrl, setCourseCoverUrl] = useState('');
  const [courseCoverFileName, setCourseCoverFileName] = useState('');
  const [courseBadge, setCourseBadge] = useState('');
  const [courseModules, setCourseModules] = useState<EditableModule[]>([]);

  // Livros
  const [editingBook, setEditingBook] = useState<DigitalBook | null>(null);
  const [showBookForm, setShowBookForm] = useState(false);
  const [bookTitle, setBookTitle] = useState('');
  const [bookSubtitle, setBookSubtitle] = useState('');
  const [bookCategory, setBookCategory] = useState('Guia Prático • TCC');
  const [bookPages, setBookPages] = useState(110);
  const [bookSynopsis, setBookSynopsis] = useState('');
  const [bookTheme, setBookTheme] = useState<BookCoverTheme>('river-path');
  const [bookCoverUrl, setBookCoverUrl] = useState('');
  const [bookCoverFileName, setBookCoverFileName] = useState('');
  const [bookFileUrl, setBookFileUrl] = useState('');
  const [bookPdfFileName, setBookPdfFileName] = useState('');
  const [bookChapterText, setBookChapterText] = useState('');

  // Alunas (novo cadastro via /api/admin/create-student)
  const [studentQuery, setStudentQuery] = useState('');
  const [showNewStudentForm, setShowNewStudentForm] = useState(false);
  const [creatingStudent, setCreatingStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentPlan, setNewStudentPlan] = useState<AccessPlanType>('Vitalício');
  const [newStudentCourseIds, setNewStudentCourseIds] = useState<string[]>([]);
  const [newStudentAllBooks, setNewStudentAllBooks] = useState(true);
  const [newStudentBookIds, setNewStudentBookIds] = useState<string[]>([]);
  const [createdInviteCard, setCreatedInviteCard] = useState<{
    student: StudentRecord;
    setupLink: string;
    emailSent: boolean;
    emailError?: string;
  } | null>(null);

  // Modal de edição de permissões (cursos e livros liberados)
  const [editingPermsStudent, setEditingPermsStudent] =
    useState<StudentRecord | null>(null);
  const [permsCourseIds, setPermsCourseIds] = useState<string[]>([]);
  const [permsAllBooks, setPermsAllBooks] = useState(false);
  const [permsBookIds, setPermsBookIds] = useState<string[]>([]);
  const [savingPerms, setSavingPerms] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categories]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copiado!`);
    } catch {
      showToast(`Copie manualmente: ${text}`);
    }
  };

  const toggleIdInList = (list: string[], id: string): string[] =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const handlePublishReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionMessage.trim()) return;
    updateDailyReflection(reflectionTitle, reflectionMessage);
    showToast('Reflexão do Dia publicada com sucesso!');
  };

  // --- UPLOADS VERCEL BLOB ---
  const handleCourseCoverUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('course-cover');
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'covers');
      setCourseCoverUrl(uploaded.uri);
      setCourseCoverFileName(`${uploaded.fileName} (${uploaded.sizeLabel})`);
      showToast('Imagem de capa enviada para o Vercel Blob.');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erro ao enviar imagem de capa.'
      );
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBookCoverUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('book-cover');
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'covers');
      setBookCoverUrl(uploaded.uri);
      setBookCoverFileName(`${uploaded.fileName} (${uploaded.sizeLabel})`);
      setBookTheme('custom');
      showToast('Capa do livro enviada com sucesso.');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erro ao enviar capa do livro.'
      );
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBookPdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('book-pdf');
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'books');
      setBookFileUrl(uploaded.uri);
      setBookPdfFileName(`${uploaded.fileName} (${uploaded.sizeLabel})`);
      showToast(`PDF "${uploaded.fileName}" enviado com sucesso!`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erro ao enviar arquivo PDF.'
      );
    } finally {
      setUploadingKey(null);
    }
  };

  // --- CATEGORIAS ---
  const openNewCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCatOrder(categories.length + 1);
    setCatDescription('');
    setShowCategoryForm(true);
  };

  const openEditCategory = (cat: CourseCategory) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatOrder(cat.order);
    setCatDescription(cat.description ?? '');
    setShowCategoryForm(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const payload: CourseCategory = {
      id:
        editingCategory?.id ??
        `cat-${catName
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}-${Date.now().toString(36).slice(-4)}`,
      name: catName.trim(),
      order: Number(catOrder) || 1,
      description: catDescription.trim() || undefined,
    };
    await upsertCategory(payload);
    setShowCategoryForm(false);
    showToast(
      editingCategory ? 'Categoria atualizada!' : 'Nova categoria criada!'
    );
  };

  // --- CURSOS (VITRINE + SUBCOLEÇÃO PRIVADA LESSONS) ---
  const openNewCourse = () => {
    setEditingCourse(null);
    setCourseTitle('');
    setCourseCategoryId(categories[0]?.id ?? '');
    setCourseDescription('');
    setCourseCoverUrl('');
    setCourseCoverFileName('');
    setCourseBadge('No seu tempo: conteúdo recém-publicado');
    setCourseModules([
      {
        id: `mod-${Date.now()}`,
        title: 'Módulo 1 — Primeiros Passos',
        lessons: [
          {
            id: `aula-${Date.now()}-1`,
            title: 'Aula 1 — Boas-vindas',
            duration: '15 min',
            videoUrl: '',
            summary: 'Introdução acolhedora a este curso.',
          },
        ],
      },
    ]);
    setShowCourseForm(true);
  };

  const openEditCourse = async (course: Course) => {
    setEditingCourse(course);
    setCourseTitle(course.title);
    setCourseCategoryId(course.categoryId || categories[0]?.id || '');
    setCourseDescription(course.description);
    setCourseCoverUrl(course.coverUrl);
    setCourseCoverFileName(course.coverFileName ?? '');
    setCourseBadge(course.gentleBadge ?? '');
    setShowCourseForm(true);
    setLoadingCourseEdit(true);

    try {
      const existingLessons = await dataService.fetchCourseLessons(course.id);
      if (existingLessons.length > 0) {
        const modMap = new Map<string, EditableModule>();
        existingLessons.forEach((l) => {
          const entry: EditableLesson = {
            id: l.id,
            title: l.title,
            duration: l.duration,
            videoUrl: l.videoUrl,
            summary: l.summary,
            gentleNote: l.gentleNote,
          };
          const mod = modMap.get(l.moduleId);
          if (mod) {
            mod.lessons.push(entry);
          } else {
            modMap.set(l.moduleId, {
              id: l.moduleId,
              title: l.moduleTitle,
              lessons: [entry],
            });
          }
        });
        setCourseModules(Array.from(modMap.values()));
      } else {
        setCourseModules(
          course.modules.map((m) => ({
            id: m.id,
            title: m.title,
            subtitle: m.subtitle,
            lessons: [],
          }))
        );
      }
    } finally {
      setLoadingCourseEdit(false);
    }
  };

  const handleAddModule = () => {
    setCourseModules((prev) => [
      ...prev,
      {
        id: `mod-${Date.now()}`,
        title: `Módulo ${prev.length + 1} — Novo Módulo`,
        lessons: [
          {
            id: `aula-${Date.now()}`,
            title: 'Nova Aula',
            duration: '15 min',
            videoUrl: '',
            summary: '',
          },
        ],
      },
    ]);
  };

  const handleAddLessonToModule = (moduleId: string) => {
    setCourseModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: [
                ...m.lessons,
                {
                  id: `aula-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  title: `Aula ${m.lessons.length + 1} — Novo tema`,
                  duration: '15 min',
                  videoUrl: '',
                  summary: '',
                },
              ],
            }
          : m
      )
    );
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    setSavingCourse(true);

    try {
      const courseId = editingCourse?.id ?? `curso-${Date.now()}`;
      const flatLessons: CourseLesson[] = [];
      let order = 0;

      const modulesSummary: CourseModuleSummary[] = courseModules.map((m) => {
        const lessonIds: string[] = [];
        m.lessons.forEach((l) => {
          order += 1;
          lessonIds.push(l.id);
          flatLessons.push({
            id: l.id,
            courseId,
            moduleId: m.id,
            moduleTitle: m.title,
            order,
            title: l.title.trim() || `Aula ${order}`,
            duration: l.duration.trim() || '15 min',
            videoUrl: toYoutubeNoCookieEmbed(l.videoUrl),
            summary: l.summary.trim(),
            gentleNote: l.gentleNote,
            materials: [],
          });
        });
        return {
          id: m.id,
          title: m.title,
          subtitle: m.subtitle,
          lessonCount: lessonIds.length,
          lessonIds,
        };
      });

      const coursePayload: Course = {
        id: courseId,
        title: courseTitle.trim(),
        subtitle: courseDescription.trim().slice(0, 120),
        categoryId: courseCategoryId,
        description:
          courseDescription.trim() ||
          'Percurso estruturado com base na Terapia Cognitivo-Comportamental.',
        coverUrl: courseCoverUrl.trim(),
        coverFileName: courseCoverFileName || undefined,
        instructor: 'Dra. Fernanda Machado',
        gentleBadge: courseBadge.trim() || undefined,
        lessonCount: flatLessons.length,
        modules: modulesSummary,
        createdAtMs: editingCourse?.createdAtMs ?? Date.now(),
      };

      await saveCourseWithLessons(coursePayload, flatLessons);
      setShowCourseForm(false);
      showToast(
        editingCourse
          ? 'Curso e aulas atualizados com segurança!'
          : 'Novo curso publicado com sucesso!'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erro ao salvar curso.'
      );
    } finally {
      setSavingCourse(false);
    }
  };

  // --- LIVROS ---
  const openNewBook = () => {
    setEditingBook(null);
    setBookTitle('');
    setBookSubtitle('');
    setBookCategory('Guia Prático • TCC');
    setBookPages(110);
    setBookSynopsis('');
    setBookTheme('botanical-bloom');
    setBookCoverUrl('');
    setBookCoverFileName('');
    setBookFileUrl('');
    setBookPdfFileName('');
    setBookChapterText('');
    setShowBookForm(true);
  };

  const openEditBook = (book: DigitalBook) => {
    setEditingBook(book);
    setBookTitle(book.title);
    setBookSubtitle(book.subtitle);
    setBookCategory(book.category);
    setBookPages(book.pages);
    setBookSynopsis(book.synopsis);
    setBookTheme(book.coverTheme);
    setBookCoverUrl(book.coverUrl ?? '');
    setBookCoverFileName(book.coverFileName ?? '');
    setBookFileUrl(book.fileUrl ?? '');
    setBookPdfFileName(book.pdfFileName ?? '');
    setBookChapterText(book.chapters[0]?.paragraphs.join('\n\n') ?? '');
    setShowBookForm(true);
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;

    const paragraphs = bookChapterText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const payload: DigitalBook = {
      id: editingBook?.id ?? `livro-${Date.now()}`,
      title: bookTitle.trim(),
      subtitle:
        bookSubtitle.trim() ||
        'Leitura terapêutica e acolhedora • Método Fernanda Machado',
      author: 'Dra. Fernanda Machado',
      pages: Number(bookPages) || 96,
      category: bookCategory.trim() || 'Psicologia & TCC',
      synopsis:
        bookSynopsis.trim() ||
        'Obra digital voltada ao fortalecimento emocional e autoconhecimento feminino.',
      coverTheme: bookCoverUrl.trim() ? 'custom' : bookTheme,
      coverUrl: bookCoverUrl.trim() || undefined,
      coverFileName: bookCoverFileName || undefined,
      fileUrl: bookFileUrl.trim() || undefined,
      pdfFileName: bookPdfFileName || undefined,
      createdAtMs: editingBook?.createdAtMs ?? Date.now(),
      chapters:
        editingBook?.chapters?.length && paragraphs.length === 0
          ? editingBook.chapters
          : paragraphs.length > 0
          ? [
              {
                id: `cap-${Date.now()}`,
                title: 'Capítulo 1 • Leitura de Acolhimento',
                readingTime: '5 min de leitura',
                paragraphs,
              },
            ]
          : [],
    };

    await upsertBook(payload);
    setShowBookForm(false);
    showToast(
      editingBook
        ? 'Livro digital atualizado na biblioteca.'
        : 'Novo livro publicado na Biblioteca!'
    );
  };

  // --- ALUNAS ---
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentEmail.trim()) return;

    setCreatingStudent(true);
    try {
      const res = await createStudent({
        name: newStudentName.trim(),
        email: newStudentEmail.trim().toLowerCase(),
        planType: newStudentPlan,
        unlockedCourseIds: newStudentCourseIds,
        unlockedBookIds: newStudentBookIds,
        allBooksUnlocked: newStudentAllBooks,
      });

      if (!res.ok || !res.student || !res.setupLink) {
        showToast(res.message || 'Não foi possível cadastrar a aluna.');
        return;
      }

      setCreatedInviteCard({
        student: res.student,
        setupLink: res.setupLink,
        emailSent: Boolean(res.emailSent),
        emailError: res.emailError,
      });
      setShowNewStudentForm(false);
      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentCourseIds([]);
      setNewStudentBookIds([]);
      setNewStudentAllBooks(true);
      showToast(
        res.emailSent
          ? `Aluna cadastrada e convite enviado para ${res.student.email}!`
          : `Aluna cadastrada! Copie o link de 1º acesso abaixo.`
      );
    } finally {
      setCreatingStudent(false);
    }
  };

  const openEditPermissions = (student: StudentRecord) => {
    setEditingPermsStudent(student);
    setPermsCourseIds(student.unlockedCourseIds ?? []);
    setPermsAllBooks(Boolean(student.allBooksUnlocked));
    setPermsBookIds(student.unlockedBookIds ?? []);
  };

  const handleSavePermissions = async () => {
    if (!editingPermsStudent) return;
    setSavingPerms(true);
    try {
      await updateStudentPermissions(editingPermsStudent.id, {
        unlockedCourseIds: permsCourseIds,
        unlockedBookIds: permsBookIds,
        allBooksUnlocked: permsAllBooks,
      });
      setEditingPermsStudent(null);
      showToast(`Acessos de ${editingPermsStudent.name} atualizados!`);
    } finally {
      setSavingPerms(false);
    }
  };

  const buildWhatsappSetupMessage = (student: StudentRecord, link: string) =>
    `Olá, ${student.name}! Seu acesso à Escola da Alma — Método Fernanda Machado já está liberado.\n\nE-mail de acesso: ${student.email}\nCrie sua senha pessoal neste link seguro:\n${link}`;

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(studentQuery.toLowerCase())
  );

  const filteredOccurrences = freeNotes.filter((note) =>
    selectedStudentOccurrenceFilter === 'todas'
      ? true
      : note.studentName === selectedStudentOccurrenceFilter
  );

  const uniqueStudentNamesInNotes = Array.from(
    new Set(freeNotes.map((n) => n.studentName))
  );

  const activeStudentsCount = students.filter((s) => s.status === 'active').length;
  const unreadOccurrencesCount = freeNotes.filter(
    (n) => !n.reviewedByPsychologist
  ).length;

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <header className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
            Espaço da Psicóloga • Dra. Fernanda Machado
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium mt-1">
            Acompanhamento Clínico &amp; Curadoria
          </h1>
          <p className="text-xs sm:text-sm text-graphite-muted mt-1">
            Gerencie alunas, permissões por curso, categorias, livros e acompanhe a evolução emocional.
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-xs shrink-0">
          <div className="px-3.5 py-2 rounded-editorial bg-linen border border-sand text-center">
            <span className="block font-serif text-lg font-semibold text-terracotta">
              {freeNotes.length}
            </span>
            <span className="text-graphite-muted">Ocorrências</span>
          </div>
          <div className="px-3.5 py-2 rounded-editorial bg-linen border border-sand text-center">
            <span className="block font-serif text-lg font-semibold text-sage">
              {activeStudentsCount}
            </span>
            <span className="text-graphite-muted">Alunas ativas</span>
          </div>
          <div className="px-3.5 py-2 rounded-editorial bg-linen border border-sand text-center">
            <span className="block font-serif text-lg font-semibold text-graphite">
              {courses.length} / {books.length}
            </span>
            <span className="text-graphite-muted">Cursos / Livros</span>
          </div>
        </div>
      </header>

      {feedback && (
        <div className="p-3.5 rounded-editorial bg-sage text-linen text-xs sm:text-sm font-medium flex items-center gap-2 shadow-soft">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Abas */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setSection('acompanhamento')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            section === 'acompanhamento'
              ? 'bg-sage text-linen shadow-sm'
              : 'bg-white text-graphite-muted border border-sand hover:bg-sand/50'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Ocorrências &amp; Reflexão</span>
          {unreadOccurrencesCount > 0 && (
            <span className="px-1.5 rounded-full bg-terracotta text-white text-[10.5px] font-bold">
              {unreadOccurrencesCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setSection('alunas')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            section === 'alunas'
              ? 'bg-sage text-linen shadow-sm'
              : 'bg-white text-graphite-muted border border-sand hover:bg-sand/50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Alunas ({students.length})</span>
        </button>

        <button
          onClick={() => setSection('categorias')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            section === 'categorias'
              ? 'bg-sage text-linen shadow-sm'
              : 'bg-white text-graphite-muted border border-sand hover:bg-sand/50'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          <span>Categorias ({categories.length})</span>
        </button>

        <button
          onClick={() => setSection('cursos')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            section === 'cursos'
              ? 'bg-sage text-linen shadow-sm'
              : 'bg-white text-graphite-muted border border-sand hover:bg-sand/50'
          }`}
        >
          <Film className="w-4 h-4" />
          <span>Cursos ({courses.length})</span>
        </button>

        <button
          onClick={() => setSection('livros')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            section === 'livros'
              ? 'bg-sage text-linen shadow-sm'
              : 'bg-white text-graphite-muted border border-sand hover:bg-sand/50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Livros ({books.length})</span>
        </button>
      </div>

      {/* ABA 1: OCORRÊNCIAS & REFLEXÃO */}
      {section === 'acompanhamento' && (
        <div className="space-y-7">
          <section className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                  <span>Mensagem na Página Principal</span>
                </div>
                <h2 className="font-serif text-xl text-graphite font-medium mt-0.5">
                  Reflexão do Dia
                </h2>
              </div>
              <Quote className="w-7 h-7 text-terracotta/40 shrink-0 hidden sm:block" />
            </div>

            <form onSubmit={handlePublishReflection} className="space-y-3.5">
              <input
                type="text"
                value={reflectionTitle}
                onChange={(e) => setReflectionTitle(e.target.value)}
                placeholder="Ex.: Reflexão do Dia • Para lembrar com carinho"
                className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage"
              />
              <textarea
                required
                rows={3}
                value={reflectionMessage}
                onChange={(e) => setReflectionMessage(e.target.value)}
                placeholder="Escreva aqui sua palavra de acolhimento do dia..."
                className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage leading-relaxed"
              />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-graphite-soft">
                  {dailyReflection.updatedAt
                    ? `Última atualização: ${dailyReflection.updatedAt}`
                    : 'Nenhuma reflexão publicada ainda.'}
                </span>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shadow-sm"
                >
                  Publicar Reflexão do Dia
                </button>
              </div>
            </form>
          </section>

          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-serif text-xl text-graphite font-medium">
                Ocorrências das Alunas ({filteredOccurrences.length})
              </h2>
              <select
                value={selectedStudentOccurrenceFilter}
                onChange={(e) =>
                  setSelectedStudentOccurrenceFilter(e.target.value)
                }
                className="px-3.5 py-2 rounded-editorial bg-white border border-sand text-xs font-medium text-graphite"
              >
                <option value="todas">Todas as alunas ({freeNotes.length})</option>
                {uniqueStudentNamesInNotes.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {filteredOccurrences.length === 0 ? (
              <div className="bg-white rounded-card border border-sand p-8 text-center text-sm text-graphite-muted">
                Ainda não há anotações registradas pelas alunas.
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredOccurrences.map((note) => (
                  <article
                    key={note.id}
                    className={`rounded-card border p-5 shadow-soft space-y-3 ${
                      note.reviewedByPsychologist
                        ? 'bg-white border-sand'
                        : 'bg-[#FFFDF9] border-terracotta/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {!note.reviewedByPsychologist && (
                          <span className="w-2.5 h-2.5 rounded-full bg-terracotta" />
                        )}
                        <h3 className="text-sm sm:text-base text-graphite">
                          <strong className="font-semibold text-sage">
                            {note.studentName}
                          </strong>{' '}
                          <span className="text-graphite-muted">anotou que:</span>
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-terracotta-soft/75 text-terracotta-dark text-[11px] font-medium">
                          {note.feeling}
                        </span>
                      </div>
                      <span className="text-xs text-graphite-soft">
                        {note.createdAt}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-editorial bg-linen border border-sand/80 text-sm text-graphite leading-relaxed whitespace-pre-line">
                      “{note.text}”
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleFreeNoteReviewed(note.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          note.reviewedByPsychologist
                            ? 'bg-sage-soft text-sage'
                            : 'bg-linen hover:bg-sage hover:text-linen text-graphite-muted border border-sand'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {note.reviewedByPsychologist
                            ? 'Acompanhado'
                            : 'Marcar como acompanhado'}
                        </span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ABA 2: ALUNAS (CADASTRO POR E-MAIL + PERMISSÕES POR CURSO/LIVRO) */}
      {section === 'alunas' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-graphite-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Buscar por nome ou e-mail..."
                className="w-full pl-9 pr-3 py-2.5 rounded-editorial bg-white border border-sand text-xs sm:text-sm focus:outline-none focus:border-sage"
              />
            </div>

            <button
              onClick={() => {
                setCreatedInviteCard(null);
                setShowNewStudentForm((v) => !v);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shrink-0 shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nova Aluna (E-mail)</span>
            </button>
          </div>

          {showNewStudentForm && (
            <form
              onSubmit={handleCreateStudent}
              className="bg-white rounded-card border-2 border-terracotta/35 p-5 sm:p-6 shadow-warm space-y-5"
            >
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <div>
                  <h3 className="font-serif text-lg text-graphite font-medium">
                    Cadastrar Nova Aluna
                  </h3>
                  <p className="text-xs text-graphite-muted mt-0.5">
                    A conta é criada no Firebase Auth e um link seguro de criação de senha é gerado (e enviado por e-mail se o Resend estiver ativo).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewStudentForm(false)}
                  className="p-1 text-graphite-soft hover:text-graphite"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Nome completo *
                  </label>
                  <input
                    required
                    type="text"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Ex.: Juliana Prado"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    E-mail *
                  </label>
                  <input
                    required
                    type="email"
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                    placeholder="juliana@exemplo.com"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Plano *
                  </label>
                  <select
                    value={newStudentPlan}
                    onChange={(e) =>
                      setNewStudentPlan(e.target.value as AccessPlanType)
                    }
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm font-medium text-sage"
                  >
                    <option value="Vitalício">Vitalício</option>
                    <option value="Mensal">Mensal (30 dias)</option>
                    <option value="Anual">Anual (12 meses)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-editorial bg-linen border border-sand space-y-2.5">
                  <p className="text-xs font-semibold text-graphite">
                    Cursos liberados
                  </p>
                  {courses.length === 0 ? (
                    <p className="text-xs text-graphite-soft">
                      Nenhum curso cadastrado ainda.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {courses.map((course) => (
                        <label
                          key={course.id}
                          className="flex items-center gap-2 text-xs text-graphite cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={newStudentCourseIds.includes(course.id)}
                            onChange={() =>
                              setNewStudentCourseIds((prev) =>
                                toggleIdInList(prev, course.id)
                              )
                            }
                            className="accent-sage"
                          />
                          <span className="line-clamp-1">{course.title}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-editorial bg-linen border border-sand space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-graphite">
                      Livros digitais liberados
                    </p>
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-sage cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newStudentAllBooks}
                        onChange={(e) => setNewStudentAllBooks(e.target.checked)}
                        className="accent-sage"
                      />
                      Liberar todos
                    </label>
                  </div>
                  {!newStudentAllBooks && (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {books.length === 0 ? (
                        <p className="text-xs text-graphite-soft">
                          Nenhum livro cadastrado ainda.
                        </p>
                      ) : (
                        books.map((book) => (
                          <label
                            key={book.id}
                            className="flex items-center gap-2 text-xs text-graphite cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={newStudentBookIds.includes(book.id)}
                              onChange={() =>
                                setNewStudentBookIds((prev) =>
                                  toggleIdInList(prev, book.id)
                                )
                              }
                              className="accent-sage"
                            />
                            <span className="line-clamp-1">{book.title}</span>
                          </label>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewStudentForm(false)}
                  className="px-4 py-2.5 rounded-editorial bg-linen border border-sand text-xs sm:text-sm text-graphite-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creatingStudent}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-60 text-linen text-xs sm:text-sm font-medium"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {creatingStudent
                      ? 'Criando acesso...'
                      : 'Criar Aluna e Gerar Convite'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {createdInviteCard && (
            <div className="bg-gradient-to-br from-[#F3E4DB] via-[#FAF7F2] to-[#E7EFEA] rounded-card border-2 border-sage/40 p-5 sm:p-6 shadow-warm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage">
                    <CheckCircle2 className="w-4 h-4" />
                    Acesso criado para {createdInviteCard.student.name}
                  </span>
                  <p className="text-xs text-graphite-muted mt-0.5">
                    {createdInviteCard.emailSent
                      ? `E-mail de boas-vindas enviado com sucesso para ${createdInviteCard.student.email}!`
                      : `Convite pronto para envio manual (e-mail automático não enviado${
                          createdInviteCard.emailError
                            ? `: ${createdInviteCard.emailError}`
                            : ' — configure RESEND_API_KEY na Vercel'
                        }).`}
                  </p>
                </div>
                <button
                  onClick={() => setCreatedInviteCard(null)}
                  className="p-1 text-graphite-soft hover:text-graphite"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-editorial bg-white border border-sand flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="block text-[10.5px] uppercase tracking-wider text-graphite-soft">
                    Link de 1º Acesso (criação de senha)
                  </span>
                  <p className="text-xs text-graphite truncate font-mono mt-0.5">
                    {createdInviteCard.setupLink}
                  </p>
                </div>
                <button
                  onClick={() =>
                    copyToClipboard(
                      createdInviteCard.setupLink,
                      'Link de 1º acesso'
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-terracotta-soft text-terracotta-dark text-xs font-semibold hover:bg-terracotta hover:text-white inline-flex items-center gap-1 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar link</span>
                </button>
              </div>

              <button
                onClick={() =>
                  copyToClipboard(
                    buildWhatsappSetupMessage(
                      createdInviteCard.student,
                      createdInviteCard.setupLink
                    ),
                    'Mensagem para WhatsApp'
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sage text-linen text-xs font-medium hover:bg-sage-dark"
              >
                <MessageSquareHeart className="w-4 h-4" />
                <span>Copiar link de 1º acesso (WhatsApp)</span>
              </button>
            </div>
          )}

          {filteredStudents.length === 0 ? (
            <div className="bg-white rounded-card border border-sand p-10 text-center text-sm text-graphite-muted">
              Nenhuma aluna cadastrada ainda. Clique em “Nova Aluna (E-mail)” para liberar o primeiro acesso.
            </div>
          ) : (
            <div className="bg-white rounded-card border border-sand shadow-soft divide-y divide-sand overflow-hidden">
              {filteredStudents.map((student) => {
                const isActive = student.status === 'active';
                const unlockedCount = student.unlockedCourseIds?.length ?? 0;

                return (
                  <div
                    key={student.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-linen/50 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-semibold text-graphite">
                          {student.name}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                            isActive
                              ? 'bg-sage-soft text-sage'
                              : 'bg-sand text-graphite-muted'
                          }`}
                        >
                          {isActive ? 'Ativo' : 'Pausado'}
                        </span>
                      </div>
                      <p className="text-xs text-graphite-muted truncate">
                        {student.email} • {student.expiresAtLabel || `Plano ${student.planType}`}
                      </p>
                      <p className="text-[11px] text-graphite-soft">
                        {unlockedCount} curso{unlockedCount === 1 ? '' : 's'} liberado{unlockedCount === 1 ? '' : 's'} •{' '}
                        {student.allBooksUnlocked
                          ? 'Todos os livros liberados'
                          : `${student.unlockedBookIds?.length ?? 0} livro(s)`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() => openEditPermissions(student)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sage-soft text-sage text-xs font-semibold hover:bg-sage hover:text-linen transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Liberar Cursos / Livros</span>
                      </button>

                      <select
                        value={student.planType}
                        onChange={(e) => {
                          const nextPlan = e.target.value as AccessPlanType;
                          void updateStudentAccess(
                            student.id,
                            student.status,
                            nextPlan
                          );
                          showToast(
                            `Plano de ${student.name} alterado para ${nextPlan}.`
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-linen border border-sand-dark/70 text-xs font-medium text-graphite"
                      >
                        <option value="Vitalício">Vitalício</option>
                        <option value="Mensal">Mensal</option>
                        <option value="Anual">Anual</option>
                      </select>

                      {isActive ? (
                        <button
                          onClick={() => {
                            void updateStudentAccess(
                              student.id,
                              'paused',
                              student.planType
                            );
                            showToast(`Acesso de ${student.name} pausado.`);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-linen border border-sand-dark/60 text-xs font-medium text-graphite-muted"
                        >
                          <PauseCircle className="w-3.5 h-3.5 text-terracotta" />
                          <span>Pausar</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            void updateStudentAccess(
                              student.id,
                              'active',
                              student.planType
                            );
                            showToast(`Acesso de ${student.name} reativado!`);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sage text-linen text-xs font-medium"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Ativar</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          void deleteStudent(student.id);
                          showToast(`Registro de ${student.name} removido.`);
                        }}
                        className="p-1.5 rounded-xl text-graphite-soft hover:text-terracotta"
                        title="Excluir registro da aluna"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ABA 3: CATEGORIAS DINÂMICAS */}
      {section === 'categorias' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-graphite font-medium">
              Categorias da Vitrine (estilo Netflix)
            </h2>
            <button
              onClick={openNewCategory}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Categoria</span>
            </button>
          </div>

          {showCategoryForm && (
            <form
              onSubmit={handleSaveCategory}
              className="bg-white rounded-card border-2 border-terracotta/35 p-5 shadow-warm space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Nome da Categoria *
                  </label>
                  <input
                    required
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Ex.: Autoestima & Autocompaixão"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Ordem
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={catOrder}
                    onChange={(e) => setCatOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Descrição curta (opcional)
                </label>
                <input
                  type="text"
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  placeholder="Aparece abaixo do título da fileira no catálogo"
                  className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryForm(false)}
                  className="px-4 py-2 rounded-editorial bg-linen border border-sand text-xs sm:text-sm text-graphite-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-editorial bg-sage text-linen text-xs sm:text-sm font-medium"
                >
                  Salvar Categoria
                </button>
              </div>
            </form>
          )}

          {categories.length === 0 ? (
            <div className="bg-white rounded-card border border-sand p-10 text-center text-sm text-graphite-muted">
              Nenhuma categoria criada ainda. Crie categorias para organizar os cursos em fileiras horizontais.
            </div>
          ) : (
            <div className="space-y-2.5">
              {categories.map((cat) => {
                const count = courses.filter((c) => c.categoryId === cat.id).length;
                return (
                  <div
                    key={cat.id}
                    className="bg-white rounded-card border border-sand p-4 flex items-center justify-between gap-4 shadow-soft"
                  >
                    <div>
                      <span className="text-[10.5px] uppercase tracking-wider text-sage font-semibold">
                        Ordem {cat.order} • {count} curso{count === 1 ? '' : 's'}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-graphite">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-xs text-graphite-muted mt-0.5">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditCategory(cat)}
                        className="px-3 py-2 rounded-xl bg-linen border border-sand text-xs font-medium text-graphite inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-sage" />
                        Editar
                      </button>
                      <button
                        onClick={() => {
                          void deleteCategory(cat.id);
                          showToast('Categoria removida.');
                        }}
                        className="p-2 rounded-xl text-graphite-soft hover:text-terracotta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ABA 4: CURSOS & VÍDEOS */}
      {section === 'cursos' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-graphite font-medium">
              Cursos &amp; Aulas em Vídeo
            </h2>
            <button
              onClick={openNewCourse}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Curso</span>
            </button>
          </div>

          {showCourseForm && (
            <form
              onSubmit={handleSaveCourse}
              className="bg-white rounded-card border-2 border-terracotta/35 p-5 sm:p-6 shadow-warm space-y-5"
            >
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <h3 className="font-serif text-lg text-graphite font-medium">
                  {editingCourse
                    ? `Editando: ${editingCourse.title}`
                    : 'Cadastrar Novo Curso'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCourseForm(false)}
                  className="p-1.5 rounded-lg text-graphite-soft hover:bg-sand/50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-editorial bg-linen border border-sand flex flex-col sm:flex-row items-center gap-4">
                <div className="w-36 h-24 rounded-xl overflow-hidden bg-sand border border-sand-dark/50 shrink-0">
                  {courseCoverUrl && (
                    <ResolvedImage
                      uri={courseCoverUrl}
                      alt="Prévia da capa"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <p className="text-xs font-semibold text-graphite">
                    Imagem de Capa do Curso (Vercel Blob)
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage hover:bg-sage-dark text-linen text-xs font-medium">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'course-cover'
                          ? 'Enviando capa...'
                          : 'Enviar imagem'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCourseCoverUpload}
                        className="hidden"
                      />
                    </label>
                    {courseCoverFileName && (
                      <span className="text-[11px] text-sage font-medium">
                        ✓ {courseCoverFileName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Título do Curso *
                  </label>
                  <input
                    required
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="Ex.: Reconstruindo a Autoestima na Prática"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Categoria
                  </label>
                  <select
                    value={courseCategoryId}
                    onChange={(e) => setCourseCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  >
                    <option value="">Sem categoria</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Frase suave de acolhimento
                  </label>
                  <input
                    type="text"
                    value={courseBadge}
                    onChange={(e) => setCourseBadge(e.target.value)}
                    placeholder="Ex.: No seu tempo: assista respeitando suas pausas"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Descrição do Curso
                </label>
                <textarea
                  rows={3}
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                />
              </div>

              {loadingCourseEdit ? (
                <p className="text-xs text-graphite-muted">
                  Carregando aulas existentes...
                </p>
              ) : (
                <div className="space-y-4 pt-2 border-t border-sand">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-sage">
                      Módulos &amp; Aulas Privadas (YouTube Não Listado)
                    </span>
                    <button
                      type="button"
                      onClick={handleAddModule}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar Módulo
                    </button>
                  </div>

                  {courseModules.map((mod, mIdx) => (
                    <div
                      key={mod.id}
                      className="p-4 rounded-editorial bg-linen border border-sand space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) =>
                            setCourseModules((prev) =>
                              prev.map((item, idx) =>
                                idx === mIdx
                                  ? { ...item, title: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="flex-1 px-3 py-2 rounded-xl bg-white border border-sand-dark/70 text-xs sm:text-sm font-semibold text-graphite"
                        />
                        {courseModules.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCourseModules((prev) =>
                                prev.filter((_, idx) => idx !== mIdx)
                              )
                            }
                            className="p-2 text-graphite-soft hover:text-terracotta"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-2.5 pl-2 border-l-2 border-terracotta/30">
                        {mod.lessons.map((lesson, lIdx) => (
                          <div
                            key={lesson.id}
                            className="p-3.5 rounded-xl bg-white border border-sand space-y-2"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                              <input
                                type="text"
                                value={lesson.title}
                                onChange={(e) =>
                                  setCourseModules((prev) =>
                                    prev.map((item, idx) =>
                                      idx === mIdx
                                        ? {
                                            ...item,
                                            lessons: item.lessons.map(
                                              (les, li) =>
                                                li === lIdx
                                                  ? {
                                                      ...les,
                                                      title: e.target.value,
                                                    }
                                                  : les
                                            ),
                                          }
                                        : item
                                    )
                                  )
                                }
                                placeholder="Título da aula"
                                className="sm:col-span-8 px-3 py-2 rounded-lg bg-linen border border-sand text-xs font-medium"
                              />
                              <div className="sm:col-span-4 flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={lesson.duration}
                                  onChange={(e) =>
                                    setCourseModules((prev) =>
                                      prev.map((item, idx) =>
                                        idx === mIdx
                                          ? {
                                              ...item,
                                              lessons: item.lessons.map(
                                                (les, li) =>
                                                  li === lIdx
                                                    ? {
                                                        ...les,
                                                        duration: e.target.value,
                                                      }
                                                    : les
                                              ),
                                            }
                                          : item
                                      )
                                    )
                                  }
                                  placeholder="Duração"
                                  className="w-full px-2.5 py-2 rounded-lg bg-linen border border-sand text-xs"
                                />
                                {mod.lessons.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setCourseModules((prev) =>
                                        prev.map((item, idx) =>
                                          idx === mIdx
                                            ? {
                                                ...item,
                                                lessons: item.lessons.filter(
                                                  (_, li) => li !== lIdx
                                                ),
                                              }
                                            : item
                                        )
                                      )
                                    }
                                    className="p-1.5 text-graphite-soft hover:text-terracotta"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Video className="w-3.5 h-3.5 text-terracotta shrink-0" />
                              <input
                                type="url"
                                value={lesson.videoUrl}
                                onChange={(e) =>
                                  setCourseModules((prev) =>
                                    prev.map((item, idx) =>
                                      idx === mIdx
                                        ? {
                                            ...item,
                                            lessons: item.lessons.map(
                                              (les, li) =>
                                                li === lIdx
                                                  ? {
                                                      ...les,
                                                      videoUrl: e.target.value,
                                                    }
                                                  : les
                                            ),
                                          }
                                        : item
                                    )
                                  )
                                }
                                placeholder="Link do YouTube (Não listado) — https://youtu.be/..."
                                className="flex-1 px-3 py-2 rounded-lg bg-linen border border-sand text-xs"
                              />
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleAddLessonToModule(mod.id)}
                          className="text-xs text-sage font-medium hover:underline inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Adicionar aula neste módulo
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCourseForm(false)}
                  className="px-4 py-2.5 rounded-editorial bg-linen border border-sand text-xs sm:text-sm text-graphite-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingCourse}
                  className="px-5 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-60 text-linen text-xs sm:text-sm font-medium"
                >
                  {savingCourse ? 'Salvando...' : 'Salvar Curso'}
                </button>
              </div>
            </form>
          )}

          {courses.length === 0 ? (
            <div className="bg-white rounded-card border border-sand p-10 text-center text-sm text-graphite-muted">
              Nenhum curso cadastrado ainda. Clique em “Novo Curso” para publicar o primeiro.
            </div>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-white rounded-card border border-sand p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-sand shrink-0">
                      {course.coverUrl && (
                        <ResolvedImage
                          uri={course.coverUrl}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10.5px] uppercase tracking-wider text-sage font-semibold">
                        {categoryMap.get(course.categoryId) || 'Sem categoria'}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-graphite truncate">
                        {course.title}
                      </h3>
                      <p className="text-xs text-graphite-soft mt-0.5">
                        {course.modules.length} módulos • {course.lessonCount} aulas
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => void openEditCourse(course)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-linen hover:bg-sand/60 border border-sand text-xs font-medium text-graphite"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sage" />
                      <span>Editar</span>
                    </button>
                    <button
                      onClick={() => {
                        void deleteCourse(course.id);
                        showToast('Curso removido.');
                      }}
                      className="p-2 rounded-xl text-graphite-soft hover:text-terracotta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ABA 5: LIVROS & PDFs */}
      {section === 'livros' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-graphite font-medium">
              Acervo da Biblioteca Digital
            </h2>
            <button
              onClick={openNewBook}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Livro / PDF</span>
            </button>
          </div>

          {showBookForm && (
            <form
              onSubmit={handleSaveBook}
              className="bg-white rounded-card border-2 border-terracotta/35 p-5 sm:p-6 shadow-warm space-y-5"
            >
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <h3 className="font-serif text-lg text-graphite font-medium">
                  {editingBook
                    ? `Editando: ${editingBook.title}`
                    : 'Publicar Novo Livro Digital'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBookForm(false)}
                  className="p-1.5 rounded-lg text-graphite-soft hover:bg-sand/50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-editorial bg-linen border border-sand flex items-center gap-4">
                  <BookCoverArt
                    title={bookTitle || 'Novo Livro'}
                    theme={bookCoverUrl ? 'custom' : bookTheme}
                    coverUrl={bookCoverUrl || undefined}
                    size="sm"
                  />
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-xs font-semibold text-graphite">
                      Capa do Livro
                    </p>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sage text-linen text-xs font-medium">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'book-cover'
                          ? 'Enviando...'
                          : 'Enviar capa'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleBookCoverUpload}
                        className="hidden"
                      />
                    </label>
                    {bookCoverFileName ? (
                      <p className="text-[11px] text-sage font-medium truncate">
                        ✓ {bookCoverFileName}
                      </p>
                    ) : (
                      <select
                        value={bookTheme}
                        onChange={(e) =>
                          setBookTheme(e.target.value as BookCoverTheme)
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sand text-[11.5px]"
                      >
                        <option value="river-path">Ilustrada: Caminho &amp; Rio</option>
                        <option value="botanical-bloom">Ilustrada: Flor Terracota</option>
                        <option value="sun-arch">Ilustrada: Arco Solar</option>
                        <option value="lotus-sanctuary">Ilustrada: Lótus</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-editorial bg-linen border border-sand flex flex-col justify-center space-y-2">
                  <p className="text-xs font-semibold text-graphite">
                    Arquivo PDF (Vercel Blob)
                  </p>
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-terracotta text-white text-xs font-medium w-fit">
                    <FileUp className="w-3.5 h-3.5" />
                    <span>
                      {uploadingKey === 'book-pdf'
                        ? 'Enviando PDF...'
                        : 'Escolher arquivo PDF'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleBookPdfUpload}
                      className="hidden"
                    />
                  </label>
                  {bookPdfFileName && (
                    <p className="text-[11px] text-sage font-medium">
                      ✓ {bookPdfFileName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Título do Livro *
                  </label>
                  <input
                    required
                    type="text"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Nº de Páginas
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={bookPages}
                    onChange={(e) => setBookPages(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Sinopse
                </label>
                <textarea
                  rows={2}
                  value={bookSynopsis}
                  onChange={(e) => setBookSynopsis(e.target.value)}
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Texto de Leitura Editorial (opcional)
                </label>
                <textarea
                  rows={3}
                  value={bookChapterText}
                  onChange={(e) => setBookChapterText(e.target.value)}
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowBookForm(false)}
                  className="px-4 py-2.5 rounded-editorial bg-linen border border-sand text-xs sm:text-sm text-graphite-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-editorial bg-sage text-linen text-xs sm:text-sm font-medium"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Publicar Livro</span>
                </button>
              </div>
            </form>
          )}

          {books.length === 0 ? (
            <div className="bg-white rounded-card border border-sand p-10 text-center text-sm text-graphite-muted">
              Nenhum livro publicado ainda.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {books.map((book) => (
                <div
                  key={book.id}
                  className="bg-white rounded-card border border-sand p-4 flex items-center justify-between gap-4 shadow-soft"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <BookCoverArt
                      title={book.title}
                      author={book.author}
                      theme={book.coverTheme}
                      coverUrl={book.coverUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <span className="text-[10.5px] uppercase tracking-wider text-sage font-semibold">
                        {book.category}
                      </span>
                      <h3 className="text-sm font-semibold text-graphite line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-xs text-graphite-soft mt-1">
                        {book.pages} páginas{' '}
                        {book.pdfFileName ? `• ${book.pdfFileName}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEditBook(book)}
                      className="px-3 py-2 rounded-xl bg-linen border border-sand text-xs font-medium text-graphite inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sage" />
                      Editar
                    </button>
                    <button
                      onClick={() => {
                        void deleteBook(book.id);
                        showToast('Livro removido.');
                      }}
                      className="p-2 rounded-xl text-graphite-soft hover:text-terracotta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MODAL DE EDIÇÃO DE PERMISSÕES DA ALUNA */}
      {editingPermsStudent && (
        <div
          className="fixed inset-0 z-50 bg-graphite/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingPermsStudent(null)}
        >
          <div
            className="w-full max-w-lg bg-linen rounded-card border border-sand shadow-warm p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-sand pb-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-sage font-semibold inline-flex items-center gap-1">
                  <Link2 className="w-3.5 h-3.5" />
                  Permissões de Acesso
                </span>
                <h3 className="font-serif text-xl text-graphite font-medium">
                  {editingPermsStudent.name}
                </h3>
                <p className="text-xs text-graphite-soft">
                  {editingPermsStudent.email}
                </p>
              </div>
              <button
                onClick={() => setEditingPermsStudent(null)}
                className="p-1.5 rounded-lg text-graphite-soft hover:bg-sand/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-editorial bg-white border border-sand space-y-2.5">
                <p className="text-xs font-semibold text-graphite">
                  Cursos liberados ({permsCourseIds.length})
                </p>
                {courses.length === 0 ? (
                  <p className="text-xs text-graphite-soft">
                    Nenhum curso cadastrado.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {courses.map((course) => (
                      <label
                        key={course.id}
                        className="flex items-center gap-2.5 text-xs sm:text-sm text-graphite cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={permsCourseIds.includes(course.id)}
                          onChange={() =>
                            setPermsCourseIds((prev) =>
                              toggleIdInList(prev, course.id)
                            )
                          }
                          className="accent-sage w-4 h-4"
                        />
                        <span>{course.title}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-editorial bg-white border border-sand space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-graphite">
                    Livros digitais liberados
                  </p>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-sage cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permsAllBooks}
                      onChange={(e) => setPermsAllBooks(e.target.checked)}
                      className="accent-sage"
                    />
                    Liberar todos
                  </label>
                </div>
                {!permsAllBooks && (
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {books.map((book) => (
                      <label
                        key={book.id}
                        className="flex items-center gap-2.5 text-xs sm:text-sm text-graphite cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={permsBookIds.includes(book.id)}
                          onChange={() =>
                            setPermsBookIds((prev) =>
                              toggleIdInList(prev, book.id)
                            )
                          }
                          className="accent-sage w-4 h-4"
                        />
                        <span>{book.title}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingPermsStudent(null)}
                className="px-4 py-2.5 rounded-editorial bg-white border border-sand text-sm text-graphite-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={savingPerms}
                onClick={() => void handleSavePermissions()}
                className="px-5 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-60 text-linen text-sm font-medium"
              >
                {savingPerms ? 'Salvando...' : 'Salvar permissões'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
