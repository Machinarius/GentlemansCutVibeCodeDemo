# Architecture Overview - The Gentleman's Cut

## Executive Summary

This document provides a high-level architectural overview for "The Gentleman's Cut" - a conversational AI-powered barbershop booking system. The application enables customers to book haircut appointments through a natural language interface powered by an AI assistant named Reginald "Reggie" Trimsworth.

---

## System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Homepage   │  │     Chat     │  │   Calendar   │           │
│  │              │  │  Interface   │  │     View     │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│         React Components (Next.js App Router)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Routes Layer                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │   Chat   │  │ Bookings │  │Available │  │ Payment  │         │
│  │   API    │  │   API    │  │ ity API  │  │   API    │         │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘         │
│         Input Validation, Error Handling, Routing               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Business Services Layer                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Booking    │  │ Availability │  │     Chat     │           │
│  │   Service    │  │   Service    │  │   Service    │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│  ┌──────────────┐                                               │
│  │   Payment    │           Business Logic & Orchestration      │
│  │   Service    │                                               │
│  └──────────────┘                                               │
└─────────────────────────────────────────────────────────────────┘
             │                                │
             │                                │
             ▼                                ▼
┌──────────────────────────┐    ┌──────────────────────────┐
│   Repository Layer       │    │   External Services      │
│  ┌────────────────────┐  │    │  ┌────────────────────┐  │
│  │     Booking        │  │    │  │   OpenAI GPT-4     │  │
│  │   Repository       │  │    │  │  (Conversational   │  │
│  └────────────────────┘  │    │  │       AI)          │  │
│  ┌────────────────────┐  │    │  └────────────────────┘  │
│  │     Barber         │  │    │  ┌────────────────────┐  │
│  │   Repository       │  │    │  │  Stripe (Future)   │  │
│  └────────────────────┘  │    │  │    Dummy for now   │  │
│                          │    │  └────────────────────┘  │
│  Data Access Only        │    └──────────────────────────┘
└──────────────────────────┘
             │
             │
             ▼
