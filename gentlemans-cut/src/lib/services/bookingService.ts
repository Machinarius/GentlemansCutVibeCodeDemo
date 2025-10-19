import { bookingRepository } from '../repositories/bookingRepository';
import { availabilityService } from './availabilityService';
import { paymentService } from './paymentService';
import { addHours, isBefore } from 'date-fns';

export interface CreateBookingInput {
  customerName: string;
  phoneNumber: string;
  email?: string;
  barberId: string;
  serviceType: string;
  startTime: string;
  cardNumber: string;
}

export const bookingService = {
  async createBooking(input: CreateBookingInput) {
    const requestedTime = new Date(input.startTime);
    const twoHoursFromNow = addHours(new Date(), 2);

    if (isBefore(requestedTime, twoHoursFromNow)) {
      throw new Error('BOOKING_TOO_SOON');
    }

    const isAvailable = await availabilityService.isSlotAvailable({
      barberId: input.barberId,
      startTime: requestedTime,
      duration: 60,
    });

    if (!isAvailable) {
      throw new Error('SLOT_NOT_AVAILABLE');
    }

    const paymentResult = await paymentService.processPayment({
      cardNumber: input.cardNumber,
      amount: 5000,
    });

    if (!paymentResult.success) {
      throw new Error('PAYMENT_FAILED');
    }

    const booking = await bookingRepository.create({
      customerName: input.customerName,
      phoneNumber: input.phoneNumber,
      email: input.email,
      barberId: input.barberId,
      serviceType: input.serviceType,
      startTime: requestedTime,
      endTime: addHours(requestedTime, 1),
      paymentId: paymentResult.transactionId,
      status: 'confirmed',
    });

    return booking;
  },

  async getBookings(filters: {
    startDate?: Date;
    endDate?: Date;
    barberId?: string;
  }) {
    return bookingRepository.findMany(filters);
  },

  async updateBooking(id: string, updates: Partial<CreateBookingInput>) {
    if (updates.startTime) {
      const requestedTime = new Date(updates.startTime);
      const twoHoursFromNow = addHours(new Date(), 2);

      if (isBefore(requestedTime, twoHoursFromNow)) {
        throw new Error('BOOKING_TOO_SOON');
      }
    }

    return bookingRepository.update(id, updates);
  },

  async cancelBooking(id: string) {
    return bookingRepository.update(id, { status: 'cancelled' });
  },

  async getAlternativeSlots(requestedTime: Date, serviceType: string) {
    const alternatives = await availabilityService.findAlternatives({
      requestedTime,
      serviceType,
      count: 3,
    });

    return alternatives;
  },
};
