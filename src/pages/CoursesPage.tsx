import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  FileText,
  Heart,
  NotebookPen,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { ResolvedImage } from '../components/common/ResolvedImage';
import { useApp } from '../context/AppContext';
import { useResolvedMedia } from '../hooks/useResolvedMedia';
import { isLocalMediaUri } from '../services/mediaStorageService';
import { SupportMaterial } from '../types';

export const CoursesPage: React.FC = () => {
  const {
    courses,
    progress,
    selectedCourseView,
    openCoursePlayer,
    closeCoursePlayer,
    toggleLessonComplete,
    markLastWatched,
    toggleFavoriteCourse,
    openNotebookModal,
    getCourseStats,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('Todos');
  const [expandedModuleIds, setExpandedModuleIds] = useState<string[]>([]);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  const selectedCourse = courses.find((c) => c.id === selectedCourseView?.courseId);
  const selectedModule =
    selectedCourse?.modules.find((m) => m.id === selectedCourseView?.moduleId) ??
    selectedCourse?.modules[0];
  const selectedLesson =
    selectedModule?.lessons.find((l) => l.id === selectedCourseView?.lessonId) ??
    selectedModule?.lessons[0];

  const isUploadedDeviceVideo = Boolean(
    selectedLesson &&
      (selectedLesson.videoSource === 'device' ||
        isLocalMediaUri(selectedLesson.videoUrl) ||
        /\.(mp4|webm|mov|ogg)(\?|$)/i.test(selectedLesson.videoUrl))
  );

  const resolvedVideoSrc = useResolvedMedia(selectedLesson?.videoUrl);

  useEffect(() => {
    if (selectedModule) {
      setExpandedModuleIds((prev) =>
        prev.includes(selectedModule.id) ? prev : [...prev, selectedModule.id]
      );
    }
    if (selectedLesson) {
      setShowVideoPlayer(isLocalMediaUri(selectedLesson.videoUrl));
    }
  }, [selectedModule?.id, selectedLesson?.id]);

  const handleToggleModule = (modId: string) => {
    setExpandedModuleIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const handleDownloadMaterial = (material: SupportMaterial, lessonTitle: string) => {
    const content = [
      'ESCOLA DA ALMA — MÉTODO FERNANDA MACHADO',
      'Psicologia • Terapia Cognitivo-Comportamental (TCC)',
      '--------------------------------------------------',
      `Material: ${material.title}`,
      `Aula: ${lessonTitle}`,
      '',
      material.description,
      '',
      'CONTEÚDO PRÁTICO:',
      material.contentPreview,
      '',
      'No seu tempo: releia sempre que desejar fortalecer seu espaço seguro.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${material.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // MODO PLAYER DE AULA (SEM ANOTAÇÃO PRESA À AULA — USA O CADERNO LIVRE GLOBAL)
  if (selectedCourse && selectedModule && selectedLesson) {
    const stats = getCourseStats(selectedCourse.id);
    const isCompleted = progress.completedLessonIds.includes(selectedLesson.id);

    const flatLessons = selectedCourse.modules.flatMap((m) =>
      m.lessons.map((l) => ({ moduleId: m.id, lesson: l }))
    );
    const currentIdx = flatLessons.findIndex(
      (item) => item.lesson.id === selectedLesson.id
    );
    const nextItem = currentIdx >= 0 ? flatLessons[currentIdx + 1] : undefined;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            onClick={closeCoursePlayer}
            className="inline-flex items-center gap-2 text-sm text-graphite-muted hover:text-sage font-medium w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para todos os cursos</span>
          </button>

          <div className="flex items-center gap-3 bg-white px-3.5 py-2 rounded-full border border-sand">
            <span className="text-xs text-graphite-muted">Seu caminho neste curso:</span>
            <div className="w-24 h-2 rounded-full bg-sand overflow-hidden">
              <div
                className="h-full bg-sage rounded-full transition-all"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-sage">{stats.percent}%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* COLUNA DO PLAYER + DETALHES + MATERIAIS */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-5">
            <div className="rounded-card overflow-hidden bg-graphite shadow-soft border border-sand">
              <div className="relative aspect-video w-full bg-[#25332D]">
                {showVideoPlayer ? (
                  isUploadedDeviceVideo ? (
                    resolvedVideoSrc ? (
                      <video
                        key={resolvedVideoSrc}
                        src={resolvedVideoSrc}
                        controls
                        playsInline
                        controlsList="nodownload"
                        className="w-full h-full object-contain bg-black"
                      >
                        Seu navegador não suporta reprodução direta de vídeo.
                      </video>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-linen text-sm">
                        Carregando vídeo da aula...
                      </div>
                    )
                  ) : (
                    <iframe
                      src={`${selectedLesson.videoUrl}?rel=0`}
                      title={selectedLesson.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )
                ) : (
                  <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7 text-linen bg-gradient-to-br from-[#374E44] via-[#4A665A] to-[#2F3E37]">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full text-[11px] bg-linen/15 backdrop-blur-sm text-linen/95 font-medium">
                        {selectedModule.title}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-linen/80">
                        <Clock className="w-3.5 h-3.5" />
                        {selectedLesson.duration}
                      </span>
                    </div>

                    <div className="my-auto text-center max-w-md mx-auto">
                      <button
                        onClick={() => setShowVideoPlayer(true)}
                        className="group mx-auto w-16 h-16 rounded-full bg-terracotta hover:bg-terracotta-dark text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                        aria-label="Iniciar vídeo da aula"
                      >
                        <PlayCircle className="w-9 h-9" />
                      </button>
                      <h2 className="font-serif text-lg sm:text-xl text-linen mt-3.5 leading-snug">
                        {selectedLesson.title}
                      </h2>
                      <p className="text-xs text-linen/75 mt-1">
                        Toque para assistir com tranquilidade • Dra. Fernanda Machado
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-linen/70">
                      <span>
                        {selectedLesson.videoFileName
                          ? `Vídeo exclusivo • ${selectedLesson.videoFileName}`
                          : 'Áudio e vídeo em ambiente reservado'}
                      </span>
                      <span>Assista no seu ritmo</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* TÍTULO DA AULA + AÇÃO DE CONCLUIR + ATALHO PARA CADERNO LIVRE */}
            <div className="bg-white rounded-card p-5 sm:p-6 border border-sand shadow-soft space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-terracotta">
                    {selectedCourse.title}
                  </span>
                  <h1 className="font-serif text-xl sm:text-2xl text-graphite font-medium mt-1">
                    {selectedLesson.title}
                  </h1>
                </div>

                <button
                  onClick={() =>
                    toggleLessonComplete(
                      selectedCourse.id,
                      selectedModule.id,
                      selectedLesson.id
                    )
                  }
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-editorial text-xs sm:text-sm font-medium transition-all shrink-0 ${
                    isCompleted
                      ? 'bg-sage-soft text-sage border border-sage/30'
                      : 'bg-sage hover:bg-sage-dark text-linen shadow-sm'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCompleted ? 'Aula concluída' : 'Marcar como concluída'}</span>
                </button>
              </div>

              <p className="text-sm text-graphite-muted leading-relaxed">
                {selectedLesson.summary}
              </p>

              {selectedLesson.gentleNote && (
                <div className="p-3.5 rounded-editorial bg-linen border border-sand flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                  <p className="text-xs text-graphite-muted leading-relaxed">
                    <strong className="text-graphite font-medium">
                      Nota de acolhimento:
                    </strong>{' '}
                    {selectedLesson.gentleNote}
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-sand/70 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={openNotebookModal}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-linen hover:bg-sand/60 border border-sand text-xs font-medium text-graphite transition-colors"
                >
                  <NotebookPen className="w-3.5 h-3.5 text-terracotta" />
                  <span>Abrir meu Caderno Livre de Anotações</span>
                </button>

                {nextItem && (
                  <button
                    onClick={() => {
                      openCoursePlayer(
                        selectedCourse.id,
                        nextItem.moduleId,
                        nextItem.lesson.id
                      );
                      markLastWatched(
                        selectedCourse.id,
                        nextItem.moduleId,
                        nextItem.lesson.id
                      );
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:text-terracotta-dark"
                  >
                    <span>Próxima aula</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* MATERIAL DE APOIO (QUANDO EXISTIR NA AULA) */}
            {selectedLesson.materials.length > 0 && (
              <div className="bg-white rounded-card border border-sand shadow-soft p-5 space-y-3">
                <h3 className="font-serif text-base text-graphite font-medium">
                  Material de apoio desta aula
                </h3>
                {selectedLesson.materials.map((mat) => (
                  <div
                    key={mat.id}
                    className="p-4 rounded-editorial bg-linen border border-sand flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-graphite">
                          {mat.title}
                        </h4>
                        <p className="text-xs text-graphite-muted mt-0.5">
                          {mat.description}
                        </p>
                        <span className="inline-block text-[11px] text-sage font-medium mt-1">
                          {mat.sizeLabel}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        handleDownloadMaterial(mat, selectedLesson.title)
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-sand/50 text-sage border border-sage/25 text-xs font-medium shrink-0 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar guia</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* COLUNA DE MÓDULOS E AULAS EXPANSÍVEIS */}
          <aside className="lg:col-span-5 xl:col-span-4 bg-white rounded-card border border-sand shadow-soft overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-sand bg-linen/50">
              <h3 className="font-serif text-lg text-graphite font-medium">
                Módulos e Aulas
              </h3>
              <p className="text-xs text-graphite-muted mt-0.5">
                {stats.completedLessons} de {stats.totalLessons} aulas concluídas no seu
                tempo
              </p>
            </div>

            <div className="divide-y divide-sand">
              {selectedCourse.modules.map((mod) => {
                const isOpen = expandedModuleIds.includes(mod.id);
                const modCompleted = mod.lessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;

                return (
                  <div key={mod.id}>
                    <button
                      onClick={() => handleToggleModule(mod.id)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-linen/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px] font-semibold text-graphite leading-snug">
                          {mod.title}
                        </p>
                        <p className="text-[11px] text-graphite-soft mt-0.5">
                          {modCompleted}/{mod.lessons.length} aulas concluídas
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-graphite-soft shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-graphite-soft shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="bg-linen/45 px-2.5 pb-2.5 space-y-1">
                        {mod.lessons.map((lesson) => {
                          const active = lesson.id === selectedLesson.id;
                          const done = progress.completedLessonIds.includes(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              onClick={() =>
                                openCoursePlayer(selectedCourse.id, mod.id, lesson.id)
                              }
                              className={`w-full p-2.5 rounded-xl flex items-start gap-2.5 text-left transition-colors ${
                                active
                                  ? 'bg-terracotta-soft/75 text-graphite border border-terracotta/30'
                                  : 'hover:bg-sand/50 text-graphite-muted'
                              }`}
                            >
                              <div className="mt-0.5 shrink-0">
                                {done ? (
                                  <CheckCircle2 className="w-4 h-4 text-sage" />
                                ) : (
                                  <PlayCircle
                                    className={`w-4 h-4 ${
                                      active ? 'text-terracotta' : 'text-graphite-soft'
                                    }`}
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-xs leading-snug ${
                                    active ? 'font-semibold text-graphite' : 'font-medium'
                                  }`}
                                >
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
      </div>
    );
  }

  // MODO CATÁLOGO DE CURSOS
  const categories = [
    'Todos',
    'Traumas & Cura',
    'Autoestima & TCC',
    'Timidez & Voz',
    'Limites & Vínculos',
    'Favoritos',
  ];

  const filteredCourses = courses.filter((course) => {
    if (categoryFilter === 'Todos') return true;
    if (categoryFilter === 'Favoritos') {
      return progress.favoriteCourseIds.includes(course.id);
    }
    return course.category === categoryFilter;
  });

  return (
    <div className="space-y-6">
      <header>
        <span className="text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
          Percursos Guiados • TCC
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium mt-1">
          Cursos &amp; Jornadas Terapêuticas
        </h1>
        <p className="text-sm text-graphite-muted mt-1.5 max-w-2xl">
          No seu tempo: escolha o tema que conversa com o seu momento atual. Sempre que quiser registrar algo, toque em “Anotar livre” no topo da tela.
        </p>
      </header>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-sage text-linen shadow-sm'
                  : 'bg-white text-graphite-muted border border-sand hover:bg-sand/50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredCourses.map((course) => {
          const stats = getCourseStats(course.id);
          const isFav = progress.favoriteCourseIds.includes(course.id);

          return (
            <article
              key={course.id}
              className="bg-white rounded-card border border-sand shadow-soft hover:shadow-warm transition-all overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-sand overflow-hidden">
                <ResolvedImage
                  uri={course.coverUrl}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-medium bg-linen/95 text-sage">
                  {course.category}
                </span>
                <button
                  onClick={() => toggleFavoriteCourse(course.id)}
                  aria-label="Salvar nos favoritos"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-linen/90 flex items-center justify-center text-terracotta hover:scale-105 transition-transform"
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-terracotta' : ''}`} />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  {course.gentleBadge && (
                    <p className="text-[11.5px] text-terracotta font-medium mb-1">
                      {course.gentleBadge}
                    </p>
                  )}
                  <h2 className="font-serif text-xl text-graphite font-medium leading-snug">
                    {course.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-graphite-muted mt-2 leading-relaxed line-clamp-3">
                    {course.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-sand/70">
                  <div className="flex items-center justify-between text-xs text-graphite-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-sage" />
                      {course.modules.length} módulos • {stats.totalLessons} aulas
                    </span>
                    <span className="font-medium text-sage">
                      {stats.percent}% concluído
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-sand overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sage transition-all"
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>

                  <button
                    onClick={() => openCoursePlayer(course.id)}
                    className="w-full py-2.5 px-4 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-xs sm:text-sm font-medium transition-colors"
                  >
                    {stats.percent > 0 ? 'Continuar assistindo' : 'Começar com calma'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
