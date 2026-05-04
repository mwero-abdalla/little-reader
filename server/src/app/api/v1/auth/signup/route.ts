import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/db';
import Account from '@/models/Account';
import { login } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { id, type, name, email, phone, password, countryCode } = body;

    if (!id || !type || !name || !password || !countryCode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check for existing account
    const existing = await Account.findOne({ $or: [{ id }, { email }] });
    if (existing) {
      return NextResponse.json({ error: 'Account already exists' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = Date.now();

    const account = await Account.create({
      id,
      type,
      name,
      email,
      phone,
      passwordHash,
      countryCode,
      createdAt: now,
      updatedAt: now,
    });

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
    console.error('[AUTH] Signup error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
