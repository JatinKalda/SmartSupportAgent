const nodemailer = require('nodemailer');
const axios = require('axios');

// 1. Create a reusable transporter using Gmail SMTP or Ethereal SMTP fallback (Connected)
const transporter = nodemailer.createTransport(
  process.env.GMAIL_USER && process.env.GMAIL_PASS
    ? {
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS.replace(/\s+/g, ''),
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 5000,
      }
    : {
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
          user: 'justina.kihn0@ethereal.email',
          pass: 'qmfDRYh2jUp29PwBVv',
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 5000,
      }
);

// Verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('📧 Mailer transport setup failed:', error.message);
  } else {
    const target = process.env.GMAIL_USER ? `Gmail SMTP (${process.env.GMAIL_USER})` : 'Ethereal sandbox';
    console.log(`📧 Mailer transport initialized & connected to ${target}`);
  }
});

/**
 * Helper to send email via Resend API
 */
async function sendViaResend(toEmail, subject, htmlContent) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not defined');
  }

  const response = await axios.post(
    'https://api.resend.com/emails',
    {
      from: 'SmartSupport Desk <onboarding@resend.dev>',
      to: toEmail,
      subject: subject,
      html: htmlContent
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data;
}

/**
 * Send an email to the customer when a support ticket is created
 */
async function sendTicketCreatedEmail(toEmail, ticketId, customerName, issue, aiResponse) {
  if (!toEmail) {
    console.log(`📧 Simulation: Ticket #${ticketId} created email not sent (no email address).`);
    return;
  }

  // Parse response field out of raw Gemini output
  const responseMatch = aiResponse.match(/Response:\s*([\s\S]+)$/i);
  const cleanResponse = responseMatch ? responseMatch[1].trim() : aiResponse;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; margin-bottom: 5px;">SmartSupport</h2>
      <p style="color: #64748b; font-size: 12px; margin-top: 0;">AI Customer Desk System</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      
      <p>Hello <strong>${customerName}</strong>,</p>
      <p>Your support ticket has been received and successfully logged in our ledger.</p>
      
      <div style="background-color: #f8fafc; border-left: 4px solid #6366f1; padding: 15px; margin: 20px 0;">
        <h4 style="margin: 0 0 5px 0; color: #1e293b;">Ticket #${ticketId} - Logged Issue</h4>
        <p style="margin: 0; font-size: 14px; color: #475569;">"${issue}"</p>
      </div>

      <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0;">
        <h4 style="margin: 0 0 5px 0; color: #065f46;">🤖 Gemini Auto-Assistant Response</h4>
        <p style="margin: 0; font-size: 14px; color: #0f5132;">${cleanResponse}</p>
      </div>
      
      <p style="font-size: 13px; color: #64748b;">A dedicated support agent has also been assigned to review your issue. You will receive another notification email once updates are made.</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">This is an automated notification. Please do not reply directly to this mail.</p>
    </div>
  `;

  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const info = await transporter.sendMail({
        from: `"SmartSupport Desk" <${process.env.GMAIL_USER}>`,
        to: toEmail,
        subject: `[Received] Ticket #${ticketId} - Auto-Response Triage`,
        html: htmlContent,
      });
      console.log(`📧 Ticket created email sent via Gmail SMTP to ${toEmail}. Message ID: ${info.messageId}`);
      return;
    } catch (err) {
      console.error('❌ Gmail SMTP created email send failed:', err.message);
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resData = await sendViaResend(toEmail, `[Received] Ticket #${ticketId} - Auto-Response Triage`, htmlContent);
      console.log(`📧 Ticket created email sent via Resend to ${toEmail}. ID: ${resData.id}`);
      return;
    } catch (err) {
      console.error('❌ Resend API created email send failed:', err.response ? err.response.data : err.message);
    }
  }

  try {
    const info = await transporter.sendMail({
      from: '"SmartSupport Desk" <jatin.22420321@viit.ac.in>',
      to: toEmail,
      subject: `[Received] Ticket #${ticketId} - Auto-Response Triage`,
      html: htmlContent,
    });
    console.log(`📧 Ticket created email sent to ${toEmail}. Message ID: ${info.messageId}`);
  } catch (err) {
    console.log('\n┌─────────────────── SIMULATED EMAIL OUTBOX ───────────────────┐');
    console.log(`│ TO      : ${toEmail}`);
    console.log(`│ SUBJECT : [Received] Ticket #${ticketId} - Auto-Response Triage`);
    console.log(`│ CONTENT : Ticket successfully created by ${customerName}.`);
    console.log(`│ SUMMARY : "${issue.substring(0, 60)}..."`);
    console.log('└──────────────────────────────────────────────────────────────┘\n');
  }
}

