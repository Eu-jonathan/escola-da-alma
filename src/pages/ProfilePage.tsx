import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Feather,
  Heart,
  LogOut,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const {
    user,
    courses,
    books,
    progress,
    freeNotes,
    journalEntries,
    openNotebookModal,
    logout,
    openCoursePlayer,
    openBookReader,
    setActiveTab,
  } = useApp();

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const favoriteCourses = courses.filter((c) => progress.favoriteCourseIds.includes(c.id));
  const favoriteBooks = books.filter((b) => progress.favoriteBookIds.includes(b.id));
  const notesCount = freeNotes.filter((n) => n.studentId === user.id).length;

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white rounded-card border border-sand p-6 shadow-soft flex flex-col sm:flex-row items-center sm:items-start gap-5">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-terracotta/50 shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-sage text-linen border-2 border-terracotta/40 flex items-center justify-center font-serif text-2xl font-medium shrink-0">
            {initials || 'EA'}
          </div>
        )}
        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-medium bg-sage-soft text-sage">
              {isAdmin ? 'Psicóloga & Administradora' : 'Espaço da Aluna'}
            </span>
            {!isAdmin && user.planType && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-medium bg-terracotta-soft text-terracotta-dark">
                Plano {user.planType}{' '}
                {user.expiresAtLabel ? `• ${user.expiresAtLabel}` : ''}
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl text-graphite font-medium mt-2">
            {user.name}
          </h1>
          <p className="text-xs text-graphite-soft mt-0.5">
            {user.email} • {user.joinedAt}
          </p>
          {user.bio && (
            <p className="text-xs sm:text-sm text-graphite-muted mt-2.5 leading-relaxed">
              {user.bio}
            </p>
          )}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-card border border-sand p-4 text-center shadow-soft">
          <CheckCircle2 className="w-5 h-5 text-sage mx-auto mb-1.5" />
          <div className="font-serif text-2xl text-graphite font-semibold">
            {progress.completedLessonIds.length}
          </div>
          <p className="text-[11px] sm:text-xs text-graphite-muted mt-0.5">
            Aulas concluídas
          </p>
        </div>

        <div className="bg-white rounded-card border border-sand p-4 text-center shadow-soft">
          <Feather className="w-5 h-5 text-terracotta mx-auto mb-1.5" />
          <div className="font-serif text-2xl text-graphite font-semibold">
            {journalEntries.length}
          </div>
          <p className="text-[11px] sm:text-xs text-graphite-muted mt-0.5">
            Reflexões TCC
          </p>
        </div>

        <button
          onClick={openNotebookModal}
          className="bg-white hover:border-terracotta/50 rounded-card border border-sand p-4 text-center shadow-soft transition-colors"
        >
          <BookOpen className="w-5 h-5 text-sage mx-auto mb-1.5" />
          <div className="font-serif text-2xl text-graphite font-semibold">
            {notesCount}
          </div>
          <p className="text-[11px] sm:text-xs text-graphite-muted mt-0.5">
            Anotações livres
          </p>
        </button>
      </section>

      <section className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-terracotta fill-terracotta" />
          <h2 className="font-serif text-lg text-graphite font-medium">
            Guardados com carinho
          </h2>
        </div>

        {favoriteCourses.length === 0 && favoriteBooks.length === 0 ? (
          <p className="text-xs sm:text-sm text-graphite-muted">
            Toque no ícone de coração nos cursos ou livros para tê-los sempre à mão aqui.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favoriteCourses.map((course) => (
              <button
                key={course.id}
                onClick={() => openCoursePlayer(course.id)}
                className="p-3.5 rounded-editorial bg-linen border border-sand hover:border-terracotta/50 text-left transition-colors"
              >
                <span className="text-[10px] uppercase tracking-wider text-sage font-semibold">
                  Curso
                </span>
                <p className="text-xs sm:text-sm font-semibold text-graphite mt-0.5 line-clamp-1">
                  {course.title}
                </p>
              </button>
            ))}

            {favoriteBooks.map((book) => (
              <button
                key={book.id}
                onClick={() => {
                  setActiveTab('livros');
                  openBookReader(book.id);
                }}
                className="p-3.5 rounded-editorial bg-linen border border-sand hover:border-terracotta/50 text-left transition-colors"
              >
                <span className="text-[10px] uppercase tracking-wider text-terracotta font-semibold">
                  Livro Digital
                </span>
                <p className="text-xs sm:text-sm font-semibold text-graphite mt-0.5 line-clamp-1">
                  {book.title}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-card bg-sand/55 border border-sand-dark/60 p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-sage text-linen flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-serif text-base sm:text-lg text-graphite font-medium">
            Instalar aplicativo no seu celular (PWA)
          </h3>
          <p className="text-xs text-graphite-muted mt-1 leading-relaxed">
            No navegador do seu celular (Chrome ou Safari), toque em{' '}
            <strong className="text-graphite">Compartilhar / Menu</strong> e escolha{' '}
            <strong className="text-graphite">“Adicionar à Tela de Início”</strong> para abrir a Escola da Alma como aplicativo nativo.
          </p>
        </div>
      </section>

      <section className="bg-white rounded-card border border-sand p-5 space-y-3">
        <p className="text-xs font-medium text-graphite-soft uppercase tracking-wider">
          Sua conta
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className="flex-1 py-2.5 px-4 rounded-editorial bg-sage-soft/70 hover:bg-sage hover:text-linen border border-sage/20 text-xs sm:text-sm font-medium text-sage inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Ir para o Painel da Dra. Fernanda</span>
            </button>
          )}

          <button
            onClick={logout}
            className="flex-1 sm:flex-none py-2.5 px-5 rounded-editorial bg-terracotta-soft/70 hover:bg-terracotta hover:text-white text-terracotta text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da conta</span>
          </button>
        </div>
      </section>
    </div>
  );
};
