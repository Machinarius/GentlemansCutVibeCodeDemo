import { NextRequest, NextResponse } from 'next/server';
import { chatService } from '@/lib/services/chatService';
import { z } from 'zod';

const chatRequestSchema = z.object({
  sessionId: z.string(),
  message: z.string().min(1).max(500),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, message } = chatRequestSchema.parse(body);

    const response = await chatService.processMessage(sessionId, message);

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
