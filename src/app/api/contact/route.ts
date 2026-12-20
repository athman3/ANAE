import { domainToASCII } from 'node:url';

import { NextRequest, NextResponse } from 'next/server';

import { hasLocale } from 'next-intl';
import { createTransport, type Transporter } from 'nodemailer';
import type { SMTPTransportOptions, SMTPSentMessageInfo } from 'nodemailer/lib/smtp-transport';

import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { verifyContactToken } from '@/lib/turnstile';
import { sanitizeHtml, sanitizeEmailContent } from '@/lib/utils/sanitizeHtml';
import { checkRateLimit, getClientIP } from '@/lib/utils/rateLimit';

// Interface for Nodemailer errors
interface NodemailerError extends Error {
  code?: string;
  command?: string;
  response?: string;
}

// Field length limits
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;
const EMAIL_ATOM = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i;
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

function isValidEmail(address: string): boolean {
  if (address.length > MAX_EMAIL_LENGTH) return false;

  const [local, domain, extra] = address.split('@');
  if (!local || !domain || extra !== undefined || local.length > 64) return false;
  if (!local.split('.').every(part => EMAIL_ATOM.test(part))) return false;
  if (!/^[\p{L}\p{M}\p{N}.-]+$/u.test(domain) || !domain.includes('.')) return false;

  const asciiDomain = domainToASCII(domain);
  if (local.length + 1 + asciiDomain.length > MAX_EMAIL_LENGTH) return false;
  return asciiDomain.split('.').every(label => DOMAIN_LABEL.test(label));
}

// Validate and get environment variables
function getEmailConfig() {
  const requiredVars = {
    smtpHost: process.env.SMTP_HOST,
    smtpPort: process.env.SMTP_PORT,
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
    toEmail: process.env.CONTACT_TO_EMAIL,
  };

  // Validate SMTP host
  if (!requiredVars.smtpHost) {
    throw new Error('Missing SMTP_HOST');
  }

  if (requiredVars.smtpPort !== '587' && requiredVars.smtpPort !== '465') {
    throw new Error('SMTP_PORT must be 587 (STARTTLS) or 465 (implicit TLS)');
  }
  const port = Number(requiredVars.smtpPort);

  if (!requiredVars.smtpUser || !isValidEmail(requiredVars.smtpUser)) {
    throw new Error('Invalid SMTP_USER email format');
  }

  if (!requiredVars.smtpPass) {
    throw new Error('Missing SMTP_PASS');
  }

  if (!requiredVars.toEmail || !isValidEmail(requiredVars.toEmail)) {
    throw new Error('Invalid CONTACT_TO_EMAIL format');
  }

  return {
    host: requiredVars.smtpHost,
    port,
    auth: {
      user: requiredVars.smtpUser,
      pass: requiredVars.smtpPass,
    },
    fromEmail: requiredVars.smtpUser, // Use SMTP_USER as sender
    toEmail: requiredVars.toEmail,
  };
}

// Create nodemailer transporter (created once, reused)
let transporter: Transporter<SMTPSentMessageInfo, SMTPTransportOptions> | null = null;

function getTransporter(
  config: ReturnType<typeof getEmailConfig>
): Transporter<SMTPSentMessageInfo, SMTPTransportOptions> {
  if (transporter) {
    return transporter;
  }

  transporter = createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    requireTLS: config.port === 587,
    auth: config.auth,
    tls: { rejectUnauthorized: true, minVersion: 'TLSv1.2' },
    connectionTimeout: 10_000,
    greetingTimeout: 5_000,
    socketTimeout: 30_000,
  } satisfies SMTPTransportOptions);

  return transporter;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  const isForm = contentType === 'application/x-www-form-urlencoded';

  if (!isForm && contentType !== 'application/json') {
    return NextResponse.json({ error: 'Unsupported content type' }, { status: 415 });
  }

  const response = await submitContact(request, isForm);
  if (!isForm) return response;

  const requestedLocale = request.nextUrl.searchParams.get('locale');
  const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : routing.defaultLocale;
  const path = getPathname({ locale, href: '/contact' });
  const status = response.ok ? 'success' : 'error';

  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: `${path}?status=${status}#contact-result`,
      'Cache-Control': 'no-store',
    },
  });
}

async function readContactBody(request: NextRequest, isForm: boolean): Promise<unknown> {
  if (!isForm) return request.json();

  const form = await request.formData();
  const tokens = form.getAll('cf-turnstile-response');
  return {
    name: form.get('name'),
    email: form.get('email'),
    subject: form.get('subject'),
    message: form.get('message'),
    consent: form.getAll('consent').length === 1 && form.get('consent') === 'true',
    'cf-turnstile-response': tokens.length === 1 ? tokens[0] : null,
  };
}

