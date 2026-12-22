import type { IncomingMessage, ServerResponse } from 'node:http';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { Resend } from 'resend';

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

type VercelResponse = ServerResponse & {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

type AccessPlanType = 'Mensal' | 'Anual' | 'Vitalício';

interface CreateStudentBody {
  name?: string;
  email?: string;
  planType?: AccessPlanType;
  unlockedCourseIds?: string[];
  unlockedBookIds?: string[];
  allBooksUnlocked?: boolean;
}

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

function parseBody(body: unknown): CreateStudentBody {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as CreateStudentBody;
    } catch {
      return {};
    }
  }
  return body as CreateStudentBody;
}

function computePlanExpiration(planType: AccessPlanType): {
  expiresAtIso?: string;
  expiresAtLabel: string;
} {
  if (planType === 'Vitalício') {
    return {
      expiresAtIso: undefined,
      expiresAtLabel: 'Acesso Vitalício',
    };
  }
  const target = new Date();
  if (planType === 'Mensal') {
    target.setDate(target.getDate() + 30);
  } else {
    target.setFullYear(target.getFullYear() + 1);
  }
  return {
    expiresAtIso: target.toISOString(),
    expiresAtLabel: `Válido até ${target.toLocaleDateString('pt-BR')}`,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildInviteEmailHtml(params: {
  name: string;
  email: string;
  planType: AccessPlanType;
  setupLink: string;
}): string {
  const safeName = escapeHtml(params.name.split(' ')[0] || params.name);
  const safeEmail = escapeHtml(params.email);
  const safeLink = escapeHtml(params.setupLink);
  const safePlan = escapeHtml(params.planType);

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Bem-vinda à Escola da Alma</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:'DM Sans',Arial,sans-serif;color:#2F2E2C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #EAE2D6;border-radius:16px;overflow:hidden;">
          <tr>
            <td align="center" style="background-color:#FAF7F2;padding:28px 24px 18px 24px;border-bottom:1px solid #EAE2D6;">
              <img src="https://escola-da-alma-fernanda.vercel.app/brand/logo-completa.jpg" alt="Escola da Alma" style="max-width:190px;height:auto;border-radius:12px;display:block;" />
              <p style="margin:12px 0 0 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#4A665A;font-weight:600;">
                Método Fernanda Machado • Psicologia &amp; TCC
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 28px 12px 28px;">
              <h1 style="margin:0 0 12px 0;font-family:Georgia,'Playfair Display',serif;font-size:24px;font-weight:500;color:#4A665A;">
                Olá, ${safeName}. Seja muito bem-vinda!
              </h1>
              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#2F2E2C;">
                Seu acesso à <strong>Escola da Alma</strong> foi liberado com muito carinho pela Dra. Fernanda Machado.
              </p>
              <div style="background-color:#FAF7F2;border:1px solid #EAE2D6;border-radius:12px;padding:14px 16px;margin:18px 0;">
                <p style="margin:0 0 4px 0;font-size:12px;color:#66635E;">Seu e-mail de acesso</p>
                <p style="margin:0;font-size:14px;font-weight:600;color:#2F2E2C;">${safeEmail}</p>
                <p style="margin:10px 0 0 0;font-size:12px;color:#4A665A;">Plano liberado: <strong>${safePlan}</strong></p>
              </div>
              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.65;color:#4E4B47;">
                Para realizar o seu primeiro acesso, clique no botão abaixo e escolha a sua senha pessoal com calma e segurança.
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" width="100%">
                <tr>
                  <td align="center" style="padding:4px 0 22px 0;">
                    <a href="${safeLink}" style="display:inline-block;background-color:#C47D64;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:600;padding:14px 28px;border-radius:12px;">
                      Criar minha senha e acessar
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 16px 0;font-size:12px;line-height:1.55;color:#7A756E;">
                Se o botão não abrir, copie e cole este link no navegador:<br />
                <a href="${safeLink}" style="color:#4A665A;word-break:break-all;">${safeLink}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#EAE2D6;padding:16px 24px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#4E4B47;line-height:1.5;">
                No seu tempo, sem pressa. Este espaço foi criado para o seu acolhimento e evolução.<br />
                <span style="color:#4A665A;font-weight:600;">Escola da Alma — Dra. Fernanda Machado</span>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Método não permitido.' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const idToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';

    if (!idToken) {
      return res.status(401).json({ ok: false, message: 'Token não fornecido.' });
    }

    const { adminAuth, adminDb } = initFirebaseAdmin();
    const decoded = await adminAuth.verifyIdToken(idToken);

    const isAdmin = decoded.admin === true || decoded.role === 'admin';
    if (!isAdmin) {
      return res.status(403).json({
        ok: false,
        message: 'Apenas a Psicóloga Administradora pode cadastrar alunas.',
      });
    }

    const body = parseBody(req.body);
    const name = (body.name || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const planType: AccessPlanType =
      body.planType === 'Mensal' || body.planType === 'Anual'
        ? body.planType
        : 'Vitalício';
    const unlockedCourseIds = Array.isArray(body.unlockedCourseIds)
      ? Array.from(
          new Set(body.unlockedCourseIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0))
        )
      : [];
    const unlockedBookIds = Array.isArray(body.unlockedBookIds)
      ? Array.from(
          new Set(body.unlockedBookIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0))
        )
      : [];
    const allBooksUnlocked = Boolean(body.allBooksUnlocked);

    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({
        ok: false,
        message: 'Informe um nome válido e um e-mail válido para a aluna.',
      });
    }

    // Cria o usuário no Firebase Auth ou reaproveita caso o e-mail já exista
    let uid = '';
    let reusedExisting = false;
    try {
      const existing = await adminAuth.getUserByEmail(email);
      uid = existing.uid;
      reusedExisting = true;
      if (existing.displayName !== name) {
        await adminAuth.updateUser(uid, { displayName: name });
      }
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/user-not-found') {
        const created = await adminAuth.createUser({
          email,
          displayName: name,
          emailVerified: false,
        });
        uid = created.uid;
      } else {
        throw err;
      }
    }

    // Garante que não sobrescreva um Admin existente
    const userRecord = await adminAuth.getUser(uid);
    const existingClaims = userRecord.customClaims || {};
    if (existingClaims.admin === true || existingClaims.role === 'admin') {
      return res.status(400).json({
        ok: false,
        message: 'Este e-mail pertence a uma conta Administradora.',
      });
    }

    await adminAuth.setCustomUserClaims(uid, {
      ...existingClaims,
      role: 'student',
    });

    const expiration = computePlanExpiration(planType);
    const nowLabel = new Date().toLocaleDateString('pt-BR');
    const studentDoc = {
      id: uid,
      name,
      email,
      status: 'active' as const,
      planType,
      unlockedCourseIds,
      unlockedBookIds,
      allBooksUnlocked,
      joinedAt: nowLabel,
      lastAccess: 'Aguardando 1º acesso',
      progressPercent: 0,
      ...(expiration.expiresAtIso ? { expiresAtIso: expiration.expiresAtIso } : {}),
      expiresAtLabel: expiration.expiresAtLabel,
      createdAtMs: Date.now(),
    };

    await adminDb
      .collection('students')
      .doc(uid)
      .set(studentDoc, { merge: true });

    const rawResetLink = await adminAuth.generatePasswordResetLink(email);

    let oobCode = '';
    try {
      const parsed = new URL(rawResetLink);
      oobCode = parsed.searchParams.get('oobCode') || '';
    } catch {
      oobCode = '';
    }

    const headerOrigin =
      typeof req.headers.origin === 'string' ? req.headers.origin : '';
    const forwardedProto =
      typeof req.headers['x-forwarded-proto'] === 'string'
        ? req.headers['x-forwarded-proto'].split(',')[0].trim()
        : 'https';
    const hostHeader =
      typeof req.headers.host === 'string' ? req.headers.host : '';
    const fallbackOrigin = hostHeader
      ? `${forwardedProto}://${hostHeader}`
      : 'https://escola-da-alma-fernanda.vercel.app';
    const appUrl = (
      process.env.APP_URL ||
      headerOrigin ||
      fallbackOrigin
    ).replace(/\/+$/, '');

    const setupLink = oobCode
      ? `${appUrl}/definir-senha?oobCode=${encodeURIComponent(oobCode)}&mode=firstAccess`
      : rawResetLink;

    let emailSent = false;
    let emailError: string | undefined;
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = (process.env.RESEND_FROM_EMAIL || '').trim();

    if (resendApiKey && resendFrom) {
      try {
        const resend = new Resend(resendApiKey);
        const { error } = await resend.emails.send({
          from: resendFrom,
          to: [email],
          subject: 'Bem-vinda à Escola da Alma — Crie sua senha de acesso',
          html: buildInviteEmailHtml({
            name,
            email,
            planType,
            setupLink,
          }),
        });
        if (error) {
          emailError = error.message;
        } else {
          emailSent = true;
        }
      } catch (err) {
        emailError = err instanceof Error ? err.message : 'Erro ao enviar e-mail.';
      }
    }

    return res.status(200).json({
      ok: true,
      uid,
      reusedExisting,
      student: studentDoc,
      setupLink,
      emailSent,
      emailError,
    });
  } catch (err) {
    console.error('[create-student] Erro:', err);
    return res.status(500).json({
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : 'Erro interno ao cadastrar a aluna.',
    });
  }
}
