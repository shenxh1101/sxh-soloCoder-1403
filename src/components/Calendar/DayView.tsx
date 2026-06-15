import { useMemo } from 'react';
import type { Booking } from '../../types';
import { useBookingStore } from '../../store/bookingStore';
import { formatTime, getMinutesSinceMidnight, getTimeSlots, isSameDay } from '../../utils/dateUtils';
import TimeColumn from './TimeColumn';
import RoomHeader from '../RoomHeader';
import BookingCard from '../BookingCard';

const SLOT_HEIGHT = 48;
const START_MINUTES = 8 * 60;

interface DayViewProps {
  date: Date;
  onSlotClick: (roomId: string, time: string) => void;
  onBookingClick: (booking: Booking) => void;
}

export default function DayView({ date, onSlotClick, onBookingClick }: DayViewProps) {
  const { rooms, bookings } = useBookingStore();
  const slots = getTimeSlots();

  const dayBookings = useMemo(() => {
    return bookings.filter((b) => {
      const bookingDate = new Date(b.startTime);
      return isSameDay(bookingDate, date) && b.status !== 'rejected';
    });
  }, [bookings, date]);

  const getBookingPosition = (booking: Booking) => {
    const start = new Date(booking.startTime);
    const end = new Date(booking.endTime);
    const startMinutes = getMinutesSinceMidnight(formatTime(start));
    const endMinutes = getMinutesSinceMidnight(formatTime(end));
    const top = ((startMinutes - START_MINUTES) / 30) * SLOT_HEIGHT;
    const height = ((endMinutes - startMinutes) / 30) * SLOT_HEIGHT;
    return { top, height };
  };

  return (
    <div className="flex border border-gray-200 rounded-lg overflow-hidden bg-white">
      <TimeColumn />
      <div className="flex-1 overflow-x-auto">
        <div className="flex min-w-max">
          {rooms.map((room) => (
            <div key={room.id} className="w-[180px] flex-shrink-0 relative">
              <div className="sticky top-0 z-10 bg-white">
                <RoomHeader room={room} />
              </div>
              <div className="relative">
                {slots.map((time) => (
                  <div
                    key={time}
                    style={{ height: `${SLOT_HEIGHT}px` }}
                    className="border-b border-gray-100 border-r border-gray-100 cursor-pointer hover:bg-blue-50/50 transition-colors"
                    onClick={() => onSlotClick(room.id, time)}
                  />
                ))}
                {dayBookings
                  .filter((b) => b.roomId === room.id)
                  .map((booking) => {
                    const { top, height } = getBookingPosition(booking);
                    return (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        onClick={onBookingClick}
                        className="absolute left-1 right-1"
                        style={{ top: `${top}px`, height: `${Math.max(height - 4, 32)}px` }}
                      />
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