/**
 * Send an email to the customer when their support ticket is marked RESOLVED
 */
async function sendTicketResolvedEmail(toEmail, ticketId, customerName, issue) {
  if (!toEmail) {
    console.log(`📧 Simulation: Ticket #${ticketId} resolved email not sent (no email address).`);
    return;
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #10b981; margin-bottom: 5px;">SmartSupport</h2>
      <p style="color: #64748b; font-size: 12px; margin-top: 0;">AI Customer Desk System</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      
      <p>Hello <strong>${customerName}</strong>,</p>
      <p>Good news! Your ticket has been marked as <strong>RESOLVED</strong> by our support team.</p>
      
      <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0;">
        <h4 style="margin: 0 0 5px 0; color: #1e293b;">Ticket #${ticketId} - Summary</h4>
        <p style="margin: 0; font-size: 14px; color: #475569;">"${issue}"</p>
        <p style="margin-top: 10px; font-weight: bold; color: #065f46;">Status: CLOSED / RESOLVED ✅</p>
      </div>
      
      <p style="font-size: 13px; color: #64748b;">If you feel your issue was not fully resolved, or if you have any follow-up questions, please log into your account portal to reopen the ticket.</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">SmartSupport Team. Thank you for your business!</p>
    </div>
  `;

  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const info = await transporter.sendMail({
        from: `"SmartSupport Desk" <${process.env.GMAIL_USER}>`,
        to: toEmail,
        subject: `[Resolved] Ticket #${ticketId} - Resolved Triage`,
        html: htmlContent,
      });
      console.log(`📧 Ticket resolved email sent via Gmail SMTP to ${toEmail}. Message ID: ${info.messageId}`);
      return;
    } catch (err) {
      console.error('❌ Gmail SMTP resolved email send failed:', err.message);
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resData = await sendViaResend(toEmail, `[Resolved] Ticket #${ticketId} - Resolved Triage`, htmlContent);
      console.log(`📧 Ticket resolved email sent via Resend to ${toEmail}. ID: ${resData.id}`);
      return;
    } catch (err) {
      console.error('❌ Resend API resolved email send failed:', err.response ? err.response.data : err.message);
    }
  }

  try {
    const info = await transporter.sendMail({
      from: '"SmartSupport Desk" <jatin.22420321@viit.ac.in>',
      to: toEmail,
      subject: `[Resolved] Ticket #${ticketId} - Resolved Triage`,
      html: htmlContent,
    });
    console.log(`📧 Ticket resolved email sent to ${toEmail}. Message ID: ${info.messageId}`);
  } catch (err) {
    console.log('\n┌─────────────────── SIMULATED EMAIL OUTBOX ───────────────────┐');
    console.log(`│ TO      : ${toEmail}`);
    console.log(`│ SUBJECT : [Resolved] Ticket #${ticketId} - Resolved Triage`);
    console.log(`│ CONTENT : Ticket marked RESOLVED for customer ${customerName}.`);
    console.log('└──────────────────────────────────────────────────────────────┘\n');
  }
}

/**
 * Send an OTP verification code email to the user
 */
