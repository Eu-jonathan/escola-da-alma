import React, { useEffect, useState } from 'react';
import {
  confirmPasswordReset,
  verifyPasswordResetCode,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/brand/BrandLogo';
import { useApp } from '../context/AppContext';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebaseConfig';

interface SetPasswordPageProps {
  onDone: () => void;
}

export const SetPasswordPage: React.FC<SetPasswordPageProps> = ({ onDone }) => {
  const { loginWithEmail } = useApp();

  const params = new URLSearchParams(window.location.search);
  const oobCode = (params.get('oobCode') || '').trim();
  const mode = params.get('mode') === 'firstAccess' ? 'firstAccess' : 'resetPassword';

  const [status, setStatus] = useState<'validating' | 'ready' | 'invalid' | 'success'>(
    'validating'
  );
  const [accountEmail, setAccountEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function validateCode() {
      if (!oobCode || !isFirebaseConfigured() || !firebaseAuth) {
        if (active) setStatus('invalid');
        return;
      }

      try {
        const email = await verifyPasswordResetCode(firebaseAuth, oobCode);
        if (active) {
          setAccountEmail(email);
          setStatus('ready');
        }
      } catch {
        if (active) {
          setStatus('invalid');
        }
      }
    }

    void validateCode();
    return () => {
      active = false;
    };
  }, [oobCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('As duas senhas não coincidem. Confira e tente novamente.');
      return;
    }
    if (!firebaseAuth) {
      setErrorMsg('Serviço de autenticação indisponível no momento.');
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmPasswordReset(firebaseAuth, oobCode, newPassword);

      // Tenta autenticar automaticamente e levar direto para o Dashboard
      if (accountEmail) {
        const loginRes = await loginWithEmail(accountEmail, newPassword);
        if (loginRes.ok) {
          window.history.replaceState({}, '', '/');
          onDone();
          return;
        }
      }

      setStatus('success');
    } catch {
      setErrorMsg(
        'Não foi possível salvar a senha. Este link pode ter expirado — solicite um novo link na tela de login.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoToLogin = () => {
    window.history.replaceState({}, '', '/');
    onDone();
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
          {status === 'validating' && (
            <div className="py-8 text-center space-y-2">
              <div className="w-8 h-8 border-2 border-sage/30 border-t-sage rounded-full animate-spin mx-auto" />
              <p className="text-sm text-graphite-muted">
                Validando seu link seguro...
              </p>
            </div>
          )}

          {status === 'invalid' && (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-terracotta-soft/70 text-terracotta flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="font-serif text-2xl text-graphite font-medium">
                  Link expirado ou inválido
                </h1>
                <p className="text-xs sm:text-sm text-graphite-muted leading-relaxed">
                  Por segurança, os links de criação e redefinição de senha expiram após algum tempo ou depois de serem usados. Solicite um novo link na tela de login.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full py-3 px-5 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar para o login e pedir novo link</span>
              </button>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-sage-soft text-sage flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="font-serif text-2xl text-graphite font-medium">
                  Senha definida com sucesso!
                </h1>
                <p className="text-xs sm:text-sm text-graphite-muted leading-relaxed">
                  Sua nova senha já está ativa para <strong>{accountEmail}</strong>. Agora você já pode entrar na Escola da Alma.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full py-3.5 px-5 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Ir para o login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {status === 'ready' && (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="font-serif text-2xl sm:text-[26px] text-graphite font-medium leading-snug">
                  {mode === 'firstAccess'
                    ? 'Bem-vinda à Escola da Alma'
                    : 'Criar nova senha'}
                </h1>
                <p className="text-xs sm:text-sm text-graphite-muted leading-relaxed">
                  {mode === 'firstAccess'
                    ? 'Escolha uma senha pessoal e segura para o seu primeiro acesso.'
                    : 'Escolha uma nova senha para voltar a acessar sua conta com tranquilidade.'}
                </p>
                {accountEmail && (
                  <p className="inline-block mt-1 px-3 py-1 rounded-full bg-linen border border-sand text-xs font-medium text-sage">
                    {accountEmail}
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-editorial bg-terracotta-soft/70 border border-terracotta/40 text-xs text-terracotta-dark flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-medium text-graphite-muted mb-1.5"
                  >
                    Nova senha (mínimo 6 caracteres)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-sage absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="new-password"
                      type={showNew ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Digite sua nova senha"
                      className="w-full pl-10 pr-11 py-3 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite placeholder:text-graphite-soft focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      aria-label={showNew ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-graphite-soft hover:text-graphite p-1"
                    >
                      {showNew ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-xs font-medium text-graphite-muted mb-1.5"
                  >
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-terracotta absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a senha escolhida"
                      className="w-full pl-10 pr-11 py-3 rounded-editorial bg-linen border border-sand-dark/80 text-sm text-graphite placeholder:text-graphite-soft focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-graphite-soft hover:text-graphite p-1"
                    >
                      {showConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-5 rounded-editorial bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-medium text-sm shadow-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span>
                    {isSubmitting ? 'Salvando senha...' : 'Salvar senha e entrar'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full py-1.5 text-xs font-medium text-graphite-muted hover:text-sage transition-colors"
              >
                Voltar para o login
              </button>
            </>
          )}

          <div className="pt-2 border-t border-sand/80 flex items-center justify-center gap-1.5 text-[11px] text-graphite-soft text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-sage shrink-0" />
            <span>
              Conexão segura • Sua senha é protegida diretamente pelo Firebase Authentication.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
