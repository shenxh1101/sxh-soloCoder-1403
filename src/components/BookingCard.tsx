import { useBookingStore } from '@/store/bookingStore';
import type { Booking } from '@/types';
import { cn } from '@/lib/utils';
import type { CSSProperties } from 'react';

interface BookingCardProps {
  booking: Booking;
  onClick?: (booking: Booking) => void;
  className?: string;
  style?: CSSProperties;
}

export default function BookingCard({ booking, onClick, className, style }: BookingCardProps) {
  const { rooms, users } = useBookingStore();

  const user = users.find((u) => u.id === booking.userId);
  const room = rooms.find((r) => r.id === booking.roomId);

  const statusStyles: Record<string, CSSProperties> = {
    approved: {
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      borderLeftColor: '#3b82f6',
      opacity: 1,
    },
    pending: {
      backgroundColor: 'rgba(251, 191, 36, 0.1)',
      borderLeftColor: '#fbbf24',
      opacity: 1,
    },
    rejected: {
      backgroundColor: 'rgba(248, 113, 113, 0.1)',
      borderLeftColor: '#f87171',
      opacity: 0.6,
    },
  };

  const baseStyles = statusStyles[booking.status];

  const startTime = new Date(booking.startTime);
  const endTime = new Date(booking.endTime);
  const timeStr = `${startTime.getHours().toString().padStart(2, '0')}:${startTime
    .getMinutes()
    .toString()
    .padStart(2, '0')} - ${endTime.getHours().toString().padStart(2, '0')}:${endTime
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(booking);
      }}
      className={cn(
        'rounded p-2 text-xs cursor-pointer transition-shadow hover:shadow-md border-l-4 overflow-hidden',
        className
      )}
      style={{
        ...baseStyles,
        borderRadius: '4px',
        ...style,
      }}
    >
      <div className="font-semibold truncate">{booking.title}</div>
      <div className="text-gray-500 text-xs">{timeStr}</div>
      {user && <div className="text-xs">{user.name}</div>}
      {room && <div className="text-xs text-gray-500">{room.name}</div>}
    </div>
  );
}
