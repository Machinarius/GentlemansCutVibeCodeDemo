import { prisma } from '../db/prisma';
import { ServiceType, BookingStatus } from '@prisma/client';

export type BookingCreateData = {
  customerName: string;
  phoneNumber: string;
  email?: string;
  barberId: string;
  serviceType: ServiceType;
  startTime: Date;
  endTime: Date;
  paymentId?: string;
  status: BookingStatus;
};

export type BookingUpdateData = Partial<BookingCreateData>;

export const bookingRepository = {
  async create(data: BookingCreateData) {
    return prisma.booking.create({
      data,
      include: {
        barber: true,
      },
    });
  },

  async findById(id: string) {
    return prisma.booking.findUnique({
      where: { id },
      include: {
        barber: true,
      },
    });
  },

  async findMany(filters: {
    startDate?: Date;
    endDate?: Date;
    barberId?: string;
    status?: BookingStatus;
  }) {
    return prisma.booking.findMany({
      where: {
        barberId: filters.barberId,
        status: filters.status,
        startTime: {
          gte: filters.startDate,
          lte: filters.endDate,
        },
      },
      include: {
        barber: true,
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  },

  async findConflicts(params: {
    barberId: string;
    startTime: Date;
    endTime: Date;
  }) {
    return prisma.booking.findMany({
      where: {
        barberId: params.barberId,
        status: BookingStatus.CONFIRMED,
        OR: [
          {
            AND: [
              { startTime: { lte: params.startTime } },
              { endTime: { gt: params.startTime } },
            ],
          },
          {
            AND: [
              { startTime: { lt: params.endTime } },
              { endTime: { gte: params.endTime } },
            ],
          },
          {
            AND: [
              { startTime: { gte: params.startTime } },
              { endTime: { lte: params.endTime } },
            ],
          },
        ],
      },
    });
  },

  async update(id: string, data: BookingUpdateData) {
    return prisma.booking.update({
      where: { id },
      data,
      include: {
        barber: true,
      },
    });
  },

  async delete(id: string) {
    return prisma.booking.delete({
      where: { id },
    });
  },
};
