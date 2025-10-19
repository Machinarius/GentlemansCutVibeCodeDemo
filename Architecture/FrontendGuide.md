# Frontend Implementation Guide

## Component Architecture

This guide details the React components needed to build the frontend of The Gentleman's Cut booking system.

---

## Page Components

### 1. Homepage (`/app/page.tsx`)

**Purpose:** Landing page with hero, gallery, and contact information.

**Structure:**
```tsx
import Hero from '@/components/homepage/Hero';
import Gallery from '@/components/homepage/Gallery';
import ContactInfo from '@/components/homepage/ContactInfo';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Gallery />
      <ContactInfo />
    </main>
  );
}
```

---

### 2. Chat Interface (`/app/chat/page.tsx`)

**Purpose:** Conversational booking interface with Reggie.

**Structure:**
```tsx
'use client';

import { useState, useEffect } from 'react';
import ChatInterface from '@/components/chat/ChatInterface';
import { v4 as uuidv4 } from 'uuid';

export default function ChatPage() {
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    // Get or create session ID
    const storedSessionId = localStorage.getItem('chatSessionId');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    } else {
      const newSessionId = uuidv4();
      localStorage.setItem('chatSessionId', newSessionId);
      setSessionId(newSessionId);
    }
  }, []);

  if (!sessionId) return null;

  return (
    <main className="min-h-screen bg-british-racing-green-light">
      <ChatInterface sessionId={sessionId} />
    </main>
  );
}
```

---

### 3. Calendar View (`/app/calendar/page.tsx`)

**Purpose:** Display upcoming bookings in calendar format.

**Structure:**
```tsx
'use client';

import { useState, useEffect } from 'react';
import BookingCalendar from '@/components/calendar/BookingCalendar';
import { toast } from 'react-hot-toast';

export default function CalendarPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 14); // 2 weeks ahead

      const response = await fetch(
        `/api/bookings?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      );
      
      if (!response.ok) throw new Error('Failed to fetch bookings');
      
      const data = await response.json();
      setBookings(data.bookings);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-british-racing-green mb-8">
          Booking Calendar
        </h1>
        <BookingCalendar bookings={bookings} loading={loading} />
      </div>
    </main>
  );
}
```

---

## Core Components

### Hero Component (`/components/homepage/Hero.tsx`)

```tsx
import Link from 'next/link';
import Image from 'next/image';

export default function Hero() {
  return (
    <section className="relative h-screen">
      <Image
        src="/images/hero.jpg"
        alt="The Gentleman's Cut Barbershop"
        fill
        className="object-cover"
        priority
      />
      
      <div className="absolute inset-0 bg-black bg-opacity-40" />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
        <h1 className="text-6xl font-bold mb-4 text-center">
          The Gentleman's Cut
        </h1>
        <p className="text-2xl mb-8 text-center max-w-2xl">
          Traditional barbering with British elegance
        </p>
        <Link
          href="/chat"
          className="bg-lime hover:bg-lime-dark text-british-racing-green 
                     font-bold py-4 px-8 rounded-lg text-xl transition-colors"
        >
          Book Your Appointment
        </Link>
      </div>
    </section>
  );
}
```

---

### Gallery Component (`/components/homepage/Gallery.tsx`)

```tsx
import Image from 'next/image';

const images = [
  { src: '/images/gallery/shop-front.jpg', alt: 'Shop front' },
  { src: '/images/gallery/interior.jpg', alt: 'Interior' },
  { src: '/images/gallery/chair.jpg', alt: 'Barber chair' },
  { src: '/images/gallery/products.jpg', alt: 'Grooming products' },
];

