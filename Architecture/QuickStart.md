# Quick Start Guide - The Gentleman's Cut

## Prerequisites

Before starting, ensure you have:
- **Node.js** 18.x or higher
- **npm** or **yarn** package manager
- **PostgreSQL** 14.x or higher
- **OpenAI API Key** (for conversational AI)
- **Git** (for version control)

---

## Initial Setup

### 1. Create Next.js Application

```bash
npx create-next-app@latest gentlemans-cut
```

When prompted, select:
- ✅ TypeScript
- ✅ ESLint
- ✅ Tailwind CSS
- ✅ `src/` directory
- ✅ App Router
- ❌ Turbopack (optional)
- Customize default import alias: `@/*`

```bash
cd gentlemans-cut
```

---

### 2. Install Dependencies

```bash
# Core dependencies
npm install prisma @prisma/client openai zod date-fns react-hot-toast uuid

# Development dependencies
npm install -D @types/node @types/uuid
```

---

### 3. Initialize Database

```bash
# Initialize Prisma
npx prisma init

# This creates:
# - prisma/schema.prisma
# - .env file
```

---

### 4. Configure Environment Variables

Edit `.env.local`:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/gentlemans_cut"

# OpenAI
OPENAI_API_KEY="sk-your-api-key-here"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Important:** 
- Replace `username` and `password` with your PostgreSQL credentials
- Get your OpenAI API key from https://platform.openai.com/api-keys

---

### 5. Set Up Database Schema

Replace the content of `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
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
  id            String   @id @default(cuid())
  customerName  String
  phoneNumber   String
  email         String?
  barberId      String
  barber        Barber   @relation(fields: [barberId], references: [id])
  serviceType   String
  startTime     DateTime
  endTime       DateTime
  status        String   @default("confirmed")
  paymentId     String?
  notes         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([barberId, startTime])
  @@index([startTime])
  @@map("bookings")
}

model ChatSession {
  id             String   @id @default(cuid())
  sessionId      String   @unique
  messages       Json
  currentBooking Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("chat_sessions")
}
```

---

### 6. Run Database Migration

```bash
npx prisma migrate dev --name init
```

This will:
- Create the database if it doesn't exist
- Create all tables
- Generate Prisma Client

---

### 7. Create Project Structure

```bash
# Create directory structure
mkdir -p src/lib/{services,repositories,ai,utils,db}
mkdir -p src/components/{chat,calendar,homepage,shared}
mkdir -p src/constants
mkdir -p src/types
mkdir -p public/images/gallery
```

---

## Implementation Steps

### Step 1: Set Up Prisma Client

Create `src/lib/db/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

---

### Step 2: Create Constants

Create `src/constants/barbers.ts`:

```typescript
export const BARBERS = [
  {
    id: 'alex-thompson',
    name: 'Alex Thompson',
    specialty: 'Classic cuts with modern flair',
    experience: '8 years in the trade',
    bio: "Started his career in London's East End...",
    instagram: '@alext_cuts_classic',
    personality: 'Chatty about football and vintage motorcycles',
  },
  // Add remaining 4 barbers from Specifications/BarberProfiles.md
];
```

Create `src/constants/businessHours.ts`:

```typescript
export const BUSINESS_HOURS = {
  weekday: {
    open: 9,
    close: 19,
    break: { start: 12, end: 13 },
  },
  weekend: {
    open: 9,
    close: 13,
    break: null,
  },
};
```

Create `src/constants/services.ts`:

```typescript
export const SERVICES = [
  {
    id: 'basic_cut',
    name: 'Basic Cut',
    duration: 60,
    price: 5000,
    description: 'Classic haircut with styling',
  },
  // Add remaining services
];
```

---

### Step 3: Implement Repositories

Follow the patterns in `Architecture/ImplementationGuide.md` to create:
- `src/lib/repositories/bookingRepository.ts`
- `src/lib/repositories/barberRepository.ts`

---

### Step 4: Implement Services

Create business logic services:
- `src/lib/services/bookingService.ts`
- `src/lib/services/availabilityService.ts`
- `src/lib/services/chatService.ts`
- `src/lib/services/paymentService.ts`

---

### Step 5: Set Up AI Integration

Create `src/lib/ai/openaiClient.ts`:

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

Create `src/lib/ai/reggiePersona.ts` (copy from ImplementationGuide.md)

---

### Step 6: Create API Routes

Create these route handlers in `src/app/api/`:
- `chat/route.ts`
- `bookings/route.ts`
- `bookings/[id]/route.ts`
- `availability/route.ts`

Refer to `Architecture/ImplementationGuide.md` for complete implementations.

---

### Step 7: Configure Tailwind CSS

Update `tailwind.config.js`:

```javascript
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'british-racing-green': {
          DEFAULT: '#004225',
          light: '#006837',
          dark: '#002816',
        },
        lime: {
          DEFAULT: '#BFFF00',
          light: '#D4FF4D',
          dark: '#99CC00',
        },
      },
    },
  },
  plugins: [],
};
```

---

### Step 8: Build Frontend Components

Follow `Architecture/FrontendGuide.md` to create:

1. **Homepage components**:
   - `src/components/homepage/Hero.tsx`
   - `src/components/homepage/Gallery.tsx`
   - `src/components/homepage/ContactInfo.tsx`

2. **Chat components**:
   - `src/components/chat/ChatInterface.tsx`
   - `src/components/chat/MessageBubble.tsx`
   - `src/components/chat/ChatInput.tsx`

3. **Calendar components**:
   - `src/components/calendar/BookingCalendar.tsx`
   - `src/components/calendar/BookingCard.tsx`

---

### Step 9: Create Pages

Create these page files in `src/app/`:

1. `page.tsx` - Homepage
2. `chat/page.tsx` - Chat interface
3. `calendar/page.tsx` - Calendar view

---

### Step 10: Add Root Layout

Update `src/app/layout.tsx`:

```typescript
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  title: "The Gentleman's Cut",
  description: 'Traditional barbering with British elegance',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
