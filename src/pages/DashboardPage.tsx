import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  NotebookPen,
  Play,
  Quote,
  Send,
  Sparkles,
} from 'lucide-react';
import { BookCoverArt } from '../components/brand/BookCoverArt';
import { ResolvedImage } from '../components/common/ResolvedImage';
import { useApp } from '../context/AppContext';

const DASHBOARD_FEELINGS = [
  'Serena e acolhida',
  'Esperançosa',
  'Um pouco ansiosa',
  'Sensível hoje',
  'Cansada emocionalmente',
  'Orgulhosa de um passo',
];

export const DashboardPage: React.FC = () => {
  const {
    user,
    courses,
    books,
    progress,
    dailyReflection,
    freeNotes,
    addFreeNote,
    openNotebookModal,
    setActiveTab,
    openCoursePlayer,
    openBookReader,
    getCourseStats,
  } = useApp();

  const [selectedFeeling, setSelectedFeeling] = useState(DASHBOARD_FEELINGS[0]);
  const [freeExpression, setFreeExpression] = useState('');
  const [sentConfirmation, setSentConfirmation] = useState(false);

  const activeCourse =
    courses.find((c) => c.id === progress.lastWatched.courseId) ?? courses[0];
  const activeModule =
    activeCourse?.modules.find((m) => m.id === progress.lastWatched.moduleId) ??
    activeCourse?.modules[0];
  const activeLesson =
    activeModule?.lessons.find((l) => l.id === progress.lastWatched.lessonId) ??
    activeModule?.lessons[0];

  const activeStats = activeCourse
    ? getCourseStats(activeCourse.id)
    : { totalLessons: 0, completedLessons: 0, percent: 0 };

  const myNotesCount = freeNotes.filter((n) => n.studentId === user?.id).length;

  const handleSendExpression = (e: React.FormEvent) => {
    e.preventDefault();
    if (!freeExpression.trim()) return;
    addFreeNote(selectedFeeling, freeExpression);
    setFreeExpression('');
    setSentConfirmation(true);
    setTimeout(() => setSentConfirmation(false), 3500);
  };

  return (
    <div className="space-y-7 animate-fadeIn">
      {/* SAUDAÇÃO PERSONALIZADA */}
      <section className="pt-1">
        <h1 className="font-sans text-[22px] sm:text-2xl font-semibold text-graphite tracking-tight">
          Olá, {user?.firstName || 'Mariana'}{' '}
          <span className="text-terracotta mx-0.5">•</span> Seja bem-vinda
        </h1>
        <p className="text-sm text-graphite-muted mt-1">
          Seu espaço de acolhimento e evolução
        </p>
      </section>

      {/* REFLEXÃO DO DIA (PUBLICADA PELA PSICÓLOGA DRA. FERNANDA MACHADO) */}
      <section
        aria-label="Reflexão do Dia da Psicóloga"
        className="rounded-card bg-white border border-sand p-5 sm:p-6 shadow-soft relative overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-terracotta" />
            <span>{dailyReflection.title} • Palavra da Psicóloga</span>
          </span>
          <span className="text-[11px] text-graphite-soft">
            {dailyReflection.updatedAt}
          </span>
        </div>

        <div className="flex items-start gap-3">
          <Quote className="w-6 h-6 text-terracotta/55 shrink-0 mt-0.5 rotate-180" />
          <div>
            <p className="font-serif italic text-base sm:text-lg text-graphite leading-relaxed">
              {dailyReflection.message}
            </p>
            <p className="text-xs text-sage font-medium mt-2">
              — {dailyReflection.author}
            </p>
          </div>
        </div>
      </section>

      {/* COMO VOCÊ ESTÁ SE SENTINDO HOJE? (ANOTAÇÃO LIVRE DIRETO NA PÁGINA PRINCIPAL -> VAI PARA A PSICÓLOGA) */}
      <section
        aria-label="Como você está se sentindo"
        className="rounded-card bg-[#F5EFE6] border border-sand-dark/70 p-5 sm:p-6 shadow-soft space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage">
              <Heart className="w-3.5 h-3.5 text-terracotta" />
              <span>Escuta &amp; Acompanhamento Direto</span>
            </div>
            <h2 className="font-serif text-lg sm:text-xl text-graphite font-medium mt-0.5">
              Como você está se sentindo hoje?
            </h2>
            <p className="text-xs text-graphite-muted mt-0.5">
              Escreva livremente sempre que quiser. Sua anotação vai direto para o acompanhamento da Dra. Fernanda Machado.
            </p>
          </div>

          <button
            type="button"
            onClick={openNotebookModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-sand text-xs font-medium text-sage hover:border-sage shrink-0 w-fit"
          >
            <NotebookPen className="w-3.5 h-3.5 text-terracotta" />
            <span>Ver minhas anotações ({myNotesCount})</span>
          </button>
        </div>

        <form onSubmit={handleSendExpression} className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {DASHBOARD_FEELINGS.map((feeling) => (
              <button
                type="button"
                key={feeling}
                onClick={() => setSelectedFeeling(feeling)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedFeeling === feeling
                    ? 'bg-terracotta text-white shadow-xs'
                    : 'bg-white/90 text-graphite-muted border border-sand hover:bg-white'
                }`}
              >
                {feeling}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={freeExpression}
            onChange={(e) => setFreeExpression(e.target.value)}
            placeholder="Expresse aqui como está seu coração hoje, o que aconteceu na sua semana ou qualquer pensamento que queira compartilhar com a Fernanda..."
            className="w-full rounded-editorial bg-white border border-sand-dark/75 p-3.5 text-sm text-graphite placeholder:text-graphite-soft/80 focus:outline-none focus:border-sage leading-relaxed"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {sentConfirmation ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-sage font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Recebido com carinho! A Dra. Fernanda já pode acompanhar sua anotação.
              </span>
            ) : (
              <span className="text-[11.5px] text-graphite-soft">
                Anotação livre • Você pode escrever quantas vezes sentir vontade
              </span>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-xs sm:text-sm font-medium shadow-sm transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Enviar para minha psicóloga</span>
            </button>
          </div>

          <p className="text-[11px] text-graphite-muted leading-relaxed pt-2 border-t border-sand-dark/40">
            <strong className="font-medium text-graphite">Privacidade &amp; Cuidado (LGPD):</strong>{' '}
            seu relato é confidencial e visto exclusivamente pela Dra. Fernanda Machado para acompanhamento de apoio. Este espaço não substitui atendimento de emergência — em caso de crise intensa ou risco imediato, ligue{' '}
            <strong className="font-semibold text-graphite">188 (CVV — 24h, ligação gratuita)</strong>{' '}
            ou procure o serviço de urgência mais próximo.
          </p>
        </form>
      </section>

      {/* CARD DE DESTAQUE: CONTINUAR ASSISTINDO */}
      {activeCourse && activeModule && activeLesson && (
        <section
          aria-label="Continuar assistindo"
          className="relative overflow-hidden rounded-card bg-gradient-to-br from-[#F3E4DB] via-[#EFE0D6] to-[#E8D0C2] border border-[#D7B2A0] p-5 sm:p-6 shadow-warm"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 200 140"
            className="pointer-events-none absolute -right-4 -top-4 w-44 h-32 opacity-40"
          >
            <path
              d="M70 0 C110 25 145 12 200 45 L200 0 Z"
              fill="#C47D64"
              fillOpacity="0.42"
            />
            <path
              d="M115 0 C138 48 175 52 200 95 L200 0 Z"
              fill="#C47D64"
              fillOpacity="0.28"
            />
          </svg>

          <div className="relative z-10">
            <span className="text-xs sm:text-[13px] text-graphite-muted font-medium">
              Continuar assistindo:
            </span>
            <h2 className="font-sans text-[17px] sm:text-xl font-semibold text-graphite mt-1 leading-snug">
              {activeModule.title}
            </h2>
            <p className="text-xs text-graphite-muted mt-1 line-clamp-1">
              {activeCourse.title} • {activeLesson.title}
            </p>

            <div className="mt-4 flex items-center gap-3.5">
              <div className="flex-1 h-2.5 rounded-full bg-linen/85 overflow-hidden">
                <div
                  className="h-full rounded-full bg-terracotta transition-all duration-500"
                  style={{ width: `${activeStats.percent}%` }}
                />
              </div>

              <span className="text-xs sm:text-sm font-medium text-graphite shrink-0">
                {activeStats.percent}%
              </span>

              <button
                onClick={() =>
                  openCoursePlayer(activeCourse.id, activeModule.id, activeLesson.id)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium shadow-sm transition-all active:scale-[0.98] shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Retomar Aula</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SEÇÃO HORIZONTAL: MEUS CURSOS */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-sans text-lg font-semibold text-graphite">Meus Cursos</h2>
          <button
            onClick={() => setActiveTab('cursos')}
            className="text-xs sm:text-sm font-medium text-terracotta hover:text-terracotta-dark inline-flex items-center gap-1"
          >
            <span>Ver mais</span>
          </button>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
          {courses.map((course) => {
            const stats = getCourseStats(course.id);
            return (
              <article
                key={course.id}
                onClick={() => openCoursePlayer(course.id)}
                className="group cursor-pointer w-[176px] sm:w-[220px] shrink-0 bg-white rounded-card border border-sand/90 overflow-hidden shadow-soft hover:shadow-warm hover:border-terracotta/40 transition-all flex flex-col"
              >
                <div className="relative h-28 sm:h-32 w-full bg-sand overflow-hidden">
                  <ResolvedImage
                    uri={course.coverUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  {stats.percent > 0 && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-medium bg-linen/90 text-sage backdrop-blur-sm">
                      {stats.percent}%
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <h3 className="font-sans text-[13.5px] sm:text-sm font-semibold text-graphite leading-snug line-clamp-3">
                    {course.title}
                  </h3>

                  <div className="mt-3 pt-2 border-t border-sand/60">
                    <div className="flex items-center justify-between text-xs text-graphite-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-graphite-soft" />
                        {stats.totalLessons} aulas
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-sand/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sage transition-all"
                        style={{ width: `${stats.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SEÇÃO HORIZONTAL: BIBLIOTECA DE LIVROS */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-sans text-lg font-semibold text-graphite">
            Biblioteca de Livros
          </h2>
          <button
            onClick={() => setActiveTab('livros')}
            className="text-xs sm:text-sm font-medium text-terracotta hover:text-terracotta-dark"
          >
            Ver mais
          </button>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
          {books.map((book) => (
            <article
              key={book.id}
              onClick={() => {
                setActiveTab('livros');
                openBookReader(book.id);
              }}
              className="cursor-pointer w-[248px] sm:w-[276px] shrink-0 bg-white rounded-card border border-sand/90 p-3.5 shadow-soft hover:shadow-warm hover:border-terracotta/40 transition-all flex items-center gap-3.5"
            >
              <BookCoverArt
                title={book.title}
                author={book.author}
                theme={book.coverTheme}
                coverUrl={book.coverUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase tracking-wider text-sage font-semibold">
                  {book.category}
                </span>
                <h3 className="font-sans text-[13.5px] sm:text-sm font-semibold text-graphite leading-snug mt-0.5 line-clamp-3">
                  {book.title}
                </h3>
                <p className="text-[11px] text-graphite-soft mt-1.5">
                  {book.pages} páginas
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-terracotta mt-2">
                  Ler no seu ritmo <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
