# API Reference - The Gentleman's Cut

## Base URL
```
http://localhost:3000/api
```

---

## Authentication
For the prototype, no authentication is required. Future versions should implement JWT-based authentication.

---

## Endpoints

### 1. Chat API

#### POST /api/chat
Process a conversational message with Reggie.

**Request Body:**
```typescript
{
  sessionId: string;    // UUID v4
  message: string;      // User message (1-500 chars)
}
```

**Response:**
```typescript
{
  message: string;      // Reggie's response
  sessionId: string;    // Same session ID
  action?: {            // Optional action to perform
    type: 'redirect' | 'confirm';
    payload?: any;
  };
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "message": "I need a haircut tomorrow at 2pm"
  }'
```

**Response:**
```json
{
  "message": "Splendid! I can certainly help you with that. Before we check availability, which service would you like? We offer basic cuts, beard trimming, wash and styling, or skin care services.",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### 2. Bookings API

#### POST /api/bookings
Create a new booking.

**Request Body:**
```typescript
{
  customerName: string;      // Min 2 chars
  phoneNumber: string;       // Valid phone format
  email?: string;            // Optional, valid email
  barberId: string;          // Barber ID
  serviceType: 'basic_cut' | 'beard_trim' | 'wash' | 'skincare';
  startTime: string;         // ISO 8601 datetime
  cardNumber: string;        // 16 digits
}
```

**Response (Success):**
```typescript
{
  id: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  barberId: string;
  barber: {
    id: string;
    name: string;
    specialty: string;
  };
  serviceType: string;
  startTime: string;
  endTime: string;
  status: 'confirmed';
  paymentId: string;
  createdAt: string;
}
```

**Response (Error - Too Soon):**
```json
{
  "error": "Bookings must be made at least 2 hours in advance",
  "code": "BOOKING_TOO_SOON",
  "alternatives": [
    {
      "barberId": "alex-thompson",
      "barberName": "Alex Thompson",
      "startTime": "2024-10-25T16:00:00Z",
      "endTime": "2024-10-25T17:00:00Z"
    }
  ]
}
```

**Response (Error - Slot Unavailable):**
```json
{
  "error": "This time slot is not available",
  "code": "SLOT_NOT_AVAILABLE"
}
```

**Response (Error - Payment Failed):**
```json
{
  "error": "Payment processing failed",
  "code": "PAYMENT_FAILED",
  "details": "Card declined"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "James Wellington",
    "phoneNumber": "+44 20 7123 4567",
    "email": "james@example.com",
    "barberId": "alex-thompson",
    "serviceType": "basic_cut",
    "startTime": "2024-10-25T14:00:00Z",
    "cardNumber": "4532123456789012"
  }'
```

---

#### GET /api/bookings
List bookings with optional filters.

**Query Parameters:**
```typescript
{
  startDate?: string;    // ISO 8601 date (YYYY-MM-DD)
  endDate?: string;      // ISO 8601 date (YYYY-MM-DD)
  barberId?: string;     // Filter by barber
  status?: string;       // 'confirmed' | 'cancelled' | 'completed'
}
```

**Response:**
```typescript
{
  bookings: Array<{
    id: string;
    customerName: string;
    phoneNumber: string;
    email?: string;
    barberId: string;
    barber: {
      id: string;
      name: string;
      specialty: string;
    };
    serviceType: string;
    startTime: string;
    endTime: string;
    status: string;
    createdAt: string;
  }>;
  total: number;
}
```

**Example:**
```bash
curl "http://localhost:3000/api/bookings?startDate=2024-10-25&endDate=2024-10-31"
```

**Response:**
```json
{
  "bookings": [
    {
      "id": "clh1x2y3z4",
      "customerName": "James Wellington",
      "phoneNumber": "+44 20 7123 4567",
      "barberId": "alex-thompson",
      "barber": {
        "id": "alex-thompson",
        "name": "Alex Thompson",
        "specialty": "Classic cuts with modern flair"
      },
      "serviceType": "basic_cut",
      "startTime": "2024-10-25T14:00:00Z",
      "endTime": "2024-10-25T15:00:00Z",
      "status": "confirmed",
      "createdAt": "2024-10-23T10:30:00Z"
    }
  ],
  "total": 1
}
```

---

#### GET /api/bookings/[id]
Get a specific booking by ID.

**Response:**
```typescript
{
  id: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  barberId: string;
  barber: {
    id: string;
    name: string;
    specialty: string;
    experience: string;
    bio: string;
    instagram: string;
  };
  serviceType: string;
  startTime: string;
  endTime: string;
  status: string;
  paymentId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
```

**Example:**
```bash
curl http://localhost:3000/api/bookings/clh1x2y3z4
```

---

#### PATCH /api/bookings/[id]
Update a booking (reschedule or modify).

**Request Body:**
```typescript
{
  barberId?: string;
  serviceType?: string;
  startTime?: string;     // ISO 8601 datetime
  notes?: string;
}
```

**Response:**
Same as GET /api/bookings/[id]

**Example:**
```bash
curl -X PATCH http://localhost:3000/api/bookings/clh1x2y3z4 \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": "2024-10-25T15:00:00Z"
  }'
```

---

#### DELETE /api/bookings/[id]
Cancel a booking.

**Response:**
```typescript
{
  success: true;
  message: string;
}
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/bookings/clh1x2y3z4
```

**Response:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully"
}
```

