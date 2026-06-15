import type { Booking, Room, AlternativeRoom } from '../types';

// 判断两个时间段是否重叠
export function isTimeOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
  return start1 < end2 && start2 < end1;
}

// 检查指定会议室在指定时间段是否存在冲突预订
export function checkConflict(
  bookings: Booking[],
  roomId: string,
  startTime: Date,
  endTime: Date,
  excludeBookingId?: string
): Booking[] {
  return bookings.filter((booking) => {
    if (booking.roomId !== roomId) return false;
    if (excludeBookingId && booking.id === excludeBookingId) return false;
    const bookingStart = new Date(booking.startTime);
    const bookingEnd = new Date(booking.endTime);
    return isTimeOverlap(startTime, endTime, bookingStart, bookingEnd);
  });
}

// 检查会议室容量是否满足参会人数
export function checkCapacity(room: Room, attendees: number): boolean {
  return room.capacity >= attendees;
}

// 检查会议室设备是否满足需求，返回结果及缺失设备列表
export function checkEquipment(
  room: Room,
  needsProjector: boolean,
  needsWhiteboard: boolean,
  needsVideoConf: boolean
): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  if (needsProjector && !room.hasProjector) missing.push('投影仪');
  if (needsWhiteboard && !room.hasWhiteboard) missing.push('白板');
  if (needsVideoConf && !room.hasVideoConf) missing.push('视频会议');
  return { ok: missing.length === 0, missing };
}

// 查找可用的替代会议室
export function findAlternativeRooms(
  rooms: Room[],
  bookings: Booking[],
  startTime: Date,
  endTime: Date,
  attendees: number,
  needsProjector: boolean,
  needsWhiteboard: boolean,
  needsVideoConf: boolean,
  excludeRoomId?: string
): AlternativeRoom[] {
  return rooms
    .filter((room) => !excludeRoomId || room.id !== excludeRoomId)
    .map((room) => {
      const capacityOk = checkCapacity(room, attendees);
      const equipmentOk = checkEquipment(room, needsProjector, needsWhiteboard, needsVideoConf).ok;
      const conflicts = checkConflict(bookings, room.id, startTime, endTime);
      const available = capacityOk && equipmentOk && conflicts.length === 0;
      return { room, available };
    });
}
