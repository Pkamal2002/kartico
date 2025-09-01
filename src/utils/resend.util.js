import { Resend } from 'resend';
import dotenv from 'dotenv';
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send an email using Resend
 * @param {Object} options
 * @param {string} options.from - Sender email (e.g., 'App <noreply@app.com>')
 * @param {string|string[]} options.to - Receiver email(s)
 * @param {string} options.subject - Email subject
 * @param {string} [options.html] - HTML content
 * @param {string} [options.text] - Plain text content
 */
export async function sendEmail({ from, to, subject, html, text }) {
  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      text,
    });

    if (error) {
      console.error("Resend Email Error:", error);
      throw new Error(error.message || "Failed to send email");
    }

    return data;
  } catch (err) {
    console.error("Email Utility Error:", err);
    throw err;
  }
}
