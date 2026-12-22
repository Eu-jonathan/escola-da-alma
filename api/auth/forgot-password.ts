import type { IncomingMessage, ServerResponse } from 'node:http';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Resend } from 'resend';

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

type VercelResponse = ServerResponse & {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

interface ForgotPasswordBody {
  email?: string;
}

function initFirebaseAdminAuth() {
  if (getApps().length === 0) {
    const projectId =
      process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (!projectId || !clientEmail || !rawPrivateKey) {
      throw new Error(
        'Credenciais do Firebase Admin ausentes no servidor.'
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

  return getAuth();
}

function parseBody(body: unknown): ForgotPasswordBody {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as ForgotPasswordBody;
    } catch {
      return {};
    }
  }
  return body as ForgotPasswordBody;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildResetEmailHtml(params: {
  firstName: string;
  email: string;
  resetLink: string;
}): string {
  const safeName = escapeHtml(params.firstName || 'aluna');
  const safeEmail = escapeHtml(params.email);
  const safeLink = escapeHtml(params.resetLink);

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Redefinir senha — Escola da Alma</title>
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
                Olá, ${safeName}.
              </h1>
              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#2F2E2C;">
                Recebemos um pedido para redefinir a senha da sua conta <strong>${safeEmail}</strong> na <strong>Escola da Alma</strong>.
              </p>
              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.65;color:#4E4B47;">
                Clique no botão abaixo para escolher uma nova senha com calma e segurança. Se você não fez esse pedido, pode ignorar este e-mail tranquilamente.
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" width="100%">
                <tr>
                  <td align="center" style="padding:4px 0 22px 0;">
                    <a href="${safeLink}" style="display:inline-block;background-color:#C47D64;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:600;padding:14px 28px;border-radius:12px;">
                      Criar nova senha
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
                No seu tempo, sem pressa.<br />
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

  const body = parseBody(req.body);
  const email = (body.email || '').trim().toLowerCase();

  if (!email || !email.includes('@')) {
    return res.status(400).json({
      ok: false,
      message: 'Informe um e-mail válido para receber o link de redefinição.',
    });
  }

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const resendFrom = (process.env.RESEND_FROM_EMAIL || '').trim();

  // Sem Resend configurado, sinaliza ao cliente usar o envio nativo do Firebase Auth
  if (!resendApiKey || !resendFrom) {
    return res.status(200).json({
      ok: true,
      useNativeFallback: true,
    });
  }

  try {
    const adminAuth = initFirebaseAdminAuth();
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      // Resposta genérica para não expor quais e-mails estão cadastrados
      if (code === 'auth/user-not-found') {
        return res.status(200).json({
          ok: true,
          emailSent: true,
          message:
            'Se este e-mail estiver cadastrado na Escola da Alma, você receberá em instantes um link para criar sua nova senha.',
        });
      }
      throw err;
    }

    const rawResetLink = await adminAuth.generatePasswordResetLink(email);
    let oobCode = '';
    try {
      oobCode = new URL(rawResetLink).searchParams.get('oobCode') || '';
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

    const resetLink = oobCode
      ? `${appUrl}/definir-senha?oobCode=${encodeURIComponent(oobCode)}&mode=resetPassword`
      : rawResetLink;

    const firstName =
      (userRecord.displayName || '').trim().split(' ')[0] || 'aluna';

    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: resendFrom,
      to: [email],
      subject: 'Escola da Alma — Link para criar nova senha',
      html: buildResetEmailHtml({ firstName, email, resetLink }),
    });

    if (error) {
      console.error('[forgot-password] Erro Resend:', error);
      return res.status(200).json({
        ok: true,
        useNativeFallback: true,
      });
    }

    return res.status(200).json({
      ok: true,
      emailSent: true,
      message:
        'Se este e-mail estiver cadastrado na Escola da Alma, você receberá em instantes um link para criar sua nova senha.',
    });
  } catch (err) {
    console.error('[forgot-password] Erro:', err);
    return res.status(200).json({
      ok: true,
      useNativeFallback: true,
    });
  }
}
