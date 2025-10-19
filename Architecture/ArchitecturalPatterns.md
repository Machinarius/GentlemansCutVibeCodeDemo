# Architectural Patterns - The Gentleman's Cut

**Last Updated:** 2025-10-19  
**Status:** Production Patterns (Validated through implementation)

---

## Overview

This document codifies architectural patterns established through implementation and human-guided improvements. These patterns should be followed consistently across all service verticals.

---

## Pattern 1: Prisma Enums as Single Source of Truth

### ✅ DO: Use Prisma Enums

```prisma
enum ServiceType {
  BASIC_CUT
  BEARD_TRIM
  WASH
  SKINCARE
}

model Booking {
  serviceType ServiceType
}
```

### ❌ DON'T: Use String with Comments

```prisma
model Booking {
  serviceType String  // 'basic_cut' | 'beard_trim' | 'wash' | 'skincare'
}
```

### Rationale

- **Database constraints**: PostgreSQL enforces valid values at DB level
- **Type safety**: Generated Prisma types are strongly typed
- **Single source of truth**: Add enum value once, available everywhere
- **IDE support**: Autocomplete for all valid values

### Usage Pattern

1. **Define in Prisma schema**
2. **Import in application code**:
   ```typescript
   import { ServiceType, BookingStatus } from '@prisma/client';
   ```
3. **Bridge to Zod validation**:
   ```typescript
   // lib/validation/schemas.ts
   export const ServiceTypeSchema = z.enum(ServiceType);
   ```
4. **Use in services and repositories**:
   ```typescript
   status: BookingStatus.CONFIRMED
   ```

---

## Pattern 2: Domain Error Classes

### ✅ DO: Create Specific Error Classes

```typescript
export class BookingTooSoonError extends Error {
  constructor(public earliestTime: Date) {
    super('Booking must be at least 2 hours in advance');
    this.name = 'BookingTooSoonError';
  }
}
```

### ❌ DON'T: Use Magic String Errors

```typescript
throw new Error('BOOKING_TOO_SOON');
```

### Rationale

- **Type safety**: `instanceof` checks work correctly
- **Rich context**: Error carries domain-specific data
- **Better UX**: Provide actionable information to users
- **Refactor-safe**: Changes caught at compile time

### Error Class Structure

```typescript
export class DomainError extends Error {
  constructor(public contextData: ContextType) {
    super('User-facing error message');
    this.name = 'DomainError';  // Used for error identification
  }
}
```

### Route Layer Error Handling

```typescript
try {
  await service.doSomething();
} catch (error) {
  if (error instanceof DomainError) {
    return NextResponse.json(
      { 
        error: error.message,
        ...error.contextData  // Spread context for client
      },
      { status: appropriateCode }
    );
  }
  // Generic error handling
}
```

---

## Pattern 3: Repository Type Exports

### ✅ DO: Export and Reuse Types

```typescript
// repositories/bookingRepository.ts
import { ServiceType, BookingStatus } from '@prisma/client';

export type BookingCreateData = {
  customerName: string;
  phoneNumber: string;
  serviceType: ServiceType;
  status: BookingStatus;
  // ... other fields
};

export type BookingUpdateData = Partial<BookingCreateData>;

export const bookingRepository = {
  async update(id: string, data: BookingUpdateData) {
    // ...
  }
};
```

```typescript
// services/bookingService.ts
import { BookingUpdateData } from '../repositories/bookingRepository';

async updateBooking(id: string, updates: BookingUpdateData) {
  // Type-safe usage
}
```

### ❌ DON'T: Use `any` or Duplicate Types

```typescript
// ❌ Bad
async update(id: string, data: Partial<any>) { }

// ❌ Bad - duplicated type definition
async updateBooking(id: string, updates: {
  customerName?: string;
  phoneNumber?: string;
  // ... duplicating all fields
}) { }
```

### Rationale

- **DRY principle**: Single type definition
- **Type safety**: No `any` types
- **Correct dependencies**: Services depend on repositories (right direction)
- **Maintainability**: Change once, reflected everywhere

---

## Pattern 4: Modern Zod v4 APIs

### ✅ DO: Use Modern Top-Level APIs

```typescript
import { z } from 'zod';
import { ServiceType } from '@prisma/client';

z.email()                  // ✅ Modern
z.iso.datetime()          // ✅ Modern
z.enum(ServiceType)       // ✅ Modern (for enums)
```

### ❌ DON'T: Use Deprecated Method Forms

```typescript
z.string().email()        // ❌ Deprecated in Zod v4
z.string().datetime()     // ❌ Deprecated in Zod v4
z.nativeEnum(ServiceType) // ❌ Deprecated in Zod v4
```

### Rationale

- **Tree-shaking**: Better bundle optimization
- **Future-proof**: Using current APIs
- **Clarity**: `z.iso.datetime()` is more explicit than `z.string().datetime()`

### Common Validators

