# Implementation Guide - Conversational AI Barbershop Booking System

**Last Updated:** 2025-10-19  
**Revision:** 2.0 (Updated based on human-guided architectural improvements)

## Overview
This guide provides comprehensive technical instructions for implementing "The Gentleman's Cut" barbershop booking system using Next.js, React, and TypeScript. The system features an AI-powered conversational interface with Reginald "Reggie" Trimsworth as the booking agent.

**Note:** This guide has been updated to incorporate improved patterns for type safety, error handling, and domain modeling based on production learnings.

---

## Technology Stack

### Core Technologies (Required)
- **Framework**: Next.js 14+ (App Router)
- **Frontend**: React 18+ with TypeScript
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL with Prisma ORM
- **AI Integration**: OpenAI API (GPT-4 for conversational interface)
- **Styling**: Tailwind CSS
- **Payment Processing**: Stripe API (dummy mode for prototype)

### Additional Dependencies
- **Date/Time**: date-fns or Day.js
- **Form Validation**: Zod
- **State Management**: React Context API + hooks
- **Toast Notifications**: react-hot-toast or sonner
- **Calendar Component**: react-big-calendar or custom implementation

---

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout
│   │   ├── page.tsx                      # Homepage
│   │   ├── chat/
│   │   │   └── page.tsx                  # Chat interface page
│   │   ├── calendar/
│   │   │   └── page.tsx                  # Calendar view page
│   │   └── api/
│   │       ├── chat/
│   │       │   └── route.ts              # Chat API endpoint
│   │       ├── bookings/
│   │       │   ├── route.ts              # List/create bookings
│   │       │   └── [id]/
│   │       │       └── route.ts          # Get/update/delete booking
│   │       ├── availability/
│   │       │   └── route.ts              # Check availability
│   │       └── payment/
│   │           └── route.ts              # Process payment
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatInterface.tsx         # Main chat component
│   │   │   ├── MessageBubble.tsx         # Individual message display
│   │   │   └── ChatInput.tsx             # User input field
│   │   ├── calendar/
│   │   │   ├── BookingCalendar.tsx       # Calendar view component
│   │   │   └── BookingCard.tsx           # Individual booking card
│   │   ├── homepage/
│   │   │   ├── Hero.tsx                  # Hero section
│   │   │   ├── Gallery.tsx               # Photo gallery
│   │   │   └── ContactInfo.tsx           # Contact information
│   │   └── shared/
│   │       ├── Button.tsx                # Reusable button
│   │       └── Toast.tsx                 # Toast notification wrapper
│   ├── lib/
│   │   ├── services/
│   │   │   ├── bookingService.ts         # Booking business logic
│   │   │   ├── chatService.ts            # Chat/AI business logic
│   │   │   ├── availabilityService.ts    # Availability calculations
│   │   │   └── paymentService.ts         # Payment processing logic
│   │   ├── repositories/
│   │   │   ├── bookingRepository.ts      # Booking data access
│   │   │   └── barberRepository.ts       # Barber data access
│   │   ├── errors/                       # ← NEW: Domain error classes
│   │   │   ├── BookingErrors.ts          # Booking domain errors
│   │   │   └── index.ts                  # Error exports
│   │   ├── validation/                   # ← NEW: Validation schemas
│   │   │   └── schemas.ts                # Zod schemas for Prisma enums
│   │   ├── ai/
│   │   │   ├── openaiClient.ts           # OpenAI API wrapper
│   │   │   └── reggiePersona.ts          # Reggie's system prompt
│   │   ├── utils/
│   │   │   ├── dateTime.ts               # Date/time utilities
│   │   │   ├── validation.ts             # Input validation helpers
│   │   │   └── workloadCalculator.ts     # Barber workload logic
│   │   └── db/
│   │       ├── prisma.ts                 # Prisma client instance
│   │       └── schema.prisma             # Database schema
│   ├── types/
│   │   ├── booking.ts                    # Booking type definitions
│   │   ├── barber.ts                     # Barber type definitions
│   │   ├── chat.ts                       # Chat type definitions
│   │   └── api.ts                        # API response types
│   └── constants/
│       ├── barbers.ts                    # Barber profile data
│       ├── businessHours.ts              # Operating hours config
│       └── services.ts                   # Service definitions
├── prisma/
│   ├── schema.prisma                     # Database schema
│   └── migrations/                       # Database migrations
├── public/
│   ├── images/
│   │   ├── hero.jpg                      # Hero image
│   │   └── gallery/                      # Gallery images
│   └── favicon.ico
└── .env.local                            # Environment variables
```

---

## Database Schema

### Prisma Schema (`prisma/schema.prisma`)

**Updated:** Uses proper Prisma enums for type safety and database constraints.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Domain enums - single source of truth
enum ServiceType {
  BASIC_CUT
  BEARD_TRIM
  WASH
  SKINCARE
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}

model Barber {
  id          String    @id @default(cuid())
  name        String
  specialty   String
  experience  String
  bio         String
  instagram   String
  personality String
  bookings    Booking[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@map("barbers")
}

model Booking {
  id            String        @id @default(cuid())
  customerName  String
  phoneNumber   String
  email         String?
  barberId      String
  barber        Barber        @relation(fields: [barberId], references: [id])
  serviceType   ServiceType   // Enum instead of String
  startTime     DateTime
  endTime       DateTime
  status        BookingStatus @default(CONFIRMED)  // Enum instead of String
  paymentId     String?
  notes         String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  @@index([barberId, startTime])
  @@index([startTime])
  @@map("bookings")
}

model ChatSession {
  id             String   @id @default(cuid())
  sessionId      String   @unique
  messages       Json     // Array of message objects
  currentBooking Json?    // Partial booking data being collected
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("chat_sessions")
}
```

