import { google } from 'googleapis';

export interface GmailAttachment {
  filename: string;
  mimeType: string;
  size: number;
  attachmentId: string;
  data?: string; // base64 encoded data
}

export interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
  body: string;
  attachments?: GmailAttachment[];
}

const getRedirectUri = () => {
  return `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/gmail/callback`;
};

export async function getGmailClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    getRedirectUri()
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

export async function listMessages(
  accessToken: string,
  maxResults: number = 10,
  query?: string
): Promise<GmailMessage[]> {
  const gmail = await getGmailClient(accessToken);

  const response = await gmail.users.messages.list({
    userId: 'me',
    maxResults,
    q: query,
  });

  const messages = response.data.messages || [];
  const detailedMessages: GmailMessage[] = [];

  for (const message of messages) {
    if (message.id) {
      const details = await getMessage(accessToken, message.id);
      detailedMessages.push(details);
    }
  }

  return detailedMessages;
}

export async function getMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  const gmail = await getGmailClient(accessToken);

  const response = await gmail.users.messages.get({
    userId: 'me',
    id: messageId,
    format: 'full',
  });

  const message = response.data;
  const headers = message.payload?.headers || [];

  const getHeader = (name: string) => {
    const header = headers.find(
      (h) => h.name?.toLowerCase() === name.toLowerCase()
    );
    return header?.value || '';
  };

  let body = '';
  const attachments: GmailAttachment[] = [];

  // Extract body and attachments
  if (message.payload?.body?.data) {
    body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
  } else if (message.payload?.parts) {
    for (const part of message.payload.parts) {
      // Check for attachments
      if (part.filename && part.body?.attachmentId) {
        attachments.push({
          filename: part.filename,
          mimeType: part.mimeType || 'application/octet-stream',
          size: part.body.size || 0,
          attachmentId: part.body.attachmentId,
        });
      }
      
      // Extract text body
      if (part.mimeType === 'text/plain' && part.body?.data) {
        body = Buffer.from(part.body.data, 'base64').toString('utf-8');
      }
    }
    
    // Fallback to HTML if no plain text
    if (!body) {
      for (const part of message.payload.parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
          body = Buffer.from(part.body.data, 'base64').toString('utf-8');
          break;
        }
      }
    }
  }

  return {
    id: message.id || '',
    threadId: message.threadId || '',
    subject: getHeader('Subject'),
    from: getHeader('From'),
    to: getHeader('To'),
    date: getHeader('Date'),
    snippet: message.snippet || '',
    body,
    attachments: attachments.length > 0 ? attachments : undefined,
  };
}

export async function searchMessages(
  accessToken: string,
  query: string,
  maxResults: number = 5
): Promise<GmailMessage[]> {
  return listMessages(accessToken, maxResults, query);
}

export async function getAttachment(
  accessToken: string,
  messageId: string,
  attachmentId: string
): Promise<string> {
  const gmail = await getGmailClient(accessToken);

  const response = await gmail.users.messages.attachments.get({
    userId: 'me',
    messageId,
    id: attachmentId,
  });

  return response.data.data || '';
}