┌──────────────────────────┐
│   Database (PostgreSQL)  │
│  ┌────────────────────┐  │
│  │      Barbers       │  │
│  └────────────────────┘  │
│  ┌────────────────────┐  │
│  │     Bookings       │  │
│  └────────────────────┘  │
│  ┌────────────────────┐  │
│  │   Chat Sessions    │  │
│  └────────────────────┘  │
└──────────────────────────┘
```

---

## Core Technologies

### Mandatory Technologies
These are non-negotiable per project requirements:

- **Backend Framework**: Next.js 14+ (App Router with Server Actions)
- **Frontend Framework**: React 18+ with TypeScript
- **Language**: TypeScript (strict mode enabled)

### Recommended Technologies
Based on project requirements and best practices:

- **Database**: PostgreSQL 14+ (relational data, ACID compliance)
- **ORM**: Prisma (type-safe database access, migrations)
- **AI Provider**: OpenAI API with GPT-4 (conversational interface)
- **Styling**: Tailwind CSS (rapid UI development)
- **Validation**: Zod (runtime type validation)
- **Date/Time**: date-fns (lightweight, functional)
- **Notifications**: react-hot-toast (user feedback)
- **Payment**: Stripe API (dummy mode for prototype)

### Development Environment
- **Local Development**: Docker Compose (PostgreSQL container)
- **Package Manager**: npm or yarn
- **Version Control**: Git

---

## Architectural Principles

### 1. Separation of Concerns

The architecture follows a strict **three-layer pattern**:

#### **Routes Layer** (Thin)
- Handle HTTP requests/responses
- Validate input with Zod schemas
- Minimal logic - delegate to services
- Error handling and status codes

#### **Services Layer** (Business Logic)
- All business rules and orchestration
- Coordinate between repositories and external services
- Transaction management
- Complex calculations (availability, workload)

#### **Repository Layer** (Data Access)
- Direct database interactions only
- No business logic
- Type-safe queries with Prisma
- Simple CRUD operations

**Why this matters:**
- **Testability**: Each layer can be tested independently
- **Maintainability**: Changes to one layer don't cascade
- **Scalability**: Easy to optimize specific layers
- **Clarity**: Clear responsibility boundaries

---

### 2. Type Safety

TypeScript is used throughout with strict mode:
- All API contracts defined with interfaces
- Zod for runtime validation
- Prisma for type-safe database queries
- No `any` types unless absolutely necessary

---

### 3. Conversational AI Integration

The system uses **OpenAI's Function Calling** pattern:

1. **System Prompt**: Defines Reggie's personality and role
2. **Function Definitions**: Available actions (check availability, create booking)
3. **Conversation Loop**:
   - User sends message
   - GPT decides if function call needed
   - Execute function, return result
   - GPT formulates response in character

**Benefits:**
- Natural language understanding
- Structured data extraction
- Personality-driven responses
- Easy to extend with new functions

---

## Data Model

### Core Entities

#### Barber
- **Purpose**: Represents service providers
- **Attributes**: Name, specialty, experience, bio, Instagram
- **Relationships**: Has many bookings
- **Implementation**: Hard-coded for prototype (5 barbers)

#### Booking
- **Purpose**: Represents customer appointments
- **Attributes**: Customer info, service type, time slots, status, payment reference
- **Relationships**: Belongs to one barber
- **Business Rules**:
  - Minimum 2-hour advance booking
  - No overlapping appointments
  - Must be within business hours
  - All services are 1 hour duration

#### ChatSession
- **Purpose**: Maintains conversation context
- **Attributes**: Session ID, message history, partial booking data
- **Relationships**: Independent (no foreign keys)
- **Lifecycle**: Expires after 24 hours

**See**: `Architecture/DataModel.md` for complete schema details

---

## Key Business Rules

### Booking Constraints

1. **Advance Booking**: Minimum 2 hours notice required
2. **Business Hours**:
   - Monday-Friday: 9 AM - 7 PM (lunch break 12-1 PM)
   - Saturday-Sunday: 9 AM - 1 PM (no break)
3. **Service Duration**: All services are exactly 1 hour
4. **No Double-Booking**: One barber can only serve one customer at a time
5. **Workload Balancing**: Suggest barbers with least bookings

### Rejection Handling

When booking is rejected (too soon, conflict, etc.):
1. Explain reason in Reggie's voice
2. Provide 3 alternative suggestions
3. Alternatives prioritize least busy barbers
4. Alternatives are closest available times

### Payment Processing

For prototype:
- **Dummy implementation**: 5-second delay
- **Success**: All cards except `1111111111111111`
- **Failure**: All 1's card for testing error flow
- Future: Replace with real Stripe integration

---

## API Design

RESTful API following standard conventions:

```
POST   /api/chat              # Process conversational message
GET    /api/bookings          # List bookings
POST   /api/bookings          # Create booking
GET    /api/bookings/[id]     # Get booking details
PATCH  /api/bookings/[id]     # Update booking
DELETE /api/bookings/[id]     # Cancel booking
GET    /api/availability      # Check available slots
GET    /api/barbers           # List barbers
```

**See**: `Architecture/APIReference.md` for complete API documentation

---

## Frontend Architecture

### Page Structure

1. **Homepage** (`/`)
   - Hero section with CTA
   - Photo gallery
   - Contact information
   - British Racing Green + Lime color scheme

2. **Chat Interface** (`/chat`)
   - Conversational booking with Reggie
   - Message history
   - Real-time responses
   - Session persistence

3. **Calendar View** (`/calendar`)
   - Public booking calendar
   - Current week + 2 weeks forward
   - Shows all booking details
   - Grouped by day

### Component Design

- **Atomic Design Pattern**: Shared components, feature components, page components
- **Responsive**: Mobile-first design
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation
- **Performance**: Next.js Image optimization, code splitting

**See**: `Architecture/FrontendGuide.md` for component implementations

---

## Security Considerations

### For Prototype
- No authentication required
- Public calendar (shows all bookings)
- No identity validation for modifications
- Minimal input validation

### For Production
- JWT-based authentication
- Rate limiting on APIs
- Private bookings (customers see only theirs)
- Identity verification for modifications
- Credit card tokenization (Stripe)
- HTTPS only
- CORS restrictions
- SQL injection prevention (Prisma)
- XSS protection

---

## Scalability Considerations

### Current Design (Prototype)
- Single server deployment
- Monolithic architecture
- In-memory chat sessions
- Direct database queries

### Future Scaling Path
1. **Separate chat sessions** to Redis
2. **Add caching layer** for barber data, availability
3. **Database read replicas** for calendar queries
4. **CDN** for static assets
5. **Horizontal scaling** with load balancer
6. **Microservices** if needed (chat service, booking service)

---

## Development Workflow

### Phase 1: Foundation (Week 1)
- Set up Next.js project
- Configure database and Prisma
- Implement repository layer
- Create basic API routes

### Phase 2: Core Features (Week 2)
- Implement service layer
- Integrate OpenAI API
- Build chat interface
- Implement booking flow

### Phase 3: Frontend (Week 3)
- Build homepage
- Build calendar view
- Implement responsive design
- Add error handling

### Phase 4: Polish (Week 4)
- Refine Reggie's personality
- Add loading states
- Improve error messages
- User acceptance testing

**See**: `Architecture/QuickStart.md` for detailed setup instructions

---

## Testing Strategy

### Unit Tests
- Service layer business logic
- Utility functions
- Validation schemas

### Integration Tests
- API routes end-to-end
- Database operations
- External service mocks

### E2E Tests
- Complete booking flow
- Chat conversation flow
- Calendar display

### Manual Testing
- Conversational AI responses
- UI/UX polish
- Edge cases

---

## Deployment Strategy

### For Prototype
- **Local Docker**: PostgreSQL container
- **Development Server**: `npm run dev`
- **No CI/CD**: Manual testing

### For Production
1. **Database**: Managed PostgreSQL (e.g., Supabase, Neon)
2. **Application**: Vercel or similar Next.js host
3. **Environment Variables**: Secure secrets management
4. **CI/CD**: Automated testing and deployment
5. **Monitoring**: Error tracking, performance monitoring

---

## Open Questions & Future Enhancements

### Immediate Priorities
- [ ] Real payment processing integration
- [ ] Admin portal for managing barbers and hours
- [ ] Customer accounts and booking history
- [ ] Email/SMS notifications
- [ ] Calendar sync (Google Calendar, iCal)

### Future Features
- [ ] Phone-based AI agent (original use case)
- [ ] Loyalty program
- [ ] Product sales integration
- [ ] Multi-location support
- [ ] Advanced reporting and analytics
- [ ] Customer reviews and ratings

---

## Documentation Structure

This architecture is documented across multiple files:

1. **Overview.md** (this file) - High-level architecture and decisions
2. **ImplementationGuide.md** - Detailed code implementations
3. **DataModel.md** - Database schema and relationships
4. **APIReference.md** - Complete API documentation
5. **FrontendGuide.md** - Component architecture and UI patterns
6. **QuickStart.md** - Step-by-step setup instructions

---

## Technology Justifications

### Why Next.js?
- **Mandatory requirement**
- Full-stack framework (frontend + API routes)
- Server-side rendering for SEO
- Built-in optimization
- Active ecosystem

### Why PostgreSQL?
- Relational data model (bookings, barbers)
- ACID compliance for booking transactions
- Time-based queries (availability)
- Well-supported by Prisma
- Free and open source

### Why OpenAI GPT-4?
- Best-in-class natural language understanding
- Function calling for structured data extraction
- Easy personality customization
- Reliable and scalable API
- Industry standard

### Why Prisma?
- Type-safe database access
- Automatic migrations
- Excellent TypeScript integration
- Query optimization
- Developer experience

### Why Tailwind CSS?
- Rapid UI development
- Consistent design system
- No CSS file management
- Responsive utilities
- Easy customization

---

## Risk Assessment

### Technical Risks
- **OpenAI API costs**: Monitor usage, implement rate limiting
- **AI hallucinations**: Use function calling to constrain responses
- **Database performance**: Index optimization, query analysis
- **Concurrent bookings**: Transaction isolation, conflict detection

### Business Risks
- **Payment failures**: Clear error messages, retry logic
- **No-shows**: Confirmation emails/SMS (future)
- **Overbooking**: Strict validation rules
- **Data loss**: Regular backups

---

## Conclusion

This architecture provides a solid foundation for a conversational AI booking system while maintaining flexibility for future enhancements. The three-layer design ensures maintainability, the use of proven technologies reduces risk, and the clear separation of concerns enables independent development and testing of each component.

The prototype focuses on core functionality while leaving clear paths for production hardening through authentication, real payment processing, and enhanced error handling.

---

## Contact & Support

For questions about this architecture:
1. Review the specification documents in `/Specifications`
2. Check the detailed guides in `/Architecture`
3. Refer to the Quick Start guide for setup issues
4. Review the API Reference for endpoint details

**Next Steps**: Follow `QuickStart.md` to begin implementation.
