import nodemailer from 'nodemailer'
import { render } from '@react-email/render'
import { ResetPasswordEmail } from '@/emails/reset-password'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || 'test@example.com',
    pass: process.env.SMTP_PASS || 'password',
  },
})

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    })

    console.log('Email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Email error:', error)
    return { success: false, error }
  }
}

export async function sendPasswordResetEmail({
  to,
  resetToken,
  userName,
}: {
  to: string
  resetToken: string
  userName: string
}) {
  const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`

  const emailHtml = await render(
    ResetPasswordEmail({
      userName,
      resetUrl,
    })
  )

  return sendEmail({
    to,
    subject: 'Reset Your Farm Fund Password',
    html: emailHtml,
  })
}

export async function verifyEmailConfig() {
  try {
    await transporter.verify()
    console.log('✅ Email configuration verified')
    return true
  } catch (error) {
    console.error('❌ Email configuration failed:', error)
    return false
  }
}
