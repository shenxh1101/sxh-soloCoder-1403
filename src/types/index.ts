export type UserRole = 'employee' | 'manager';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  consecutiveNoShows: number;
  restrictedUntil: string | null;
}

export type RoomSize = 'small' | 'medium' | 'large';

export interface Room {
  id: string;
  name: string;
  size: RoomSize;
  capacity: number;
  hasProjector: boolean;
  hasWhiteboard: boolean;
  hasVideoConf: boolean;
}

export type BookingStatus = 'pending' | 'approved' | 'rejected';

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  title: string;
  startTime: string;
  endTime: string;
  attendees: number;
  needsProjector: boolean;
  needsWhiteboard: boolean;
  needsVideoConf: boolean;
  status: BookingStatus;
  isRecurring: boolean;
  recurringGroupId: string | null;
  checkedIn: boolean;
  noShowRecorded: boolean;
  createdAt: string;
}

export interface BookingFormData {
  roomId: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  needsProjector: boolean;
  needsWhiteboard: boolean;
  needsVideoConf: boolean;
  isRecurring: boolean;
  recurringWeeks: number;
}

export type CalendarView = 'day' | 'week';

export interface ConflictInfo {
  hasConflict: boolean;
  conflictBookings: Booking[];
  capacityOk: boolean;
  equipmentOk: boolean;
  missingEquipment: string[];
}

export interface AlternativeRoom {
  room: Room;
  available: boolean;
}

export interface WeeklyUtilization {
  roomId: string;
  roomName: string;
  weekStart: string;
  weekEnd: string;
  totalHours: number;
  bookedHours: number;
  utilizationPercent: number;
}
