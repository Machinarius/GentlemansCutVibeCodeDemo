import { NextRequest, NextResponse } from 'next/server';
import { bookingService } from '@/lib/services/bookingService';
import { z } from 'zod';

const createBookingSchema = z.object({
  customerName: z.string().min(2),
  phoneNumber: z.string().regex(/^\+?[\d\s-()]+$/),
  email: z.string().email().optional(),
  barberId: z.string(),
  serviceType: z.enum(['basic_cut', 'beard_trim', 'wash', 'skincare']),
  startTime: z.string().datetime(),
  cardNumber: z.string().regex(/^\d{16}$/),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const bookingData = createBookingSchema.parse(body);

    const booking = await bookingService.createBooking(bookingData);

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid booking data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const bookings = await bookingService.getBookings({
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });

    return NextResponse.json(bookings);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}
