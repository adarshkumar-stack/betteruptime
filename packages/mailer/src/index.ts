import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: process.env.SMTP_USER && process.env.SMTP_PASS
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined,
})

type MailAddress = string | string[]

type WebsiteDownEmailInput = {
  to: MailAddress
  url: string
  checkedAt?: Date | number | string
  responseTimeMs?: number | string
  regionName?: string
  dashboardUrl?: string
}

type ResetPasswordEmailInput = {
  to: MailAddress
  otp: string | number
  expiresInMinutes?: number
}

type BuiltEmail = {
  subject: string
  text: string
  html: string
}

const appName = process.env.MAIL_APP_NAME || "BetterUptime"
const defaultFrom = process.env.SMTP_FROM || `"${appName}" <alerts@betteruptime.local>`

export function buildWebsiteDownEmail({
  url,
  checkedAt = new Date(),
  responseTimeMs,
  regionName,
  dashboardUrl,
}: Omit<WebsiteDownEmailInput, "to">): BuiltEmail {
  const safeUrl = escapeHtml(url)
  const safeRegion = escapeHtml(regionName || "Primary region")
  const checkedTime = formatDate(checkedAt)
  const responseTime = responseTimeMs ? `${escapeHtml(String(responseTimeMs))} ms` : "No response"
  const subject = `${appName} alert: website is down`

  const text = [
    `${appName} detected a website outage.`,
    `URL: ${url}`,
    `Region: ${regionName || "Primary region"}`,
    `Checked at: ${checkedTime}`,
    `Response time: ${responseTime}`,
    dashboardUrl ? `Dashboard: ${dashboardUrl}` : "",
  ].filter(Boolean).join("\n")

  const actionButton = dashboardUrl
    ? `
      <tr>
        <td style="padding-top: 24px;">
          <a href="${escapeHtml(dashboardUrl)}" style="display: inline-block; background: #0f766e; color: #ffffff; font-family: Arial, sans-serif; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 18px; border-radius: 6px;">
            View incident
          </a>
        </td>
      </tr>
    `
    : ""

  const html = baseTemplate({
    eyebrow: "Uptime alert",
    title: "Your website appears to be down",
    intro: `We could not reach <strong>${safeUrl}</strong> during the latest check.`,
    statusColor: "#dc2626",
    statusText: "Down",
    rows: [
      ["Website", safeUrl],
      ["Region", safeRegion],
      ["Checked at", escapeHtml(checkedTime)],
      ["Response time", escapeHtml(responseTime)],
    ],
    extraRows: actionButton,
  })

  return { subject, text, html }
}

export function buildResetPasswordEmail({
  otp,
  expiresInMinutes = 10,
}: Omit<ResetPasswordEmailInput, "to">): BuiltEmail {
  const safeOtp = escapeHtml(String(otp))
  const subject = `${appName} password reset code`
  const text = `Your ${appName} password reset code is ${otp}. It expires in ${expiresInMinutes} minutes.`

  const html = baseTemplate({
    eyebrow: "Security code",
    title: "Reset your password",
    intro: `Use this code to reset your ${escapeHtml(appName)} password.`,
    statusColor: "#2563eb",
    statusText: "Verification",
    rows: [
      ["Code", `<span style="font-size: 24px; letter-spacing: 4px; font-weight: 800;">${safeOtp}</span>`],
      ["Expires in", `${expiresInMinutes} minutes`],
    ],
  })

  return { subject, text, html }
}

export async function sendWebsiteDownEmail(input: WebsiteDownEmailInput) {
  const email = buildWebsiteDownEmail(input)
  return transporter.sendMail({
    from: defaultFrom,
    to: input.to,
    ...email,
  })
}

export async function sendResetPasswordEmail(input: ResetPasswordEmailInput) {
  const email = buildResetPasswordEmail(input)
  return transporter.sendMail({
    from: defaultFrom,
    to: input.to,
    ...email,
  })
}

function baseTemplate({
  eyebrow,
  title,
  intro,
  statusColor,
  statusText,
  rows,
  extraRows = "",
}: {
  eyebrow: string
  title: string
  intro: string
  statusColor: string
  statusText: string
  rows: Array<[string, string]>
  extraRows?: string
}) {
  const detailRows = rows.map(([label, value]) => `
    <tr>
      <td style="padding: 12px 0; color: #64748b; font-family: Arial, sans-serif; font-size: 13px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(label)}</td>
      <td style="padding: 12px 0; color: #0f172a; font-family: Arial, sans-serif; font-size: 14px; font-weight: 700; text-align: right; border-bottom: 1px solid #e2e8f0;">${value}</td>
    </tr>
  `).join("")

  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin: 0; padding: 0; background: #f8fafc;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #f8fafc; padding: 32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="padding: 28px 28px 20px; border-top: 5px solid ${statusColor};">
                <p style="margin: 0 0 10px; color: #0f766e; font-family: Arial, sans-serif; font-size: 12px; font-weight: 800; text-transform: uppercase;">${escapeHtml(eyebrow)}</p>
                <h1 style="margin: 0; color: #0f172a; font-family: Arial, sans-serif; font-size: 24px; line-height: 1.25;">${escapeHtml(title)}</h1>
                <p style="margin: 14px 0 0; color: #475569; font-family: Arial, sans-serif; font-size: 15px; line-height: 1.6;">${intro}</p>
              </td>
            </tr>
            <tr>
              <td style="padding: 0 28px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 18px;">
                  <tr>
                    <td style="padding-bottom: 8px;">
                      <span style="display: inline-block; background: ${statusColor}; color: #ffffff; font-family: Arial, sans-serif; font-size: 12px; font-weight: 800; padding: 6px 10px; border-radius: 999px;">${escapeHtml(statusText)}</span>
                    </td>
                  </tr>
                  ${detailRows}
                  ${extraRows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 18px 28px; background: #f1f5f9;">
                <p style="margin: 0; color: #64748b; font-family: Arial, sans-serif; font-size: 12px; line-height: 1.5;">
                  Sent by ${escapeHtml(appName)}. You received this because this monitor is linked to your account.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function formatDate(value: Date | number | string) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export default transporter
