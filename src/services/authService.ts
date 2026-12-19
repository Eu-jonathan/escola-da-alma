import { MOCK_ADMIN_USER, MOCK_STUDENT_USER } from '../data/mockData';
import { AccessPlanType, StudentRecord, UserSession } from '../types';

const SESSION_STORAGE_KEY = 'escola_alma_session_v2';
const ADMIN_PIN_DEFAULT = 'fernanda2026';

export type LoginAttemptResult =
  | { ok: true; session: UserSession; confirmedFirstAccess?: boolean }
  | {
      ok: false;
      reason:
        | 'invalid_code'
        | 'invite_code_mismatch'
        | 'needs_confirmation'
        | 'confirmation_mismatch'
        | 'paused'
        | 'expired'
        | 'admin_pin';
      message: string;
    };

export function normalizePersonName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Normaliza datas tanto em DD/MM/AAAA quanto YYYY-MM-DD ou apenas dígitos DDMMAAAA para DD/MM/AAAA.
 */
export function normalizeBirthDate(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [yyyy, mm, dd] = trimmed.split('-');
    return `${dd}/${mm}/${yyyy}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 8) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  }
  return trimmed;
}

export function formatBirthDateMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function generateAccessCode(existingCodes: string[] = []): string {
  const existingSet = new Set(existingCodes.map((c) => c.toUpperCase()));
  for (let i = 0; i < 50; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `ALMA-${num}`;
    if (!existingSet.has(code)) return code;
  }
  return `ALMA-${Date.now().toString().slice(-4)}`;
}

export function generateInviteToken(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `conv-${randomPart}`;
}

export function buildInviteLink(inviteToken: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://escoladaalma.app';
  return `${origin}/?convite=${encodeURIComponent(inviteToken)}`;
}

export function computePlanExpiration(planType: AccessPlanType): {
  expiresAtIso?: string;
  expiresAtLabel: string;
} {
  if (planType === 'Vitalício') {
    return {
      expiresAtIso: undefined,
      expiresAtLabel: 'Acesso Vitalício',
    };
  }
  const now = new Date();
  const target = new Date(now);
  if (planType === 'Mensal') {
    target.setDate(target.getDate() + 30);
  } else {
    target.setFullYear(target.getFullYear() + 1);
  }
  const labelDate = target.toLocaleDateString('pt-BR');
  return {
    expiresAtIso: target.toISOString(),
    expiresAtLabel: `Válido até ${labelDate}`,
  };
}

export const authService = {
  getCurrentUser(): UserSession | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as UserSession;
    } catch {
      return null;
    }
  },

  /**
   * Valida entrada por Código de Acesso.
   * No 1º acesso (ou quando aberta pelo link de convite pela 1ª vez),
   * exige confirmação de Nome + Data de Nascimento idênticos ao cadastro da Fernanda.
   */
  attemptCodeLogin(params: {
    accessCode: string;
    confirmName?: string;
    confirmBirthDate?: string;
    inviteToken?: string | null;
    students: StudentRecord[];
  }): LoginAttemptResult {
    const cleanInputCode = params.accessCode.trim().toUpperCase();
    const normalizedCode = cleanInputCode.startsWith('ALMA-')
      ? cleanInputCode
      : /^\d{4}$/.test(cleanInputCode)
      ? `ALMA-${cleanInputCode}`
      : cleanInputCode;

    // Se veio por um link de convite (?convite=...), confere primeiro o titular do link
    const invitedStudent = params.inviteToken
      ? params.students.find((s) => s.inviteToken === params.inviteToken)
      : undefined;

    if (invitedStudent && invitedStudent.accessCode.toUpperCase() !== normalizedCode) {
      return {
        ok: false,
        reason: 'invite_code_mismatch',
        message:
          'O código digitado não corresponde a este link de convite. Confira o código enviado pela Dra. Fernanda.',
      };
    }

    const found =
      invitedStudent ??
      params.students.find((s) => s.accessCode.trim().toUpperCase() === normalizedCode);

    if (!found) {
      return {
        ok: false,
        reason: 'invalid_code',
        message:
          'Código de acesso não encontrado. Solicite seu código ou link diretamente com a Dra. Fernanda Machado.',
      };
    }

    if (found.status === 'Pausado') {
      return {
        ok: false,
        reason: 'paused',
        message:
          'Este código encontra-se temporariamente pausado. Fale com a Dra. Fernanda para reativá-lo.',
      };
    }

    if (found.planType !== 'Vitalício' && found.expiresAtIso) {
      const exp = new Date(found.expiresAtIso).getTime();
      if (exp < Date.now()) {
        return {
          ok: false,
          reason: 'expired',
          message: `O período do seu acesso ${found.planType} encerrou. Fale com a Dra. Fernanda para renovar.`,
        };
      }
    }

    // Se ainda não confirmou o 1º acesso (ou está entrando pelo link pela 1ª vez)
    if (!found.firstAccessConfirmed) {
      const typedName = params.confirmName?.trim() ?? '';
      const typedBirth = params.confirmBirthDate?.trim() ?? '';

      if (!typedName || !typedBirth) {
        return {
          ok: false,
          reason: 'needs_confirmation',
          message:
            'Primeiro acesso identificado! Para sua segurança, confirme abaixo seu nome completo e sua data de nascimento.',
        };
      }

      const nameMatches =
        normalizePersonName(typedName) === normalizePersonName(found.name);
      const birthMatches =
        normalizeBirthDate(typedBirth) === normalizeBirthDate(found.birthDate);

      if (!nameMatches || !birthMatches) {
        return {
          ok: false,
          reason: 'confirmation_mismatch',
          message:
            'O nome ou a data de nascimento não conferem com o cadastro registrado pela Dra. Fernanda. Verifique com calma e tente novamente.',
        };
      }
    }

    const firstName = found.name.trim().split(' ')[0] || 'Aluna';
    const session: UserSession = {
      id: found.id,
      name: found.name,
      firstName,
      role: 'student',
      avatarUrl: MOCK_STUDENT_USER.avatarUrl,
      joinedAt: `Acesso criado em ${found.joinedAt}`,
      bio: 'Espaço reservado de acolhimento, cursos em vídeo, livros digitais e diário prático de TCC.',
      planType: found.planType,
      expiresAtLabel: found.expiresAtLabel,
      accessCode: found.accessCode,
    };

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    return {
      ok: true,
      session,
      confirmedFirstAccess: !found.firstAccessConfirmed,
    };
  },

  loginAsAdmin(password?: string): LoginAttemptResult {
    if (
      password !== undefined &&
      password.trim() !== '' &&
      password !== ADMIN_PIN_DEFAULT
    ) {
      return {
        ok: false,
        reason: 'admin_pin',
        message: 'Chave administrativa incorreta (dica MVP: fernanda2026).',
      };
    }
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(MOCK_ADMIN_USER));
    return { ok: true, session: MOCK_ADMIN_USER };
  },

  logout(): void {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  },
};
