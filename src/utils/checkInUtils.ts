import type { Booking } from '../types';

// 判断是否可以签到：会议开始前15分钟内可签到
export function canCheckIn(bookingStartTime: string, now?: Date): boolean {
  const currentTime = now || new Date();
  const start = new Date(bookingStartTime);
  const fifteenMinutesBefore = new Date(start.getTime() - 15 * 60 * 1000);
  return currentTime >= fifteenMinutesBefore && currentTime < start;
}

// 判断是否应该记录为未到：会议已开始15分钟仍未签到
export function shouldRecordNoShow(booking: Booking, now?: Date): boolean {
  if (booking.checkedIn || booking.noShowRecorded) return false;
  const currentTime = now || new Date();
  const start = new Date(booking.startTime);
  const fifteenMinutesAfter = new Date(start.getTime() + 15 * 60 * 1000);
  return currentTime >= fifteenMinutesAfter;
}

// 判断用户是否处于限制期内
export function isRestricted(restrictedUntil: string | null, now?: Date): boolean {
  if (!restrictedUntil) return false;
  const currentTime = now || new Date();
  return currentTime < new Date(restrictedUntil);
}
