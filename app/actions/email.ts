"use server";

import nodemailer from "nodemailer";
import { z } from "zod";

const welcomeEmailSchema = z.object({
  toEmail: z.string().trim().email("A valid recipient email is required."),
  displayName: z.string().trim().min(1).max(120).optional()
});

export type SendWelcomeEmailResult =
  | {
      success: true;
      messageId: string;
    }
  | {
      success: false;
      error: string;
    };

type MailError = Error & {
  code?: string;
  command?: string;
  response?: string;
  responseCode?: number;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getDisplayName(displayName: string | undefined, email: string) {
  return displayName?.trim() || email.split("@")[0] || "PrompterAI User";
}

function buildWelcomeEmailHtml(displayName: string) {
  const safeName = escapeHtml(displayName);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://prompterai.com";

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Welcome to PrompterAI</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f3f4f6;padding:40px 16px;border-collapse:collapse;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;border-collapse:collapse;">
            <tr>
              <td style="padding:40px 40px 36px;">
                <table role="presentation" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="font-size:13px;font-weight:600;color:#0f172a;letter-spacing:0.04em;text-transform:uppercase;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                      PrompterAI
                    </td>
                  </tr>
                </table>

                <h1 style="margin:32px 0 0;font-size:26px;font-weight:800;color:#0f172a;line-height:1.2;">
                  Hey ${safeName}, we're really glad you're here.
                </h1>

                <p style="margin:16px 0 0;font-size:16px;color:#475569;line-height:1.6;">
                  You just joined a space built to make prompt creation feel effortless. We've kept everything clean and simple so you can focus on what matters: bringing your ideas to life with AI.
                </p>

                <p style="margin:20px 0 0;font-size:16px;color:#475569;line-height:1.6;">
                  You'll be generating structured prompts in seconds, saving the ones you love, and sharing them with a community that actually gets what you're building.
                </p>

                <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:32px;border-collapse:collapse;">
                  <tr>
                    <td align="left" style="border-radius:999px;background-color:#0f172a;">
                      <a href="${appUrl}/prompt-generator" style="display:inline-block;padding:14px 28px;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;border-radius:999px;letter-spacing:0.02em;">
                        Start your first prompt &rarr;
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin:36px 0 0;font-size:14px;color:#94a3b8;line-height:1.6;">
                  Talk soon,<br>
                  <strong style="color:#475569;">The PrompterAI Team</strong>
                </p>

                <p style="margin:24px 0 0;font-size:12px;color:#cbd5e1;line-height:1.6;">
                  If you didn't create this account, no worries. Just ignore this email and we won't bother you again.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildWelcomeEmailText(displayName: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://prompterai.com";

  return [
    `Hey ${displayName},`,
    "",
    "We're really glad you're here.",
    "",
    "You just joined a space built to make prompt creation feel effortless. We've kept everything clean and simple so you can focus on what matters: bringing your ideas to life with AI.",
    "",
    "You'll be generating structured prompts in seconds, saving the ones you love, and sharing them with a community that actually gets what you're building.",
    "",
    `Start your first prompt: ${appUrl}/prompt-generator`,
    "",
    "Talk soon,",
    "The PrompterAI Team",
    "",
    "If you didn't create this account, you can ignore this email."
  ].join("\n");
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER || process.env.MAIL_USERNAME;
  const password = process.env.SMTP_PASSWORD || process.env.MAIL_PASSWORD;

  return {
    host,
    port,
    secure,
    user,
    password
  };
}

function getMailErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Welcome email could not be sent.";
  }

  const mailError = error as MailError;
  return [
    mailError.message,
    mailError.code ? `code=${mailError.code}` : "",
    mailError.responseCode ? `responseCode=${mailError.responseCode}` : "",
    mailError.command ? `command=${mailError.command}` : "",
    mailError.response ? `response=${mailError.response}` : ""
  ]
    .filter(Boolean)
    .join(" | ");
}

export async function sendWelcomeEmail(toEmail: string, displayName?: string): Promise<SendWelcomeEmailResult> {
  try {
    const parsed = welcomeEmailSchema.parse({ toEmail, displayName });
    const smtp = getSmtpConfig();

    if (!smtp.user || !smtp.password) {
      return {
        success: false,
        error: "SMTP_USER/MAIL_USERNAME or SMTP_PASSWORD/MAIL_PASSWORD is not configured."
      };
    }

    const safeDisplayName = getDisplayName(parsed.displayName, parsed.toEmail);
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.password
      },
      tls: {
        rejectUnauthorized: true
      }
    });

    await transporter.verify();

    const info = await transporter.sendMail({
      from: `"PrompterAI" <${smtp.user}>`,
      to: parsed.toEmail,
      subject: "Welcome to PrompterAI",
      html: buildWelcomeEmailHtml(safeDisplayName),
      text: buildWelcomeEmailText(safeDisplayName)
    });

    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    const message = getMailErrorMessage(error);
    console.error("Welcome email failed:", message, error);

    return {
      success: false,
      error: message
    };
  }
}
