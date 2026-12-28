const nodemailer = require('nodemailer');

const hasMailConfig = () => Boolean(
  process.env.SMTP_HOST &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS &&
  (process.env.SMTP_FROM || process.env.SMTP_USER),
);

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

async function sendApplicationConfirmation(application) {
  const recipient = String(application.Email || '').trim();
  if (!recipient) return { sent: false, reason: 'no-recipient' };
  if (!hasMailConfig()) return { sent: false, reason: 'not-configured' };

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.toLowerCase() === 'true'
    : port === 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const name = String(application.FullName || 'Applicant').trim();
  const reference = String(application.referenceNo || application.refNo || 'Pending');
  const category = String(application.Category || 'Visa application');
  const status = String(application.Status || 'Under Review');
  const safeName = escapeHtml(name);
  const safeReference = escapeHtml(reference);
  const safeCategory = escapeHtml(category);
  const safeStatus = escapeHtml(status);

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: recipient,
    subject: `Application received – ${reference}`,
    text: [
      `Dear ${name},`,
      '',
      'We have received your visa application.',
      `Reference number: ${reference}`,
      `Application type: ${category}`,
      `Current status: ${status}`,
      '',
      'Please keep your reference number for future enquiries.',
    ].join('\n'),
    html: `<!doctype html><html><body style="margin:0;background:#f3f6fa;font-family:Arial,sans-serif;color:#19324d"><main style="max-width:600px;margin:32px auto;background:#fff;border:1px solid #dbe3ed;border-radius:8px;overflow:hidden"><header style="background:#0b3b68;color:#fff;padding:22px 28px"><h1 style="font-size:20px;margin:0">Application received</h1></header><section style="padding:26px 28px"><p>Dear ${safeName},</p><p>We have received your visa application. Keep the reference number below for future enquiries.</p><table style="border-collapse:collapse;width:100%;margin:20px 0"><tr><td style="padding:10px;border:1px solid #dbe3ed"><strong>Reference number</strong></td><td style="padding:10px;border:1px solid #dbe3ed">${safeReference}</td></tr><tr><td style="padding:10px;border:1px solid #dbe3ed"><strong>Application type</strong></td><td style="padding:10px;border:1px solid #dbe3ed">${safeCategory}</td></tr><tr><td style="padding:10px;border:1px solid #dbe3ed"><strong>Current status</strong></td><td style="padding:10px;border:1px solid #dbe3ed">${safeStatus}</td></tr></table><p>We will update you when the application status changes.</p></section></main></body></html>`,
  });

  return { sent: true };
}

module.exports = { sendApplicationConfirmation };
