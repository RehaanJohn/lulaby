import { NextRequest, NextResponse } from 'next/server';
import { getAttachment } from '@/lib/gmail';
import { PDFParse } from 'pdf-parse';

const MLX_SERVER_URL = 'http://127.0.0.1:8080';
const MODEL_PATH = '/Users/rehaanjohn/edop/Coding Projects/SS/lulaby/models/qwen2.5-14b-mlx';
const PDF_PASSWORD = '55027020706';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken, messageId, attachmentId, filename } = body;

    if (!accessToken || !messageId || !attachmentId) {
      return NextResponse.json(
        { error: 'Access token, messageId, and attachmentId are required' },
        { status: 400 }
      );
    }

    // Step 1: Download attachment from Gmail
    console.log('Downloading PDF attachment...');
    const attachmentData = await getAttachment(accessToken, messageId, attachmentId);
    
    // Step 2: Convert base64 to buffer
    const pdfBuffer = Buffer.from(attachmentData, 'base64');
    
    // Step 3: Extract text from PDF (with password support)
    console.log('Extracting text from PDF...');
    let pdfText = '';
    
    try {
      // Create parser with buffer
      const parser = new PDFParse({ data: pdfBuffer });
      
      // Try without password first
      try {
        const result = await parser.getText();
        pdfText = result.text;
      } catch (error: any) {
        // If fails, try with password
        console.log('PDF is password protected, trying with password...');
        const parserWithPassword = new PDFParse({ 
          data: pdfBuffer,
          password: PDF_PASSWORD 
        });
        const result = await parserWithPassword.getText();
        pdfText = result.text;
      }
    } catch (error: any) {
      console.error('Failed to process PDF:', error);
      return NextResponse.json(
        { error: `Failed to process PDF: ${error.message}` },
        { status: 400 }
      );
    }

    if (!pdfText || pdfText.trim().length === 0) {
      return NextResponse.json(
        { error: 'No text could be extracted from the PDF' },
        { status: 400 }
      );
    }

    console.log(`Extracted ${pdfText.length} characters from PDF`);

    // Step 4: Send to MLX for JSON structuring
    console.log('Processing with MLX AI...');
    const mlxPrompt = `You are a data extraction assistant. Extract all important information from the following PDF text and return it as a valid JSON object. Include fields like: sender, recipient, date, amount, transaction_id, description, and any other relevant information you find.

PDF Text:
${pdfText}

Return ONLY valid JSON, no additional text:`;

    const mlxResponse = await fetch(`${MLX_SERVER_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL_PATH,
        messages: [
          {
            role: 'user',
            content: mlxPrompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!mlxResponse.ok) {
      throw new Error('Failed to get response from MLX server');
    }

    const mlxData = await mlxResponse.json();
    const aiResponse = mlxData.choices?.[0]?.message?.content || '';

    // Step 5: Parse JSON from AI response
    let structuredData;
    try {
      // Try to extract JSON from the response (in case AI adds extra text)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        structuredData = JSON.parse(jsonMatch[0]);
      } else {
        structuredData = JSON.parse(aiResponse);
      }
    } catch (parseError) {
      console.error('Failed to parse JSON from AI response:', parseError);
      return NextResponse.json(
        {
          success: true,
          extractedText: pdfText,
          aiResponse,
          structuredData: null,
          message: 'PDF text extracted but AI response is not valid JSON',
        }
      );
    }

    return NextResponse.json({
      success: true,
      filename,
      extractedText: pdfText.substring(0, 500) + '...', // Preview
      structuredData,
      fullText: pdfText,
    });

  } catch (error: any) {
    console.error('PDF Processing Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process PDF' },
      { status: 500 }
    );
  }
}
