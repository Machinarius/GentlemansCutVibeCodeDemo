import { bookingRepository, BookingUpdateData } from '../repositories/bookingRepository';
import { availabilityService } from './availabilityService';
import { paymentService } from './paymentService';
import { addHours, isBefore } from 'date-fns';
import { BookingTooSoonError, SlotNotAvailableError, PaymentFailedError } from '../errors/BookingErrors';
import { ServiceType, BookingStatus } from '@prisma/client';

export interface CreateBookingInput {
  customerName: string;
  phoneNumber: string;
  email?: string;
  barberId: string;
  serviceType: ServiceType;
  startTime: string;
  cardNumber: string;
}

export const bookingService = {
  async createBooking(input: CreateBookingInput) {
    const requestedTime = new Date(input.startTime);
    const twoHoursFromNow = addHours(new Date(), 2);

    if (isBefore(requestedTime, twoHoursFromNow)) {
      throw new BookingTooSoonError(twoHoursFromNow);
    }

    const isAvailable = await availabilityService.isSlotAvailable({
      barberId: input.barberId,
      startTime: requestedTime,
      duration: 60,
    });

    if (!isAvailable) {
      throw new SlotNotAvailableError(requestedTime, input.barberId);
    }

    const paymentResult = await paymentService.processPayment({
      cardNumber: input.cardNumber,
      amount: 5000,
    });

    if (!paymentResult.success) {
      throw new PaymentFailedError(paymentResult.error);
    }

    const booking = await bookingRepository.create({
      customerName: input.customerName,
      phoneNumber: input.phoneNumber,
      email: input.email,
      barberId: input.barberId,
      serviceType: input.serviceType,
      startTime: requestedTime,
      endTime: addHours(requestedTime, 1),
      paymentId: paymentResult.transactionId || undefined,
      status: BookingStatus.CONFIRMED,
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
    const repositoryUpdates: BookingUpdateData = {};

    if (updates.customerName) repositoryUpdates.customerName = updates.customerName;
    if (updates.phoneNumber) repositoryUpdates.phoneNumber = updates.phoneNumber;
    if (updates.email !== undefined) repositoryUpdates.email = updates.email;
    if (updates.barberId) repositoryUpdates.barberId = updates.barberId;
    if (updates.serviceType) repositoryUpdates.serviceType = updates.serviceType;

    if (updates.startTime) {
      const requestedTime = new Date(updates.startTime);
      const twoHoursFromNow = addHours(new Date(), 2);

      if (isBefore(requestedTime, twoHoursFromNow)) {
        throw new BookingTooSoonError(twoHoursFromNow);
      }

      repositoryUpdates.startTime = requestedTime;
      repositoryUpdates.endTime = addHours(requestedTime, 1);
    }

    return bookingRepository.update(id, repositoryUpdates);
  },

  async cancelBooking(id: string) {
    return bookingRepository.update(id, { status: BookingStatus.CANCELLED });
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
