import { google } from "googleapis";

const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({ version: "v4", auth });

export async function logToSheet(
  leadText: string,
  decision: string,
  reasoning: string
): Promise<void> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID!;
  const date = new Date().toLocaleString("es-MX", { timeZone: "America/Monterrey" });

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: "Hoja 1!A:D",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[date, leadText, decision, reasoning]],
    },
  });
}
