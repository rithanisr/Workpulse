type EmailTemplateName =
  | 'accountCreated'
  | 'passwordChanged';

type SendEmailOptions = {
  to: string;
  subject: string;
  message?: string;
  templateName?: EmailTemplateName;
  templateData?: Record<string, string | number | undefined>;
};

let cachedTransporter: any;
let nodemailerUnavailableLogged = false;
let smtpConfigWarningLogged = false;

const safeRequireNodemailer = (): any | null => {
  try {
    return eval('require')('nodemailer');
  } catch (error) {
    if (!nodemailerUnavailableLogged) {
      console.warn('[emailService] nodemailer is not installed. Email sending is disabled until it is added.');
      nodemailerUnavailableLogged = true;
    }
    return null;
  }
};

const renderTemplate = (templateName?: EmailTemplateName, templateData?: Record<string, string | number | undefined>) => {
  if (!templateName) {
    return '';
  }

  if (templateName === 'accountCreated') {
    return [
      `Hello ${templateData?.name ?? 'User'},`,
      '',
      'Your account has been created successfully.',
      `Role: ${templateData?.role ?? '-'}`,
      `Email: ${templateData?.email ?? '-'}`,
      `Temporary Password: ${templateData?.password ?? '-'}`,
      '',
      'Please sign in and change your password after your first login.',
    ].join('\n');
  }

  return [
    `Hello ${templateData?.name ?? 'User'},`,
    '',
    'Your password was changed successfully.',
    'If you did not perform this action, please contact the administrator immediately.',
  ].join('\n');
};

const getTransporter = () => {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const nodemailer = safeRequireNodemailer();
  if (!nodemailer) {
    return null;
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT ?? 587);
  const smtpEmail = process.env.SMTP_EMAIL;
  const smtpPassword = process.env.SMTP_PASSWORD;
  const missingKeys = [
    !smtpHost ? 'SMTP_HOST' : null,
    !process.env.SMTP_PORT ? 'SMTP_PORT' : null,
    !smtpEmail ? 'SMTP_EMAIL' : null,
    !smtpPassword ? 'SMTP_PASSWORD' : null,
  ].filter(Boolean);

  if (missingKeys.length > 0) {
    if (!smtpConfigWarningLogged) {
      console.warn(
        `[emailService] SMTP configuration is incomplete. Missing: ${missingKeys.join(', ')}. Email sending is disabled.`
      );
      smtpConfigWarningLogged = true;
    }
    return null;
  }

  if (Number.isNaN(smtpPort) || smtpPort <= 0) {
    if (!smtpConfigWarningLogged) {
      console.warn('[emailService] SMTP_PORT is invalid. Email sending is disabled.');
      smtpConfigWarningLogged = true;
    }
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpEmail,
      pass: smtpPassword,
    },
  });

  return cachedTransporter;
};

export const sendEmail = async ({ to, subject, message, templateName, templateData }: SendEmailOptions) => {
  const transporter = getTransporter();
  if (!transporter) {
    return { delivered: false };
  }

  const text = message?.trim() || renderTemplate(templateName, templateData);

  if (!text) {
    throw new Error('Email body is required');
  }

  await transporter.sendMail({
    from: process.env.SMTP_EMAIL,
    to,
    subject,
    text,
  });

  return { delivered: true };
};

export const sendEmailSafely = async (options: SendEmailOptions) => {
  try {
    return await sendEmail(options);
  } catch (error: any) {
    console.warn(`[emailService] Email send failed for ${options.to}: ${error?.message ?? 'Unknown error'}`);
    return { delivered: false, error };
  }
};
