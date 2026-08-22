// ---------------------------------------------------------------------------
// Org notifications: email via Resend, SMS via Twilio (both best-effort).
//
//   RESEND_API_KEY          email delivery
//   NOTIFY_EMAIL            where org alerts (missed calls, escalations) go
//   NOTIFY_EMAIL_FROM       sender address (defaults to Resend's onboarding)
//   TWILIO_ACCOUNT_SID/AUTH_TOKEN + TWILIO_PHONE_NUMBER   SMS fallback
//
// Every function degrades to a log line when a service is not configured, so
// the app never breaks because a notification couldn't be sent.
// ---------------------------------------------------------------------------

import { Resend } from 'resend';
import twilio from 'twilio';

let resend: Resend | null = null;
let twilioClient: any = null;

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

function getTwilio(): any {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) return null;
  if (!twilioClient) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
}

export interface NotifyOptions {
  email?: string;
  subject?: string;
  text?: string;
  html?: string;
  smsTo?: string;
  smsBody?: string;
}

/** Send an email and/or SMS. Always resolves; failures are logged, never thrown. */
export async function notify(opts: NotifyOptions): Promise<{ email?: string; sms?: string }> {
  const result: { email?: string; sms?: string } = {};

  if (opts.email) {
    const client = getResend();
    if (!client) {
      console.log(`📧 [notify] email skipped (RESEND_API_KEY not set): to=${opts.email} subject="${opts.subject}"`);
    } else {
      try {
        const { error } = await (client.emails.send as any)({
          from: process.env.NOTIFY_EMAIL_FROM || 'AI Algo <onboarding@resend.dev>',
          to: opts.email,
          subject: opts.subject || 'AI Algo notification',
          text: opts.text,
          html: opts.html,
        });
        if (error) {
          console.error(`📧 [notify] email failed: ${error.message}`);
          result.email = 'failed';
        } else {
          result.email = 'sent';
        }
      } catch (err) {
        console.error(`📧 [notify] email error: ${err instanceof Error ? err.message : err}`);
        result.email = 'failed';
      }
    }
  }

  if (opts.smsTo) {
    const client = getTwilio();
    if (!client) {
      console.log(`💬 [notify] SMS skipped (Twilio not configured): to=${opts.smsTo}`);
    } else {
      try {
        await client.messages.create({
          from: process.env.TWILIO_PHONE_NUMBER,
          to: opts.smsTo,
          body: opts.smsBody || opts.text || 'AI Algo notification',
        });
        result.sms = 'sent';
      } catch (err) {
        console.error(`💬 [notify] SMS error: ${err instanceof Error ? err.message : err}`);
        result.sms = 'failed';
      }
    }
  }

  return result;
}

/** Missed call alert → org email (NOTIFY_EMAIL) + optional SMS to the org line. */
export async function sendMissedCallAlert(caller: string, department: string): Promise<void> {
  const email = process.env.NOTIFY_EMAIL;
  const text = `A call from ${caller} to the ${department || 'reception'} line was missed at ${new Date().toLocaleString()}.`;
  await notify({
    email,
    subject: `📞 Missed call from ${caller}`,
    text,
    smsTo: process.env.NOTIFY_SMS,
    smsBody: text,
  });
}

/** New lead captured by the Sales agent → org email. */
export async function sendNewLeadAlert(lead: any): Promise<void> {
  const email = process.env.NOTIFY_EMAIL;
  await notify({
    email,
    subject: `🆕 New lead: ${lead?.name || 'Unknown'}`,
    text: `A new lead was captured:\nName: ${lead?.name || '-'}\nCompany: ${lead?.company || '-'}\nEmail: ${lead?.email || '-'}\nPhone: ${lead?.phone || '-'}\nInterest: ${lead?.interest || '-'}\n\nView it in the dashboard.`,
  });
}

/** Meeting booked → confirmation to the attendee. */
export async function sendMeetingConfirmation(meeting: any): Promise<void> {
  const when = meeting.scheduledAt ? new Date(meeting.scheduledAt).toLocaleString() : 'TBC';
  await notify({
    email: meeting.attendeeEmail || meeting.attendee_email,
    subject: `📅 Confirmed: ${meeting.title || 'Meeting'} with AI Algo`,
    text: `Hi ${meeting.attendeeName || 'there'},\n\nYour ${meeting.meetingType || 'meeting'} with AI Algo is scheduled for ${when} (${meeting.durationMinutes || 30} min).\n\nNotes: ${meeting.notes || '-'}\n\n— AI Algo virtual department`,
  });
}

/** Payment reminder from the Finance agent → customer + org. */
export async function sendInvoiceReminder(data: {
  customer?: string;
  invoiceNumber?: string;
  amount?: number;
  dueDate?: string;
  customerEmail?: string;
}): Promise<void> {
  const text = `Reminder: invoice ${data.invoiceNumber || ''} for ${data.customer || 'your company'} (S$${Number(data.amount || 0).toLocaleString()}) is due ${data.dueDate || 'soon'}. Please arrange payment at your earliest convenience.`;
  await notify({
    email: data.customerEmail || process.env.NOTIFY_EMAIL,
    subject: `💳 Payment reminder ${data.invoiceNumber ? `- invoice ${data.invoiceNumber}` : ''}`,
    text,
  });
}

/** Escalation to a human → org email. */
export async function sendEscalationAlert(esc: any): Promise<void> {
  const email = process.env.NOTIFY_EMAIL;
  await notify({
    email,
    subject: `🚨 Escalation: ${esc.department || 'unknown'} (${esc.status})`,
    text: `A conversation was escalated to a human.\nFrom: ${esc.fromName || 'Unknown'}\nDepartment: ${esc.department || '-'}\nReason: ${esc.reason || '-'}\nContact: ${esc.contact || '-'}\n\nOpen the escalation queue to follow up.`,
  });
}
