import React, { useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Feather,
  Flower2,
  Heart,
  LogOut,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeMode } from '../types';
import { compressAvatarFile } from '../utils/avatar';

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  previewClass: string;
}> = [
  {
    id: 'light',
    label: 'Claro',
    description: 'Linho suave, sálvia e terracota',
    icon: Sun,
    previewClass: 'bg-[#FAF7F2] border-[#EAE2D6]',
  },
  {
    id: 'dark',
    label: 'Escuro',
    description: 'Acolhedor para leitura noturna',
    icon: Moon,
    previewClass: 'bg-[#1A1917] border-[#36332E]',
  },
  {
    id: 'floral',
    label: 'Botânico',
    description: 'Linho rosado com traços florais',
    icon: Flower2,
    previewClass: 'bg-[#F8F4EE] border-[#D4C7BB]',
  },
];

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
    theme,
    setTheme,
    updateAvatar,
  } = useApp();

  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const favoriteCourses = courses.filter((c) => progress.favoriteCourseIds.includes(c.id));
  const favoriteBooks = books.filter((b) => progress.favoriteBookIds.includes(b.id));
  const notesCount = freeNotes.filter((n) => n.studentId === user.id).length;

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setAvatarBusy(true);
    setAvatarMessage(null);
    try {
      const compressed = await compressAvatarFile(file);
      await updateAvatar(compressed);
      setAvatarMessage({ type: 'ok', text: 'Foto de perfil atualizada com sucesso!' });
    } catch (err) {
      setAvatarMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Não foi possível atualizar a foto.',
      });
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarBusy(true);
    setAvatarMessage(null);
    try {
      await updateAvatar(null);
      setAvatarMessage({ type: 'ok', text: 'Foto removida.' });
    } catch {
      setAvatarMessage({ type: 'error', text: 'Não foi possível remover a foto.' });
    } finally {
      setAvatarBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white rounded-card border border-sand p-6 shadow-soft flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="flex flex-col items-center gap-2 shrink-0">
          <label
            className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-terracotta/50 bg-sage-soft text-sage flex items-center justify-center cursor-pointer group"
            title="Clique para alterar sua foto"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-9 h-9 text-sage" />
            )}
            <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="w-5 h-5" />
            </span>
            <input
              type="file"
              accept="image/*"
              disabled={avatarBusy}
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>

          <div className="flex items-center gap-1.5">
            <label className="cursor-pointer text-[11px] font-medium text-sage hover:underline">
              {avatarBusy
                ? 'Salvando...'
                : user.avatarUrl
                ? 'Trocar foto'
                : 'Enviar foto'}
              <input
                type="file"
                accept="image/*"
                disabled={avatarBusy}
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
            {user.avatarUrl && (
              <button
                type="button"
                disabled={avatarBusy}
                onClick={handleRemoveAvatar}
                className="text-graphite-soft hover:text-terracotta p-0.5"
                title="Remover foto"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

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
          {avatarMessage && (
            <p
              className={`mt-2 text-xs font-medium ${
                avatarMessage.type === 'ok' ? 'text-sage' : 'text-terracotta'
              }`}
            >
              {avatarMessage.text}
            </p>
          )}
        </div>
      </section>

      {/* Seletor de Tema */}
      <section className="bg-white rounded-card border border-sand p-5 sm:p-6 shadow-soft space-y-4">
        <div>
          <h2 className="font-serif text-lg text-graphite font-medium">
            Aparência do seu espaço
          </h2>
          <p className="text-xs text-graphite-muted mt-0.5">
            Escolha o visual que traz mais conforto aos seus olhos hoje.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => void setTheme(opt.id)}
                className={`p-3.5 rounded-editorial border text-left transition-all flex items-start gap-3 ${
                  active
                    ? 'border-sage bg-sage-soft/50 ring-1 ring-sage/30'
                    : 'border-sand bg-linen/70 hover:border-sage/50'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${opt.previewClass}`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      opt.id === 'dark'
                        ? 'text-[#D68F76]'
                        : opt.id === 'floral'
                        ? 'text-[#C47D64]'
                        : 'text-[#4A665A]'
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-semibold text-graphite">
                      {opt.label}
                    </span>
                    {active && <Check className="w-4 h-4 text-sage shrink-0" />}
                  </div>
                  <p className="text-[11px] text-graphite-muted mt-0.5">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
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
