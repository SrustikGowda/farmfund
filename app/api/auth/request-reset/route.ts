import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendPasswordResetEmail } from '@/lib/email'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { message: 'Email is required' },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await db.user.findUnique({
      where: { email },
    })

    if (!user) {
      // Don't reveal if user exists or not
      return NextResponse.json(
        {
          message:
            'If an account with that email exists, you will receive a reset email',
        },
        { status: 200 }
      )
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    // Store reset token in database
    await db.passwordReset.upsert({
      where: { email },
      update: {
        token: resetToken,
        expires: resetTokenExpiry,
      },
      create: {
        email,
        token: resetToken,
        expires: resetTokenExpiry,
      },
    })

    // Send reset email
    await sendPasswordResetEmail({
      to: email,
      resetToken,
      userName: user.name,
    })

    return NextResponse.json(
      { message: 'Reset email sent successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Password reset request error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}
