import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Feather,
  Heart,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { dataService } from '../services/dataService';

export const ProfilePage: React.FC = () => {
  const {
    user,
    courses,
    books,
    progress,
    freeNotes,
    journalEntries,
    openNotebookModal,
    loginAsAdmin,
    loginAsStudentDemo,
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

  const handleResetDemo = () => {
    dataService.resetDemoData();
    window.location.reload();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Cabeçalho do Perfil */}
      <section className="bg-white rounded-card border border-sand p-6 shadow-soft flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-20 h-20 rounded-full object-cover border-2 border-terracotta/50 shrink-0"
        />
        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-medium bg-sage-soft text-sage">
              {isAdmin ? 'Psicóloga & Administradora' : 'Espaço da Aluna'}
            </span>
            {!isAdmin && user.planType && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-medium bg-terracotta-soft text-terracotta-dark">
                Plano {user.planType} {user.expiresAtLabel ? `• ${user.expiresAtLabel}` : ''}
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl text-graphite font-medium mt-2">{user.name}</h1>
          <p className="text-xs text-graphite-soft mt-0.5">
            {user.accessCode ? `Código pessoal: ${user.accessCode} • ` : ''}
            {user.joinedAt}
          </p>
          {user.bio && (
            <p className="text-xs sm:text-sm text-graphite-muted mt-2.5 leading-relaxed">
              {user.bio}
            </p>
          )}
        </div>
      </section>

      {/* Resumo gentil da caminhada */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-card border border-sand p-4 text-center shadow-soft">
          <CheckCircle2 className="w-5 h-5 text-sage mx-auto mb-1.5" />
          <div className="font-serif text-2xl text-graphite font-semibold">
            {progress.completedLessonIds.length}
          </div>
          <p className="text-[11px] sm:text-xs text-graphite-muted mt-0.5">Aulas concluídas</p>
        </div>

        <div className="bg-white rounded-card border border-sand p-4 text-center shadow-soft">
          <Feather className="w-5 h-5 text-terracotta mx-auto mb-1.5" />
          <div className="font-serif text-2xl text-graphite font-semibold">
            {journalEntries.length}
          </div>
          <p className="text-[11px] sm:text-xs text-graphite-muted mt-0.5">Reflexões TCC</p>
        </div>

        <button
          onClick={openNotebookModal}
          className="bg-white hover:border-terracotta/50 rounded-card border border-sand p-4 text-center shadow-soft transition-colors"
        >
          <BookOpen className="w-5 h-5 text-sage mx-auto mb-1.5" />
          <div className="font-serif text-2xl text-graphite font-semibold">{notesCount}</div>
          <p className="text-[11px] sm:text-xs text-graphite-muted mt-0.5">Anotações livres</p>
        </button>
      </section>

      {/* Conteúdos Favoritos */}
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

      {/* Guia de Instalação no Celular (PWA) */}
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

      {/* Alternância rápida Aluna <-> Admin (MVP) & Sair */}
      <section className="bg-white rounded-card border border-sand p-5 space-y-3">
        <p className="text-xs font-medium text-graphite-soft uppercase tracking-wider">
          Opções da Conta &amp; Demonstração MVP
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          {isAdmin ? (
            <button
              onClick={() => loginAsStudentDemo()}
              className="flex-1 py-2.5 px-4 rounded-editorial bg-linen hover:bg-sand/60 border border-sand text-xs sm:text-sm font-medium text-graphite inline-flex items-center justify-center gap-2 transition-colors"
            >
              <UserCheck className="w-4 h-4 text-sage" />
              <span>Alternar para visão da Aluna (Mariana)</span>
            </button>
          ) : (
            <button
              onClick={() => loginAsAdmin()}
              className="flex-1 py-2.5 px-4 rounded-editorial bg-sage-soft/70 hover:bg-sage hover:text-linen border border-sage/20 text-xs sm:text-sm font-medium text-sage inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Acessar Painel da Fernanda (Admin)</span>
            </button>
          )}

          <button
            onClick={handleResetDemo}
            className="py-2.5 px-4 rounded-editorial bg-linen hover:bg-sand/60 border border-sand text-xs sm:text-sm text-graphite-muted inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restaurar dados iniciais</span>
          </button>

          <button
            onClick={logout}
            className="py-2.5 px-4 rounded-editorial bg-terracotta-soft/70 hover:bg-terracotta hover:text-white text-terracotta text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </section>
    </div>
  );
};