async function submitContact(request: NextRequest, isForm: boolean): Promise<NextResponse> {
  try {
    if (request.headers.get('sec-fetch-site') === 'cross-site') {
      return NextResponse.json({ error: 'Cross-site submission rejected' }, { status: 403 });
    }

    // Rate limiting check
    const clientIP = getClientIP(request);
    const rateLimit = checkRateLimit(clientIP);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Too many requests. Please try again later.',
          retryAfter: rateLimit.remainingTime,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.remainingTime),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    // Parse and validate request body
    let body: unknown;
    try {
      body = await readContactBody(request, isForm);
    } catch {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { name, email, subject, message, consent, 'cf-turnstile-response': token } =
      body as Record<string, unknown>;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate consent
    if (consent !== true) {
      return NextResponse.json(
        { error: 'Privacy policy consent is required' },
        { status: 400 }
      );
    }

    // Validate types
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string'
    ) {
      return NextResponse.json(
        { error: 'Invalid field types' },
        { status: 400 }
      );
    }

    // Validate and sanitize field lengths
    const sanitizedName = sanitizeEmailContent(name, MAX_NAME_LENGTH);
    const sanitizedSubject = sanitizeEmailContent(subject, MAX_SUBJECT_LENGTH);
    const sanitizedMessage = sanitizeEmailContent(message, MAX_MESSAGE_LENGTH);

    if (sanitizedName.length === 0) {
      return NextResponse.json(
        { error: 'Name cannot be empty' },
        { status: 400 }
      );
    }

    if (sanitizedSubject.length === 0) {
      return NextResponse.json(
        { error: 'Subject cannot be empty' },
        { status: 400 }
      );
    }

    if (sanitizedMessage.length === 0) {
      return NextResponse.json(
        { error: 'Message cannot be empty' },
        { status: 400 }
      );
    }

    const replyEmail = email.trim();
    if (!isValidEmail(replyEmail)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    const verification = await verifyContactToken(token);
    if (verification !== 'valid') {
      return NextResponse.json(
        { error: 'Contact verification failed' },
        { status: verification === 'invalid' ? 403 : 503 }
      );
    }

    // Sanitize all user inputs for HTML output
    const safeName = sanitizeHtml(sanitizedName);
    const safeEmail = sanitizeHtml(replyEmail);
    const mailtoAddress = encodeURIComponent(replyEmail).replace('%40', '@');
    const safeSubject = sanitizeHtml(sanitizedSubject);
    const safeMessage = sanitizeHtml(sanitizedMessage);

    // Get email configuration
    let emailConfig;
    try {
      emailConfig = getEmailConfig();
      if (process.env.NODE_ENV === 'development') {
        console.log('Email config loaded successfully:', {
          host: emailConfig.host,
          port: emailConfig.port,
          fromEmail: emailConfig.fromEmail,
          toEmail: emailConfig.toEmail,
        });
      }
    } catch (configError) {
      // Log error without exposing sensitive details
      if (process.env.NODE_ENV === 'development') {
        console.error('Email configuration error:', {
          message: configError instanceof Error ? configError.message : 'Unknown error',
          stack: configError instanceof Error ? configError.stack : undefined,
        });
      }
      return NextResponse.json(
        { error: 'Email service configuration error' },
        { status: 500 }
      );
    }

    // Get transporter
    let transport;
    try {
      transport = getTransporter(emailConfig);
    } catch (transportError) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Transport creation error:', transportError instanceof Error ? transportError.message : 'Unknown error');
      }
      return NextResponse.json(
        { error: 'Failed to initialize email service' },
        { status: 500 }
      );
    }

    // Send email using Nodemailer
    try {
      const info = await transport.sendMail({
        from: emailConfig.fromEmail,
        to: emailConfig.toEmail,
        replyTo: { name: '', address: replyEmail },
        subject: `Nouveau message de ${sanitizedName} - ${sanitizedSubject}`.replace(/[\r\n]+/g, ' '),
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Nouveau message depuis le formulaire de contact ANAE</h2>
            
            <div style="background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Nom:</strong> ${safeName}</p>
              <p><strong>Email:</strong> <a href="mailto:${mailtoAddress}">${safeEmail}</a></p>
              <p><strong>Sujet:</strong> ${safeSubject}</p>
            </div>
            
            <div style="background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
              <p><strong>Message:</strong></p>
              <p style="white-space: pre-wrap;">${safeMessage}</p>
            </div>
            
            <p style="color: #666; font-size: 12px; margin-top: 20px;">
              Vous pouvez répondre directement à cet email pour contacter ${safeName}.
            </p>
          </div>
        `,
      });

      // Log success (without sensitive data)
      if (process.env.NODE_ENV === 'development') {
        console.log('Email sent successfully:', {
          messageId: info.messageId,
          accepted: info.accepted,
          rejected: info.rejected,
        });
      }

      return NextResponse.json(
        {
          success: true,
          message: 'Email sent successfully',
          messageId: info.messageId,
        },
        { status: 200 }
      );
    } catch (emailError) {
      // Log detailed error server-side only
      const nodemailerError = emailError as NodemailerError;
      const errorDetails = {
        message: nodemailerError.message || 'Unknown error',
        code: nodemailerError.code,
        stack: nodemailerError.stack,
        command: nodemailerError.command,
        response: nodemailerError.response,
      };
      if (process.env.NODE_ENV === 'development') {
        console.error('Email sending error:', JSON.stringify(errorDetails, null, 2));
      }

      // Return error details in development mode for debugging
      const isDev = process.env.NODE_ENV === 'development';
      return NextResponse.json(
        { 
          error: 'Failed to send email. Please try again later.',
          ...(isDev && { 
            details: errorDetails.message,
            code: errorDetails.code 
          })
        },
        { status: 500 }
      );
    }
  } catch (error) {
    // Catch-all error handler
    if (process.env.NODE_ENV === 'development') {
      console.error('Unexpected error in contact API:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });
    }

    return NextResponse.json(
      {
        error: 'An unexpected error occurred. Please try again later.',
      },
      { status: 500 }
    );
  }
}
