import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FileUp,
  Film,
  HeartHandshake,
  ImagePlus,
  KeyRound,
  Link2,
  MessageSquareHeart,
  PauseCircle,
  PlayCircle,
  Plus,
  Quote,
  RefreshCw,
  Search,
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
import { buildInviteLink, formatBirthDateMask } from '../services/authService';
import { isLocalMediaUri, mediaStorageService } from '../services/mediaStorageService';
import {
  AccessPlanType,
  BookCoverTheme,
  Course,
  CourseModule,
  DigitalBook,
  StudentRecord,
} from '../types';

export const AdminPage: React.FC = () => {
  const {
    courses,
    books,
    students,
    freeNotes,
    dailyReflection,
    toggleFreeNoteReviewed,
    updateDailyReflection,
    logout,
    upsertCourse,
    deleteCourse,
    upsertBook,
    deleteBook,
    createStudentInvite,
    regenerateStudentCode,
    updateStudentAccess,
    deleteStudent,
  } = useApp();

  const [section, setSection] = useState<
    'acompanhamento' | 'alunas' | 'cursos' | 'livros'
  >('acompanhamento');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // ESTADO DA REFLEXÃO DO DIA (PSICÓLOGA -> ALUNAS)
  const [reflectionTitle, setReflectionTitle] = useState(dailyReflection.title);
  const [reflectionMessage, setReflectionMessage] = useState(dailyReflection.message);

  // FILTRO DE OCORRÊNCIAS POR ALUNA
  const [selectedStudentOccurrenceFilter, setSelectedStudentOccurrenceFilter] =
    useState<string>('todas');

  // ESTADO DO FORMULÁRIO DE CURSO
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] =
    useState<Course['category']>('Traumas & Cura');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseCoverUrl, setCourseCoverUrl] = useState('');
  const [courseCoverFileName, setCourseCoverFileName] = useState('');
  const [courseBadge, setCourseBadge] = useState('');
  const [courseModules, setCourseModules] = useState<CourseModule[]>([]);

  // ESTADO DO FORMULÁRIO DE LIVRO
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

  // CONTROLE MINIMALISTA DE USUÁRIAS
  const [studentQuery, setStudentQuery] = useState('');
  const [showNewStudentForm, setShowNewStudentForm] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentBirthDate, setNewStudentBirthDate] = useState('');
  const [newStudentPlan, setNewStudentPlan] = useState<AccessPlanType>('Vitalício');
  const [createdInviteCard, setCreatedInviteCard] = useState<StudentRecord | null>(
    null
  );

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copiado para a área de transferência!`);
    } catch {
      showToast(`Copie manualmente: ${text}`);
    }
  };

  const buildWhatsappInviteText = (student: StudentRecord) => {
    const link = buildInviteLink(student.inviteToken);
    return `Olá, ${student.name}! Seu espaço acolhedor na Escola da Alma — Método Fernanda Machado já está liberado.\n\n1. Acesse pelo seu link exclusivo: ${link}\n2. Digite seu Código de Acesso: ${student.accessCode}\n3. No primeiro acesso, confirme seu nome (${student.name}) e sua data de nascimento.`;
  };

  const handleTestInviteLinkNow = (student: StudentRecord) => {
    const link = buildInviteLink(student.inviteToken);
    logout();
    window.location.href = link;
  };

  const handlePublishReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionMessage.trim()) return;
    updateDailyReflection(reflectionTitle, reflectionMessage);
    showToast('Reflexão do Dia publicada! Todas as alunas já veem na página inicial.');
  };

  // --- UPLOAD DE ARQUIVOS DIRETO DO DISPOSITIVO ---
  const handleCourseCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('course-cover');
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'covers');
      setCourseCoverUrl(uploaded.uri);
      setCourseCoverFileName(`${uploaded.fileName} (${uploaded.sizeLabel})`);
      showToast('Imagem de capa enviada do seu dispositivo.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleLessonVideoUpload = async (
    mIdx: number,
    lIdx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = `video-${mIdx}-${lIdx}`;
    setUploadingKey(key);
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'videos');
      setCourseModules((prev) =>
        prev.map((mod, mi) =>
          mi === mIdx
            ? {
                ...mod,
                lessons: mod.lessons.map((les, li) =>
                  li === lIdx
                    ? {
                        ...les,
                        videoUrl: uploaded.uri,
                        videoSource: 'device',
                        videoFileName: `${uploaded.fileName} (${uploaded.sizeLabel})`,
                      }
                    : les
                ),
              }
            : mod
        )
      );
      showToast(`Vídeo "${uploaded.fileName}" carregado do seu dispositivo!`);
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBookCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('book-cover');
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'covers');
      setBookCoverUrl(uploaded.uri);
      setBookCoverFileName(`${uploaded.fileName} (${uploaded.sizeLabel})`);
      setBookTheme('custom');
      showToast('Capa do livro enviada do seu dispositivo.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBookPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('book-pdf');
    try {
      const uploaded = await mediaStorageService.uploadFile(file, 'books');
      setBookFileUrl(uploaded.uri);
      setBookPdfFileName(`${uploaded.fileName} (${uploaded.sizeLabel})`);
      showToast(`PDF "${uploaded.fileName}" anexado com sucesso!`);
    } finally {
      setUploadingKey(null);
    }
  };

  // --- AÇÕES DE CURSO ---
  const openNewCourse = () => {
    setEditingCourse(null);
    setCourseTitle('');
    setCourseCategory('Traumas & Cura');
    setCourseDescription('');
    setCourseCoverUrl('');
    setCourseCoverFileName('');
    setCourseBadge('No seu tempo: conteúdo recém-publicado');
    setCourseModules([
      {
        id: `mod-${Date.now()}`,
        title: 'Módulo 1 — Primeiros Passos de Acolhimento',
        lessons: [
          {
            id: `aula-${Date.now()}-1`,
            title: 'Aula 1 — Boas-vindas e orientação inicial',
            duration: '15 min',
            videoUrl: '',
            videoSource: 'device',
            videoFileName: '',
            summary: 'Introdução serena aos objetivos terapêuticos deste módulo.',
            materials: [],
          },
        ],
      },
    ]);
    setShowCourseForm(true);
  };

  const openEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseTitle(course.title);
    setCourseCategory(course.category);
    setCourseDescription(course.description);
    setCourseCoverUrl(course.coverUrl);
    setCourseCoverFileName(course.coverFileName ?? '');
    setCourseBadge(course.gentleBadge ?? '');
    setCourseModules(JSON.parse(JSON.stringify(course.modules)) as CourseModule[]);
    setShowCourseForm(true);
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
            duration: '14 min',
            videoUrl: '',
            videoSource: 'device',
            summary: 'Resumo acolhedor do conteúdo trabalhado nesta aula.',
            materials: [],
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
                  duration: '16 min',
                  videoUrl: '',
                  videoSource: 'device',
                  summary: 'Descrição breve e acolhedora da aula.',
                  materials: [],
                },
              ],
            }
          : m
      )
    );
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;

    const payload: Course = {
      id: editingCourse?.id ?? `curso-${Date.now()}`,
      title: courseTitle.trim(),
      subtitle: courseDescription.trim().slice(0, 95),
      category: courseCategory,
      description:
        courseDescription.trim() ||
        'Percurso estruturado com base na Terapia Cognitivo-Comportamental.',
      coverUrl:
        courseCoverUrl.trim() ||
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80',
      coverFileName: courseCoverFileName || undefined,
      instructor: 'Dra. Fernanda Machado',
      gentleBadge: courseBadge.trim() || undefined,
      modules: courseModules.map((m) => ({
        ...m,
        lessons: m.lessons.map((l) => ({
          ...l,
          videoUrl: l.videoUrl || 'https://www.youtube.com/embed/inpok4MKVLM',
        })),
      })),
    };

    upsertCourse(payload);
    setShowCourseForm(false);
    showToast(
      editingCourse
        ? 'Curso atualizado com sucesso na área das alunas.'
        : 'Novo curso publicado com sucesso!'
    );
  };

  // --- AÇÕES DE LIVRO ---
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
    setBookChapterText(
      'Este capítulo inaugural foi preparado com carinho para acompanhar seu momento de leitura e reflexão.\n\nNa Terapia Cognitivo-Comportamental, cada passo consciente em direção ao autorrespeito fortalece novas raízes emocionais.'
    );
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

  const handleSaveBook = (e: React.FormEvent) => {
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
        bookSubtitle.trim() || 'Leitura terapêutica e acolhedora • Método Fernanda Machado',
      author: 'Dra. Fernanda Machado',
      pages: Number(bookPages) || 96,
      category: bookCategory.trim() || 'Psicologia & TCC',
      synopsis:
        bookSynopsis.trim() ||
        'Obra digital voltada ao fortalecimento emocional e autoconhecimento feminino.',
      coverTheme: bookCoverUrl.trim() ? 'custom' : bookTheme,
      coverUrl: bookCoverUrl.trim() || undefined,
      coverFileName: bookCoverFileName || undefined,
      fileUrl: bookFileUrl.trim() || '#leitura-interna-pdf',
      pdfFileName: bookPdfFileName || undefined,
      chapters: editingBook?.chapters?.length
        ? editingBook.chapters.map((ch, idx) =>
            idx === 0 && paragraphs.length > 0 ? { ...ch, paragraphs } : ch
          )
        : [
            {
              id: `cap-${Date.now()}`,
              title: 'Capítulo 1 • Leitura de Acolhimento',
              readingTime: '5 min de leitura',
              paragraphs:
                paragraphs.length > 0
                  ? paragraphs
                  : ['Conteúdo disponível para leitura tranquila na biblioteca digital.'],
              reflectionPrompt:
                'Que frase desta leitura você gostaria de levar consigo pelo resto da semana?',
            },
          ],
    };

    upsertBook(payload);
    setShowBookForm(false);
    showToast(
      editingBook
        ? 'Livro digital atualizado na biblioteca.'
        : 'Novo livro publicado na Biblioteca Digital!'
    );
  };

  // --- CRIAR NOVA ALUNA E GERAR CÓDIGO + LINK ---
  const handleCreateStudentInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || newStudentBirthDate.replace(/\D/g, '').length < 8) {
      showToast('Informe o nome completo e a data de nascimento com 8 dígitos (DD/MM/AAAA).');
      return;
    }

    const created = createStudentInvite({
      name: newStudentName,
      birthDate: newStudentBirthDate,
      planType: newStudentPlan,
    });

    setCreatedInviteCard(created);
    setShowNewStudentForm(false);
    setNewStudentName('');
    setNewStudentBirthDate('');
    showToast(`Código ${created.accessCode} e link de acesso gerados para ${created.name}!`);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentQuery.toLowerCase()) ||
      s.accessCode.toLowerCase().includes(studentQuery.toLowerCase())
  );

  const filteredOccurrences = freeNotes.filter((note) =>
    selectedStudentOccurrenceFilter === 'todas'
      ? true
      : note.studentName === selectedStudentOccurrenceFilter
  );

  const uniqueStudentNamesInNotes = Array.from(
    new Set(freeNotes.map((n) => n.studentName))
  );

  const activeStudentsCount = students.filter((s) => s.status === 'Ativo').length;
  const unreadOccurrencesCount = freeNotes.filter((n) => !n.reviewedByPsychologist).length;

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Painel da Fernanda */}
      <header className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
            Espaço da Psicóloga • Dra. Fernanda Machado
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium mt-1">
            Acompanhamento Clínico &amp; Curadoria
          </h1>
          <p className="text-xs sm:text-sm text-graphite-muted mt-1">
            Publique a Reflexão do Dia, acompanhe as ocorrências emocionais das alunas e gerencie acessos e conteúdos.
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

      {/* Abas de Gestão */}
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
          <span>Ocorrências &amp; Reflexão do Dia</span>
          {unreadOccurrencesCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-terracotta text-white text-[10.5px] font-bold">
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
          <span>Alunas &amp; Códigos ({students.length})</span>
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
          <span>Cursos &amp; Vídeos ({courses.length})</span>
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
          <span>Livros &amp; PDFs ({books.length})</span>
        </button>
      </div>

      {/* ABA 0: REFLEXÃO DO DIA + OCORRÊNCIAS / EVOLUÇÃO EMOCIONAL DAS ALUNAS */}
      {section === 'acompanhamento' && (
        <div className="space-y-7">
          {/* BLOCO 1: REFLEXÃO DO DIA DA PSICÓLOGA PARA AS ALUNAS */}
          <section className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                  <span>Mensagem na Página Principal das Alunas</span>
                </div>
                <h2 className="font-serif text-xl text-graphite font-medium mt-0.5">
                  Reflexão do Dia
                </h2>
                <p className="text-xs text-graphite-muted mt-0.5">
                  Escreva um pensamento, acolhimento ou orientação terapêutica. Assim que publicar, aparece no topo do painel de todas as alunas.
                </p>
              </div>
              <Quote className="w-7 h-7 text-terracotta/40 shrink-0 hidden sm:block" />
            </div>

            <form onSubmit={handlePublishReflection} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Título da Reflexão
                </label>
                <input
                  type="text"
                  value={reflectionTitle}
                  onChange={(e) => setReflectionTitle(e.target.value)}
                  placeholder="Ex.: Reflexão do Dia • Para lembrar com carinho"
                  className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Texto da Reflexão para as Alunas *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reflectionMessage}
                  onChange={(e) => setReflectionMessage(e.target.value)}
                  placeholder="Escreva aqui sua palavra de acolhimento do dia..."
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span className="text-xs text-graphite-soft">
                  Última atualização publicada: {dailyReflection.updatedAt}
                </span>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
                >
                  Atualizar Reflexão do Dia
                </button>
              </div>
            </form>
          </section>

          {/* BLOCO 2: OCORRÊNCIAS & EVOLUÇÃO DAS ALUNAS ("FULANA DE TAL ANOTOU QUE...") */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-graphite font-medium">
                  Ocorrências &amp; Evolução das Alunas ({filteredOccurrences.length})
                </h2>
                <p className="text-xs text-graphite-muted mt-0.5">
                  Todas as expressões emocionais e anotações livres enviadas pelas alunas chegam aqui em tempo real.
                </p>
              </div>

              {/* Filtro por aluna para acompanhar a evolução individual */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-graphite-soft shrink-0">
                  Filtrar evolução:
                </span>
                <select
                  value={selectedStudentOccurrenceFilter}
                  onChange={(e) => setSelectedStudentOccurrenceFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-editorial bg-white border border-sand text-xs font-medium text-graphite focus:outline-none focus:border-sage"
                >
                  <option value="todas">Todas as alunas ({freeNotes.length})</option>
                  {uniqueStudentNamesInNotes.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredOccurrences.length === 0 ? (
              <div className="bg-white rounded-card border border-sand p-8 text-center text-sm text-graphite-muted">
                Ainda não há anotações registradas para este filtro.
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredOccurrences.map((note) => (
                  <article
                    key={note.id}
                    className={`rounded-card border p-5 shadow-soft transition-colors space-y-3 ${
                      note.reviewedByPsychologist
                        ? 'bg-white border-sand'
                        : 'bg-[#FFFDF9] border-terracotta/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {!note.reviewedByPsychologist && (
                          <span className="w-2.5 h-2.5 rounded-full bg-terracotta shrink-0" />
                        )}
                        <h3 className="text-sm sm:text-base text-graphite">
                          <strong className="font-semibold text-sage">
                            {note.studentName}
                          </strong>{' '}
                          <span className="text-graphite-muted">anotou que:</span>
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-terracotta-soft/75 text-terracotta-dark text-[11px] font-medium">
                          Sentimento: {note.feeling}
                        </span>
                      </div>

                      <span className="text-xs text-graphite-soft">{note.createdAt}</span>
                    </div>

                    <div className="p-3.5 rounded-editorial bg-linen border border-sand/80 text-sm text-graphite leading-relaxed whitespace-pre-line">
                      “{note.text}”
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedStudentOccurrenceFilter((prev) =>
                            prev === note.studentName ? 'todas' : note.studentName
                          )
                        }
                        className="text-xs text-terracotta font-medium hover:underline"
                      >
                        {selectedStudentOccurrenceFilter === note.studentName
                          ? 'Ver todas as alunas'
                          : `Ver histórico completo de ${note.studentName}`}
                      </button>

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
                            ? 'Acompanhado pela psicóloga'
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

      {/* ABA 1: CONTROLE MINIMALISTA DE USUÁRIAS + GERADOR DE CÓDIGO E LINK */}
      {section === 'alunas' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-graphite-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Buscar por nome ou código (ALMA-...)..."
                className="w-full pl-9 pr-3 py-2.5 rounded-editorial bg-white border border-sand text-xs sm:text-sm focus:outline-none focus:border-sage"
              />
            </div>

            <button
              onClick={() => {
                setCreatedInviteCard(null);
                setShowNewStudentForm((v) => !v);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shrink-0 shadow-sm transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nova Usuária (Gerar Código e Link)</span>
            </button>
          </div>

          {showNewStudentForm && (
            <form
              onSubmit={handleCreateStudentInvite}
              className="bg-white rounded-card border-2 border-terracotta/35 p-5 sm:p-6 shadow-warm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <div>
                  <h3 className="font-serif text-lg text-graphite font-medium">
                    Nova Usuária — Gerar Código &amp; Link de Acesso
                  </h3>
                  <p className="text-xs text-graphite-muted mt-0.5">
                    A data de nascimento servirá apenas como confirmação de segurança no primeiro acesso dela.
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
                    Nome da Aluna *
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
                    Data de Nascimento (confirmação) *
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    value={newStudentBirthDate}
                    onChange={(e) =>
                      setNewStudentBirthDate(formatBirthDateMask(e.target.value))
                    }
                    placeholder="DD/MM/AAAA"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Tipo de Acesso *
                  </label>
                  <select
                    value={newStudentPlan}
                    onChange={(e) =>
                      setNewStudentPlan(e.target.value as AccessPlanType)
                    }
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm font-medium text-sage focus:outline-none focus:border-sage"
                  >
                    <option value="Vitalício">Vitalício (Sem expiração)</option>
                    <option value="Mensal">Mensal (30 dias)</option>
                    <option value="Anual">Anual (12 meses)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewStudentForm(false)}
                  className="px-4 py-2.5 rounded-editorial bg-linen border border-sand text-xs sm:text-sm text-graphite-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-xs sm:text-sm font-medium shadow-sm"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Criar e Gerar Código / Link</span>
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
                    Acesso criado com sucesso para {createdInviteCard.name}
                  </span>
                  <p className="text-xs text-graphite-muted mt-0.5">
                    Envie o link e o código abaixo para a aluna. No primeiro acesso, a plataforma pedirá o código + nome ({createdInviteCard.name}) + nascimento ({createdInviteCard.birthDate}).
                  </p>
                </div>
                <button
                  onClick={() => setCreatedInviteCard(null)}
                  className="p-1 text-graphite-soft hover:text-graphite"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4 p-3.5 rounded-editorial bg-white border border-sand flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10.5px] uppercase tracking-wider text-graphite-soft">
                      Código de Acesso
                    </span>
                    <strong className="font-mono text-base sm:text-lg text-sage tracking-wider">
                      {createdInviteCard.accessCode}
                    </strong>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(createdInviteCard.accessCode, 'Código de acesso')
                    }
                    className="px-3 py-1.5 rounded-xl bg-sage-soft text-sage text-xs font-semibold hover:bg-sage hover:text-linen transition-colors inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </button>
                </div>

                <div className="md:col-span-8 p-3.5 rounded-editorial bg-white border border-sand flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10.5px] uppercase tracking-wider text-graphite-soft">
                      Link de Primeiro Acesso
                    </span>
                    <p className="text-xs text-graphite truncate font-mono mt-0.5">
                      {buildInviteLink(createdInviteCard.inviteToken)}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        buildInviteLink(createdInviteCard.inviteToken),
                        'Link de acesso'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-terracotta-soft text-terracotta-dark text-xs font-semibold hover:bg-terracotta hover:text-white transition-colors inline-flex items-center gap-1 shrink-0"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Copiar Link</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  onClick={() =>
                    copyToClipboard(
                      buildWhatsappInviteText(createdInviteCard),
                      'Convite completo para WhatsApp'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sage text-linen text-xs font-medium hover:bg-sage-dark transition-colors"
                >
                  <MessageSquareHeart className="w-4 h-4" />
                  <span>Copiar convite pronto (WhatsApp)</span>
                </button>

                <button
                  onClick={() => handleTestInviteLinkNow(createdInviteCard)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sand text-xs font-medium text-graphite hover:border-terracotta transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-terracotta" />
                  <span>Simular abertura deste link como aluna</span>
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-card border border-sand shadow-soft divide-y divide-sand overflow-hidden">
            {filteredStudents.map((student) => {
              const isActive = student.status === 'Ativo';
              const inviteUrl = buildInviteLink(student.inviteToken);

              return (
                <div
                  key={student.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-linen/50 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-semibold text-graphite">
                        {student.name}
                      </h3>

                      <span className="px-2.5 py-0.5 rounded-lg bg-linen border border-sand-dark/60 font-mono text-xs font-semibold text-sage">
                        {student.accessCode}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 ${
                          !isActive
                            ? 'bg-sand text-graphite-muted'
                            : student.firstAccessConfirmed
                            ? 'bg-sage-soft text-sage'
                            : 'bg-terracotta-soft text-terracotta-dark'
                        }`}
                      >
                        {!isActive ? (
                          'Pausado'
                        ) : student.firstAccessConfirmed ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            1º Acesso Confirmado
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" />
                            Aguardando 1º Acesso
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-xs text-graphite-muted">
                      Confirmação cadastrada: Nascimento{' '}
                      <strong className="font-medium text-graphite">
                        {student.birthDate}
                      </strong>{' '}
                      • {student.expiresAtLabel || `Plano ${student.planType}`}
                    </p>
                    <p className="text-[11px] text-graphite-soft">
                      Criado em {student.joinedAt} • {student.lastAccess}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        copyToClipboard(student.accessCode, `Código de ${student.name}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-linen hover:bg-sand/70 border border-sand text-xs font-medium text-graphite"
                      title="Copiar código de acesso"
                    >
                      <Copy className="w-3.5 h-3.5 text-sage" />
                      <span>Código</span>
                    </button>

                    <button
                      onClick={() =>
                        copyToClipboard(inviteUrl, `Link de ${student.name}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-linen hover:bg-sand/70 border border-sand text-xs font-medium text-graphite"
                      title="Copiar link de primeiro acesso"
                    >
                      <Link2 className="w-3.5 h-3.5 text-terracotta" />
                      <span>Link</span>
                    </button>

                    <select
                      aria-label="Tipo de acesso"
                      value={student.planType}
                      onChange={(e) => {
                        const nextPlan = e.target.value as AccessPlanType;
                        updateStudentAccess(student.id, student.status, nextPlan);
                        showToast(
                          `Plano de ${student.name} alterado para ${nextPlan}.`
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-linen border border-sand-dark/70 text-xs font-medium text-graphite focus:outline-none focus:border-sage"
                    >
                      <option value="Vitalício">Vitalício</option>
                      <option value="Mensal">Mensal</option>
                      <option value="Anual">Anual</option>
                    </select>

                    <button
                      onClick={() => {
                        const updated = regenerateStudentCode(student.id);
                        if (updated) {
                          setCreatedInviteCard(updated);
                          showToast(
                            `Novo código ${updated.accessCode} gerado para ${updated.name}.`
                          );
                        }
                      }}
                      className="p-2 rounded-xl bg-linen hover:bg-sand/70 border border-sand text-graphite-muted"
                      title="Gerar novo código e pedir confirmação de 1º acesso novamente"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>

                    {isActive ? (
                      <button
                        onClick={() => {
                          updateStudentAccess(student.id, 'Pausado', student.planType);
                          showToast(`Acesso de ${student.name} pausado.`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-linen hover:bg-sand/70 text-graphite-muted border border-sand-dark/60 text-xs font-medium"
                      >
                        <PauseCircle className="w-3.5 h-3.5 text-terracotta" />
                        <span>Pausar</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          updateStudentAccess(student.id, 'Ativo', student.planType);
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
                        deleteStudent(student.id);
                        showToast(`Cadastro de ${student.name} removido.`);
                      }}
                      className="p-1.5 rounded-xl text-graphite-soft hover:text-terracotta"
                      title="Excluir usuária"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ABA 2: GESTÃO DE CURSOS COM UPLOAD DIRETO DO DISPOSITIVO */}
      {section === 'cursos' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-graphite font-medium">
              Cursos &amp; Aulas em Vídeo
            </h2>
            <button
              onClick={openNewCourse}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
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
                  <ResolvedImage
                    uri={courseCoverUrl}
                    alt="Prévia da capa"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <p className="text-xs font-semibold text-graphite">
                    Imagem de Capa do Curso (do seu aparelho)
                  </p>
                  <p className="text-[11.5px] text-graphite-muted">
                    Escolha uma foto da galeria do celular ou pasta do computador (JPG, PNG ou WebP).
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage hover:bg-sage-dark text-linen text-xs font-medium transition-colors">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'course-cover'
                          ? 'Carregando capa...'
                          : 'Enviar imagem do dispositivo'}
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
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Categoria Temática
                  </label>
                  <select
                    value={courseCategory}
                    onChange={(e) =>
                      setCourseCategory(e.target.value as Course['category'])
                    }
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                  >
                    <option value="Traumas & Cura">Traumas &amp; Cura</option>
                    <option value="Autoestima & TCC">Autoestima &amp; TCC</option>
                    <option value="Timidez & Voz">Timidez &amp; Voz</option>
                    <option value="Limites & Vínculos">Limites &amp; Vínculos</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Frase suave de acolhimento (sem urgência)
                  </label>
                  <input
                    type="text"
                    value={courseBadge}
                    onChange={(e) => setCourseBadge(e.target.value)}
                    placeholder="Ex.: No seu tempo: assista respeitando suas pausas"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Descrição Acolhedora do Curso
                </label>
                <textarea
                  rows={3}
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  placeholder="Explique com carinho como este curso apoia as alunas..."
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm focus:outline-none focus:border-sage"
                />
              </div>

              <div className="space-y-4 pt-2 border-t border-sand">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sage">
                    Módulos &amp; Upload de Vídeos das Aulas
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
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={mod.title}
                        onChange={(e) =>
                          setCourseModules((prev) =>
                            prev.map((item, idx) =>
                              idx === mIdx ? { ...item, title: e.target.value } : item
                            )
                          )
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-sand-dark/70 text-xs sm:text-sm font-semibold text-graphite focus:outline-none focus:border-sage"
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
                          title="Remover módulo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5 pl-2 border-l-2 border-terracotta/30">
                      {mod.lessons.map((lesson, lIdx) => {
                        const upKey = `video-${mIdx}-${lIdx}`;
                        const hasLocalVideo = isLocalMediaUri(lesson.videoUrl);

                        return (
                          <div
                            key={lesson.id}
                            className="p-3.5 rounded-xl bg-white border border-sand space-y-2.5"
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
                                            lessons: item.lessons.map((les, li) =>
                                              li === lIdx
                                                ? { ...les, title: e.target.value }
                                                : les
                                            ),
                                          }
                                        : item
                                    )
                                  )
                                }
                                placeholder="Título da aula"
                                className="sm:col-span-8 px-3 py-2 rounded-lg bg-linen border border-sand text-xs font-medium text-graphite"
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
                                              lessons: item.lessons.map((les, li) =>
                                                li === lIdx
                                                  ? { ...les, duration: e.target.value }
                                                  : les
                                              ),
                                            }
                                          : item
                                      )
                                    )
                                  }
                                  placeholder="Duração (ex.: 18 min)"
                                  className="w-full px-2.5 py-2 rounded-lg bg-linen border border-sand text-xs text-graphite"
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
                                    title="Remover aula"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-terracotta-soft/75 hover:bg-terracotta hover:text-white text-graphite text-xs font-medium transition-colors">
                                <Video className="w-3.5 h-3.5" />
                                <span>
                                  {uploadingKey === upKey
                                    ? 'Enviando vídeo...'
                                    : hasLocalVideo
                                    ? 'Trocar vídeo do aparelho'
                                    : 'Enviar vídeo do aparelho (.mp4, .mov, .webm)'}
                                </span>
                                <input
                                  type="file"
                                  accept="video/*"
                                  onChange={(e) =>
                                    handleLessonVideoUpload(mIdx, lIdx, e)
                                  }
                                  className="hidden"
                                />
                              </label>

                              {lesson.videoFileName ? (
                                <span className="text-[11px] text-sage font-medium inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {lesson.videoFileName}
                                </span>
                              ) : lesson.videoUrl ? (
                                <span className="text-[11px] text-graphite-soft">
                                  Vídeo padrão configurado
                                </span>
                              ) : (
                                <span className="text-[11px] text-graphite-soft">
                                  Selecione um arquivo de vídeo no seu aparelho
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => handleAddLessonToModule(mod.id)}
                        className="text-xs text-sage font-medium hover:underline inline-flex items-center gap-1 pt-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Adicionar aula neste módulo
                      </button>
                    </div>
                  </div>
                ))}
              </div>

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
                  className="px-5 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-xs sm:text-sm font-medium"
                >
                  Salvar Curso
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {courses.map((course) => {
              const lessonCount = course.modules.reduce(
                (acc, m) => acc + m.lessons.length,
                0
              );
              return (
                <div
                  key={course.id}
                  className="bg-white rounded-card border border-sand p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <ResolvedImage
                      uri={course.coverUrl}
                      alt={course.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-sand"
                    />
                    <div className="min-w-0">
                      <span className="text-[10.5px] uppercase tracking-wider text-sage font-semibold">
                        {course.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-graphite truncate">
                        {course.title}
                      </h3>
                      <p className="text-xs text-graphite-soft mt-0.5">
                        {course.modules.length} módulos • {lessonCount} aulas publicadas
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => openEditCourse(course)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-linen hover:bg-sand/60 border border-sand text-xs font-medium text-graphite transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sage" />
                      <span>Editar / Enviar vídeos</span>
                    </button>
                    {courses.length > 1 && (
                      <button
                        onClick={() => {
                          deleteCourse(course.id);
                          showToast('Curso removido do catálogo.');
                        }}
                        className="p-2 rounded-xl text-graphite-soft hover:text-terracotta hover:bg-linen transition-colors"
                        title="Remover curso"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ABA 3: GESTÃO DE LIVROS DIGITAIS COM UPLOAD DIRETO DE CAPA E PDF */}
      {section === 'livros' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-graphite font-medium">
              Acervo da Biblioteca Digital
            </h2>
            <button
              onClick={openNewBook}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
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
                    : 'Publicar Novo E-book / Livro Digital'}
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
                    <p className="text-xs font-semibold text-graphite">Capa do Livro</p>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sage hover:bg-sage-dark text-linen text-xs font-medium transition-colors">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'book-cover'
                          ? 'Enviando...'
                          : 'Enviar capa do aparelho'}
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
                        <option value="river-path">Ou capa ilustrada: Caminho &amp; Rio</option>
                        <option value="botanical-bloom">
                          Ou capa ilustrada: Flor Terracota
                        </option>
                        <option value="sun-arch">Ou capa ilustrada: Arco Solar</option>
                        <option value="lotus-sanctuary">Ou capa ilustrada: Lótus</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-editorial bg-linen border border-sand flex flex-col justify-center space-y-2">
                  <p className="text-xs font-semibold text-graphite">
                    Arquivo do Livro (PDF do seu aparelho)
                  </p>
                  <p className="text-[11.5px] text-graphite-muted">
                    Envie o arquivo PDF pronto para as alunas visualizarem e baixarem.
                  </p>
                  <div>
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs font-medium transition-colors">
                      <FileUp className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'book-pdf'
                          ? 'Enviando PDF...'
                          : 'Escolher PDF no meu dispositivo'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleBookPdfUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {bookPdfFileName && (
                    <p className="text-[11px] text-sage font-medium">
                      ✓ PDF anexado: {bookPdfFileName}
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
                    placeholder="Ex.: Abraçando Sua História — Guia TCC"
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1">
                    Nº de Páginas
                  </label>
                  <input
                    type="number"
                    min={5}
                    value={bookPages}
                    onChange={(e) => setBookPages(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Sinopse Acolhedora
                </label>
                <textarea
                  rows={2}
                  value={bookSynopsis}
                  onChange={(e) => setBookSynopsis(e.target.value)}
                  placeholder="Apresentação sobre o livro..."
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1">
                  Texto para Modo de Leitura Confortável (opcional caso já tenha enviado o PDF)
                </label>
                <textarea
                  rows={3}
                  value={bookChapterText}
                  onChange={(e) => setBookChapterText(e.target.value)}
                  className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm leading-relaxed"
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
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-xs sm:text-sm font-medium"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Publicar Livro</span>
                </button>
              </div>
            </form>
          )}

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
                      {book.pdfFileName ? `• PDF: ${book.pdfFileName}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => openEditBook(book)}
                    className="px-3 py-2 rounded-xl bg-linen hover:bg-sand/60 border border-sand text-xs font-medium text-graphite inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-sage" />
                    <span>Editar</span>
                  </button>
                  {books.length > 1 && (
                    <button
                      onClick={() => {
                        deleteBook(book.id);
                        showToast('Livro removido da biblioteca.');
                      }}
                      className="p-2 rounded-xl text-graphite-soft hover:text-terracotta"
                      title="Remover livro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
