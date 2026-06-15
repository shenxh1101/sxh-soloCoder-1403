import type { WeeklyUtilization, Booking, Room } from '../types';
import { formatDate, getWeekDates } from './dateUtils';

// 计算每个会议室的周利用率
export function calculateWeeklyUtilization(
  bookings: Booking[],
  rooms: Room[],
  weekStartDate: Date
): WeeklyUtilization[] {
  const weekDates = getWeekDates(weekStartDate);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  const dailyStartHour = 8;
  const dailyEndHour = 20;
  const dailyHours = dailyEndHour - dailyStartHour;
  const totalHours = dailyHours * 7;

  return rooms.map((room) => {
    let bookedHours = 0;
    for (const booking of bookings) {
      if (booking.roomId !== room.id) continue;
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      if (bookingEnd <= weekStart || bookingStart >= weekEnd) continue;
      const effectiveStart = new Date(Math.max(bookingStart.getTime(), weekStart.getTime()));
      const effectiveEnd = new Date(Math.min(bookingEnd.getTime(), new Date(weekEnd.getTime() + 24 * 60 * 60 * 1000).getTime()));
      const durationMs = effectiveEnd.getTime() - effectiveStart.getTime();
      bookedHours += durationMs / (1000 * 60 * 60);
    }
    const utilizationPercent = totalHours > 0 ? Math.round((bookedHours / totalHours) * 100) : 0;
    return {
      roomId: room.id,
      roomName: room.name,
      weekStart: formatDate(weekStart),
      weekEnd: formatDate(weekEnd),
      totalHours,
      bookedHours: Math.round(bookedHours * 100) / 100,
      utilizationPercent
    };
  });
}

// 返回最近N周的起止日期
export function getRecentWeeks(count: number): { start: Date; end: Date }[] {
  const weeks: { start: Date; end: Date }[] = [];
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  const thisMonday = new Date(today);
  thisMonday.setDate(diff);
  thisMonday.setHours(0, 0, 0, 0);

  for (let i = count - 1; i >= 0; i--) {
    const start = new Date(thisMonday);
    start.setDate(start.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    weeks.push({ start, end });
  }
  return weeks;
}