---

### 3. Availability API

#### GET /api/availability
Check available time slots.

**Query Parameters:**
```typescript
{
  date: string;              // Required: YYYY-MM-DD
  barberId?: string;         // Optional: specific barber
  serviceType: string;       // Required: service type
}
```

**Response:**
```typescript
{
  date: string;
  slots: Array<{
    barberId: string;
    barberName: string;
    startTime: string;       // ISO 8601 datetime
    endTime: string;         // ISO 8601 datetime
    available: boolean;
  }>;
}
```

**Example:**
```bash
curl "http://localhost:3000/api/availability?date=2024-10-25&serviceType=basic_cut"
```

**Response:**
```json
{
  "date": "2024-10-25",
  "slots": [
    {
      "barberId": "alex-thompson",
      "barberName": "Alex Thompson",
      "startTime": "2024-10-25T09:00:00Z",
      "endTime": "2024-10-25T10:00:00Z",
      "available": true
    },
    {
      "barberId": "alex-thompson",
      "barberName": "Alex Thompson",
      "startTime": "2024-10-25T10:00:00Z",
      "endTime": "2024-10-25T11:00:00Z",
      "available": false
    }
  ]
}
```

---

#### GET /api/availability/workload
Get barber workload for a specific date.

**Query Parameters:**
```typescript
{
  date: string;              // Required: YYYY-MM-DD
}
```

**Response:**
```typescript
{
  date: string;
  workloads: Array<{
    barberId: string;
    barberName: string;
    bookingCount: number;
    availableSlots: number;
  }>;
}
```

**Example:**
```bash
curl "http://localhost:3000/api/availability/workload?date=2024-10-25"
```

**Response:**
```json
{
  "date": "2024-10-25",
  "workloads": [
    {
      "barberId": "lucas-rodriguez",
      "barberName": "Lucas Rodriguez",
      "bookingCount": 3,
      "availableSlots": 6
    },
    {
      "barberId": "alex-thompson",
      "barberName": "Alex Thompson",
      "bookingCount": 5,
      "availableSlots": 4
    }
  ]
}
```

---

### 4. Barbers API

#### GET /api/barbers
List all barbers.

**Response:**
```typescript
{
  barbers: Array<{
    id: string;
    name: string;
    specialty: string;
    experience: string;
    bio: string;
    instagram: string;
    personality: string;
  }>;
}
```

**Example:**
```bash
curl http://localhost:3000/api/barbers
```

---

#### GET /api/barbers/[id]
Get a specific barber.

**Response:**
```typescript
{
  id: string;
  name: string;
  specialty: string;
  experience: string;
  bio: string;
  instagram: string;
  personality: string;
  stats?: {
    totalBookings: number;
    todayBookings: number;
  };
}
```

**Example:**
```bash
curl http://localhost:3000/api/barbers/alex-thompson
```

---

### 5. Payment API (Dummy)

#### POST /api/payment
Process a payment (dummy implementation).

**Request Body:**
```typescript
{
  cardNumber: string;        // 16 digits
  amount: number;            // Amount in cents
  bookingId?: string;        // Optional booking reference
}
```

**Response (Success):**
```typescript
{
  success: true;
  transactionId: string;
  amount: number;
  timestamp: string;
}
```

**Response (Failure):**
```typescript
{
  success: false;
  error: string;
  code: 'CARD_DECLINED' | 'INVALID_CARD';
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/payment \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "4532123456789012",
    "amount": 5000
  }'
```

**Note:** Card number `1111111111111111` will always fail (test case).

---

## Error Responses

All endpoints follow a consistent error format:

```typescript
{
  error: string;             // Human-readable error message
  code: string;              // Machine-readable error code
  details?: any;             // Optional additional details
}
```

### HTTP Status Codes
- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid input or validation error
- `404 Not Found`: Resource not found
- `409 Conflict`: Booking conflict or business rule violation
- `500 Internal Server Error`: Server-side error

### Error Codes
- `INVALID_INPUT`: Validation error
- `BOOKING_TOO_SOON`: Booking within 2-hour window
- `SLOT_NOT_AVAILABLE`: Time slot already booked
- `PAYMENT_FAILED`: Payment processing failed
- `CARD_DECLINED`: Card was declined
- `BARBER_NOT_FOUND`: Specified barber doesn't exist
- `BOOKING_NOT_FOUND`: Specified booking doesn't exist
- `OUTSIDE_BUSINESS_HOURS`: Requested time outside operating hours
- `DURING_BREAK`: Requested time during lunch break

---

## Rate Limiting

For production:
- 100 requests per minute per IP
- 1000 requests per hour per IP

For prototype: No rate limiting

---

## CORS Configuration

For prototype:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE
Access-Control-Allow-Headers: Content-Type
```

For production: Restrict to specific domains

---

## Testing Endpoints

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Test Data Creation
```bash
# Create multiple bookings for testing
curl -X POST http://localhost:3000/api/test/seed \
  -H "Content-Type: application/json" \
  -d '{"count": 10}'
```

### Reset Database (Development Only)
```bash
curl -X POST http://localhost:3000/api/test/reset
```

---

## WebSocket Support (Future)

For real-time calendar updates:
```
ws://localhost:3000/api/ws/calendar
```

Message format:
```typescript
{
  type: 'booking_created' | 'booking_updated' | 'booking_cancelled';
  data: Booking;
}
```
