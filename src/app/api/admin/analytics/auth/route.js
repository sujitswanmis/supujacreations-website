import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  isAdminConfigured,
  isRequestAuthenticated,
  verifyAdminPassword,
} from '../../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  return NextResponse.json({
    authenticated: isRequestAuthenticated(req),
    configured: isAdminConfigured(),
  });
}

export async function POST(req) {
  try {
    if (!isAdminConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          error:
            'ADMIN_ANALYTICS_PASSWORD is not configured on the server environment.',
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { ok: false, error: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({ ok: true, authenticated: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
      secure: process.env.NODE_ENV === 'production',
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}
