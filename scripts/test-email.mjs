import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import nodemailer from "nodemailer";

function loadEnvFile(fileName) {
  const envPath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const match = trimmed.match(/^([^=]+)=(.*)$/);
    if (!match) continue;

    const key = match[1].trim();
    const rawValue = match[2].trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function getArg(name, fallback) {
  const prefix = `--${name}=`;
  const inline = process.argv.find((arg) => arg.startsWith(prefix));
  if (inline) return inline.slice(prefix.length);

  const index = process.argv.indexOf(`--${name}`);
  if (index >= 0 && process.argv[index + 1]) {
    return process.argv[index + 1];
  }

  return fallback;
}

function mask(value) {
  if (!value) return "(missing)";
  if (value.length <= 4) return "****";
  return `${value.slice(0, 2)}****${value.slice(-2)}`;
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER || process.env.MAIL_USERNAME;
  const password = process.env.SMTP_PASSWORD || process.env.MAIL_PASSWORD;

  return { host, port, secure, user, password };
}

function getErrorDetails(error) {
  return {
    name: error?.name,
    message: error?.message,
    code: error?.code,
    command: error?.command,
    responseCode: error?.responseCode,
    response: error?.response,
    syscall: error?.syscall,
    address: error?.address,
    port: error?.port
  };
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const smtp = getSmtpConfig();
const to = getArg("to", smtp.user);
const fromName = getArg("fromName", "PromptWala SMTP Test");

console.log("SMTP test starting with config:", {
  host: smtp.host,
  port: smtp.port,
  secure: smtp.secure,
  user: smtp.user,
  password: mask(smtp.password),
  to
});

if (!smtp.user || !smtp.password) {
  console.error("Missing SMTP credentials. Set SMTP_USER and SMTP_PASSWORD, or MAIL_USERNAME and MAIL_PASSWORD.");
  process.exit(1);
}

if (!to) {
  console.error("Missing recipient. Run: node scripts/test-email.mjs --to your@email.com");
  process.exit(1);
}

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
  },
  logger: true,
  debug: true,
  connectionTimeout: 20_000,
  greetingTimeout: 20_000,
  socketTimeout: 30_000
});

try {
  console.log("Step 1: verifying SMTP connection...");
  await transporter.verify();
  console.log("SMTP verify succeeded.");

  console.log("Step 2: sending test email...");
  const info = await transporter.sendMail({
    from: `"${fromName}" <${smtp.user}>`,
    to,
    subject: "PromptWala SMTP test",
    text: "This is a standalone Nodemailer SMTP test from PromptWala.",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
        <h2>PromptWala SMTP test</h2>
        <p>This email was sent by <code>scripts/test-email.mjs</code>.</p>
        <p>If you received it, SMTP authentication and sending are working outside Next.js.</p>
      </div>
    `
  });

  console.log("Email sent successfully:", {
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
    response: info.response
  });
} catch (error) {
  console.error("SMTP test failed with raw details:", getErrorDetails(error));
  console.error(error);
  process.exit(1);
}
