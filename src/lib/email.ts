import { resend } from "./resend";
import { formatDate, formatPrice } from "./format";

type ConfirmationEmailParams = {
  to: string;
  participantName: string;
  courseName: string;
  courseDate: string;
  price: number;
};

function confirmationHtml(params: ConfirmationEmailParams): string {
  const { participantName, courseName, courseDate, price } = params;
  return `<!DOCTYPE html>
<html lang="pl">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;border:1px solid #e5e7eb;padding:40px">
        <tr><td>
          <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827">
            Potwierdzenie zapisu
          </h1>
          <p style="margin:0 0 32px;font-size:14px;color:#6b7280">
            Dziękujemy za rejestrację!
          </p>

          <p style="margin:0 0 24px;font-size:15px;color:#374151">
            Cześć <strong>${participantName}</strong>,<br><br>
            Twój zapis na kurs został potwierdzony. Poniżej znajdziesz szczegóły:
          </p>

          <table width="100%" cellpadding="0" cellspacing="0"
            style="background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;margin-bottom:32px">
            <tr>
              <td style="padding:16px 20px;border-bottom:1px solid #e5e7eb">
                <span style="font-size:12px;color:#6b7280;display:block;margin-bottom:4px">Kurs</span>
                <strong style="font-size:15px;color:#111827">${courseName}</strong>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 20px;border-bottom:1px solid #e5e7eb">
                <span style="font-size:12px;color:#6b7280;display:block;margin-bottom:4px">Data</span>
                <strong style="font-size:15px;color:#111827">${formatDate(courseDate)}</strong>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 20px">
                <span style="font-size:12px;color:#6b7280;display:block;margin-bottom:4px">Zapłacono</span>
                <strong style="font-size:15px;color:#111827">${formatPrice(price)}</strong>
              </td>
            </tr>
          </table>

          <p style="margin:0;font-size:13px;color:#9ca3af">
            W razie pytań odpowiedz na tego emaila.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendConfirmationEmail(
  params: ConfirmationEmailParams
): Promise<void> {
  const from = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";

  const { error } = await resend.emails.send({
    from,
    to: params.to,
    subject: `Potwierdzenie zapisu — ${params.courseName}`,
    html: confirmationHtml(params),
  });

  if (error) {
    console.error("Błąd wysyłania emaila:", error.message);
  }
}
