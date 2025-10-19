import { NextRequest, NextResponse } from 'next/server';
import { availabilityService } from '@/lib/services/availabilityService';
import { z } from 'zod';

const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  barberId: z.string().optional(),
  serviceType: z.enum(['basic_cut', 'beard_trim', 'wash', 'skincare']),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = {
      date: searchParams.get('date') || '',
      barberId: searchParams.get('barberId') || undefined,
      serviceType: searchParams.get('serviceType') || 'basic_cut',
    };

    const validated = availabilityQuerySchema.parse(queryParams);
    const availability = await availabilityService.getAvailableSlots(validated);

    return NextResponse.json(availability);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}
