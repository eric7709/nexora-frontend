import { createHash } from 'node:crypto';

const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

/** Signs one Cloudinary upload for a signed-in staff member. The API secret stays on the server. */
export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization) return Response.json({ message: 'Sign in first.' }, { status: 401 });

  const me = await fetch(`${API}/api/auth/me`, { headers: { authorization }, cache: 'no-store' }).catch(() => null);
  if (!me) {
    return Response.json({ message: `The app server cannot reach the backend at ${API}.` }, { status: 502 });
  }
  if (!me.ok) {
    const message = me.status === 401 || me.status === 403
      ? 'Your session has expired. Sign out, then sign in again.'
      : `The backend returned ${me.status} while checking your session.`;
    return Response.json({ message }, { status: me.status });
  }

  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloudName || !apiKey || !secret) {
    return Response.json({ message: 'Cloudinary is not set up on the server.' }, { status: 500 });
  }

  const params = {
    allowed_formats: 'jpg,jpeg,png,webp',
    folder: process.env.CLOUDINARY_FOLDER || 'receipts',
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  // Cloudinary signs the parameters in alphabetical order, followed by the secret.
  const toSign = Object.entries(params).map(([key, value]) => `${key}=${value}`).join('&');
  const signature = createHash('sha1').update(toSign + secret).digest('hex');

  return Response.json({ cloudName, fields: { ...params, api_key: apiKey, signature } });
}
