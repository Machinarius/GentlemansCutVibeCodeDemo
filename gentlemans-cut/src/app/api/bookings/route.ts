import { NextRequest, NextResponse } from 'next/server';
import { bookingService } from '@/lib/services/bookingService';
import { BookingTooSoonError, SlotNotAvailableError, PaymentFailedError } from '@/lib/errors/BookingErrors';
import { ServiceTypeSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const createBookingSchema = z.object({
  customerName: z.string().min(2),
  phoneNumber: z.string().regex(/^\+?[\d\s-()]+$/),
  email: z.email().optional(),
  barberId: z.string(),
  serviceType: ServiceTypeSchema,
  startTime: z.iso.datetime(),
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

    if (error instanceof BookingTooSoonError) {
      return NextResponse.json(
        { 
          error: error.message,
          earliestTime: error.earliestTime.toISOString()
        },
        { status: 400 }
      );
    }

    if (error instanceof SlotNotAvailableError) {
      return NextResponse.json(
        { 
          error: error.message,
          requestedTime: error.requestedTime.toISOString(),
          barberId: error.barberId
        },
        { status: 409 }
      );
    }

    if (error instanceof PaymentFailedError) {
      return NextResponse.json(
        { 
          error: error.message,
          reason: error.reason
        },
        { status: 402 }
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
