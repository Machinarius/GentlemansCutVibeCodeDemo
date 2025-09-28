# User Stories - Conversational AI Barbershop Booking

## Epic: Homepage & Navigation
**As a potential customer**
**I want** to see an attractive homepage with barbershop photos and easy access to booking
**So that** I can quickly understand the business and start the booking process

### Acceptance Criteria:
- Hero section with prominent booking CTA button
- Photo gallery showcasing the barbershop space
- Contact information clearly displayed
- Smooth transition from homepage to chat interface

## Epic: Conversational Booking Flow
**As a customer**
**I want** to book a haircut appointment through a conversational interface
**So that** I can easily schedule my visit without phone calls or complex forms

### User Stories:

#### Story 1: Service Selection
**As a customer**
**I want** to tell the AI what service I need
**So that** I can get appropriate time slots

**Acceptance Criteria:**
- AI asks about service type (basic cut, beard trimming, wash, skin-care)
- AI understands natural language service requests
- AI confirms service selection before proceeding

#### Story 2: Time Slot Selection
**As a customer**
**I want** to see available appointment times
**So that** I can choose a convenient slot

**Acceptance Criteria:**
- AI shows available slots with 2+ hours advance notice
- AI considers barber availability and break times
- AI handles multiple barbers with same availability intelligently
- AI rejects requests within 2-hour window with clear explanation

#### Story 3: Booking Confirmation
**As a customer**
**I want** to provide my details and confirm my booking
**So that** my appointment is secured

**Acceptance Criteria:**
- AI collects: name, phone number, credit card info
- AI processes payment (dummy 5-second wait)
- AI rejects credit cards with all 1's (test failure case)
- AI stores booking in database
- AI provides booking confirmation with details

#### Story 4: Post-Booking Experience
**As a customer**
**I want** to see my booking confirmed and view the appointment calendar
**So that** I have confidence my appointment is scheduled

**Acceptance Criteria:**
- After successful booking, redirect to public calendar view
- Show toast notification confirming the booking
- Calendar displays current and past bookings (public for prototype)
- Clear visual confirmation of the new appointment

## Epic: Error Handling & Edge Cases
**As a customer**
**I want** to modify or cancel my existing booking through the chat
**So that** I can make changes without calling

**Acceptance Criteria:**
- Customer can return to chat to request changes
- AI can handle cancellation and rescheduling requests
- No identity validation required (prototype scope)
- Changes reflected immediately in calendar
**As a customer**
**I want** clear guidance when things go wrong
**So that** I can successfully complete my booking

### Stories:
- Handle invalid time requests (too soon, outside hours)
- Handle payment failures gracefully
- Handle full schedules/no availability
- Handle conversation interruptions/restarts