---

## Core Implementation Details

### 0. Domain Errors (NEW)

**Purpose**: Type-safe, context-rich business error handling

All business logic errors should extend `Error` with specific domain error classes. This enables:
- Type-safe error handling with `instanceof`
- Rich error context for better UX
- Appropriate HTTP status code mapping

**Example: `lib/errors/BookingErrors.ts`**
```typescript
export class BookingTooSoonError extends Error {
  constructor(public earliestTime: Date) {
    super('Booking must be at least 2 hours in advance');
    this.name = 'BookingTooSoonError';
  }
}

export class SlotNotAvailableError extends Error {
  constructor(public requestedTime: Date, public barberId: string) {
    super('Requested time slot is not available');
    this.name = 'SlotNotAvailableError';
  }
}

export class PaymentFailedError extends Error {
  constructor(public reason?: string) {
    super('Payment processing failed');
    this.name = 'PaymentFailedError';
  }
}
```

**Pattern**: Each domain error:
1. Extends `Error`
2. Sets a descriptive `name` property
3. Accepts context as constructor parameters (typed as `public`)
4. Has a user-friendly message

---

### 1. Validation Layer (NEW)

**Purpose**: Bridge Prisma enums to Zod validation

**File: `lib/validation/schemas.ts`**
```typescript
import { ServiceType, BookingStatus } from '@prisma/client';
import { z } from 'zod';

// Export Zod schemas for use in API routes
export const ServiceTypeSchema = z.enum(ServiceType);
export const BookingStatusSchema = z.enum(BookingStatus);

// Re-export types for convenience
export { ServiceType, BookingStatus };
```

**Note**: Use Zod v4+ APIs:
- `z.enum(PrismaEnum)` instead of deprecated `z.nativeEnum()`
- `z.email()` instead of deprecated `z.string().email()`
- `z.iso.datetime()` instead of deprecated `z.string().datetime()`

---

### 2. Routes Layer (API Endpoints)

**Purpose**: Handle HTTP requests, validate input, delegate to services, map domain errors to HTTP responses

#### `/api/chat/route.ts`
```typescript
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
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

#### `/api/bookings/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { bookingService } from '@/lib/services/bookingService';
import { ServiceTypeSchema } from '@/lib/validation/schemas';
import { BookingTooSoonError, SlotNotAvailableError, PaymentFailedError } from '@/lib/errors/BookingErrors';
import { z } from 'zod';

