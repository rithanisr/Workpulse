"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailSafely = exports.sendEmail = void 0;
let cachedTransporter;
let nodemailerUnavailableLogged = false;
let smtpConfigWarningLogged = false;
const safeRequireNodemailer = () => {
    try {
        return eval('require')('nodemailer');
    }
    catch (error) {
        if (!nodemailerUnavailableLogged) {
            console.warn('[emailService] nodemailer is not installed. Email sending is disabled until it is added.');
            nodemailerUnavailableLogged = true;
        }
        return null;
    }
};
const renderTemplate = (templateName, templateData) => {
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
            console.warn(`[emailService] SMTP configuration is incomplete. Missing: ${missingKeys.join(', ')}. Email sending is disabled.`);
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
const sendEmail = async ({ to, subject, message, templateName, templateData }) => {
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
exports.sendEmail = sendEmail;
const sendEmailSafely = async (options) => {
    try {
        return await (0, exports.sendEmail)(options);
    }
    catch (error) {
        console.warn(`[emailService] Email send failed for ${options.to}: ${error?.message ?? 'Unknown error'}`);
        return { delivered: false, error };
    }
};
exports.sendEmailSafely = sendEmailSafely;
