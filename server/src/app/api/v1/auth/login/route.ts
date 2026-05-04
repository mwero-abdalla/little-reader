import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/db';
import Account from '@/models/Account';
import { login } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, account.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Start session
    await login({
      id: account.id,
      name: account.name,
      type: account.type,
      orgId: account.orgId,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: account.id,
        name: account.name,
        type: account.type,
      }
    });

  } catch (error: unknown) {
    console.error('[AUTH] Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
