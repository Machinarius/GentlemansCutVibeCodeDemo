# Data Model - The Gentleman's Cut

## Database Design

### Entity Relationship Diagram

```
┌─────────────────┐
│     Barber      │
├─────────────────┤
│ id (PK)         │
│ name            │
│ specialty       │
│ experience      │
│ bio             │
│ instagram       │
│ personality     │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
         │ 1:N
         │
┌────────▼────────┐
│    Booking      │
├─────────────────┤
│ id (PK)         │
│ customerName    │
│ phoneNumber     │
│ email           │
│ barberId (FK)   │
│ serviceType     │
│ startTime       │
│ endTime         │
│ status          │
│ paymentId       │
│ notes           │
│ createdAt       │
│ updatedAt       │
└─────────────────┘

┌─────────────────┐
│  ChatSession    │
├─────────────────┤
│ id (PK)         │
│ sessionId       │
│ messages (JSON) │
│ currentBooking  │
│ createdAt       │
│ updatedAt       │
└─────────────────┘
```

---

## Entity Descriptions

### Barber
Represents a barber working at The Gentleman's Cut.

**Fields:**
- `id`: Unique identifier (CUID)
- `name`: Full name of the barber
- `specialty`: Area of expertise (e.g., "Classic cuts with modern flair")
- `experience`: Years of experience
- `bio`: Detailed background and specialties
- `instagram`: Instagram handle
- `personality`: Personality notes for conversation context
- `createdAt`: Timestamp of record creation
- `updatedAt`: Timestamp of last update

**Notes:**
- For the prototype, barber data is hard-coded in constants
- In production, this would be managed through an admin portal
- Barbers share the same schedule and skills

---

### Booking
Represents a customer appointment.

**Fields:**
- `id`: Unique identifier (CUID)
- `customerName`: Customer's full name
- `phoneNumber`: Contact phone number
- `email`: Optional email address
- `barberId`: Foreign key to Barber
- `serviceType`: Type of service (enum: 'basic_cut', 'beard_trim', 'wash', 'skincare')
- `startTime`: Appointment start time (DateTime)
- `endTime`: Appointment end time (DateTime)
- `status`: Booking status (enum: 'confirmed', 'cancelled', 'completed')
- `paymentId`: Reference to payment transaction
- `notes`: Optional notes about the booking
- `createdAt`: Timestamp of booking creation
- `updatedAt`: Timestamp of last update

**Indexes:**
- `(barberId, startTime)`: For efficient availability queries
- `(startTime)`: For calendar view queries

**Business Rules:**
- `startTime` must be at least 2 hours in the future
- `endTime` is always `startTime + 1 hour` (all services are 1 hour)
- Cannot overlap with existing bookings for the same barber
- Must fall within business hours
- Cannot fall during lunch break (Mon-Fri 12-1 PM)

---

### ChatSession
Stores conversation history and context for the AI assistant.

**Fields:**
- `id`: Unique identifier (CUID)
- `sessionId`: Client-side session identifier (UUID)
- `messages`: JSON array of conversation messages
- `currentBooking`: JSON object with partial booking data being collected
- `createdAt`: Timestamp of session creation
- `updatedAt`: Timestamp of last interaction

**Message Structure:**
```typescript
interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}
```

**Current Booking Structure:**
```typescript
interface PartialBooking {
  serviceType?: string;
  barberId?: string;
  preferredDate?: string;
  preferredTime?: string;
  customerName?: string;
  phoneNumber?: string;
  email?: string;
  cardNumber?: string;
}
```

**Notes:**
- Sessions expire after 24 hours of inactivity
- Used to maintain conversation context across multiple messages
- Helps Reggie remember what's been discussed

---

## Data Types and Enums

### ServiceType
```typescript
type ServiceType = 'basic_cut' | 'beard_trim' | 'wash' | 'skincare';
```

**Values:**
- `basic_cut`: Classic haircut with styling (1 hour, $50)
- `beard_trim`: Professional beard shaping (1 hour, $30)
- `wash`: Luxury wash with hot towel (1 hour, $40)
- `skincare`: Comprehensive skincare treatment (1 hour, $60)

### BookingStatus
```typescript
type BookingStatus = 'confirmed' | 'cancelled' | 'completed';
```

**Values:**
- `confirmed`: Active booking
- `cancelled`: Booking cancelled by customer or system
- `completed`: Service has been provided (historical record)

---

## Data Validation Rules

