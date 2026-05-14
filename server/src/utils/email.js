import nodemailer from 'nodemailer';

let transporter;

function getTransporter() {
  if (transporter) return transporter;

  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS) return null;

  transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT || 587),
    secure: Number(EMAIL_PORT) === 465,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });

  return transporter;
}

async function sendMail(message) {
  const mailer = getTransporter();
  const payload = {
    from: process.env.EMAIL_FROM || '"HireFlow" <noreply@hireflow.local>',
    ...message,
  };

  if (!mailer) {
    console.info('[email:dev]', payload.subject, '->', payload.to);
    return;
  }

  await mailer.sendMail(payload);
}

const statusMessages = {
  applied: 'Your application has been received.',
  shortlisted: 'Great news, you have been shortlisted.',
  interviewed: 'You have been invited to the interview stage.',
  offered: 'Congratulations, you have received an offer.',
  rejected: 'Thank you for applying. The employer moved forward with another candidate this time.',
};

export function sendStatusUpdateEmail(to, name, jobTitle, status) {
  return sendMail({
    to,
    subject: `Application update for ${jobTitle}`,
    html: `
      <h2>Hi ${name},</h2>
      <p>${statusMessages[status] || statusMessages.applied}</p>
      <p>Role: <strong>${jobTitle}</strong></p>
      <p>Log in to HireFlow to view the latest details.</p>
    `,
  });
}

export function sendNewApplicationEmail(to, jobTitle, applicantName) {
  return sendMail({
    to,
    subject: `New application for ${jobTitle}`,
    html: `
      <h2>${applicantName} applied for ${jobTitle}</h2>
      <p>Open your employer dashboard to review their resume and pipeline status.</p>
    `,
  });
}
