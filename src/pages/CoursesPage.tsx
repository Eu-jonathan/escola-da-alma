import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  FileText,
  Film,
  Heart,
  Lock,
  PenLine,
  Play,
  Sparkles,
} from 'lucide-react';
import { LockedCourseModal } from '../components/common/LockedCourseModal';
import { ResolvedImage } from '../components/common/ResolvedImage';
import { useApp } from '../context/AppContext';
import { toYoutubeNoCookieEmbed } from '../services/authService';
import { dataService } from '../services/dataService';
import { Course, CourseLesson } from '../types';

export const CoursesPage: React.FC = () => {
  const {
    categories,
    courses,
    progress,
    selectedCourseId,
    selectedLessonId,
    isCourseUnlocked,
    openCoursePlayer,
    closeCoursePlayer,
    toggleLessonComplete,
    toggleFavoriteCourse,
    setLastWatched,
    getCourseProgress,
    openNotebookModal,
  } = useApp();

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [lessonTab, setLessonTab] = useState<'materiais' | 'resumo'>('materiais');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('todas');
  const [lockedCourseModal, setLockedCourseModal] = useState<Course | null>(null);

  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonsError, setLessonsError] = useState<string | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categories]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId);
  const activeCourseUnlocked = activeCourse
    ? isCourseUnlocked(activeCourse.id)
    : false;

  // Carrega aulas privadas SOMENTE quando o curso estiver liberado (ou Admin)
  useEffect(() => {
    if (!activeCourse || !activeCourseUnlocked) {
      setLessons([]);
      setLessonsError(null);
      return;
    }

    setLessonsLoading(true);
    setLessonsError(null);

    const unsub = dataService.subscribeCourseLessons(
      activeCourse.id,
      (data) => {
        setLessons(data);
        setLessonsLoading(false);
      },
      () => {
        setLessonsError(
          'Não foi possível carregar as aulas deste curso agora. Verifique sua permissão de acesso.'
        );
        setLessonsLoading(false);
      }
    );

    return () => unsub();
  }, [activeCourse?.id, activeCourseUnlocked]);

  const groupedModules = useMemo(() => {
    const map = new Map<string, { id: string; title: string; lessons: CourseLesson[] }>();
    lessons.forEach((lesson) => {
      const existing = map.get(lesson.moduleId);
      if (existing) {
        existing.lessons.push(lesson);
      } else {
        map.set(lesson.moduleId, {
          id: lesson.moduleId,
          title: lesson.moduleTitle || 'Módulo',
          lessons: [lesson],
        });
      }
    });
    return Array.from(map.values());
  }, [lessons]);

  const activeLesson = useMemo(() => {
    if (lessons.length === 0) return null;
    if (selectedLessonId) {
      const found = lessons.find((l) => l.id === selectedLessonId);
      if (found) return found;
    }
    return lessons[0];
  }, [lessons, selectedLessonId]);

  const relatedCourses = useMemo(() => {
    if (!activeCourse) return [];
    return courses.filter(
      (c) => c.id !== activeCourse.id && c.categoryId === activeCourse.categoryId
    );
  }, [activeCourse, courses]);

  const handleSelectCourse = (course: Course) => {
    if (isCourseUnlocked(course.id)) {
      openCoursePlayer(course.id);
    } else {
      setLockedCourseModal(course);
    }
  };

  // MODO PLAYER DE AULA
  if (activeCourse) {
    if (!activeCourseUnlocked) {
      return (
        <div className="max-w-xl mx-auto py-10 space-y-4 text-center">
          <Lock className="w-10 h-10 text-terracotta mx-auto" />
          <h1 className="font-serif text-2xl text-graphite font-medium">
            {activeCourse.title}
          </h1>
          <p className="text-sm text-graphite-muted">
            Este curso ainda não está liberado no seu acesso atual.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => setLockedCourseModal(activeCourse)}
              className="px-5 py-2.5 rounded-editorial bg-terracotta text-white text-sm font-medium"
            >
              Quero liberar este curso
            </button>
            <button
              onClick={closeCoursePlayer}
              className="px-5 py-2.5 rounded-editorial bg-white border border-sand text-sm text-graphite-muted"
            >
              Voltar ao catálogo
            </button>
          </div>
          <LockedCourseModal
            course={lockedCourseModal}
            categoryName={categoryMap.get(activeCourse.categoryId)}
            onClose={() => setLockedCourseModal(null)}
          />
        </div>
      );
    }

    const stats = getCourseProgress(activeCourse);
    const isCompleted = activeLesson
      ? progress.completedLessonIds.includes(activeLesson.id)
      : false;
    const isFav = progress.favoriteCourseIds.includes(activeCourse.id);
    const safeEmbedUrl = activeLesson?.videoUrl
      ? toYoutubeNoCookieEmbed(activeLesson.videoUrl)
      : '';

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={closeCoursePlayer}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-graphite-muted hover:text-sage transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar aos Cursos</span>
          </button>

          <button
            onClick={() => toggleFavoriteCourse(activeCourse.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-sand text-xs font-medium text-graphite hover:border-terracotta/50 transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 text-terracotta ${
                isFav ? 'fill-terracotta' : ''
              }`}
            />
            <span>{isFav ? 'Salvo nos favoritos' : 'Favoritar curso'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Player e Detalhes */}
          <div className="lg:col-span-8 space-y-5">
            {lessonsLoading ? (
              <div className="aspect-video rounded-card bg-sand/60 flex items-center justify-center text-sm text-graphite-muted">
                Carregando aulas...
              </div>
            ) : lessonsError ? (
              <div className="p-6 rounded-card bg-terracotta-soft/60 border border-terracotta/40 text-sm text-terracotta-dark">
                {lessonsError}
              </div>
            ) : activeLesson ? (
              <>
                <div className="rounded-card overflow-hidden bg-graphite shadow-warm border border-sand aspect-video">
                  {safeEmbedUrl ? (
                    <iframe
                      key={activeLesson.id}
                      src={safeEmbedUrl}
                      title={activeLesson.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-linen/80 text-sm px-6 text-center">
                      Vídeo desta aula ainda não vinculado pela Dra. Fernanda.
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[11px] uppercase tracking-[0.14em] text-sage font-semibold">
                        {activeLesson.moduleTitle} • {activeLesson.duration}
                      </span>
                      <h1 className="font-serif text-xl sm:text-2xl text-graphite font-medium leading-snug">
                        {activeLesson.title}
                      </h1>
                    </div>

                    <button
                      onClick={() => toggleLessonComplete(activeLesson.id)}
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium shrink-0 transition-colors ${
                        isCompleted
                          ? 'bg-sage text-linen'
                          : 'bg-terracotta hover:bg-terracotta-dark text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isCompleted ? 'Aula concluída' : 'Marcar como concluída'}
                      </span>
                    </button>
                  </div>

                  {activeLesson.gentleNote && (
                    <div className="p-3.5 rounded-editorial bg-linen border border-sand flex items-start gap-2.5 text-xs text-graphite-muted">
                      <Sparkles className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                      <span>{activeLesson.gentleNote}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 border-b border-sand pb-3">
                    <button
                      onClick={() => setLessonTab('materiais')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                        lessonTab === 'materiais'
                          ? 'bg-sage text-linen'
                          : 'bg-linen text-graphite-muted hover:bg-sand/60'
                      }`}
                    >
                      Material de apoio ({activeLesson.materials?.length ?? 0})
                    </button>
                    <button
                      onClick={() => setLessonTab('resumo')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                        lessonTab === 'resumo'
                          ? 'bg-sage text-linen'
                          : 'bg-linen text-graphite-muted hover:bg-sand/60'
                      }`}
                    >
                      Sobre esta aula
                    </button>
                    <button
                      onClick={openNotebookModal}
                      className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-terracotta-soft/70 text-terracotta-dark text-xs font-medium hover:bg-terracotta hover:text-white transition-colors"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Anotar</span>
                    </button>
                  </div>

                  {lessonTab === 'materiais' ? (
                    activeLesson.materials && activeLesson.materials.length > 0 ? (
                      <div className="space-y-3">
                        {activeLesson.materials.map((mat) => (
                          <div
                            key={mat.id}
                            className="p-4 rounded-editorial bg-linen border border-sand space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-2 text-sm font-semibold text-graphite">
                                <FileText className="w-4 h-4 text-sage" />
                                {mat.title}
                              </span>
                              <span className="text-[11px] text-graphite-soft">
                                {mat.sizeLabel}
                              </span>
                            </div>
                            <p className="text-xs text-graphite-muted">
                              {mat.description}
                            </p>
                            {mat.contentPreview && (
                              <p className="text-xs italic text-graphite bg-white/80 p-3 rounded-xl border border-sand/60">
                                {mat.contentPreview}
                              </p>
                            )}
                            {mat.fileUrl && (
                              <a
                                href={mat.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block text-xs font-semibold text-terracotta hover:underline pt-1"
                              >
                                Abrir material →
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm text-graphite-muted">
                        Esta aula não possui anexo complementar. Aproveite para anotar suas reflexões no caderno livre.
                      </p>
                    )
                  ) : (
                    <p className="text-sm text-graphite-muted leading-relaxed">
                      {activeLesson.summary || activeCourse.description}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-card border border-sand p-8 text-center text-sm text-graphite-muted">
                As aulas deste curso ainda estão sendo cadastradas pela Dra. Fernanda.
              </div>
            )}
          </div>

          {/* Lista de Módulos e Aulas */}
          <aside className="lg:col-span-4 bg-white rounded-card border border-sand p-4 shadow-soft space-y-4">
            <div className="space-y-2 border-b border-sand pb-3">
              <span className="text-[10.5px] uppercase tracking-wider text-sage font-semibold">
                {categoryMap.get(activeCourse.categoryId) || 'Curso'}
              </span>
              <h2 className="font-serif text-lg text-graphite font-medium leading-snug">
                {activeCourse.title}
              </h2>
              <div className="flex items-center justify-between text-xs text-graphite-soft">
                <span>
                  {stats.completed} de {stats.total} aulas
                </span>
                <span className="font-semibold text-sage">{stats.percent}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-sand overflow-hidden">
                <div
                  className="h-full bg-sage rounded-full transition-all"
                  style={{ width: `${stats.percent}%` }}
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {groupedModules.map((mod) => {
                const isOpen = expandedModules[mod.id] ?? true;
                return (
                  <div
                    key={mod.id}
                    className="rounded-editorial border border-sand overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedModules((prev) => ({
                          ...prev,
                          [mod.id]: !isOpen,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 bg-linen flex items-center justify-between gap-2 text-left"
                    >
                      <span className="text-xs font-semibold text-graphite">
                        {mod.title}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-graphite-soft shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-graphite-soft shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-sand/70">
                        {mod.lessons.map((lesson) => {
                          const done = progress.completedLessonIds.includes(lesson.id);
                          const current = activeLesson?.id === lesson.id;

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => {
                                openCoursePlayer(activeCourse.id, lesson.id);
                                setLastWatched(
                                  activeCourse.id,
                                  lesson.moduleId,
                                  lesson.id
                                );
                              }}
                              className={`w-full px-3.5 py-2.5 flex items-start gap-2.5 text-left transition-colors ${
                                current
                                  ? 'bg-terracotta-soft/50'
                                  : 'bg-white hover:bg-linen/70'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                              ) : current ? (
                                <Play className="w-4 h-4 text-terracotta fill-terracotta shrink-0 mt-0.5" />
                              ) : (
                                <Circle className="w-4 h-4 text-sand-dark shrink-0 mt-0.5" />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-graphite leading-snug">
                                  {lesson.title}
                                </p>
                                <span className="text-[10.5px] text-graphite-soft">
                                  {lesson.duration}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>

        {/* Cursos Relacionados (mesma categoria) */}
        {relatedCourses.length > 0 && (
          <section className="space-y-3.5 pt-4 border-t border-sand">
            <h2 className="font-serif text-xl text-graphite font-medium">
              Cursos relacionados
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
              {relatedCourses.map((course) => {
                const unlocked = isCourseUnlocked(course.id);
                const courseStats = getCourseProgress(course);
                return (
                  <article
                    key={course.id}
                    onClick={() => handleSelectCourse(course)}
                    className="w-[248px] shrink-0 snap-start bg-white rounded-card border border-sand overflow-hidden shadow-soft hover:shadow-warm transition-all cursor-pointer"
                  >
                    <div className="relative h-32 bg-sand">
                      {course.coverUrl && (
                        <ResolvedImage
                          uri={course.coverUrl}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {!unlocked && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-graphite/80 text-linen text-[10px] font-medium inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Bloqueado
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 space-y-1">
                      <h3 className="font-serif text-sm font-medium text-graphite line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-[11px] text-graphite-soft">
                        {courseStats.total} aulas
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <LockedCourseModal
          course={lockedCourseModal}
          categoryName={
            lockedCourseModal ? categoryMap.get(lockedCourseModal.categoryId) : undefined
          }
          onClose={() => setLockedCourseModal(null)}
        />
      </div>
    );
  }

  // CATÁLOGO EM FILEIRAS POR CATEGORIA (ESTILO NETFLIX)
  const visibleGroups =
    selectedCategoryId === 'todas'
      ? categories
          .map((cat) => ({
            id: cat.id,
            name: cat.name,
            description: cat.description,
            items: courses.filter((c) => c.categoryId === cat.id),
          }))
          .filter((g) => g.items.length > 0)
      : [
          {
            id: selectedCategoryId,
            name: categoryMap.get(selectedCategoryId) || 'Cursos',
            description: categories.find((c) => c.id === selectedCategoryId)
              ?.description,
            items: courses.filter((c) => c.categoryId === selectedCategoryId),
          },
        ];

  const uncategorizedCourses =
    selectedCategoryId === 'todas'
      ? courses.filter((c) => !c.categoryId || !categoryMap.has(c.categoryId))
      : [];

  if (uncategorizedCourses.length > 0) {
    visibleGroups.push({
      id: 'geral',
      name: 'Outros Percursos',
      description: undefined,
      items: uncategorizedCourses,
    });
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <span className="text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
          Acervo em Vídeo
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium">
          Catálogo de Cursos
        </h1>
        <p className="text-sm text-graphite-muted max-w-2xl">
          Explore as jornadas da Escola da Alma organizadas por tema. Cursos liberados abrem imediatamente; os demais podem ser solicitados direto com a Dra. Fernanda.
        </p>
      </header>

      {/* Filtro rápido de categorias */}
      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setSelectedCategoryId('todas')}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategoryId === 'todas'
                ? 'bg-sage text-linen'
                : 'bg-white border border-sand text-graphite-muted hover:border-sage'
            }`}
          >
            Todas as categorias
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategoryId === cat.id
                  ? 'bg-sage text-linen'
                  : 'bg-white border border-sand text-graphite-muted hover:border-sage'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {courses.length === 0 ? (
        <div className="bg-white rounded-card border border-sand p-10 text-center space-y-2 shadow-soft">
          <Film className="w-8 h-8 text-sage/60 mx-auto" />
          <h2 className="font-serif text-xl text-graphite font-medium">
            Nenhum curso publicado ainda
          </h2>
          <p className="text-sm text-graphite-muted max-w-md mx-auto">
            Assim que a Dra. Fernanda cadastrar os primeiros cursos no painel administrativo, eles aparecerão aqui em fileiras por categoria.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {visibleGroups.map((group) => (
            <section key={group.id} className="space-y-3">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl text-graphite font-medium">
                    {group.name}
                  </h2>
                  {group.description && (
                    <p className="text-xs text-graphite-muted mt-0.5">
                      {group.description}
                    </p>
                  )}
                </div>
                <span className="text-xs text-graphite-soft inline-flex items-center gap-0.5 shrink-0">
                  {group.items.length} curso{group.items.length === 1 ? '' : 's'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
                {group.items.map((course) => {
                  const unlocked = isCourseUnlocked(course.id);
                  const stats = getCourseProgress(course);
                  const isFav = progress.favoriteCourseIds.includes(course.id);

                  return (
                    <article
                      key={course.id}
                      onClick={() => handleSelectCourse(course)}
                      className="w-[260px] sm:w-[290px] shrink-0 snap-start bg-white rounded-card border border-sand overflow-hidden shadow-soft hover:shadow-warm transition-all flex flex-col cursor-pointer group"
                    >
                      <div className="relative h-40 bg-sand overflow-hidden">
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
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-graphite/80 text-linen text-[11px] font-medium inline-flex items-center gap-1 backdrop-blur-sm">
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
                            className="absolute top-3 right-3 p-2 rounded-full bg-linen/90 text-terracotta hover:bg-white transition-colors"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFav ? 'fill-terracotta' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-base sm:text-lg text-graphite font-medium leading-snug line-clamp-2">
                            {course.title}
                          </h3>
                          <p className="text-xs text-graphite-muted mt-1 line-clamp-2">
                            {course.description}
                          </p>
                        </div>

                        {unlocked ? (
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11px] text-graphite-soft">
                              <span>{stats.total} aulas</span>
                              <span className="font-semibold text-sage">
                                {stats.percent}%
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-sand overflow-hidden">
                              <div
                                className="h-full rounded-full bg-sage"
                                style={{ width: `${stats.percent}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-terracotta inline-flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5" />
                            Quero liberar este curso
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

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
