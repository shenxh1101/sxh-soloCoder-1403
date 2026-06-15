import type { Room, User, Booking } from '../types';

export const rooms: Room[] = [
  {
    id: 'R1',
    name: '星辰厅',
    size: 'large',
    capacity: 30,
    hasProjector: true,
    hasWhiteboard: true,
    hasVideoConf: true,
  },
  {
    id: 'R2',
    name: '云海厅',
    size: 'large',
    capacity: 20,
    hasProjector: true,
    hasWhiteboard: true,
    hasVideoConf: true,
  },
  {
    id: 'R3',
    name: '松柏厅',
    size: 'medium',
    capacity: 12,
    hasProjector: true,
    hasWhiteboard: true,
    hasVideoConf: false,
  },
  {
    id: 'R4',
    name: '竹韵厅',
    size: 'medium',
    capacity: 10,
    hasProjector: false,
    hasWhiteboard: true,
    hasVideoConf: false,
  },
  {
    id: 'R5',
    name: '兰心厅',
    size: 'small',
    capacity: 5,
    hasProjector: false,
    hasWhiteboard: true,
    hasVideoConf: false,
  },
];

export const users: User[] = [
  {
    id: 'U1',
    name: '张三',
    role: 'employee',
    consecutiveNoShows: 0,
    restrictedUntil: null,
  },
  {
    id: 'U2',
    name: '李四',
    role: 'employee',
    consecutiveNoShows: 0,
    restrictedUntil: null,
  },
  {
    id: 'U3',
    name: '王五',
    role: 'employee',
    consecutiveNoShows: 0,
    restrictedUntil: null,
  },
  {
    id: 'U4',
    name: '赵经理',
    role: 'manager',
    consecutiveNoShows: 0,
    restrictedUntil: null,
  },
  {
    id: 'U5',
    name: '钱经理',
    role: 'manager',
    consecutiveNoShows: 0,
    restrictedUntil: null,
  },
];

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function generateMockBookings(rooms: Room[], users: User[]): Booking[] {
  const bookings: Booking[] = [];
  const today = new Date();
  const thisMonday = getMonday(today);
  const nextMonday = new Date(thisMonday);
  nextMonday.setDate(nextMonday.getDate() + 7);

  const mockData = [
    { roomIndex: 0, userIndex: 0, title: '产品评审会', dayOffset: 0, startHour: 9, endHour: 11, attendees: 15, status: 'approved' as const },
    { roomIndex: 0, userIndex: 1, title: '季度总结会', dayOffset: 2, startHour: 14, endHour: 16, attendees: 20, status: 'approved' as const },
    { roomIndex: 1, userIndex: 3, title: '部门周会', dayOffset: 1, startHour: 10, endHour: 11, attendees: 15, status: 'approved' as const },
    { roomIndex: 1, userIndex: 2, title: '技术分享', dayOffset: 3, startHour: 15, endHour: 17, attendees: 18, status: 'pending' as const },
    { roomIndex: 2, userIndex: 0, title: '需求讨论', dayOffset: 0, startHour: 14, endHour: 15, attendees: 8, status: 'approved' as const },
    { roomIndex: 2, userIndex: 4, title: '项目进度会', dayOffset: 4, startHour: 9, endHour: 10, attendees: 10, status: 'approved' as const },
    { roomIndex: 3, userIndex: 1, title: '小组讨论', dayOffset: 1, startHour: 14, endHour: 15, attendees: 6, status: 'approved' as const },
    { roomIndex: 3, userIndex: 2, title: '代码审查', dayOffset: 7, startHour: 10, endHour: 12, attendees: 5, status: 'pending' as const },
    { roomIndex: 4, userIndex: 0, title: '一对一沟通', dayOffset: 2, startHour: 11, endHour: 11.5, attendees: 2, status: 'approved' as const },
    { roomIndex: 4, userIndex: 3, title: '面试', dayOffset: 8, startHour: 14, endHour: 15, attendees: 3, status: 'pending' as const },
    { roomIndex: 0, userIndex: 4, title: '战略规划会', dayOffset: 9, startHour: 9, endHour: 12, attendees: 25, status: 'pending' as const },
    { roomIndex: 2, userIndex: 1, title: '客户会议', dayOffset: 10, startHour: 14, endHour: 16, attendees: 10, status: 'pending' as const },
  ];

  mockData.forEach((data) => {
    const baseMonday = data.dayOffset < 7 ? thisMonday : nextMonday;
    const actualDayOffset = data.dayOffset < 7 ? data.dayOffset : data.dayOffset - 7;

    const bookingDate = new Date(baseMonday);
    bookingDate.setDate(bookingDate.getDate() + actualDayOffset);

    const startMinutes = Math.floor(data.startHour * 60);
    const endMinutes = Math.floor(data.endHour * 60);

    const startTime = new Date(bookingDate);
    startTime.setHours(Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);

    const endTime = new Date(bookingDate);
    endTime.setHours(Math.floor(endMinutes / 60), endMinutes % 60, 0, 0);

    const createdAt = new Date(today);
    createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 3));

    bookings.push({
      id: generateId(),
      roomId: rooms[data.roomIndex].id,
      userId: users[data.userIndex].id,
      title: data.title,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      attendees: data.attendees,
      needsProjector: rooms[data.roomIndex].hasProjector && Math.random() > 0.3,
      needsWhiteboard: true,
      needsVideoConf: rooms[data.roomIndex].hasVideoConf && Math.random() > 0.5,
      status: data.status,
      isRecurring: false,
      recurringGroupId: null,
      checkedIn: false,
      noShowRecorded: false,
      createdAt: createdAt.toISOString(),
    });
  });

  return bookings;
}