### Customer Information
- **Name**: 2-100 characters, letters and spaces only
- **Phone**: Valid international format, regex: `^\+?[\d\s-()]+$`
- **Email**: Valid email format (optional)
- **Card Number**: 16 digits, numeric only

### Booking Constraints
- **Start Time**: Minimum 2 hours from current time
- **Duration**: Always 1 hour (hardcoded for prototype)
- **Business Hours**:
  - Mon-Fri: 9 AM - 7 PM (break 12-1 PM)
  - Sat-Sun: 9 AM - 1 PM (no break)
- **No Conflicts**: Check for overlapping bookings with same barber

---

## Sample Data

### Barber Records
```json
[
  {
    "id": "alex-thompson",
    "name": "Alex Thompson",
    "specialty": "Classic cuts with modern flair",
    "experience": "8 years in the trade",
    "instagram": "@alext_cuts_classic"
  },
  {
    "id": "john-mitchell",
    "name": "John Mitchell",
    "specialty": "Contemporary styling and beard artistry",
    "experience": "6 years professional",
    "instagram": "@johnm_barber_artist"
  }
  // ... 3 more barbers
]
```

### Booking Record
```json
{
  "id": "clh1x2y3z4",
  "customerName": "James Wellington",
  "phoneNumber": "+44 20 7123 4567",
  "email": "james@example.com",
  "barberId": "alex-thompson",
  "serviceType": "basic_cut",
  "startTime": "2024-10-25T14:00:00Z",
  "endTime": "2024-10-25T15:00:00Z",
  "status": "confirmed",
  "paymentId": "txn_1234567890",
  "notes": null,
  "createdAt": "2024-10-23T10:30:00Z",
  "updatedAt": "2024-10-23T10:30:00Z"
}
```

---

## Database Queries

### Common Query Patterns

#### Find Available Slots
```sql
SELECT b.id, b.name, ts.time_slot
FROM barbers b
CROSS JOIN generate_series(
  '2024-10-25 09:00:00'::timestamp,
  '2024-10-25 19:00:00'::timestamp,
  interval '1 hour'
) AS ts(time_slot)
LEFT JOIN bookings bk ON (
  bk.barber_id = b.id AND
  bk.start_time = ts.time_slot AND
  bk.status = 'confirmed'
)
WHERE bk.id IS NULL
  AND EXTRACT(HOUR FROM ts.time_slot) NOT BETWEEN 12 AND 12
ORDER BY b.id, ts.time_slot;
```

#### Find Barber Workload
```sql
SELECT 
  b.id,
  b.name,
  COUNT(bk.id) as booking_count
FROM barbers b
LEFT JOIN bookings bk ON (
  bk.barber_id = b.id AND
  DATE(bk.start_time) = '2024-10-25' AND
  bk.status = 'confirmed'
)
GROUP BY b.id, b.name
ORDER BY booking_count ASC;
```

#### Check Booking Conflicts
```sql
SELECT * FROM bookings
WHERE barber_id = 'alex-thompson'
  AND status = 'confirmed'
  AND (
    (start_time <= '2024-10-25 14:00:00' AND end_time > '2024-10-25 14:00:00') OR
    (start_time < '2024-10-25 15:00:00' AND end_time >= '2024-10-25 15:00:00') OR
    (start_time >= '2024-10-25 14:00:00' AND end_time <= '2024-10-25 15:00:00')
  );
```

---

## Migrations Strategy

### Initial Migration
1. Create `barbers` table
2. Create `bookings` table with foreign key to barbers
3. Create `chat_sessions` table
4. Add indexes for performance
5. Seed barber data

### Future Migrations
- Add `customers` table for user accounts
- Add `services` table for dynamic service management
- Add `business_hours` table for flexible scheduling
- Add `payments` table for transaction history
- Add audit logs for compliance

---

## Performance Considerations

### Indexes
- `bookings(barber_id, start_time)`: Critical for availability checks
- `bookings(start_time)`: For calendar queries
- `chat_sessions(session_id)`: For fast session lookup

### Caching Strategy
- Cache barber list (rarely changes)
- Cache business hours configuration
- Consider Redis for active chat sessions

### Scaling Considerations
- Partition bookings table by date if volume increases
- Consider read replicas for calendar queries
- Separate chat session storage (Redis) from transactional data (PostgreSQL)

---

## Data Retention Policy

### Production Recommendations
- **Bookings**: Retain completed bookings for 2 years
- **Chat Sessions**: Delete after 30 days of inactivity
- **Cancelled Bookings**: Retain for 90 days for analytics

### Prototype
- No automatic deletion
- Manual cleanup as needed
