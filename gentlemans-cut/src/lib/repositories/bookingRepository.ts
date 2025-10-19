import { prisma } from '../db/prisma';

export const bookingRepository = {
  async create(data: {
    customerName: string;
    phoneNumber: string;
    email?: string;
    barberId: string;
    serviceType: string;
    startTime: Date;
    endTime: Date;
    paymentId?: string;
    status: string;
  }) {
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
    status?: string;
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
        status: 'confirmed',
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

  async update(id: string, data: Partial<any>) {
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
