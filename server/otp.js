import crypto from 'crypto';
import db from './db.js';
import adminClient from './insforgeClient.js';

export function generateOtpCode() {
  return crypto.randomInt(100000, 999999).toString();
}

function buildOtpHtml(code) {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #09090b; color: #fafafa; padding: 32px; border-radius: 16px;">
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: -0.5px;">IDEON — AIET Mijar</h2>
        <p style="color: #a1a1aa; font-size: 13px; margin: 4px 0 0;">One Idea Can Change Everything.</p>
      </div>
      <p style="font-size: 14px; line-height: 1.6; color: #d4d4d8;">Use the following single-use verification code to confirm your email address on the IDEON Student Innovation Platform:</p>
      <div style="background: #18181b; border: 1px solid #27272a; padding: 20px; border-radius: 12px; text-align: center; margin: 24px 0;">
        <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #ffffff;">${code}</span>
      </div>
      <p style="font-size: 12px; color: #71717a;">This code expires in 10 minutes. If you did not request this verification, you can safely ignore this email.</p>
    </div>
  `;
}

export async function sendEmailOtp(email, code) {
  const cleanEmail = email.trim().toLowerCase();
  await db.saveOtp(cleanEmail, 'email', code);

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'IDEON AIET <onboarding@resend.dev>',
          to: cleanEmail,
          subject: `${code} is your IDEON Verification Code — AIET Mijar`,
          html: buildOtpHtml(code)
        })
      });
      const resData = await response.json();
      if (response.ok) {
        return { success: true, configured: true, provider: 'resend', id: resData.id };
      }
      console.error('[EMAIL OTP] Resend error:', resData);
    } catch (err) {
      console.error('[EMAIL OTP] Failed to send via Resend:', err);
    }
  }

  // Try InsForge built-in email service if available on project plan
  if (process.env.INSFORGE_API_KEY) {
    try {
      const { data, error } = await adminClient.emails.send({
        to: cleanEmail,
        subject: `${code} is your IDEON Verification Code — AIET Mijar`,
        html: buildOtpHtml(code),
        from: 'IDEON AIET'
      });
      if (!error && data) {
        return { success: true, configured: true, provider: 'insforge_email', id: data.id };
      }
    } catch (err) {
      // Fall through if plan does not include custom emails
    }
  }

  return {
    success: false,
    configured: false,
    provider: 'unconfigured',
    deliveredTo: cleanEmail,
    notice: 'Live email provider is not configured. Add RESEND_API_KEY (or upgrade InsForge plan for emails.send) in .env to deliver email OTPs.'
  };
}

export async function sendSmsOtp(phone, code) {
  const cleanPhone = phone.replace(/[\s-]/g, '');
  await db.saveOtp(cleanPhone, 'sms', code);

  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;

  if (twilioSid && twilioAuthToken && twilioFrom) {
    try {
      const auth = Buffer.from(`${twilioSid}:${twilioAuthToken}`).toString('base64');
      const params = new URLSearchParams();
      params.append('To', cleanPhone.startsWith('+') ? cleanPhone : `+91${cleanPhone}`);
      params.append('From', twilioFrom);
      params.append('Body', `[IDEON AIET] Your verification code is ${code}. Valid for 10 mins. Do not share this code.`);

      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
      });
      const data = await response.json();
      if (response.ok) {
        return { success: true, configured: true, provider: 'twilio', sid: data.sid };
      }
      console.error('[SMS OTP] Twilio error:', data);
    } catch (err) {
      console.error('[SMS OTP] Failed to send via Twilio:', err);
    }
  }

  const msg91AuthKey = process.env.MSG91_AUTH_KEY;
  if (msg91AuthKey) {
    try {
      const response = await fetch('https://api.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          'authkey': msg91AuthKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_OTP_TEMPLATE_ID || '',
          mobile: cleanPhone.replace(/^\+/, ''),
          otp: code
        })
      });
      const data = await response.json();
      if (response.ok) {
        return { success: true, configured: true, provider: 'msg91' };
      }
      console.error('[SMS OTP] MSG91 error:', data);
    } catch (err) {
      console.error('[SMS OTP] Failed to send via MSG91:', err);
    }
  }

  return {
    success: false,
    configured: false,
    provider: 'unconfigured',
    deliveredTo: cleanPhone,
    notice: 'Live SMS provider is not configured. Add TWILIO_* or MSG91_* credentials in .env to deliver SMS OTPs.'
  };
}

export async function verifyCode(destination, channel, code) {
  return db.verifyOtpRecord(destination, channel, code);
}