| Type | Modern API |
|------|-----------|
| Email | `z.email()` |
| UUID | `z.uuid()` |
| URL | `z.url()` |
| ISO Date | `z.iso.date()` |
| ISO DateTime | `z.iso.datetime()` |
| ISO Time | `z.iso.time()` |
| IPv4 | `z.ipv4()` |
| IPv6 | `z.ipv6()` |

---

## Pattern 5: Validation Layer

### Structure

```
lib/
  validation/
    schemas.ts        # Prisma enum bridges
```

### Implementation

```typescript
// lib/validation/schemas.ts
import { ServiceType, BookingStatus } from '@prisma/client';
import { z } from 'zod';

// Bridge Prisma enums to Zod
export const ServiceTypeSchema = z.enum(ServiceType);
export const BookingStatusSchema = z.enum(BookingStatus);

// Re-export for convenience
export { ServiceType, BookingStatus };
```

### Usage in Routes

```typescript
import { ServiceTypeSchema } from '@/lib/validation/schemas';

const schema = z.object({
  serviceType: ServiceTypeSchema,
  // ...
});
```

---

## Pattern 6: Layer Separation

### Routes (Thin)

**Responsibility**: HTTP handling only

```typescript
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = schema.parse(body);           // 1. Validate
    const result = await service.doWork(data);  // 2. Delegate
    return NextResponse.json(result);           // 3. Respond
  } catch (error) {
    // 4. Map errors to HTTP responses
  }
}
```

**Rules**:
- No business logic
- Validate input with Zod
- Delegate to services
- Map domain errors to HTTP responses

### Services (Business Logic)

**Responsibility**: Orchestration and business rules

```typescript
export const bookingService = {
  async createBooking(input: CreateBookingInput) {
    // 1. Business validation
    if (isBefore(requestedTime, minTime)) {
      throw new BookingTooSoonError(minTime);
    }
    
    // 2. Orchestrate multiple operations
    const available = await availabilityService.check(...);
    const payment = await paymentService.process(...);
    
    // 3. Delegate to repository
    return await bookingRepository.create(...);
  }
};
```

**Rules**:
- Contains business logic
- Throws domain-specific errors
- Orchestrates between repositories and external services
- Type conversions (e.g., string dates → Date objects)

### Repositories (Data Access)

**Responsibility**: Database operations only

```typescript
export const bookingRepository = {
  async create(data: BookingCreateData) {
    return prisma.booking.create({ data });
  }
  
  async update(id: string, data: BookingUpdateData) {
    return prisma.booking.update({ where: { id }, data });
  }
};
```

**Rules**:
- No business logic
- Type-safe Prisma operations
- Export type definitions for services
- No external service calls

---

## Pattern 7: Error Handling Flow

### 1. Service Layer: Throw Domain Errors

```typescript
if (businessRuleFailed) {
  throw new DomainError(context);
}
```

### 2. Route Layer: Catch and Map to HTTP

```typescript
try {
  await service.doWork();
} catch (error) {
  if (error instanceof SpecificDomainError) {
    return NextResponse.json(
      { error: error.message, ...error.context },
      { status: appropriateCode }
    );
  }
  // ... handle other errors
}
```

### HTTP Status Code Mapping

| Error Type | Status Code | Example |
|-----------|-------------|---------|
| Validation failure | 400 | Invalid input format |
| Business rule violation | 400 | Booking too soon |
| Resource conflict | 409 | Time slot unavailable |
| Payment issues | 402 | Card declined |
| Not found | 404 | Booking doesn't exist |
| Server error | 500 | Unexpected failures |

---

## Anti-Patterns to Avoid

### ❌ Using `any` Types

```typescript
async update(id: string, data: any) { }  // NO!
```

### ❌ Magic Strings

```typescript
throw new Error('BOOKING_FAILED');  // NO!
serviceType: 'basic_cut'  // NO! Use enums
```

### ❌ Business Logic in Routes

```typescript
export async function POST(request: NextRequest) {
  // ❌ NO! This belongs in a service
  if (isBefore(time, minTime)) {
    return NextResponse.json({ error: '...' }, { status: 400 });
  }
}
```

### ❌ Type Duplication

```typescript
// ❌ NO! Import from repository instead
const repositoryUpdates: {
  name?: string;
  phone?: string;
  // ... duplicating types
} = {};
```

---

## Checklist for New Features

When implementing a new service vertical:

- [ ] Define Prisma enums for domain values
- [ ] Create domain error classes in `lib/errors/`
- [ ] Export repository types (`CreateData`, `UpdateData`)
- [ ] Create validation schemas in `lib/validation/`
- [ ] Use modern Zod v4 APIs
- [ ] Implement thin routes that delegate to services
- [ ] Map domain errors to appropriate HTTP status codes
- [ ] Services orchestrate, repositories only access data
- [ ] No `any` types anywhere
- [ ] Run `npx prisma generate` after schema changes

---

## References

- Original Architecture: `Architecture/ImplementationGuide.md`
- Critique Session: `Critiques/BookingServiceVertical.md`
- Architect Persona: `Agents/Architect.md`
