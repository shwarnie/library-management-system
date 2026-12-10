import { Injectable, Logger } from '@nestjs/common';

interface PasswordResetEmail {
  to: string;
  name: string;
  resetUrl: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly apiKey = process.env.RESEND_API_KEY;
  private readonly from =
    process.env.MAIL_FROM ?? 'Shani Finds <onboarding@resend.dev>';

  async sendPasswordResetEmail({ to, name, resetUrl }: PasswordResetEmail) {
    if (!this.apiKey) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('RESEND_API_KEY is not configured');
      }

      // Never log the reset URL: the token in it is a bearer credential.
      // In development the link is returned in the API response instead.
      this.logger.log(
        'Password reset email not sent: RESEND_API_KEY is not configured (development only).',
      );
      return;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [to],
        subject: 'Reset your Shani Finds password',
        text: `Hello ${name},\n\nUse this link to choose a new password. It expires in 1 hour.\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
        html: `<div style="font-family:Georgia,serif;color:#2a1c12;line-height:1.6">
  <p>Hello ${name},</p>
  <p>Use the button below to choose a new password. The link expires in 1 hour.</p>
  <p><a href="${resetUrl}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#a4542a;color:#fff8ec;text-decoration:none;font-weight:700">Reset password</a></p>
  <p>If you did not request this, you can ignore this email.</p>
</div>`,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Resend rejected the password reset email (${response.status}): ${detail}`,
      );
    }
  }
}
