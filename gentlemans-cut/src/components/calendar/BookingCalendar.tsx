'use client';

import { format, startOfDay, addDays, isSameDay } from 'date-fns';
import BookingCard from './BookingCard';

interface Booking {
  id: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  serviceType: string;
  startTime: string;
  endTime: string;
  status: string;
  barber: {
    name: string;
    specialty: string;
  };
}

interface BookingCalendarProps {
  bookings: Booking[];
  loading: boolean;
}

export default function BookingCalendar({ bookings, loading }: BookingCalendarProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-british-racing-green"></div>
      </div>
    );
  }

  const today = new Date();
  const days = Array.from({ length: 14 }, (_, i) => addDays(startOfDay(today), i));

  const groupedBookings = days.map((day) => ({
    date: day,
    bookings: bookings.filter((booking) =>
      isSameDay(new Date(booking.startTime), day)
    ),
  }));

  return (
    <div className="space-y-8">
      {groupedBookings.map(({ date, bookings: dayBookings }) => (
        <div key={date.toISOString()} className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-british-racing-green mb-4">
            {format(date, 'EEEE, MMMM d, yyyy')}
          </h2>

          {dayBookings.length === 0 ? (
            <p className="text-gray-500 italic">No bookings for this day</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dayBookings
                .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                .map((booking) => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
