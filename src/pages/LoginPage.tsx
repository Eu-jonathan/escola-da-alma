import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  KeyRound,
  Link2,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/brand/BrandLogo';
import { useApp } from '../context/AppContext';
import { formatBirthDateMask } from '../services/authService';

export const LoginPage: React.FC = () => {
  const { students, attemptCodeLogin, loginAsAdmin } = useApp();

  // Detecta se a pessoa abriu o app através de um Link de Convite (?convite=...)
  const [inviteToken, setInviteToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('convite');
  });

  const invitedStudent = useMemo(
    () =>
      inviteToken
        ? students.find((s) => s.inviteToken === inviteToken)
        : undefined,
    [inviteToken, students]
  );

  const [mode, setMode] = useState<'aluna' | 'admin'>('aluna');
  const [accessCode, setAccessCode] = useState('ALMA-2026');
  const [showConfirmationStep, setShowConfirmationStep] = useState<boolean>(
    Boolean(inviteToken)
  );
  const [confirmName, setConfirmName] = useState('');
  const [confirmBirthDate, setConfirmBirthDate] = useState('');
  const [notice, setNotice] = useState<{
    kind: 'info' | 'error';
    text: string;
  } | null>(null);

  // Admin
  const [adminPin, setAdminPin] = useState('fernanda2026');
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    if (inviteToken) {
      setAccessCode('');
      setShowConfirmationStep(true);
      setNotice({
        kind: 'info',
        text: 'Link de acesso reconhecido! Digite seu Código de Acesso e confirme seu nome e data de nascimento para liberar sua entrada.',
      });
    }
  }, [inviteToken]);

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const res = attemptCodeLogin({
      accessCode,
      confirmName: showConfirmationStep ? confirmName : undefined,
      confirmBirthDate: showConfirmationStep ? confirmBirthDate : undefined,
      inviteToken,
    });

    if (!res.ok) {
      if (res.reason === 'needs_confirmation') {
        setShowConfirmationStep(true);
        setNotice({ kind: 'info', text: res.message });
      } else {
        setNotice({ kind: 'error', text: res.message });
      }
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const res = loginAsAdmin(adminPin);
    if (!res.ok) {
      setAdminError(res.message);
    }
  };

  const handleSimulateFirstTimeLink = () => {
    const firstTimeStudent =
      students.find((s) => !s.firstAccessConfirmed && s.status === 'Ativo') ??
      students[0];
    if (!firstTimeStudent) return;
    setInviteToken(firstTimeStudent.inviteToken);
    setAccessCode('');
    setConfirmName('');
    setConfirmBirthDate('');
    setShowConfirmationStep(true);
    setNotice({
      kind: 'info',
      text: `Simulando abertura pelo Link de 1º Acesso! Digite o código (${firstTimeStudent.accessCode}), nome (${firstTimeStudent.name}) e nascimento (${firstTimeStudent.birthDate}).`,
    });
  };

  return (
    <div className="min-h-dvh w-full bg-linen flex flex-col items-center justify-between px-5 py-8 sm:py-12 relative overflow-hidden">
      {/* Formas orgânicas suaves de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-terracotta-soft/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-sage-soft/75 blur-3xl"
      />

      <div className="w-full max-w-md mx-auto my-auto relative z-10">
        {/* Logo Oficial Escola da Alma */}
        <div className="mb-5 flex justify-center">
          <BrandLogo variant="full" />
        </div>

        {/* Frase de acolhimento */}
        <div className="text-center mb-6 px-2">
          <p className="font-serif italic text-base sm:text-lg text-graphite leading-relaxed">
            “Aqui você não precisa ter pressa nem carregar tudo sozinha. Este é o seu espaço seguro para compreender sua história e florescer.”
          </p>
          <p className="text-xs text-sage font-medium tracking-wide mt-1.5">
            Dra. Fernanda Machado • Psicóloga Especialista em TCC
          </p>
        </div>

        {/* Card Central */}
        <div className="bg-white/95 backdrop-blur-sm rounded-card p-6 sm:p-7 shadow-soft border border-sand">
          {mode === 'aluna' ? (
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              {inviteToken ? (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-sage-soft/70 border border-sage/25 text-xs text-sage font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                    Convite de 1º Acesso{invitedStudent ? '' : ' • Link Exclusivo'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setInviteToken(null);
                      setShowConfirmationStep(false);
                      setNotice(null);
                      if (typeof window !== 'undefined') {
                        window.history.replaceState({}, '', window.location.pathname);
                      }
                    }}
                    className="text-[11px] text-terracotta hover:underline"
                  >
                    Já confirmei antes
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sage text-xs font-medium">
                  <KeyRound className="w-4 h-4 text-terracotta" />
                  <span>Entrada exclusiva com seu Código de Acesso</span>
                </div>
              )}

              {/* Campo único de Código de Acesso */}
              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1.5">
                  Código de Acesso enviado pela Dra. Fernanda
                </label>
                <input
                  required
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  placeholder="Ex.: ALMA-7391"
                  className="w-full px-4 py-3 rounded-editorial bg-linen border border-sand-dark/85 font-mono text-base tracking-wider text-graphite uppercase focus:outline-none focus:border-sage"
                />
              </div>

              {/* TESTE DE CONFIRMAÇÃO DE IDENTIDADE (1º ACESSO OU ENTRADA PELO LINK) */}
              {showConfirmationStep && (
                <div className="p-4 rounded-editorial bg-linen/90 border border-terracotta/35 space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-graphite">
                    <UserCheck className="w-4 h-4 text-terracotta shrink-0" />
                    <span>Confirmação de Segurança (Primeiro Acesso)</span>
                  </div>
                  <p className="text-[11.5px] text-graphite-muted leading-relaxed">
                    Para confirmar que este código pertence a você, digite seu nome e sua data de nascimento exatamente como informados à Dra. Fernanda:
                  </p>

                  <div>
                    <label className="block text-xs font-medium text-graphite-muted mb-1">
                      Digite o seu nome *
                    </label>
                    <input
                      required
                      type="text"
                      value={confirmName}
                      onChange={(e) => setConfirmName(e.target.value)}
                      placeholder="Seu nome e sobrenome"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-graphite-muted mb-1">
                      Sua data de nascimento *
                    </label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      value={confirmBirthDate}
                      onChange={(e) =>
                        setConfirmBirthDate(formatBirthDateMask(e.target.value))
                      }
                      placeholder="DD/MM/AAAA"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage"
                    />
                  </div>
                </div>
              )}

              {notice && (
                <div
                  className={`p-3.5 rounded-editorial border text-xs leading-relaxed ${
                    notice.kind === 'info'
                      ? 'bg-sage-soft/55 border-sage/30 text-graphite'
                      : 'bg-terracotta-soft/75 border-terracotta/50 text-graphite'
                  }`}
                >
                  {notice.text}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-editorial bg-sage hover:bg-sage-dark text-linen font-medium text-sm flex items-center justify-center gap-2 shadow-soft transition-all active:scale-[0.99]"
              >
                <span>
                  {showConfirmationStep
                    ? 'Confirmar identidade e liberar acesso'
                    : 'Entrar com meu código'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Atalhos discretos para você testar rapidamente os 2 cenários no MVP */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-graphite-soft">
                <span>Testar MVP:</span>
                <button
                  type="button"
                  onClick={() => {
                    setInviteToken(null);
                    setShowConfirmationStep(false);
                    setAccessCode('ALMA-2026');
                    setNotice(null);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-sage-soft text-sage font-medium hover:underline"
                >
                  Mariana (Já confirmada)
                </button>
                <button
                  type="button"
                  onClick={handleSimulateFirstTimeLink}
                  className="px-2.5 py-0.5 rounded-full bg-terracotta-soft text-terracotta-dark font-medium hover:underline"
                >
                  Testar 1º acesso pelo Link
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sage text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-terracotta" />
                  <span>Painel da Psicóloga • Dra. Fernanda Machado</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('aluna')}
                  className="text-xs text-terracotta hover:underline"
                >
                  Voltar
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1.5">
                  Chave Administrativa
                </label>
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="fernanda2026"
                  className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm"
                />
                <p className="text-[11px] text-graphite-soft mt-1">
                  Chave demonstrativa preenchida: <code>fernanda2026</code>
                </p>
              </div>

              {adminError && (
                <p className="text-xs text-terracotta-dark bg-terracotta-soft/60 p-3 rounded-xl">
                  {adminError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-editorial bg-sage hover:bg-sage-dark text-linen font-medium text-sm flex items-center justify-center gap-2 shadow-soft transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Entrar no Painel de Controle</span>
              </button>
            </form>
          )}

          <div className="mt-4 pt-4 border-t border-sand/70 flex items-center justify-center gap-2 text-[11.5px] text-graphite-soft text-center">
            <Lock className="w-3.5 h-3.5 text-sage shrink-0" />
            <span>Privacidade protegida • Sem coleta de e-mail, CPF ou redes sociais</span>
          </div>
        </div>

        {/* Atalho discreto para Modo Administradora */}
        {mode !== 'admin' && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs text-graphite-muted hover:text-sage hover:bg-sand/60 border border-transparent hover:border-sand transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-terracotta" />
              <span>Sou Administradora (Dra. Fernanda Machado)</span>
            </button>
          </div>
        )}
      </div>

      <footer className="text-center text-[11px] text-graphite-soft mt-6 relative z-10">
        <span className="inline-flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-terracotta" />
          Escola da Alma • Método Fernanda Machado • PWA Mobile-First
        </span>
      </footer>
    </div>
  );
};
