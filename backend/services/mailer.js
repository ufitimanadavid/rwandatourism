import nodemailer from "nodemailer";

export async function sendMail({ to, subject, text, html }) {
  if (!process.env.SMTP_HOST) {
    console.warn("[mail] SMTP not configured; email not sent:", subject);
    return false;
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  await transport.sendMail({ from: process.env.SMTP_USER, to, subject, text, html });
  return true;
}