export default function Gallery() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-bold text-british-racing-green mb-12 text-center">
          Our Establishment
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {images.map((image, index) => (
            <div key={index} className="relative h-64 rounded-lg overflow-hidden">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                className="object-cover hover:scale-110 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

---

### Contact Info Component (`/components/homepage/ContactInfo.tsx`)

```tsx
export default function ContactInfo() {
  return (
    <section className="py-16 bg-british-racing-green text-white">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-bold mb-8 text-center">Visit Us</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-4 text-lime">Location</h3>
            <p>123 High Street</p>
            <p>London, UK</p>
            <p>SW1A 1AA</p>
          </div>
          
          <div className="text-center">
            <h3 className="text-xl font-bold mb-4 text-lime">Hours</h3>
            <p>Monday - Friday: 9:00 AM - 7:00 PM</p>
            <p>Saturday - Sunday: 9:00 AM - 1:00 PM</p>
            <p className="text-sm mt-2 text-lime-light">
              Lunch break: 12:00 PM - 1:00 PM (Weekdays)
            </p>
          </div>
          
          <div className="text-center">
            <h3 className="text-xl font-bold mb-4 text-lime">Contact</h3>
            <p>Phone: +44 20 7123 4567</p>
            <p>Email: info@gentlemanscut.co.uk</p>
            <p className="mt-4">
              <a 
                href="/chat" 
                className="text-lime hover:text-lime-light underline"
              >
                Book Online with Reggie
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

---

### Chat Interface Component (`/components/chat/ChatInterface.tsx`)

```tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Props {
  sessionId: string;
}

export default function ChatInterface({ sessionId }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Initial greeting
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: "Good day! I'm Reginald Trimsworth, though most call me Reggie. Having spent years ensuring gentlemen looked their absolute finest in my previous role as a butler, I now have the pleasure of helping you secure an appointment at The Gentleman's Cut. Shall we find you a suitable time?",
        timestamp: new Date(),
      },
    ]);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (content: string) => {
    // Add user message
    const userMessage: Message = {
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: content,
        }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();

      // Add assistant response
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Handle actions (e.g., redirect to calendar after booking)
      if (data.action?.type === 'redirect') {
        setTimeout(() => {
          toast.success('Booking confirmed! Redirecting to calendar...');
          router.push('/calendar');
        }, 2000);
      }
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-british-racing-green text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold">Chat with Reggie</h1>
        <p className="text-sm text-lime-light">Your digital concierge</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.map((message, index) => (
          <MessageBubble key={index} message={message} />
        ))}
        {loading && (
          <div className="flex items-center space-x-2 text-gray-500">
            <div className="animate-bounce">●</div>
            <div className="animate-bounce delay-100">●</div>
            <div className="animate-bounce delay-200">●</div>
            <span className="ml-2">Reggie is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={loading} />
    </div>
  );
}
```

---

### Message Bubble Component (`/components/chat/MessageBubble.tsx`)

```tsx
import { format } from 'date-fns';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Props {
  message: Message;
}

export default function MessageBubble({ message }: Props) {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[70%] rounded-lg p-4 ${
          isAssistant
            ? 'bg-british-racing-green text-white'
            : 'bg-lime text-british-racing-green'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        <p className="text-xs mt-2 opacity-70">
          {format(message.timestamp, 'HH:mm')}
        </p>
      </div>
    </div>
  );
}
```

---

### Chat Input Component (`/components/chat/ChatInput.tsx`)

```tsx
'use client';

import { useState, KeyboardEvent } from 'react';

interface Props {
  onSend: (message: string) => void;
  disabled: boolean;
}

export default function ChatInput({ onSend, disabled }: Props) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-gray-200 p-4 bg-white">
      <div className="flex space-x-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          disabled={disabled}
          className="flex-1 border border-gray-300 rounded-lg p-3 resize-none focus:outline-none focus:border-british-racing-green"
          rows={2}
        />
        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className="bg-british-racing-green text-white px-6 rounded-lg hover:bg-british-racing-green-light disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Send
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        Press Enter to send, Shift+Enter for new line
      </p>
    </div>
  );
}
```

---

### Booking Calendar Component (`/components/calendar/BookingCalendar.tsx`)

```tsx
'use client';

import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import BookingCard from './BookingCard';