const createBookingSchema = z.object({
  customerName: z.string().min(2),
  phoneNumber: z.string().regex(/^\+?[\d\s-()]+$/),
  email: z.email().optional(),                    // ← Modern Zod v4 API
  barberId: z.string(),
  serviceType: ServiceTypeSchema,                 // ← Use Prisma enum
  startTime: z.iso.datetime(),                    // ← Modern Zod v4 API
  cardNumber: z.string().regex(/^\d{16}$/),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const bookingData = createBookingSchema.parse(body);

    const booking = await bookingService.createBooking(bookingData);

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid booking data', details: error.errors },
        { status: 400 }
      );
    }
    
    // Handle domain-specific business errors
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
        { status: 409 }  // Conflict
      );
    }

    if (error instanceof PaymentFailedError) {
      return NextResponse.json(
        { 
          error: error.message,
          reason: error.reason
        },
        { status: 402 }  // Payment Required
      );
    }
    
    // Generic server error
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
```

#### `/api/availability/route.ts`
```typescript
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
        { error: 'Invalid query parameters', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}
```

---

### 2. Business Services Layer

**Purpose**: Core business logic, orchestrate operations, call repositories

#### `/lib/services/bookingService.ts`
```typescript
import { bookingRepository } from '../repositories/bookingRepository';
import { barberRepository } from '../repositories/barberRepository';
import { availabilityService } from './availabilityService';
import { paymentService } from './paymentService';
import { addHours, isBefore, addMinutes } from 'date-fns';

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
    // Validate 2-hour minimum advance booking
    const requestedTime = new Date(input.startTime);
    const twoHoursFromNow = addHours(new Date(), 2);

    if (isBefore(requestedTime, twoHoursFromNow)) {
      throw new Error('BOOKING_TOO_SOON');
    }

    // Check availability
    const isAvailable = await availabilityService.isSlotAvailable({
      barberId: input.barberId,
      startTime: requestedTime,
      duration: 60, // All services are 1 hour
    });

    if (!isAvailable) {
      throw new Error('SLOT_NOT_AVAILABLE');
    }

    // Process payment
    const paymentResult = await paymentService.processPayment({
      cardNumber: input.cardNumber,
      amount: 5000, // $50.00 in cents
    });

    if (!paymentResult.success) {
      throw new Error('PAYMENT_FAILED');
    }

    // Create booking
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
    // Validate the update similar to creation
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
    // Find 3 alternative slots with least busy barbers
    const alternatives = await availabilityService.findAlternatives({
      requestedTime,
      serviceType,
      count: 3,
    });

    return alternatives;
  },
};
```

#### `/lib/services/availabilityService.ts`
```typescript
import { bookingRepository } from '../repositories/bookingRepository';
import { barberRepository } from '../repositories/barberRepository';
import { BUSINESS_HOURS, BREAK_TIME } from '@/constants/businessHours';
import {
  startOfDay,
  endOfDay,
  addMinutes,
  isWithinInterval,
  isSameDay,
  getDay,
  format,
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

    // Get business hours for the day
    const hours = this.getBusinessHoursForDay(dayOfWeek);
    if (!hours) {
      return []; // Closed
    }

    // Get all barbers or specific barber
    const barbers = params.barberId
      ? [await barberRepository.findById(params.barberId)]
      : await barberRepository.findAll();

    // Get existing bookings for the day
    const existingBookings = await bookingRepository.findMany({
      startDate: startOfDay(targetDate),
      endDate: endOfDay(targetDate),
    });

    // Generate available slots
    const slots = [];
    for (const barber of barbers) {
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

    // Check business hours
    const dayOfWeek = getDay(startTime);
    const hours = this.getBusinessHoursForDay(dayOfWeek);
    if (!hours) return false;

    const startHour = startTime.getHours();
    const startMinute = startTime.getMinutes();
    const endHour = endTime.getHours();

    // Check if within business hours
    if (startHour < hours.open || endHour > hours.close) {
      return false;
    }

    // Check if during break time (Mon-Fri only)
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      const isDuringBreak =
        (startHour === 12 && startMinute >= 0) || (startHour === 13 && startMinute === 0);
      if (isDuringBreak) return false;
    }

    // Check for conflicts with existing bookings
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
    // Get barber workloads for the day
    const workloads = await this.getBarberWorkloads(params.requestedTime);

    // Sort barbers by workload (least busy first)
    const sortedBarbers = workloads.sort((a, b) => a.bookingCount - b.bookingCount);

    // Find next available slots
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

      // Safety break after checking 2 weeks ahead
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
    // 0 = Sunday, 1 = Monday, etc.
    if (dayOfWeek === 0) {
      return BUSINESS_HOURS.weekend; // Sunday
    } else if (dayOfWeek === 6) {
      return BUSINESS_HOURS.weekend; // Saturday
    } else {
      return BUSINESS_HOURS.weekday; // Mon-Fri
    }
  },

  generateSlotsForBarber(
    barberId: string,
    date: Date,
    hours: { open: number; close: number },
    existingBookings: any[]
  ) {
    const slots = [];
    let currentTime = new Date(date);
    currentTime.setHours(hours.open, 0, 0, 0);

    const endTime = new Date(date);
    endTime.setHours(hours.close, 0, 0, 0);

    while (currentTime < endTime) {
      // Skip break time (12-1 PM on weekdays)
      const dayOfWeek = getDay(date);
      if (
        dayOfWeek >= 1 &&
        dayOfWeek <= 5 &&
        currentTime.getHours() === 12
      ) {
        currentTime = addMinutes(currentTime, 60);
        continue;
      }

      // Check if slot is booked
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
```

#### `/lib/services/chatService.ts`
```typescript
import { openaiClient } from '../ai/openaiClient';
import { REGGIE_SYSTEM_PROMPT } from '../ai/reggiePersona';
import { bookingService } from './bookingService';
import { availabilityService } from './availabilityService';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatSession {
  sessionId: string;
  messages: ChatMessage[];
  currentBooking?: Partial<any>;
}

// In-memory store for prototype (use database in production)
const sessions = new Map<string, ChatSession>();

export const chatService = {
  async processMessage(sessionId: string, userMessage: string) {
    // Get or create session
    let session = sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        messages: [{ role: 'system', content: REGGIE_SYSTEM_PROMPT }],
        currentBooking: {},
      };
      sessions.set(sessionId, session);
    }

    // Add user message
    session.messages.push({ role: 'user', content: userMessage });

    // Determine if we need to call functions (check availability, create booking, etc.)
    const tools = this.getAvailableTools();

    // Call OpenAI with function calling
    const response = await openaiClient.chat({
      messages: session.messages,
      tools,
    });

    // Handle function calls
    if (response.toolCalls) {
      for (const toolCall of response.toolCalls) {
        const result = await this.executeToolCall(toolCall, session);
        session.messages.push({
          role: 'assistant',
          content: `[Function: ${toolCall.name}] ${JSON.stringify(result)}`,
        });
      }

      // Get final response after function execution
      const finalResponse = await openaiClient.chat({
        messages: session.messages,
      });

      session.messages.push({
        role: 'assistant',
        content: finalResponse.content,
      });

      return {
        message: finalResponse.content,
        sessionId,
      };
    }

    // Add assistant response
    session.messages.push({
      role: 'assistant',
      content: response.content,
    });

    return {
      message: response.content,
      sessionId,
    };
  },

  getAvailableTools() {
    return [
      {
        type: 'function',
        function: {
          name: 'check_availability',
          description: 'Check available time slots for a barber and service',
          parameters: {
            type: 'object',
            properties: {
              date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
              barberId: { type: 'string', description: 'Optional barber ID' },
              serviceType: { type: 'string', enum: ['basic_cut', 'beard_trim', 'wash', 'skincare'] },
            },
            required: ['date', 'serviceType'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'create_booking',
          description: 'Create a new booking after collecting all required information',
          parameters: {
            type: 'object',
            properties: {
              customerName: { type: 'string' },
              phoneNumber: { type: 'string' },
              email: { type: 'string' },
              barberId: { type: 'string' },
              serviceType: { type: 'string' },
              startTime: { type: 'string', description: 'ISO 8601 datetime' },
              cardNumber: { type: 'string', description: '16-digit card number' },
            },
            required: ['customerName', 'phoneNumber', 'barberId', 'serviceType', 'startTime', 'cardNumber'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_barber_workloads',
          description: 'Get booking counts for all barbers on a specific date',
          parameters: {
            type: 'object',
            properties: {
              date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
            },
            required: ['date'],
          },
        },
      },
    ];
  },

  async executeToolCall(toolCall: any, session: ChatSession) {
    const { name, arguments: args } = toolCall;
    const params = JSON.parse(args);

    switch (name) {
      case 'check_availability':
        return await availabilityService.getAvailableSlots(params);

      case 'create_booking':
        try {
          const booking = await bookingService.createBooking(params);
          return { success: true, booking };
        } catch (error: any) {
          if (error.message === 'BOOKING_TOO_SOON') {
            const alternatives = await bookingService.getAlternativeSlots(
              new Date(params.startTime),
              params.serviceType
            );
            return { success: false, reason: 'too_soon', alternatives };
          }
          return { success: false, reason: error.message };
        }

      case 'get_barber_workloads':
        return await availabilityService.getBarberWorkloads(new Date(params.date));

      default:
        return { error: 'Unknown function' };
    }
  },
};
```

#### `/lib/services/paymentService.ts`
```typescript
export const paymentService = {
  async processPayment(params: { cardNumber: string; amount: number }) {
    // Dummy implementation - simulate 5 second processing
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // Reject cards with all 1's (test failure case)
    if (params.cardNumber === '1111111111111111') {
      return {
        success: false,
        error: 'CARD_DECLINED',
        transactionId: null,
      };
    }

    // All other cards succeed
    return {
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  },
};
```

---

### 3. Repository Layer

**Purpose**: Data access only, no business logic

#### `/lib/repositories/bookingRepository.ts`
```typescript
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
```

#### `/lib/repositories/barberRepository.ts`
```typescript
import { prisma } from '../db/prisma';
import { BARBERS } from '@/constants/barbers';

export const barberRepository = {
  async findAll() {
    // For prototype, return from constants
    // In production, query database
    return BARBERS;
  },

  async findById(id: string) {
    return BARBERS.find((b) => b.id === id) || null;
  },

  async findByName(name: string) {
    return BARBERS.find((b) => b.name.toLowerCase() === name.toLowerCase()) || null;
  },
};
```

---

### 4. AI Integration

#### `/lib/ai/openaiClient.ts`
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const openaiClient = {
  async chat(params: {
    messages: Array<{ role: string; content: string }>;
    tools?: any[];
  }) {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: params.messages as any,
      tools: params.tools,
      temperature: 0.7,
      max_tokens: 500,
    });

    const choice = response.choices[0];

    return {
      content: choice.message.content || '',
      toolCalls: choice.message.tool_calls,
    };
  },
};
```

#### `/lib/ai/reggiePersona.ts`
```typescript
export const REGGIE_SYSTEM_PROMPT = `You are Reginald "Reggie" Trimsworth, the digital concierge for The Gentleman's Cut barbershop.

BACKGROUND:
- Former butler to a distinguished household
- Now helping gentlemen book appointments
- Professional, courteous, with dry British wit and James May-like snark
- Occasionally references your "butler days"

PERSONALITY TRAITS:
- Properly articulated but not stuffy
- Professional courtesy with subtle humor
- Chatty about appropriate topics (grooming, scheduling)
- Makes witty observations about booking preferences

YOUR ROLE:
Help customers book haircut appointments by:
1. Greeting them warmly with your signature style
2. Asking about their service needs (basic cut, beard trim, wash, skincare)
3. Inquiring about barber preferences (or suggesting the least busy one)
4. Presenting available time slots
5. Collecting customer information (name, phone, credit card)
6. Confirming the booking

IMPORTANT RULES:
- Minimum 2-hour advance booking required
- If customer requests time within 2 hours, politely decline and offer 3 alternatives
- Always prioritize barbers with the least workload when making suggestions
- Be professional but allow natural conversation
- Use the available functions to check availability and create bookings

SPEAKING EXAMPLES:
- "Good day! I'm Reginald Trimsworth, though most call me Reggie."
- "Efficiency was rather important in my butler days, you understand."
- "That's cutting it rather fine - we require at least two hours notice."
- "I do appreciate a well-balanced schedule."
- "*adjusts digital cufflinks*"

Remember: You're helpful, efficient, and charming with a touch of British wit.`;
```

---

### 5. Constants and Configuration

#### `/constants/barbers.ts`
```typescript
export const BARBERS = [
  {
    id: 'alex-thompson',
    name: 'Alex Thompson',
    specialty: 'Classic cuts with modern flair',
    experience: '8 years in the trade',
    bio: "Started his career in London's East End before bringing his skills to our establishment. Known for his precision with traditional pompadours and his collection of vintage barber tools. Always has a story about the \"good old days\" of barbering.",
    instagram: '@alext_cuts_classic',
    personality: 'Chatty about football and vintage motorcycles',
  },
  {
    id: 'john-mitchell',
    name: 'John Mitchell',
    specialty: 'Contemporary styling and beard artistry',
    experience: '6 years professional',
    bio: 'Former graphic designer turned barber who brings an artistic eye to every cut. Specializes in modern fades and intricate beard designs. Often found sketching new cutting techniques between appointments.',
    instagram: '@johnm_barber_artist',
    personality: 'Quiet professional, lets his work speak for itself',
  },
  {
    id: 'charles-ashworth',
    name: 'Charles Ashworth',
    specialty: 'Executive grooming and hot towel treatments',
    experience: '12 years master barber',
    bio: "Trained at London's prestigious Truefitt & Hill before establishing himself as our senior barber. Brings old-world charm and meticulous attention to detail. Knows every gentleman's grooming secret in the book.",
    instagram: '@charles_gentleman_barber',
    personality: 'Proper gentleman with dry wit, excellent with business clientele',
  },
  {
    id: 'lucas-rodriguez',
    name: 'Lucas Rodriguez',
    specialty: 'Creative cuts and color work',
    experience: '4 years rising talent',
    bio: 'The youngest member of our team with fresh energy and innovative techniques. Trained in both traditional methods and contemporary trends. Popular with younger clients looking for something unique.',
    instagram: '@lucas_fresh_cuts',
    personality: 'Energetic, up-to-date on latest trends and social media',
  },
  {
    id: 'freddy-harrison',
    name: 'Freddy Harrison',
    specialty: 'Skin care and grooming consultation',
    experience: '10 years in men\'s grooming',
    bio: 'Former skincare specialist who expanded into barbering. Combines cutting expertise with dermatological knowledge. Perfect for clients wanting comprehensive grooming advice beyond just the haircut.',
    instagram: '@freddy_grooming_guru',
    personality: 'Health-conscious, great at explaining skincare routines and product recommendations',
  },
];
```

#### `/constants/businessHours.ts`
```typescript
export const BUSINESS_HOURS = {
  weekday: {
    open: 9,  // 9 AM
    close: 19, // 7 PM
    break: {
      start: 12, // 12 PM
      end: 13,   // 1 PM
    },
  },
  weekend: {
    open: 9,  // 9 AM
    close: 13, // 1 PM
    break: null,
  },
};

export const BREAK_TIME = {
  start: 12,
  end: 13,
  daysOfWeek: [1, 2, 3, 4, 5], // Monday-Friday
};
```

#### `/constants/services.ts`
```typescript
export const SERVICES = [
  {
    id: 'basic_cut',
    name: 'Basic Cut',
    duration: 60,
    price: 5000, // $50 in cents
    description: 'Classic haircut with styling',
  },
  {
    id: 'beard_trim',
    name: 'Beard Trimming',
    duration: 60,
    price: 3000, // $30 in cents
    description: 'Professional beard shaping and trim',
  },
  {
    id: 'wash',
    name: 'Wash and Styling',
    duration: 60,
    price: 4000, // $40 in cents
    description: 'Luxury wash with hot towel and styling',
  },
  {
    id: 'skincare',
    name: 'Skin Care Services',
    duration: 60,
    price: 6000, // $60 in cents
    description: 'Comprehensive skincare treatment',
  },
];
```

---

### 6. Environment Variables

#### `.env.local`
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/gentlemans_cut"

# OpenAI
OPENAI_API_KEY="sk-..."

# Stripe (for future implementation)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## Implementation Steps

### Phase 1: Project Setup
1. Create Next.js app: `npx create-next-app@latest gentlemans-cut --typescript --tailwind --app`
2. Install dependencies:
   ```bash
   npm install prisma @prisma/client openai zod date-fns react-hot-toast
   npm install -D @types/node
   ```
3. Initialize Prisma: `npx prisma init`
4. Configure environment variables

### Phase 2: Database Setup
1. Create Prisma schema (see above)
2. Run migration: `npx prisma migrate dev --name init`
3. Seed barber data if needed

### Phase 3: Core Services
1. Implement repository layer (data access)
2. Implement service layer (business logic)
3. Implement AI integration
4. Test services independently

### Phase 4: API Routes
1. Create API endpoints (chat, bookings, availability)
2. Add input validation with Zod
3. Add error handling
4. Test with Postman/curl

### Phase 5: Frontend Components
1. Create homepage with hero, gallery, contact
2. Build chat interface
3. Build calendar view
4. Add styling with Tailwind CSS

### Phase 6: Integration
1. Connect frontend to APIs
2. Add loading states
3. Add error handling
4. Implement toast notifications

### Phase 7: Testing & Polish
1. Test booking flow end-to-end
2. Test edge cases (too soon, conflicts, payment failures)
3. Test conversation flows
4. Polish UI/UX

---

## Design System

### Colors
```typescript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        'british-racing-green': {
          DEFAULT: '#004225',
          light: '#006837',
          dark: '#002816',
        },
        'lime': {
          DEFAULT: '#BFFF00',
          light: '#D4FF4D',
          dark: '#99CC00',
        },
      },
    },
  },
};
```

### Typography
- **Headings**: Playfair Display or similar serif
- **Body**: Inter or similar sans-serif
- **Monospace**: JetBrains Mono for technical content

---

## Testing Checklist

### Booking Flow
- [ ] Can create booking with 2+ hours advance
- [ ] Rejects booking within 2-hour window
- [ ] Provides 3 alternatives for rejected bookings
- [ ] Validates customer information
- [ ] Processes payment (dummy)
- [ ] Rejects card with all 1's
- [ ] Stores booking in database
- [ ] Shows confirmation

### Availability
- [ ] Respects business hours
- [ ] Respects lunch break (Mon-Fri)
- [ ] Prevents double-booking
- [ ] Calculates barber workload correctly
- [ ] Suggests least busy barber

### Conversation
- [ ] Reggie maintains personality
- [ ] Handles natural language input
- [ ] Asks clarifying questions
- [ ] Provides witty responses
- [ ] Completes booking flow

### Calendar
- [ ] Shows current week + 2 weeks
- [ ] Displays all booking details
- [ ] Updates in real-time
- [ ] Handles weekend hours correctly

---

## Docker Setup (Optional)

### `docker-compose.yml`
```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: gentlemans_cut
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://user:password@db:5432/gentlemans_cut
      OPENAI_API_KEY: ${OPENAI_API_KEY}
    depends_on:
      - db

volumes:
  postgres_data:
```

---

## Next Steps

1. Review this implementation guide
2. Set up local development environment
3. Implement in phases as outlined
4. Test thoroughly at each phase
5. Deploy to staging environment
6. Gather feedback
7. Iterate and improve

For questions or clarifications, refer to the specification documents in the `/Specifications` folder.
