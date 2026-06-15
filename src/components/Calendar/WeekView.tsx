import { useMemo } from 'react';
import type { Booking } from '../../types';
import { useBookingStore } from '../../store/bookingStore';
import { formatDate, formatTime, getMinutesSinceMidnight, getTimeSlots, getWeekDates, isSameDay, isToday } from '../../utils/dateUtils';
import TimeColumn from './TimeColumn';
import RoomHeader from '../RoomHeader';
import BookingCard from '../BookingCard';
import { cn } from '../../lib/utils';

const SLOT_HEIGHT = 48;
const START_MINUTES = 8 * 60;

interface WeekViewProps {
  date: Date;
  onSlotClick: (roomId: string, date: string, time: string) => void;
  onBookingClick: (booking: Booking) => void;
}

export default function WeekView({ date, onSlotClick, onBookingClick }: WeekViewProps) {
  const { rooms, bookings } = useBookingStore();
  const slots = getTimeSlots();
  const weekDates = getWeekDates(date);
  const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  const weekBookings = useMemo(() => {
    return bookings.filter((b) => {
      const bookingDate = new Date(b.startTime);
      return weekDates.some((d) => isSameDay(bookingDate, d)) && b.status !== 'rejected';
    });
  }, [bookings, weekDates]);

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
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="flex flex-col max-h-[calc(100vh-280px)]">
        <div className="flex flex-shrink-0 border-b border-gray-200">
          <div className="w-[72px] flex-shrink-0 bg-white border-r border-gray-200" />
          <div className="flex-1 overflow-x-auto">
            <div className="flex min-w-max">
              {weekDates.map((dayDate, dayIndex) => {
                const dayStr = formatDate(dayDate);
                const today = isToday(dayStr);
                return (
                  <div key={dayStr} className="flex">
                    {rooms.map((room, roomIndex) => (
                      <div
                        key={`${dayStr}-${room.id}`}
                        className={cn(
                          'w-[140px] flex-shrink-0 text-center py-2 bg-gray-50 border-r border-gray-200',
                          roomIndex === 0 && 'border-l border-gray-200'
                        )}
                      >
                        {roomIndex === 0 && (
                          <div className={cn(
                            'text-xs font-semibold mb-1',
                            today ? 'text-blue-600' : 'text-gray-700'
                          )}>
                            {weekdays[dayIndex]} {String(dayDate.getMonth() + 1).padStart(2, '0')}/{String(dayDate.getDate()).padStart(2, '0')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <div className="flex min-w-max border-t border-gray-200">
              {weekDates.map((dayDate) => {
                const dayStr = formatDate(dayDate);
                return (
                  <div key={`header-${dayStr}`} className="flex">
                    {rooms.map((room) => (
                      <div key={`header-${dayStr}-${room.id}`} className="w-[140px] flex-shrink-0">
                        <RoomHeader room={room} />
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-1 overflow-auto">
          <TimeColumn />
          <div className="flex-1 overflow-x-auto">
            <div className="flex min-w-max">
              {weekDates.map((dayDate) => {
                const dayStr = formatDate(dayDate);
                return (
                  <div key={`body-${dayStr}`} className="flex">
                    {rooms.map((room) => (
                      <div key={`body-${dayStr}-${room.id}`} className="w-[140px] flex-shrink-0 relative">
                        <div className="relative">
                          {slots.map((time) => (
                            <div
                              key={`slot-${dayStr}-${room.id}-${time}`}
                              style={{ height: `${SLOT_HEIGHT}px` }}
                              className="border-b border-gray-100 border-r border-gray-100 cursor-pointer hover:bg-blue-50/50 transition-colors"
                              onClick={() => onSlotClick(room.id, dayStr, time)}
                            />
                          ))}
                          {weekBookings
                            .filter((b) => {
                              const bookingDate = new Date(b.startTime);
                              return b.roomId === room.id && isSameDay(bookingDate, dayDate);
                            })
                            .map((booking) => {
                              const { top, height } = getBookingPosition(booking);
                              return (
                                <BookingCard
                                  key={booking.id}
                                  booking={booking}
                                  onClick={onBookingClick}
                                  className="absolute left-0.5 right-0.5"
                                  style={{ top: `${top}px`, height: `${Math.max(height - 4, 32)}px` }}
                                />
                              );
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
