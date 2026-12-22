import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Film,
  Heart,
  Lock,
  Play,
  Quote,
  Send,
  Sparkles,
} from 'lucide-react';
import { BookCoverArt } from '../components/brand/BookCoverArt';
import { LockedCourseModal } from '../components/common/LockedCourseModal';
import { ResolvedImage } from '../components/common/ResolvedImage';
import { useApp } from '../context/AppContext';
import { Course } from '../types';

const QUICK_FEELINGS = [
  'Serena',
  'Ansiosa',
  'Sensível',
  'Cansada',
  'Esperançosa',
  'Precisando de colo',
];

export const DashboardPage: React.FC = () => {
  const {
    user,
    categories,
    courses,
    books,
    progress,
    dailyReflection,
    isCourseUnlocked,
    isBookUnlocked,
    addFreeNote,
    openCoursePlayer,
    openBookReader,
    openNotebookModal,
    setActiveTab,
    getCourseProgress,
    toggleFavoriteCourse,
  } = useApp();

  const [selectedFeeling, setSelectedFeeling] = useState('Sensível');
  const [feelingText, setFeelingText] = useState('');
  const [sentConfirmation, setSentConfirmation] = useState(false);
  const [lockedCourseModal, setLockedCourseModal] = useState<Course | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categories]);

  const unlockedCourses = useMemo(
    () => courses.filter((c) => isCourseUnlocked(c.id)),
    [courses, isCourseUnlocked]
  );

  // Continuar assistindo: somente cursos liberados já iniciados
  const startedCourses = useMemo(
    () =>
      unlockedCourses.filter((c) => {
        const stats = getCourseProgress(c);
        return (
          stats.completed > 0 || progress.lastWatched.courseId === c.id
        );
      }),
    [unlockedCourses, getCourseProgress, progress.lastWatched.courseId]
  );

  const featuredCourse = useMemo(() => {
    if (progress.lastWatched.courseId) {
      const last = unlockedCourses.find(
        (c) => c.id === progress.lastWatched.courseId
      );
      if (last) return last;
    }
    return startedCourses[0] ?? null;
  }, [unlockedCourses, startedCourses, progress.lastWatched.courseId]);

  const featuredStats = featuredCourse ? getCourseProgress(featuredCourse) : null;

  const coursesByCategory = useMemo(() => {
    const grouped: Array<{ id: string; name: string; items: Course[] }> = [];
    categories.forEach((cat) => {
      const items = courses.filter((c) => c.categoryId === cat.id);
      if (items.length > 0) {
        grouped.push({ id: cat.id, name: cat.name, items });
      }
    });
    const uncategorized = courses.filter(
      (c) => !c.categoryId || !categoryMap.has(c.categoryId)
    );
    if (uncategorized.length > 0) {
      grouped.push({
        id: 'geral',
        name: 'Outros Percursos',
        items: uncategorized,
      });
    }
    return grouped;
  }, [categories, courses, categoryMap]);

  const handleCourseCardClick = (course: Course) => {
    if (isCourseUnlocked(course.id)) {
      openCoursePlayer(course.id);
    } else {
      setLockedCourseModal(course);
    }
  };

  const handleQuickSendFeeling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feelingText.trim()) return;
    addFreeNote(selectedFeeling, feelingText);
    setFeelingText('');
    setSentConfirmation(true);
    setTimeout(() => setSentConfirmation(false), 3800);
  };

  const renderCourseRowCard = (course: Course) => {
    const unlocked = isCourseUnlocked(course.id);
    const stats = getCourseProgress(course);
    const isFav = progress.favoriteCourseIds.includes(course.id);
    const catName = categoryMap.get(course.categoryId) || 'Curso';

    return (
      <article
        key={course.id}
        onClick={() => handleCourseCardClick(course)}
        className="w-[248px] sm:w-[272px] shrink-0 snap-start bg-white rounded-card border border-sand overflow-hidden shadow-soft hover:shadow-warm transition-all flex flex-col group cursor-pointer"
      >
        <div className="relative h-36 bg-sand overflow-hidden">
          {course.coverUrl ? (
            <ResolvedImage
              uri={course.coverUrl}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-sage-soft to-sand flex items-center justify-center">
              <Film className="w-8 h-8 text-sage/40" />
            </div>
          )}

          {!unlocked ? (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-graphite/80 text-linen text-[10.5px] font-medium inline-flex items-center gap-1 backdrop-blur-sm">
              <Lock className="w-3 h-3" />
              Bloqueado
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavoriteCourse(course.id);
              }}
              aria-label="Favoritar curso"
              className="absolute top-2.5 right-2.5 p-2 rounded-full bg-linen/90 backdrop-blur-sm text-terracotta hover:bg-white transition-colors"
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-terracotta' : ''}`} />
            </button>
          )}

          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-linen/92 text-[10.5px] font-medium text-sage">
            {catName}
          </span>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-serif text-[16px] text-graphite font-medium leading-snug line-clamp-2">
              {course.title}
            </h3>
            <p className="text-[11.5px] text-graphite-soft mt-1">
              {stats.total} aulas • {unlocked ? `${stats.percent}% concluído` : 'Clique para liberar'}
            </p>
          </div>

          {unlocked ? (
            <div className="h-1.5 w-full rounded-full bg-sand overflow-hidden">
              <div
                className="h-full rounded-full bg-sage transition-all duration-500"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          ) : (
            <span className="text-[11px] font-medium text-terracotta inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Ver detalhes e liberar acesso
            </span>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {/* Saudação Personalizada */}
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-terracotta" />
          <span>Método Fernanda Machado • TCC</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium">
          Olá, {user?.firstName || 'bem-vinda'} • Seja bem-vinda
        </h1>
        <p className="text-sm text-graphite-muted">
          Seu espaço de acolhimento e evolução — caminhe no seu próprio ritmo.
        </p>
      </header>

      {/* Reflexão do Dia da Dra. Fernanda */}
      {dailyReflection.message && (
        <section className="rounded-card bg-gradient-to-br from-[#EFE7DA] via-[#FAF7F2] to-[#E9EFEA] border border-sand-dark/60 p-5 sm:p-6 shadow-soft relative overflow-hidden">
          <Quote className="w-16 h-16 text-terracotta/12 absolute -right-2 -top-2 pointer-events-none" />
          <div className="relative z-10 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
                {dailyReflection.title}
              </span>
              {dailyReflection.updatedAt && (
                <span className="text-[11px] text-graphite-soft">
                  {dailyReflection.updatedAt}
                </span>
              )}
            </div>
            <p className="font-serif italic text-base sm:text-lg text-graphite leading-relaxed">
              “{dailyReflection.message}”
            </p>
            <p className="text-xs font-medium text-terracotta-dark">
              — {dailyReflection.author}
            </p>
          </div>
        </section>
      )}

      {/* Como você está se sentindo hoje? */}
      <section className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg sm:text-xl text-graphite font-medium">
              Como você está se sentindo hoje?
            </h2>
            <p className="text-xs text-graphite-muted mt-0.5">
              Escreva livremente o que está no seu coração. Seu relato chega com cuidado para a Dra. Fernanda acompanhar sua evolução.
            </p>
          </div>
          <button
            onClick={openNotebookModal}
            className="text-xs font-medium text-terracotta hover:underline shrink-0"
          >
            Abrir caderno livre
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_FEELINGS.map((feeling) => (
            <button
              key={feeling}
              type="button"
              onClick={() => setSelectedFeeling(feeling)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedFeeling === feeling
                  ? 'bg-terracotta text-white'
                  : 'bg-linen border border-sand text-graphite-muted hover:border-sage'
              }`}
            >
              {feeling}
            </button>
          ))}
        </div>

        <form onSubmit={handleQuickSendFeeling} className="space-y-3">
          <textarea
            rows={2}
            value={feelingText}
            onChange={(e) => setFeelingText(e.target.value)}
            placeholder="Descreva como tem se sentido, um pensamento que passou por você ou algo que quer compartilhar..."
            className="w-full p-3.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite placeholder:text-graphite-soft focus:outline-none focus:border-sage"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[11px] text-graphite-soft">
              Relato confidencial visível apenas para a Dra. Fernanda. Em situação de emergência ou crise, ligue gratuitamente para o CVV: <strong>188</strong>.
            </span>

            <button
              type="submit"
              disabled={!feelingText.trim()}
              className="px-4 py-2 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-50 text-linen text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              {sentConfirmation ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Enviado com carinho</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Registrar</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Hero: Continuar Assistindo (apenas curso liberado e iniciado) */}
      {featuredCourse && featuredStats && (
        <section className="rounded-card bg-sage text-linen overflow-hidden shadow-warm grid grid-cols-1 md:grid-cols-12">
          <div className="p-6 sm:p-8 md:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-linen/80 font-medium">
                <Play className="w-3 h-3 fill-terracotta text-terracotta" />
                Continuar assistindo
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-medium leading-snug">
                {featuredCourse.title}
              </h2>
              {featuredCourse.gentleBadge && (
                <p className="text-xs sm:text-sm text-linen/85">
                  {featuredCourse.gentleBadge}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-linen/85">
                <span>Seu ritmo até aqui</span>
                <span className="font-semibold text-linen">
                  {featuredStats.percent}% concluído
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-linen/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-terracotta transition-all duration-500"
                  style={{ width: `${featuredStats.percent}%` }}
                />
              </div>

              <button
                onClick={() =>
                  openCoursePlayer(
                    featuredCourse.id,
                    progress.lastWatched.courseId === featuredCourse.id
                      ? progress.lastWatched.lessonId
                      : undefined
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium transition-colors"
              >
                <span>Retomar aula</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="hidden md:block md:col-span-5 relative bg-sage-dark">
            {featuredCourse.coverUrl && (
              <ResolvedImage
                uri={featuredCourse.coverUrl}
                alt={featuredCourse.title}
                className="w-full h-full object-cover opacity-90"
              />
            )}
          </div>
        </section>
      )}

      {/* Fileira: Continuar assistindo (quando há outros cursos iniciados) */}
      {startedCourses.length > 1 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl sm:text-2xl text-graphite font-medium">
              Continuar assistindo
            </h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
            {startedCourses.map(renderCourseRowCard)}
          </div>
        </section>
      )}

      {/* Fileira: Meus cursos liberados */}
      {unlockedCourses.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl sm:text-2xl text-graphite font-medium">
              Meus cursos liberados
            </h2>
            <button
              onClick={() => setActiveTab('cursos')}
              className="text-xs sm:text-sm text-terracotta font-medium inline-flex items-center gap-0.5 hover:underline"
            >
              Ver catálogo <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
            {unlockedCourses.map(renderCourseRowCard)}
          </div>
        </section>
      )}

      {/* Fileiras por Categoria (estilo Netflix editorial) */}
      {coursesByCategory.length > 0 ? (
        coursesByCategory.map((group) => (
          <section key={group.id} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl sm:text-2xl text-graphite font-medium">
                {group.name}
              </h2>
              <button
                onClick={() => setActiveTab('cursos')}
                className="text-xs sm:text-sm text-sage font-medium inline-flex items-center gap-0.5 hover:underline"
              >
                Ver todos <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
              {group.items.map(renderCourseRowCard)}
            </div>
          </section>
        ))
      ) : (
        <section className="bg-white rounded-card border border-sand p-8 text-center space-y-2 shadow-soft">
          <Film className="w-8 h-8 text-sage/60 mx-auto" />
          <h2 className="font-serif text-xl text-graphite font-medium">
            Nossos cursos estão sendo organizados
          </h2>
          <p className="text-sm text-graphite-muted max-w-md mx-auto">
            Assim que a Dra. Fernanda publicar as categorias e aulas, elas aparecerão aqui organizadas para você.
          </p>
        </section>
      )}

      {/* Fileira: Biblioteca de Livros */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl text-graphite font-medium">
              Biblioteca de Livros
            </h2>
            <p className="text-xs text-graphite-muted">
              E-books e PDFs para leitura acolhedora
            </p>
          </div>
          <button
            onClick={() => setActiveTab('livros')}
            className="text-xs sm:text-sm text-terracotta font-medium inline-flex items-center gap-0.5 hover:underline"
          >
            Abrir biblioteca <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {books.length === 0 ? (
          <div className="bg-white rounded-card border border-sand p-6 text-center text-sm text-graphite-muted">
            <BookOpen className="w-6 h-6 text-sage/60 mx-auto mb-1.5" />
            Em breve novos livros digitais estarão disponíveis aqui.
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
            {books.map((book) => {
              const unlocked = isBookUnlocked(book.id);
              return (
                <button
                  key={book.id}
                  onClick={() =>
                    unlocked ? openBookReader(book.id) : setActiveTab('livros')
                  }
                  className="w-[152px] sm:w-[168px] shrink-0 snap-start text-left space-y-2.5 group"
                >
                  <div className="relative">
                    <BookCoverArt
                      title={book.title}
                      author={book.author}
                      theme={book.coverTheme}
                      coverUrl={book.coverUrl}
                      size="md"
                    />
                    {!unlocked && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-graphite/75 text-linen flex items-center justify-center">
                        <Lock className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-serif text-sm text-graphite font-medium leading-snug line-clamp-2 group-hover:text-sage transition-colors">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-graphite-soft mt-0.5">
                      {book.pages} páginas
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <LockedCourseModal
        course={lockedCourseModal}
        categoryName={
          lockedCourseModal ? categoryMap.get(lockedCourseModal.categoryId) : undefined
        }
        onClose={() => setLockedCourseModal(null)}
      />
    </div>
  );
};