```

---

## Running the Application

### Development Mode

```bash
npm run dev
```

Visit http://localhost:3000

---

### Database Management

```bash
# View data in Prisma Studio
npx prisma studio

# Reset database (careful!)
npx prisma migrate reset

# Generate Prisma Client after schema changes
npx prisma generate
```

---

## Testing the Application

### 1. Test Homepage
- Visit http://localhost:3000
- Check hero section, gallery, and contact info
- Click "Book Your Appointment" button

### 2. Test Chat Interface
- Start a conversation with Reggie
- Request a service
- Try booking within 2 hours (should reject)
- Complete a valid booking

### 3. Test Payment
- Use any 16-digit number except `1111111111111111`
- Test failure case with all 1's

### 4. Test Calendar
- Visit http://localhost:3000/calendar
- Verify bookings appear correctly
- Check 2-week view

---

## Common Issues & Solutions

### Issue: Database connection error
**Solution:** Check DATABASE_URL in `.env.local` and ensure PostgreSQL is running

### Issue: OpenAI API errors
**Solution:** Verify OPENAI_API_KEY is valid and has credits

### Issue: Prisma Client errors
**Solution:** Run `npx prisma generate`

### Issue: Port 3000 already in use
**Solution:** 
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

---

## Next Steps

After basic implementation:

1. **Add placeholder images** to `public/images/`
2. **Test all booking flows** thoroughly
3. **Refine Reggie's responses** by adjusting the system prompt
4. **Add error boundaries** for better error handling
5. **Implement loading states** throughout the app
6. **Add comprehensive logging** for debugging

---

## Project Checklist

- [ ] Next.js app created with TypeScript
- [ ] Dependencies installed
- [ ] Database schema created and migrated
- [ ] Environment variables configured
- [ ] Prisma Client set up
- [ ] Constants defined (barbers, hours, services)
- [ ] Repositories implemented
- [ ] Services implemented
- [ ] AI integration configured
- [ ] API routes created
- [ ] Frontend components built
- [ ] Pages created
- [ ] Tailwind CSS configured
- [ ] Application tested end-to-end

---

## Helpful Commands

```bash
# Install new package
npm install package-name

# Format code
npm run lint

# Build for production
npm run build

# Start production server
npm run start

# View database
npx prisma studio

# Check TypeScript errors
npx tsc --noEmit
```

---

## Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **Prisma Documentation**: https://www.prisma.io/docs
- **OpenAI API**: https://platform.openai.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Project Specifications**: See `/Specifications` folder
- **Architecture Details**: See `/Architecture` folder

---

## Support

For issues or questions:
1. Check the specifications in `/Specifications`
2. Review architecture docs in `/Architecture`
3. Check API reference in `Architecture/APIReference.md`
4. Review implementation guide in `Architecture/ImplementationGuide.md`
