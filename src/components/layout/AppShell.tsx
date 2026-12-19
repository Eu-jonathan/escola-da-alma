import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  BookOpen,
  CheckCheck,
  CheckCircle2,
  Compass,
  Feather,
  HeartHandshake,
  Home,
  LogOut,
  NotebookPen,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppNotification, NavTab } from '../../types';
import { BrandLogo } from '../brand/BrandLogo';

const FEELING_OPTIONS = [
  'Serena e acolhida',
  'Esperançosa',
  'Um pouco ansiosa',
  'Sensível hoje',
  'Cansada emocionalmente',
  'Orgulhosa de um passo',
];

function NotificationIcon({ category }: { category: AppNotification['category'] }) {
  if (category === 'curso') {
    return <Compass className="w-4 h-4 text-sage shrink-0" />;
  }
  if (category === 'livro') {
    return <BookOpen className="w-4 h-4 text-terracotta shrink-0" />;
  }
  if (category === 'ocorrencia_aluna') {
    return <HeartHandshake className="w-4 h-4 text-terracotta shrink-0" />;
  }
  return <Sparkles className="w-4 h-4 text-terracotta shrink-0" />;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    activeTab,
    setActiveTab,
    logout,
    freeNotes,
    addFreeNote,
    deleteFreeNote,
    myNotifications,
    unreadNotificationsCount,
    liveToastNotification,
    dismissLiveToast,
    markAllMyNotificationsAsRead,
    openNotificationTarget,
    isNotebookModalOpen,
    openNotebookModal,
    closeNotebookModal,
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [quickFeeling, setQuickFeeling] = useState(FEELING_OPTIONS[0]);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [quickSavedToast, setQuickSavedToast] = useState(false);
  const [browserPerm, setBrowserPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const isAdmin = user?.role === 'admin';
  const readerKey = isAdmin ? 'admin-fernanda-01' : user?.id ?? '';
  const unreadOccurrencesCount = freeNotes.filter((n) => !n.reviewedByPsychologist).length;
  const myFreeNotes = freeNotes.filter((n) => n.studentId === user?.id);

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'cursos', label: 'Cursos', icon: Compass },
    { id: 'livros', label: 'Livros', icon: BookOpen },
    { id: 'exercicios', label: 'Diário TCC', icon: Feather },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  if (isAdmin) {
    navItems.push({
      id: 'admin',
      label: 'Gestão',
      icon: ShieldCheck,
      badge: unreadOccurrencesCount > 0 ? unreadOccurrencesCount : undefined,
    });
  }

  const handleRequestBrowserPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setBrowserPerm(result);
    } catch {
      // Ignora caso o navegador bloqueie chamadas diretas
    }
  };

  const handleQuickNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteText.trim()) return;
    addFreeNote(quickFeeling, quickNoteText);
    setQuickNoteText('');
    setQuickSavedToast(true);
    setTimeout(() => setQuickSavedToast(false), 3000);
  };

  return (
    <div className="min-h-dvh w-full bg-linen text-graphite flex flex-col items-center">
      {/* CABEÇALHO SUPERIOR CENTRALIZADO */}
      <header className="sticky top-0 z-30 w-full bg-linen/95 backdrop-blur-md border-b border-sand/85">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab(isAdmin ? 'admin' : 'inicio')}
            className="focus:outline-none shrink-0"
          >
            <BrandLogo variant="header" />
          </button>

          {/* Navegação Horizontal Centralizada no Desktop */}
          <nav
            aria-label="Menu principal desktop"
            className="hidden lg:flex items-center justify-center gap-1.5 bg-[#F4EDE3] p-1.5 rounded-full border border-sand"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                    active
                      ? 'bg-sage text-linen shadow-sm'
                      : 'text-graphite-muted hover:text-graphite hover:bg-linen/70'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-linen' : 'text-terracotta'}`} />
                  <span>{item.label === 'Gestão' ? 'Painel Psicóloga' : item.label}</span>
                  {item.badge && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-terracotta text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Ações à direita: Anotar Livre + Central de Notificações + Avatar */}
          <div className="flex items-center gap-2 sm:gap-2.5 relative shrink-0">
            {!isAdmin && (
              <button
                onClick={openNotebookModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-terracotta-soft/80 hover:bg-terracotta hover:text-white text-graphite text-xs font-medium border border-terracotta/30 transition-colors"
                title="Anotar livremente a qualquer momento"
              >
                <NotebookPen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Anotar livre</span>
              </button>
            )}

            {/* Ícone de Sino com Contador Real de Notificações Não Lidas */}
            <button
              onClick={() => setShowNotifications((v) => !v)}
              aria-label="Central de notificações"
              className={`relative p-2 rounded-full transition-colors ${
                showNotifications
                  ? 'bg-sand text-graphite'
                  : 'text-graphite-muted hover:bg-sand/60'
              }`}
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* DROPDOWN DA CENTRAL DE NOTIFICAÇÕES */}
            {showNotifications && (
              <div className="absolute right-0 top-12 w-[330px] sm:w-96 bg-white rounded-card shadow-warm border border-sand overflow-hidden z-50">
                <div className="px-4 py-3.5 bg-linen/80 border-b border-sand flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-sm sm:text-base font-semibold text-graphite">
                      {isAdmin
                        ? 'Notificações das Alunas'
                        : 'Novidades da Dra. Fernanda'}
                    </h3>
                    <p className="text-[11px] text-graphite-soft">
                      {unreadNotificationsCount > 0
                        ? `${unreadNotificationsCount} não lida(s)`
                        : 'Tudo acompanhado com calma'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {unreadNotificationsCount > 0 && (
                      <button
                        onClick={markAllMyNotificationsAsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sage hover:underline"
                        title="Marcar todas como lidas"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Ler todas</span>
                      </button>
                    )}
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="p-1 rounded-lg text-graphite-soft hover:bg-sand/60"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Permissão opcional de alerta nativo no celular / navegador */}
                {browserPerm === 'default' && (
                  <div className="px-4 py-2.5 bg-sage-soft/60 border-b border-sage/15 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-graphite-muted">
                      Receber avisos também na tela do aparelho?
                    </span>
                    <button
                      onClick={handleRequestBrowserPermission}
                      className="px-2.5 py-1 rounded-full bg-sage text-linen text-[11px] font-medium shrink-0 hover:bg-sage-dark"
                    >
                      Ativar alertas
                    </button>
                  </div>
                )}

                <div className="max-h-80 overflow-y-auto divide-y divide-sand/70">
                  {myNotifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-graphite-muted">
                      Nenhuma notificação por enquanto.
                    </div>
                  ) : (
                    myNotifications.map((notif) => {
                      const isUnread = !notif.readByIds.includes(readerKey);
                      return (
                        <button
                          key={notif.id}
                          onClick={() => {
                            openNotificationTarget(notif);
                            setShowNotifications(false);
                          }}
                          className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors hover:bg-linen/80 ${
                            isUnread ? 'bg-[#FFFDF9]' : 'bg-white opacity-80'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-linen border border-sand flex items-center justify-center shrink-0 mt-0.5">
                            <NotificationIcon category={notif.category} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-xs leading-snug ${
                                  isUnread
                                    ? 'font-semibold text-graphite'
                                    : 'font-medium text-graphite-muted'
                                }`}
                              >
                                {notif.title}
                              </p>
                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-terracotta shrink-0 mt-1" />
                              )}
                            </div>

                            <p className="text-[11.5px] text-graphite-muted mt-1 leading-relaxed line-clamp-2">
                              {notif.message}
                            </p>
                            <span className="inline-block text-[10.5px] text-graphite-soft mt-1">
                              {notif.createdAt}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {user && (
              <button
                onClick={() => setActiveTab('perfil')}
                className="w-9 h-9 rounded-full overflow-hidden border-2 border-sand-dark hover:border-terracotta transition-colors focus:outline-none"
                title={user.name}
              >
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </button>
            )}

            {user && (
              <button
                onClick={logout}
                title="Sair com segurança"
                className="hidden sm:inline-flex p-2 rounded-full text-graphite-soft hover:text-terracotta hover:bg-sand/50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ALERTA FLUTUANTE EM TEMPO REAL QUANDO CHEGA UMA NOVA NOTIFICAÇÃO */}
      {liveToastNotification && (
        <div
          role="status"
          className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-white rounded-card border-2 border-terracotta/45 shadow-warm p-4 flex items-start gap-3 animate-fadeIn"
        >
          <div className="w-9 h-9 rounded-xl bg-terracotta-soft text-terracotta-dark flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-graphite leading-snug">
              {liveToastNotification.title}
            </p>
            <p className="text-[11.5px] text-graphite-muted mt-0.5 line-clamp-2">
              {liveToastNotification.message}
            </p>
            <button
              onClick={() => openNotificationTarget(liveToastNotification)}
              className="mt-2 text-xs font-semibold text-terracotta hover:underline"
            >
              Abrir agora →
            </button>
          </div>
          <button
            onClick={dismissLiveToast}
            aria-label="Fechar aviso"
            className="p-1 text-graphite-soft hover:text-graphite"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL 100% CENTRALIZADO */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-14">
        {children}
      </main>

      {/* MODAL / CADERNO LIVRE GLOBAL */}
      {isNotebookModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-linen w-full sm:max-w-xl rounded-t-3xl sm:rounded-card border border-sand shadow-warm max-h-[88dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-white border-b border-sand flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center">
                  <NotebookPen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-graphite font-medium">
                    Meu Caderno Livre &amp; Sentimentos
                  </h3>
                  <p className="text-[11.5px] text-graphite-muted">
                    Escreva livremente quando quiser • Notifica a Dra. Fernanda automaticamente
                  </p>
                </div>
              </div>
              <button
                onClick={closeNotebookModal}
                className="p-2 rounded-full text-graphite-soft hover:bg-sand/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              <form onSubmit={handleQuickNoteSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-graphite-muted mb-1.5">
                    Como você está se sentindo agora?
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {FEELING_OPTIONS.map((f) => (
                      <button
                        type="button"
                        key={f}
                        onClick={() => setQuickFeeling(f)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          quickFeeling === f
                            ? 'bg-terracotta text-white'
                            : 'bg-white border border-sand text-graphite-muted hover:bg-sand/50'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <textarea
                    rows={4}
                    value={quickNoteText}
                    onChange={(e) => setQuickNoteText(e.target.value)}
                    placeholder="Escreva livremente o que está sentindo, um desabafo, uma dúvida ou uma pequena conquista do seu dia..."
                    className="w-full rounded-editorial bg-white border border-sand-dark/80 p-3.5 text-sm text-graphite focus:outline-none focus:border-sage leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  {quickSavedToast ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-sage font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Anotação registrada! A Dra. Fernanda recebeu a notificação.
                    </span>
                  ) : (
                    <span className="text-[11px] text-graphite-soft">
                      Sem regras ou tópicos fixos: este espaço é seu.
                    </span>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-xs sm:text-sm font-medium shrink-0 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Registrar anotação</span>
                  </button>
                </div>
              </form>

              <div className="pt-4 border-t border-sand space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-graphite-muted">
                  Minhas anotações anteriores ({myFreeNotes.length})
                </h4>
                {myFreeNotes.length === 0 ? (
                  <p className="text-xs text-graphite-soft py-3">
                    Suas anotações livres aparecerão aqui conforme você escrever.
                  </p>
                ) : (
                  myFreeNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3.5 rounded-editorial bg-white border border-sand space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-sage-soft text-sage text-[11px] font-medium">
                          {note.feeling}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-graphite-soft">
                            {note.createdAt}
                          </span>
                          <button
                            onClick={() => deleteFreeNote(note.id)}
                            className="text-graphite-soft hover:text-terracotta"
                            title="Apagar anotação"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-graphite leading-relaxed whitespace-pre-line">
                        {note.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NAVEGAÇÃO INFERIOR FIXA NO CELULAR */}
      <nav
        aria-label="Navegação principal mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-linen/95 backdrop-blur-md border-t border-sand shadow-nav pb-safe no-print"
      >
        <div
          className={`grid ${
            isAdmin ? 'grid-cols-6' : 'grid-cols-5'
          } max-w-md mx-auto px-1.5 pt-2`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  active ? 'text-terracotta' : 'text-graphite-muted hover:text-graphite'
                }`}
              >
                <div
                  className={`relative p-1 rounded-xl transition-colors ${
                    active ? 'bg-terracotta-soft/70' : ''
                  }`}
                >
                  <Icon className="w-5 h-5 stroke-[1.9]" />
                  {item.badge && (
                    <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-terracotta text-white text-[9.5px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] mt-0.5 ${
                    active ? 'font-semibold text-terracotta' : 'font-normal'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
