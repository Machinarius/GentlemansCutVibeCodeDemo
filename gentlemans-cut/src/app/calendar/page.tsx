'use client';

import { useState, useEffect } from 'react';
import BookingCalendar from '@/components/calendar/BookingCalendar';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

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
      endDate.setDate(endDate.getDate() + 14);

      const response = await fetch(
        `/api/bookings?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      );

      if (!response.ok) throw new Error('Failed to fetch bookings');

      const data = await response.json();
      setBookings(data);
    } catch (error) {
      toast.error('Failed to load bookings');
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="bg-british-racing-green text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Booking Calendar</h1>
            <p className="text-lime">Upcoming appointments at The Gentleman&apos;s Cut</p>
          </div>
          <Link
            href="/chat"
            className="bg-lime text-british-racing-green px-6 py-3 rounded-lg font-semibold hover:bg-lime-light transition-colors"
          >
            Book Appointment
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        <BookingCalendar bookings={bookings} loading={loading} />
      </div>
    </main>
  );
}
