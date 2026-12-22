import type { IncomingMessage, ServerResponse } from 'node:http';
import crypto from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[]>;
};

type VercelResponse = ServerResponse & {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000; // 15 minutos
const RATE_LIMIT_COLLECTION = '_securityRateLimits';

function initFirebaseAdmin() {
  if (getApps().length === 0) {
    const projectId =
      process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (!projectId || !clientEmail || !rawPrivateKey) {
      throw new Error(
        'Credenciais do Firebase Admin ausentes no servidor (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).'
      );
    }

    const privateKey = rawPrivateKey
      .replace(/^"|"$/g, '')
      .replace(/\\n/g, '\n');

    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  return {
    adminAuth: getAuth(),
    adminDb: getFirestore(),
  };
}

function normalizePersonName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function normalizeBirthDate(value: string): string {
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

function getClientIpHash(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
    ? forwarded.split(',')[0].trim()
    : req.socket?.remoteAddress || 'unknown-ip';

  return crypto
    .createHash('sha256')
    .update(`escola-alma-rl:${rawIp}`)
    .digest('hex');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Método não permitido.' });
  }

  try {
    const { adminAuth, adminDb } = initFirebaseAdmin();
    const ipHash = getClientIpHash(req);
    const rateRef = adminDb.collection(RATE_LIMIT_COLLECTION).doc(ipHash);
    const now = Date.now();

    // 1. Verifica bloqueio ativo de Rate Limit (5 erros = 15 min)
    const rateSnap = await rateRef.get();
    if (rateSnap.exists) {
      const rateData = rateSnap.data() as {
        attempts?: number;
        lockedUntilMs?: number;
        lastFailureMs?: number;
      };
      if (rateData.lockedUntilMs && rateData.lockedUntilMs > now) {
        const remainingMin = Math.max(
          1,
          Math.ceil((rateData.lockedUntilMs - now) / 60000)
        );
        return res.status(429).json({
          ok: false,
          reason: 'rate_limited',
          message: `Muitas tentativas incorretas. Por segurança, aguarde ${remainingMin} minuto(s) antes de tentar novamente.`,
        });
      }
    }

    const recordFailure = async () => {
      await adminDb.runTransaction(async (tx) => {
        const snap = await tx.get(rateRef);
        const data = snap.exists
          ? (snap.data() as {
              attempts?: number;
              lastFailureMs?: number;
              lockedUntilMs?: number;
            })
          : {};
        const withinWindow =
          data.lastFailureMs && now - data.lastFailureMs < LOCK_WINDOW_MS;
        const nextAttempts = (withinWindow ? data.attempts || 0 : 0) + 1;

        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          tx.set(rateRef, {
            attempts: 0,
            lastFailureMs: now,
            lockedUntilMs: now + LOCK_WINDOW_MS,
          });
        } else {
          tx.set(rateRef, {
            attempts: nextAttempts,
            lastFailureMs: now,
            lockedUntilMs: 0,
          });
        }
      });
    };

    const body = (req.body || {}) as {
      accessCode?: string;
      confirmName?: string;
      confirmBirthDate?: string;
      inviteToken?: string | null;
      termsAccepted?: boolean;
    };

    const rawCode = String(body.accessCode || '').trim().toUpperCase();
    if (!rawCode || rawCode.length < 4 || rawCode.length > 32) {
      await recordFailure();
      return res.status(401).json({
        ok: false,
        reason: 'invalid_code',
        message:
          'Código de acesso inválido. Confira o código enviado pela Dra. Fernanda Machado.',
      });
    }

    const normalizedCode = rawCode.startsWith('ALMA-') ? rawCode : `ALMA-${rawCode}`;
    const inviteToken = body.inviteToken ? String(body.inviteToken).trim() : '';

    // 2. Busca estritamente no servidor (a lista de alunas jamais vai para o navegador)
    let studentDoc: FirebaseFirestore.QueryDocumentSnapshot | undefined;

    if (inviteToken) {
      const inviteQuery = await adminDb
        .collection('students')
        .where('inviteToken', '==', inviteToken)
        .limit(1)
        .get();

      if (inviteQuery.empty) {
        await recordFailure();
        return res.status(401).json({
          ok: false,
          reason: 'invalid_code',
          message: 'Link de convite inválido ou expirado.',
        });
      }

      const candidate = inviteQuery.docs[0];
      const candidateCode = String(candidate.data().accessCode || '')
        .trim()
        .toUpperCase();

      if (candidateCode !== normalizedCode && candidateCode !== rawCode) {
        await recordFailure();
        return res.status(401).json({
          ok: false,
          reason: 'invite_code_mismatch',
          message:
            'O código digitado não corresponde a este link de convite. Confira o código enviado pela Dra. Fernanda.',
        });
      }

      studentDoc = candidate;
    } else {
      let codeQuery = await adminDb
        .collection('students')
        .where('accessCode', '==', normalizedCode)
        .limit(1)
        .get();

      if (codeQuery.empty && rawCode !== normalizedCode) {
        codeQuery = await adminDb
          .collection('students')
          .where('accessCode', '==', rawCode)
          .limit(1)
          .get();
      }

      if (!codeQuery.empty) {
        studentDoc = codeQuery.docs[0];
      }
    }

    if (!studentDoc) {
      await recordFailure();
      return res.status(401).json({
        ok: false,
        reason: 'invalid_code',
        message:
          'Código de acesso não encontrado. Solicite seu código ou link diretamente com a Dra. Fernanda Machado.',
      });
    }

    const student = studentDoc.data() as {
      name: string;
      birthDate: string;
      accessCode: string;
      firstAccessConfirmed?: boolean;
      activatedAt?: string;
      joinedAt?: string;
      status: 'Ativo' | 'Pausado';
      planType: 'Mensal' | 'Anual' | 'Vitalício';
      expiresAtIso?: string;
      expiresAtLabel?: string;
    };

    if (student.status !== 'Ativo') {
      return res.status(403).json({
        ok: false,
        reason: 'paused',
        message:
          'Este acesso encontra-se temporariamente pausado. Fale com a Dra. Fernanda para reativá-lo.',
      });
    }

    if (student.planType !== 'Vitalício' && student.expiresAtIso) {
      const expMs = new Date(student.expiresAtIso).getTime();
      if (!Number.isNaN(expMs) && expMs < now) {
        return res.status(403).json({
          ok: false,
          reason: 'expired',
          message: `O período do seu acesso ${student.planType} encerrou. Fale com a Dra. Fernanda para renovar.`,
        });
      }
    }

    // 3. Confirmação obrigatória de identidade + LGPD no 1º acesso
    if (!student.firstAccessConfirmed) {
      const typedName = String(body.confirmName || '').trim();
      const typedBirth = String(body.confirmBirthDate || '').trim();

      if (!typedName || !typedBirth) {
        return res.status(200).json({
          ok: false,
          reason: 'needs_confirmation',
          message:
            'Primeiro acesso identificado! Para sua segurança, confirme seu nome completo, sua data de nascimento e o aceite dos Termos de Privacidade.',
        });
      }

      if (!body.termsAccepted) {
        return res.status(400).json({
          ok: false,
          reason: 'terms_required',
          message:
            'Para concluir seu primeiro acesso, marque a confirmação dos Termos de Uso e Privacidade (LGPD).',
        });
      }

      const nameOk =
        normalizePersonName(typedName) === normalizePersonName(student.name);
      const birthOk =
        normalizeBirthDate(typedBirth) === normalizeBirthDate(student.birthDate);

      if (!nameOk || !birthOk) {
        await recordFailure();
        return res.status(401).json({
          ok: false,
          reason: 'confirmation_mismatch',
          message:
            'O nome ou a data de nascimento não conferem com o cadastro registrado pela Dra. Fernanda.',
        });
      }
    }

    // 4. Sucesso: limpa rate limit, atualiza carimbo de acesso e emite Firebase Custom Token
    const dateBr = new Date().toLocaleDateString('pt-BR');
    const timeBr = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const updates: Record<string, unknown> = {
      lastAccess: `${dateBr} às ${timeBr}`,
    };

    if (!student.firstAccessConfirmed) {
      updates.firstAccessConfirmed = true;
      updates.activatedAt = student.activatedAt || dateBr;
      updates.termsAcceptedAt = new Date().toISOString();
    }

    await Promise.all([
      studentDoc.ref.update(updates),
      rateRef.delete().catch(() => undefined),
    ]);

    const customToken = await adminAuth.createCustomToken(studentDoc.id, {
      role: 'student',
      planType: student.planType,
    });

    const firstName = student.name.trim().split(' ')[0] || 'Aluna';

    return res.status(200).json({
      ok: true,
      customToken,
      session: {
        id: studentDoc.id,
        name: student.name,
        firstName,
        role: 'student',
        joinedAt: `Acesso criado em ${student.joinedAt || dateBr}`,
        bio: 'Espaço reservado de acolhimento, cursos em vídeo, livros digitais e diário prático de TCC.',
        planType: student.planType,
        expiresAtLabel: student.expiresAtLabel,
        accessCode: student.accessCode,
      },
    });
  } catch (err) {
    console.error('[verify-student] Erro interno:', err);
    return res.status(500).json({
      ok: false,
      reason: 'server_error',
      message:
        'Não foi possível validar o acesso no momento. Verifique a configuração do servidor Firebase.',
    });
  }
}
