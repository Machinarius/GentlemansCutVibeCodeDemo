# Product Description: Conversational AI Haircut Appointment Booking

## Initial Project Overview
**Core Concept:** A simple application that uses conversational AI to allow users to book haircut appointments

**Problem/Opportunity:** Testing conversational AI booking system as a precursor to phone-based AI agent for a new barbershop
**Primary User:** Customers of a new barbershop establishment
**Business Context:** New establishment, this will be the primary/only booking system initially

## Discovery Session Notes
*Session started: Initial concept provided*

### Application Structure
**Homepage Components:**
- Hero section with hero image and CTA button to chat UI
- Photo gallery showcasing the barbershop space
- Contact information section
- CTA button leading to conversational booking interface

### Key Requirements Identified:
- Target: Single/specific barbershop (new establishment)
- Minimum 2-hour advance booking requirement
- Primary booking system (not supplemental)
- Test-bed for future phone-based conversational agent

### Operational Details
**Business Hours:**
- Monday-Friday: 9:00 AM - 7:00 PM
- Saturday-Sunday: 9:00 AM - 1:00 PM
- Break time: 12:00 PM - 1:00 PM (Monday-Friday only)

**Staff:**
- 5 barbers: Alex, John, Charles, Lucas, Freddy
- All have same skills/services
- All follow same schedule and break times
- No admin portal needed (hard-coded for now)

**Services Offered:**
- Basic cuts (1 hour duration)
- Beard trimming (1 hour duration)
- Wash (1 hour duration)
- Skin-care services (1 hour duration)
- All services: 1 hour standard duration

**Booking Requirements:**
- Customer info: Name, phone number, credit card
- Payment processing: Dummy implementation (5-second wait)
- Credit card validation: Accept any except all 1's (failure test case)
- Storage: Database required for bookings

**Booking Rules:**
- Reject bookings within 2-hour window with explanation + 3 alternative suggestions
- Accept bookings with 2+ hours advance notice
- Allow specific barber requests
- Support booking modifications through chat (no identity validation for prototype)

**Agent Personality:**
- Professional but allows some chit-chat
- Conversational yet focused on booking task
- British posh persona: Former butler with James May-like snark and wit
- Persona name: **Reginald "Reggie" Trimsworth** (suggested)
- Authority to suggest 3 alternatives when rejecting requests
- Prioritizes barbers with least workload for scheduling

**Branding & Design:**
- British Racing Green primary color
- Lime green accents
- Inspired by British racing/automotive aesthetic

**Storage & Technical:** 
- Database required for bookings
- Calendar displays current week + 2 weeks forward
- Show all booking data on calendar cards (no privacy restrictions for prototype)
- Display: customer name, time, barber, service type on each slot

**Scheduling Logic:**
- Prioritize barber with least workload when suggesting appointments
- Random selection if workload ties occur
- Alternative suggestions: Focus on closest available times with least busy barbers

### Key Questions to Explore:
- ✅ Business context and problem being solved
- ✅ Target user identification and characteristics
- ✅ Appointment booking workflow and requirements
- ✅ Conversational AI interaction patterns
- ⏸️ Integration needs and technical constraints (deferred)

---

## Requirements Gathering Status
- ✅ Business problem clearly defined
- ✅ Target users identified and characterized
- ✅ User journey mapped
- ✅ Core features specified
- ⏸️ Technical constraints identified (deferred per request)
- ✅ Success metrics defined