async function sendOtpEmail(toEmail, otpCode) {
  if (!toEmail) return;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <h2 style="color: #4f46e5; margin-bottom: 5px; text-align: center;">SmartSupport 🔐</h2>
      <p style="color: #64748b; font-size: 13px; margin-top: 0; text-align: center;">Two-Factor Identity Verification</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      
      <p style="color: #334155; font-size: 15px;">Hello,</p>
      <p style="color: #475569; font-size: 14px;">Your 6-digit One-Time Verification Code (OTP) for logging into SmartSupport is:</p>
      
      <div style="background-color: #f1f5f9; border: 2px dashed #6366f1; border-radius: 8px; padding: 20px; text-align: center; margin: 25px 0;">
        <span style="font-family: 'Courier New', monospace; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #4338ca;">${otpCode}</span>
      </div>
      
      <p style="font-size: 13px; color: #64748b;">This code will expire in <strong>10 minutes</strong>. Do not share this code with anyone.</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">SmartSupport Desk. Automated security message.</p>
    </div>
  `;

  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const info = await transporter.sendMail({
        from: `"SmartSupport Security" <${process.env.GMAIL_USER}>`,
        to: toEmail,
        subject: `[OTP] ${otpCode} is your SmartSupport login code`,
        html: htmlContent,
      });
      console.log(`📧 OTP verification email sent via Gmail SMTP to ${toEmail}. Message ID: ${info.messageId}`);
      return;
    } catch (err) {
      console.error('❌ Gmail SMTP OTP email send failed:', err.message);
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resData = await sendViaResend(toEmail, `[OTP] ${otpCode} is your SmartSupport login code`, htmlContent);
      console.log(`📧 OTP verification email sent via Resend to ${toEmail}. ID: ${resData.id}`);
      return;
    } catch (err) {
      console.error('❌ Resend API OTP email send failed:', err.response ? err.response.data : err.message);
    }
  }

  try {
    const info = await transporter.sendMail({
      from: '"SmartSupport Security" <jatin.22420321@viit.ac.in>',
      to: toEmail,
      subject: `[OTP] ${otpCode} is your SmartSupport login code`,
      html: htmlContent,
    });
    console.log(`📧 OTP verification email sent to ${toEmail}. Message ID: ${info.messageId}`);
  } catch (err) {
    console.log('\n┌─────────────────── SIMULATED OTP OUTBOX ───────────────────┐');
    console.log(`│ TO      : ${toEmail}`);
    console.log(`│ SUBJECT : [OTP] ${otpCode} is your SmartSupport login code`);
    console.log(`│ CODE    : ${otpCode}`);
    console.log('└─────────────────────────────────────────────────────────────┘\n');
  }
}

/**
 * Send a Password Reset authorization email to the user
 */
async function sendResetPasswordEmail(toEmail, resetToken) {
  if (!toEmail) return;

  const resetUrl = `http://localhost:5173/#/reset-password?token=${resetToken}&email=${encodeURIComponent(toEmail)}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <h2 style="color: #4f46e5; margin-bottom: 5px; text-align: center;">SmartSupport 🔑</h2>
      <p style="color: #64748b; font-size: 13px; margin-top: 0; text-align: center;">Password Reset Authorization</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      
      <p style="color: #334155; font-size: 15px;">Hello,</p>
      <p style="color: #475569; font-size: 14px;">We received a request to restore the passcode for your SmartSupport account.</p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; text-align: center; margin: 25px 0;">
        <p style="font-size: 12px; color: #64748b; margin-bottom: 10px;">Your 6-Digit Password Reset Token Code:</p>
        <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: bold; letter-spacing: 5px; color: #4338ca;">${resetToken}</span>
        <div style="margin-top: 20px;">
          <a href="${resetUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-size: 13px; font-weight: bold; display: inline-block;">Reset Password Online</a>
        </div>
      </div>
      
      <p style="font-size: 13px; color: #64748b;">This code and link will expire in <strong>15 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
      
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #94a3b8; text-align: center;">SmartSupport Desk. Automated security message.</p>
    </div>
  `;

  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const info = await transporter.sendMail({
        from: `"SmartSupport Security" <${process.env.GMAIL_USER}>`,
        to: toEmail,
        subject: `[Password Reset] Restore your SmartSupport password`,
        html: htmlContent,
      });
      console.log(`📧 Reset password email sent via Gmail SMTP to ${toEmail}. Message ID: ${info.messageId}`);
      return;
    } catch (err) {
      console.error('❌ Gmail SMTP reset password email send failed:', err.message);
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resData = await sendViaResend(toEmail, `[Password Reset] Restore your SmartSupport password`, htmlContent);
      console.log(`📧 Reset password email sent via Resend to ${toEmail}. ID: ${resData.id}`);
      return;
    } catch (err) {
      console.error('❌ Resend API reset password email send failed:', err.response ? err.response.data : err.message);
    }
  }

  try {
    const info = await transporter.sendMail({
      from: '"SmartSupport Security" <jatin.22420321@viit.ac.in>',
      to: toEmail,
      subject: `[Password Reset] Restore your SmartSupport password`,
      html: htmlContent,
    });
    console.log(`📧 Reset password email sent to ${toEmail}. Message ID: ${info.messageId}`);
  } catch (err) {
    console.log('\n┌─────────────────── SIMULATED RESET OUTBOX ───────────────────┐');
    console.log(`│ TO      : ${toEmail}`);
    console.log(`│ SUBJECT : [Password Reset] Restore your SmartSupport password`);
    console.log(`│ TOKEN   : ${resetToken}`);
    console.log('└─────────────────────────────────────────────────────────────┘\n');
  }
}

module.exports = {
  sendTicketCreatedEmail,
  sendTicketResolvedEmail,
  sendOtpEmail,
  sendResetPasswordEmail,
};
