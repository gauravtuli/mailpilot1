"use server";

import type { Recipient } from "@/components/Dashboard";

interface AttachmentData {
  name: string;
  type: string;
  content: string; // base64 encoded
}

interface SendEmailsPayload {
  accessToken: string;
  recipients: Recipient[];
  subject: string;
  body: string;
  attachment?: AttachmentData;
}

interface SendEmailsResult {
  success: boolean;
  sentCount: number;
  totalCount: number;
  error?: string;
}

// Helper to create the email body for the Gmail API
const createMimeMessage = (
  to: string,
  from: string,
  subject: string,
  body: string,
  attachment?: AttachmentData
): string => {
  const boundary = "----=" + new Date().getTime();
  let mimeMessage = `From: ${from}\r\n`;
  mimeMessage += `To: ${to}\r\n`;
  mimeMessage += `Subject: ${subject}\r\n`;
  mimeMessage += `Content-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n`;

  mimeMessage += `--${boundary}\r\n`;
  mimeMessage += `Content-Type: text/html; charset=UTF-8\r\n\r\n`;
  mimeMessage += `${body}\r\n\r\n`;

  if (attachment) {
    mimeMessage += `--${boundary}\r\n`;
    mimeMessage += `Content-Type: ${attachment.type}; name="${attachment.name}"\r\n`;
    mimeMessage += `Content-Disposition: attachment; filename="${attachment.name}"\r\n`;
    mimeMessage += `Content-Transfer-Encoding: base64\r\n\r\n`;
    mimeMessage += `${attachment.content}\r\n\r\n`;
  }

  mimeMessage += `--${boundary}--`;

  return Buffer.from(mimeMessage).toString("base64url");
};

export async function sendEmailsAction(
  payload: SendEmailsPayload
): Promise<SendEmailsResult> {
  const { accessToken, recipients, subject, body, attachment } = payload;
  let sentCount = 0;
  
  if (!accessToken) {
    return { success: false, sentCount: 0, totalCount: recipients.length, error: "Missing access token." };
  }
  
  const fromEmail = "me"; 

  for (const recipient of recipients) {
    if (!recipient.email) continue;
    
    // Personalize body for each recipient
    let personalizedBody = body;
    for (const key in recipient) {
      personalizedBody = personalizedBody.replace(new RegExp(`{{${key}}}`, "g"), recipient[key]);
    }
     let personalizedSubject = subject;
    for (const key in recipient) {
      personalizedSubject = personalizedSubject.replace(new RegExp(`{{${key}}}`, "g"), recipient[key]);
    }

    try {
        const mimeMessage = createMimeMessage(recipient.email, fromEmail, personalizedSubject, personalizedBody, attachment);

        const response = await fetch("https://www.googleapis.com/gmail/v1/users/me/messages/send", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                raw: mimeMessage,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error(`Failed to send email to ${recipient.email}:`, errorData.error.message);
            // Optionally, continue sending to others
        } else {
             sentCount++;
        }
        
        // Add a delay between emails to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
        
    } catch (e: any) {
      console.error(`Error sending email to ${recipient.email}:`, e.message);
      // Decide if you want to stop or continue on error
    }
  }

  return { success: true, sentCount, totalCount: recipients.length };
}
