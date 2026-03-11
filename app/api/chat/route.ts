import { NextRequest, NextResponse } from 'next/server';

const MLX_SERVER_URL = 'http://127.0.0.1:8080';
const MODEL_PATH = '/Users/rehaanjohn/edop/Coding Projects/SS/lulaby/models/qwen2.5-14b-mlx';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Add the model path if not specified
    if (!body.model) {
      body.model = MODEL_PATH;
    }

    const response = await fetch(`${MLX_SERVER_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('MLX Server Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to communicate with MLX server' },
      { status: 500 }
    );
  }
}
