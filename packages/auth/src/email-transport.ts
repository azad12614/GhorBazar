import nodemailer from "nodemailer";
import { env } from "@GhorBazar/env/server";
import { createRateLimiter } from "./rate-limit";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

const SENDER_NAME = "GhorBazar";
const BREVO_SEND_URL = "https://api.brevo.com/v3/smtp/email";
const BREVO_TIMEOUT_MS = 10_000;
// Stays under Brevo's free daily quota, however many addresses or IPs ask.
const hitBrevoDailyCap = createRateLimiter(250, 24 * 60 * 60 * 1000);

async function sendWithSmtp(host: string, message: EmailMessage) {
  const transporter = nodemailer.createTransport({
    host,
    port: env.SMTP_PORT,
    secure: false,
  });

  await transporter.sendMail({
    from: { name: SENDER_NAME, address: env.EMAIL_FROM },
    ...message,
  });
}

async function sendWithBrevo(apiKey: string, message: EmailMessage) {
  if (hitBrevoDailyCap("all") > 0) {
    throw new Error("The daily email limit is reached. Try again tomorrow.");
  }

  const response = await fetch(BREVO_SEND_URL, {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      sender: { name: SENDER_NAME, email: env.EMAIL_FROM },
      to: [{ email: message.to }],
      subject: message.subject,
      htmlContent: message.html,
      textContent: message.text,
    }),
    signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `Brevo rejected the email (${response.status}): ${await response.text()}`,
    );
  }
}

/** SMTP_HOST (local Mailpit) wins over Brevo, so local runs never send real mail. */
export async function sendEmail(message: EmailMessage): Promise<void> {
  if (env.SMTP_HOST) return sendWithSmtp(env.SMTP_HOST, message);
  if (env.BREVO_API_KEY) return sendWithBrevo(env.BREVO_API_KEY, message);
  throw new Error("No email service is set. Set SMTP_HOST or BREVO_API_KEY.");
}
