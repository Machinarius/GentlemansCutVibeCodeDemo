import { bookingRepository } from '../repositories/bookingRepository';
import { barberRepository } from '../repositories/barberRepository';
import { BUSINESS_HOURS } from '@/constants/businessHours';
import {
  startOfDay,
  endOfDay,
  addMinutes,
  getDay,
  parseISO,
} from 'date-fns';

export const availabilityService = {
  async getAvailableSlots(params: {
    date: string;
    barberId?: string;
    serviceType: string;
  }) {
    const targetDate = parseISO(params.date);
    const dayOfWeek = getDay(targetDate);

    const hours = this.getBusinessHoursForDay(dayOfWeek);
    if (!hours) {
      return [];
    }

    const barbers = params.barberId
      ? [await barberRepository.findById(params.barberId)]
      : await barberRepository.findAll();

    const existingBookings = await bookingRepository.findMany({
      startDate: startOfDay(targetDate),
      endDate: endOfDay(targetDate),
    });

    const slots = [];
    for (const barber of barbers) {
      if (!barber) continue;
      const barberSlots = this.generateSlotsForBarber(
        barber.id,
        targetDate,
        hours,
        existingBookings.filter((b) => b.barberId === barber.id)
      );
      slots.push(...barberSlots);
    }

    return slots;
  },

  async isSlotAvailable(params: {
    barberId: string;
    startTime: Date;
    duration: number;
  }) {
    const { barberId, startTime, duration } = params;
    const endTime = addMinutes(startTime, duration);

    const dayOfWeek = getDay(startTime);
    const hours = this.getBusinessHoursForDay(dayOfWeek);
    if (!hours) return false;

    const startHour = startTime.getHours();
    const endHour = endTime.getHours();

    if (startHour < hours.open || endHour > hours.close) {
      return false;
    }

    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      const isDuringBreak =
        (startHour === 12 && startTime.getMinutes() >= 0) || (startHour === 13 && startTime.getMinutes() === 0);
      if (isDuringBreak) return false;
    }

    const conflicts = await bookingRepository.findConflicts({
      barberId,
      startTime,
      endTime,
    });

    return conflicts.length === 0;
  },

  async findAlternatives(params: {
    requestedTime: Date;
    serviceType: string;
    count: number;
  }) {
    const workloads = await this.getBarberWorkloads(params.requestedTime);

    const sortedBarbers = workloads.sort((a, b) => a.bookingCount - b.bookingCount);

    const alternatives = [];
    let checkTime = addMinutes(params.requestedTime, 30);

    while (alternatives.length < params.count) {
      for (const barber of sortedBarbers) {
        if (alternatives.length >= params.count) break;

        const isAvailable = await this.isSlotAvailable({
          barberId: barber.barberId,
          startTime: checkTime,
          duration: 60,
        });

        if (isAvailable) {
          alternatives.push({
            barberId: barber.barberId,
            barberName: barber.barberName,
            startTime: checkTime,
            endTime: addMinutes(checkTime, 60),
          });
        }
      }

      checkTime = addMinutes(checkTime, 30);

      if (checkTime > addMinutes(params.requestedTime, 60 * 24 * 14)) {
        break;
      }
    }

    return alternatives;
  },

  async getBarberWorkloads(date: Date) {
    const barbers = await barberRepository.findAll();
    const bookings = await bookingRepository.findMany({
      startDate: startOfDay(date),
      endDate: endOfDay(date),
    });

    return barbers.map((barber) => ({
      barberId: barber.id,
      barberName: barber.name,
      bookingCount: bookings.filter((b) => b.barberId === barber.id).length,
    }));
  },

  getBusinessHoursForDay(dayOfWeek: number) {
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return BUSINESS_HOURS.weekend;
    } else {
      return BUSINESS_HOURS.weekday;
    }
  },

  generateSlotsForBarber(
    barberId: string,
    date: Date,
    hours: { open: number; close: number; break: { start: number; end: number } | null },
    existingBookings: any[]
  ) {
    const slots = [];
    let currentTime = new Date(date);
    currentTime.setHours(hours.open, 0, 0, 0);

    const endTime = new Date(date);
    endTime.setHours(hours.close, 0, 0, 0);

    while (currentTime < endTime) {
      const dayOfWeek = getDay(date);
      if (
        dayOfWeek >= 1 &&
        dayOfWeek <= 5 &&
        currentTime.getHours() === 12
      ) {
        currentTime = addMinutes(currentTime, 60);
        continue;
      }

      const isBooked = existingBookings.some((booking) => {
        return (
          currentTime >= booking.startTime &&
          currentTime < booking.endTime
        );
      });

      if (!isBooked) {
        slots.push({
          barberId,
          startTime: new Date(currentTime),
          endTime: addMinutes(currentTime, 60),
        });
      }

      currentTime = addMinutes(currentTime, 60);
    }

    return slots;
  },
};
