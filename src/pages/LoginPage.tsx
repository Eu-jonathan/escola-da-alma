import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/brand/BrandLogo';
import { useApp } from '../context/AppContext';
import { formatBirthDateMask } from '../services/authService';
import { isFirebaseConfigured } from '../services/firebaseConfig';

export const LoginPage: React.FC = () => {
  const { attemptCodeLogin, loginAsAdmin } = useApp();

  const isLocalDevOnly = import.meta.env.DEV && !isFirebaseConfigured();

  const [inviteToken, setInviteToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('convite');
  });

  const [mode, setMode] = useState<'aluna' | 'admin'>(() => {
    try {
      const openAdmin = sessionStorage.getItem('escola_alma_open_admin_login');
      if (openAdmin === '1') {
        sessionStorage.removeItem('escola_alma_open_admin_login');
        return 'admin';
      }
    } catch {
      // ignore
    }
    return 'aluna';
  });

  // Campos Aluna (sem códigos demo em produção)
  const [accessCode, setAccessCode] = useState('');
  const [showConfirmationStep, setShowConfirmationStep] = useState<boolean>(
    Boolean(inviteToken)
  );
  const [confirmName, setConfirmName] = useState('');
  const [confirmBirthDate, setConfirmBirthDate] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmittingStudent, setIsSubmittingStudent] = useState(false);
  const [notice, setNotice] = useState<{
    kind: 'info' | 'error';
    text: string;
  } | null>(null);

  // Campos Administradora (Firebase Auth E-mail & Senha)
  const [adminEmail, setAdminEmail] = useState(
    (import.meta.env.VITE_FIREBASE_ADMIN_EMAIL ?? '').trim()
  );
  const [adminPassword, setAdminPassword] = useState('');
  const [isSubmittingAdmin, setIsSubmittingAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    if (inviteToken) {
      setAccessCode('');
      setShowConfirmationStep(true);
      setNotice({
        kind: 'info',
        text: 'Link de acesso reconhecido! Digite seu Código de Acesso, confirme seu nome e data de nascimento e aceite os termos para liberar sua entrada.',
      });
    }
  }, [inviteToken]);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setIsSubmittingStudent(true);

    try {
      const res = await attemptCodeLogin({
        accessCode,
        confirmName: showConfirmationStep ? confirmName : undefined,
        confirmBirthDate: showConfirmationStep ? confirmBirthDate : undefined,
        inviteToken,
        termsAccepted: showConfirmationStep ? termsAccepted : undefined,
      });

      if (!res.ok) {
        if (res.reason === 'needs_confirmation') {
          setShowConfirmationStep(true);
          setNotice({ kind: 'info', text: res.message });
        } else {
          setNotice({ kind: 'error', text: res.message });
        }
      }
    } finally {
      setIsSubmittingStudent(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setIsSubmittingAdmin(true);

    try {
      const res = await loginAsAdmin(adminEmail, adminPassword);
      if (!res.ok) {
        setAdminError(res.message);
      }
    } finally {
      setIsSubmittingAdmin(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-linen flex flex-col items-center justify-between px-5 py-8 sm:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-terracotta-soft/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-sage-soft/75 blur-3xl"
      />

      <div className="w-full max-w-md mx-auto my-auto relative z-10">
        <div className="mb-5 flex justify-center">
          <BrandLogo variant="full" />
        </div>

        <div className="text-center mb-6 px-2">
          <p className="font-serif italic text-base sm:text-lg text-graphite leading-relaxed">
            “Aqui você não precisa ter pressa nem carregar tudo sozinha. Este é o seu espaço seguro para compreender sua história e florescer.”
          </p>
          <p className="text-xs text-sage font-medium tracking-wide mt-1.5">
            Dra. Fernanda Machado • Psicóloga Especialista em TCC
          </p>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-card p-6 sm:p-7 shadow-soft border border-sand">
          {mode === 'aluna' ? (
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              {inviteToken ? (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-sage-soft/70 border border-sage/25 text-xs text-sage font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                    Convite de 1º Acesso • Link Exclusivo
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

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1.5">
                  Código de Acesso enviado pela Dra. Fernanda
                </label>
                <input
                  required
                  type="text"
                  autoComplete="off"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  placeholder="Ex.: ALMA-7K9P-2X4M"
                  className="w-full px-4 py-3 rounded-editorial bg-linen border border-sand-dark/85 font-mono text-base tracking-wider text-graphite uppercase focus:outline-none focus:border-sage"
                />
              </div>

              {/* CONFIRMAÇÃO DE IDENTIDADE + ACEITE LGPD NO PRIMEIRO ACESSO */}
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

                  {/* Termo de Uso, Privacidade e Caráter Educacional (LGPD) */}
                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-sand-dark accent-[#4A665A] shrink-0"
                    />
                    <span className="text-[11px] text-graphite-muted leading-relaxed">
                      Li e concordo com os{' '}
                      <strong className="text-graphite font-medium">
                        Termos de Uso e Privacidade (LGPD)
                      </strong>
                      : compreendo que a plataforma possui caráter estritamente
                      educacional e de apoio emocional, não constituindo prontuário
                      médico nem atendimento psicológico de urgência.
                    </span>
                  </label>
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
                disabled={isSubmittingStudent}
                className="w-full py-3.5 px-5 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-65 text-linen font-medium text-sm flex items-center justify-center gap-2 shadow-soft transition-all active:scale-[0.99]"
              >
                {isSubmittingStudent ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verificando acesso com segurança...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {showConfirmationStep
                        ? 'Confirmar identidade e liberar acesso'
                        : 'Entrar com meu código'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Atalhos visíveis SOMENTE em desenvolvimento local sem Firebase (nunca existem em produção) */}
              {isLocalDevOnly && (
                <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-graphite-soft">
                  <span>Ambiente DEV local:</span>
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
                    Mariana (DEV)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInviteToken('convite-camila-7391');
                      setAccessCode('ALMA-7391');
                      setConfirmName('Camila Ferreira');
                      setConfirmBirthDate('22/08/1994');
                      setTermsAccepted(true);
                      setShowConfirmationStep(true);
                    }}
                    className="px-2.5 py-0.5 rounded-full bg-terracotta-soft text-terracotta-dark font-medium hover:underline"
                  >
                    1º Acesso (DEV)
                  </button>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sage text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-terracotta" />
                  <span>Acesso Restrito • Psicóloga Administradora</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMode('aluna');
                    setAdminError(null);
                  }}
                  className="text-xs text-terracotta hover:underline"
                >
                  Voltar
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1.5">
                  E-mail Administrativo
                </label>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="fernanda@seudominio.com.br"
                  className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-graphite-muted mb-1.5">
                  Senha
                </label>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite focus:outline-none focus:border-sage"
                />
              </div>

              {adminError && (
                <p className="text-xs text-terracotta-dark bg-terracotta-soft/60 p-3 rounded-xl">
                  {adminError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmittingAdmin}
                className="w-full py-3.5 px-5 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-65 text-linen font-medium text-sm flex items-center justify-center gap-2 shadow-soft transition-all"
              >
                {isSubmittingAdmin ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Entrar no Painel da Psicóloga</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-4 pt-4 border-t border-sand/70 flex items-center justify-center gap-2 text-[11.5px] text-graphite-soft text-center">
            <Lock className="w-3.5 h-3.5 text-sage shrink-0" />
            <span>Ambiente criptografado • Proteção de dados LGPD</span>
          </div>
        </div>

        {mode !== 'admin' && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs text-graphite-muted hover:text-sage hover:bg-sand/60 border border-transparent hover:border-sand transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-terracotta" />
              <span>Acesso da Psicóloga (Dra. Fernanda Machado)</span>
            </button>
          </div>
        )}
      </div>

      <footer className="text-center text-[11px] text-graphite-soft mt-6 relative z-10">
        <span className="inline-flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-terracotta" />
          Escola da Alma • Método Fernanda Machado • Caráter Educacional e de Apoio
        </span>
      </footer>
    </div>
  );
};
