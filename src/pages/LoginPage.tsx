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
  const { loginWithEmail, sendPasswordReset } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showWhatsappCta, setShowWhatsappCta] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
                  Entre com seu e-mail e senha cadastrados pela Dra. Fernanda Machado.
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
                  disabled={isSubmitting}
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