interface Booking {
  id: string;
  customerName: string;
  barberId: string;
  barber: {
    name: string;
  };
  serviceType: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface Props {
  bookings: Booking[];
  loading: boolean;
}

export default function BookingCalendar({ bookings, loading }: Props) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-2xl text-gray-500">Loading calendar...</div>
      </div>
    );
  }

  // Generate 14 days starting from today
  const startDate = new Date();
  const days = Array.from({ length: 14 }, (_, i) => addDays(startDate, i));

  return (
    <div className="space-y-8">
      {days.map((day) => {
        const dayBookings = bookings.filter((booking) =>
          isSameDay(new Date(booking.startTime), day)
        );

        return (
          <div key={day.toISOString()} className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-british-racing-green mb-4">
              {format(day, 'EEEE, MMMM d, yyyy')}
            </h2>

            {dayBookings.length === 0 ? (
              <p className="text-gray-500 italic">No bookings for this day</p>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dayBookings
                  .sort(
                    (a, b) =>
                      new Date(a.startTime).getTime() -
                      new Date(b.startTime).getTime()
                  )
                  .map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
```

---

### Booking Card Component (`/components/calendar/BookingCard.tsx`)

```tsx
import { format } from 'date-fns';

interface Booking {
  id: string;
  customerName: string;
  barber: {
    name: string;
  };
  serviceType: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface Props {
  booking: Booking;
}

const serviceNames: Record<string, string> = {
  basic_cut: 'Basic Cut',
  beard_trim: 'Beard Trim',
  wash: 'Wash & Style',
  skincare: 'Skin Care',
};

export default function BookingCard({ booking }: Props) {
  return (
    <div className="border-l-4 border-lime bg-gray-50 p-4 rounded-r-lg hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-lg text-british-racing-green">
          {booking.customerName}
        </h3>
        <span
          className={`text-xs px-2 py-1 rounded ${
            booking.status === 'confirmed'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {booking.status}
        </span>
      </div>

      <div className="space-y-1 text-sm text-gray-700">
        <p>
          <span className="font-semibold">Time:</span>{' '}
          {format(new Date(booking.startTime), 'h:mm a')} -{' '}
          {format(new Date(booking.endTime), 'h:mm a')}
        </p>
        <p>
          <span className="font-semibold">Barber:</span> {booking.barber.name}
        </p>
        <p>
          <span className="font-semibold">Service:</span>{' '}
          {serviceNames[booking.serviceType] || booking.serviceType}
        </p>
      </div>
    </div>
  );
}
```

---

## Shared Components

### Button Component (`/components/shared/Button.tsx`)

```tsx
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}

export default function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  type = 'button',
  className = '',
}: Props) {
  const baseStyles = 'px-6 py-3 rounded-lg font-bold transition-colors';
  const variants = {
    primary: 'bg-lime text-british-racing-green hover:bg-lime-dark',
    secondary: 'bg-british-racing-green text-white hover:bg-british-racing-green-light',
  };
  const disabledStyles = 'opacity-50 cursor-not-allowed';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${
        disabled ? disabledStyles : ''
      } ${className}`}
    >
      {children}
    </button>
  );
}
```

---

## State Management

For this prototype, use React Context API for global state:

### Booking Context (`/context/BookingContext.tsx`)

```tsx
'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface BookingContextType {
  recentBooking: any | null;
  setRecentBooking: (booking: any) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [recentBooking, setRecentBooking] = useState<any | null>(null);

  return (
    <BookingContext.Provider value={{ recentBooking, setRecentBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
}
```

---

## Styling with Tailwind

### Custom Configuration (`tailwind.config.js`)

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
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
```

---

## Responsive Design

All components should be mobile-first:

```tsx
// Mobile: single column
// Tablet: 2 columns
// Desktop: 3-4 columns

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Content */}
</div>
```

---

## Accessibility

- Use semantic HTML elements
- Add ARIA labels where needed
- Ensure keyboard navigation works
- Maintain color contrast ratios
- Add loading states and error messages

Example:
```tsx
<button
  aria-label="Send message to Reggie"
  aria-disabled={disabled}
  className="..."
>
  Send
</button>
```

---

## Performance Optimization

1. **Image Optimization**: Use Next.js Image component
2. **Code Splitting**: Use dynamic imports for large components
3. **Lazy Loading**: Load calendar data on demand
4. **Memoization**: Use React.memo for expensive components

```tsx
import dynamic from 'next/dynamic';

const Calendar = dynamic(() => import('@/components/calendar/BookingCalendar'), {
  loading: () => <p>Loading calendar...</p>,
});
```
