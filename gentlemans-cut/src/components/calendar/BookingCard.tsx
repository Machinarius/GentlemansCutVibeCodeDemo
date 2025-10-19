'use client';

import { format } from 'date-fns';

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

interface BookingCardProps {
  booking: Booking;
}

const SERVICE_NAMES: Record<string, string> = {
  basic_cut: 'Basic Cut',
  beard_trim: 'Beard Trim',
  wash: 'Luxury Wash',
  skincare: 'Skincare Treatment',
};

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};

export default function BookingCard({ booking }: BookingCardProps) {
  const startTime = new Date(booking.startTime);
  const endTime = new Date(booking.endTime);

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-bold text-lg text-british-racing-green">
            {booking.customerName}
          </h3>
          <p className="text-sm text-gray-600">{booking.phoneNumber}</p>
        </div>
        <span
          className={`text-xs font-semibold px-2 py-1 rounded ${
            STATUS_COLORS[booking.status] || 'bg-gray-100 text-gray-800'
          }`}
        >
          {booking.status}
        </span>
      </div>

      <div className="space-y-1 text-sm">
        <p className="flex items-center">
          <span className="font-semibold mr-2">⏰</span>
          {format(startTime, 'h:mm a')} - {format(endTime, 'h:mm a')}
        </p>
        <p className="flex items-center">
          <span className="font-semibold mr-2">✂️</span>
          {SERVICE_NAMES[booking.serviceType] || booking.serviceType}
        </p>
        <p className="flex items-center">
          <span className="font-semibold mr-2">👤</span>
          {booking.barber.name}
        </p>
        {booking.email && (
          <p className="flex items-center text-xs text-gray-500">
            <span className="mr-2">📧</span>
            {booking.email}
          </p>
        )}
      </div>
    </div>
  );
}
