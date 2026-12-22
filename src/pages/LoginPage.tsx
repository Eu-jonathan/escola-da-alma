import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/brand/BrandLogo';
import { useApp } from '../context/AppContext';

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

function buildAccessWhatsappUrl(): string {
  const phone = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
  const message = encodeURIComponent(
    'Olá, Dra. Fernanda! Tentei acessar a Escola da Alma e gostaria de saber como liberar meu acesso.'
  );
  return phone
    ? `https://wa.me/${phone}?text=${message}`
    : `https://wa.me/?text=${message}`;
}

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginWithGoogle, sendPasswordReset } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showWhatsappCta, setShowWhatsappCta] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setErrorMsg(null);
    setShowWhatsappCta(false);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      const result = await loginWithEmail(email, password);
      if (!result.ok) {
        setErrorMsg(result.message);
        setShowWhatsappCta(
          result.reason === 'not_registered' || result.reason === 'paused'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setShowWhatsappCta(false);
    setSuccessMsg(null);
    setIsGoogleLoading(true);

    try {
      const result = await loginWithGoogle();
      if (!result.ok) {
        setErrorMsg(result.message);
        setShowWhatsappCta(
          result.reason === 'not_registered' || result.reason === 'paused'
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setShowWhatsappCta(false);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      const result = await sendPasswordReset(email);
      if (result.ok) {
        setSuccessMsg(result.message);
      } else {
        setErrorMsg(result.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linen relative overflow-hidden flex flex-col justify-center px-5 py-10">
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sand/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-sage-soft/75 blur-3xl" />

      <div className="relative z-10 w-full max-w-md mx-auto">
        <div className="mb-7 flex justify-center">
          <BrandLogo variant="full" />
        </div>

        <div className="bg-white/95 rounded-card border border-sand shadow-warm p-6 sm:p-8 space-y-5">
          {!resetMode ? (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="font-serif text-2xl sm:text-[26px] text-graphite font-medium leading-snug">
                  Seu espaço de acolhimento e evolução.
                </h1>
                <p className="text-xs sm:text-sm text-graphite-muted leading-relaxed">
                  Entre com seu Google ou e-mail cadastrado pela Dra. Fernanda Machado.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-editorial bg-terracotta-soft/70 border border-terracotta/40 text-xs text-terracotta-dark space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                  {showWhatsappCta && (
                    <a
                      href={buildAccessWhatsappUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-terracotta/30 text-terracotta-dark font-semibold hover:bg-linen transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Falar com a Dra. Fernanda no WhatsApp</span>
                    </a>
                  )}
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 rounded-editorial bg-sage-soft border border-sage/30 text-xs text-sage flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isGoogleLoading || isSubmitting}
                className="w-full py-3 px-4 rounded-editorial bg-white hover:bg-linen disabled:opacity-60 border border-sand-dark/90 text-sm font-medium text-graphite shadow-sm flex items-center justify-center gap-2.5 transition-colors"
              >
                <GoogleIcon />
                <span>
                  {isGoogleLoading ? 'Conectando...' : 'Continuar com Google'}
                </span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-sand" />
                <span className="absolute bg-white px-3 text-[11px] text-graphite-soft whitespace-nowrap">
                  ou entre com e-mail e senha
                </span>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-graphite-muted mb-1.5"
                  >
                    Seu e-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="w-full pl-10 pr-4 py-3 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite placeholder:text-graphite-soft focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/15"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-graphite-muted"
                    >
                      Sua senha
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode(true);
                        setErrorMsg(null);
                        setShowWhatsappCta(false);
                        setSuccessMsg(null);
                      }}
                      className="text-xs font-medium text-terracotta hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-terracotta absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Digite sua senha"
                      className="w-full pl-10 pr-4 py-3 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite placeholder:text-graphite-soft focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/15"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isGoogleLoading}
                  className="w-full py-3.5 px-5 rounded-editorial bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-medium text-sm shadow-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{isSubmitting ? 'Entrando...' : 'Entrar na Escola da Alma'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="font-serif text-2xl text-graphite font-medium">
                  Criar ou redefinir senha
                </h1>
                <p className="text-xs sm:text-sm text-graphite-muted leading-relaxed">
                  Informe seu e-mail cadastrado e enviaremos um link seguro para você escolher uma nova senha.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-editorial bg-terracotta-soft/70 border border-terracotta/40 text-xs text-terracotta-dark flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 rounded-editorial bg-sage-soft border border-sage/30 text-xs text-sage flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-medium text-graphite-muted mb-1.5"
                  >
                    E-mail cadastrado
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="w-full pl-10 pr-4 py-3 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite placeholder:text-graphite-soft focus:outline-none focus:border-sage"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-5 rounded-editorial bg-sage hover:bg-sage-dark disabled:opacity-60 text-linen font-medium text-sm shadow-sm transition-colors"
                >
                  {isSubmitting ? 'Enviando link...' : 'Enviar link para meu e-mail'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="w-full py-2 text-xs font-medium text-graphite-muted hover:text-sage transition-colors"
                >
                  Voltar para o login
                </button>
              </form>
            </>
          )}

          <div className="pt-2 border-t border-sand/80 flex items-center justify-center gap-1.5 text-[11px] text-graphite-soft text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-sage shrink-0" />
            <span>
              Espaço educativo e de apoio emocional • Não substitui prontuário ou atendimento de emergência (CVV 188).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
