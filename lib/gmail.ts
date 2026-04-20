import { google } from 'googleapis';

// Helper function to strip HTML tags and decode entities (optimized)
function stripHtml(html: string): string {
  if (!html) return '';
  
  // Quick check if it's HTML
  if (!html.includes('<')) return html;
  
  // Remove script and style tags with content
  let text = html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '');
  
  // Remove all HTML tags
  text = text.replace(/<[^>]+>/g, ' ');
  
  // Decode common HTML entities
  text = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&[a-z]+;/g, ' '); // Remove other entities
  
  // Clean up whitespace (single pass)
  return text.replace(/\s+/g, ' ').trim();
}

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

  // Recursive function to extract body from nested parts (optimized)
  const extractBodyFromParts = (parts: any[], depth: number = 0): string => {
    // Limit recursion depth to prevent performance issues
    if (depth > 3 || !parts || parts.length === 0) return '';
    
    let extractedBody = '';
    
    for (const part of parts) {
      // Check for attachments
      if (part.filename && part.body?.attachmentId) {
        attachments.push({
          filename: part.filename,
          mimeType: part.mimeType || 'application/octet-stream',
          size: part.body.size || 0,
          attachmentId: part.body.attachmentId,
        });
        continue;
      }
      
      // Extract text body first (prefer plain text)
      if (part.mimeType === 'text/plain' && part.body?.data) {
        const decoded = Buffer.from(part.body.data, 'base64').toString('utf-8');
        if (decoded && decoded.length > extractedBody.length) {
          extractedBody = decoded;
          // If we found a good plain text body, we can return early
          if (extractedBody.length > 200) return extractedBody;
        }
      }
      
      // If this part has nested parts, recurse
      if (part.parts && Array.isArray(part.parts)) {
        const nestedBody = extractBodyFromParts(part.parts, depth + 1);
        if (nestedBody && nestedBody.length > extractedBody.length) {
          extractedBody = nestedBody;
        }
      }
    }
    
    // Fallback to HTML only if no plain text found
    if (!extractedBody || extractedBody.length < 100) {
      for (const part of parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
          extractedBody = Buffer.from(part.body.data, 'base64').toString('utf-8');
          break;
        }
        if (part.parts && Array.isArray(part.parts)) {
          for (const nestedPart of part.parts) {
            if (nestedPart.mimeType === 'text/html' && nestedPart.body?.data) {
              extractedBody = Buffer.from(nestedPart.body.data, 'base64').toString('utf-8');
              break;
            }
          }
        }
        if (extractedBody) break;
      }
    }
    
    return extractedBody;
  };

  // Extract body and attachments
  if (message.payload?.body?.data) {
    body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
  } else if (message.payload?.parts) {
    body = extractBodyFromParts(message.payload.parts);
  }

  // If body appears to be HTML, strip tags to get plain text (limit size first)
  if (body && (body.includes('<html') || body.includes('<!DOCTYPE'))) {
    // Limit HTML processing to first 15000 chars for speed
    if (body.length > 15000) {
      body = body.substring(0, 15000);
    }
    body = stripHtml(body);
  }

  // Limit final body size to prevent issues
  if (body.length > 10000) {
    body = body.substring(0, 10000);
  }

  console.log('Gmail message extracted:', {
    id: message.id,
    subject: getHeader('Subject'),
    bodyLength: body.length,
    hasAttachments: attachments.length > 0
  });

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
