import { NextRequest, NextResponse } from 'next/server';
import { getMessage, searchMessages } from '@/lib/gmail';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken, messageId, query, maxResults } = body;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Access token is required' },
        { status: 400 }
      );
    }

    let result;

    if (messageId) {
      // Read specific message
      result = await getMessage(accessToken, messageId);
    } else if (query) {
      // Search messages
      result = await searchMessages(accessToken, query, maxResults || 5);
    } else {
      return NextResponse.json(
        { error: 'Either messageId or query is required' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Gmail API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to read Gmail' },
      { status: 500 }
    );
  }
}
