import { ServiceType, BookingStatus } from '@prisma/client';
import { z } from 'zod';

export const ServiceTypeSchema = z.enum(ServiceType);
export const BookingStatusSchema = z.enum(BookingStatus);

export { ServiceType, BookingStatus };
