import type { WeeklyUtilization, Booking, Room, User } from '../types';

// 将周利用率数据导出为 CSV 文件并下载
export function exportToCSV(utilizations: WeeklyUtilization[]): void {
  const headers = [
    '会议室ID',
    '会议室名称',
    '周开始日期',
    '周结束日期',
    '总可用小时数',
    '已预订小时数',
    '利用率(%)'
  ];
  const rows = utilizations.map((u) => [
    u.roomId,
    u.roomName,
    u.weekStart,
    u.weekEnd,
    u.totalHours.toString(),
    u.bookedHours.toString(),
    u.utilizationPercent.toString()
  ]);
  const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'weekly_utilization.csv';
  link.click();
  URL.revokeObjectURL(url);
}

// 格式化日期为 ICS 格式（UTC）
function formatICalDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

// 生成单个会议的 ICS 内容
export function generateICalContent(booking: Booking, room: Room, user: User): string {
  const startDate = new Date(booking.startTime);
  const endDate = new Date(booking.endTime);
  const lines: string[] = [];
  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//Meeting Room Booking//EN');
  lines.push('BEGIN:VEVENT');
  lines.push(`UID:${booking.id}@meeting-room`);
  lines.push(`DTSTAMP:${formatICalDate(new Date())}`);
  lines.push(`DTSTART:${formatICalDate(startDate)}`);
  lines.push(`DTEND:${formatICalDate(endDate)}`);
  lines.push(`SUMMARY:${booking.title}`);
  lines.push(`LOCATION:${room.name}`);
  lines.push(`DESCRIPTION:会议室预订 - 预订人:${user.name}, 参会人数:${booking.attendees}`);
  lines.push(`ORGANIZER:CN=${user.name}`);
  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

// 生成全部会议的 ICS 内容
export function generateAllICalContent(bookings: Booking[], rooms: Room[], users: User[]): string {
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const userMap = new Map(users.map((u) => [u.id, u]));
  const lines: string[] = [];
  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//Meeting Room Booking//EN');
  for (const booking of bookings) {
    const room = roomMap.get(booking.roomId);
    const user = userMap.get(booking.userId);
    if (!room || !user) continue;
    const startDate = new Date(booking.startTime);
    const endDate = new Date(booking.endTime);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${booking.id}@meeting-room`);
    lines.push(`DTSTAMP:${formatICalDate(new Date())}`);
    lines.push(`DTSTART:${formatICalDate(startDate)}`);
    lines.push(`DTEND:${formatICalDate(endDate)}`);
    lines.push(`SUMMARY:${booking.title}`);
    lines.push(`LOCATION:${room.name}`);
    lines.push(`DESCRIPTION:会议室预订 - 预订人:${user.name}, 参会人数:${booking.attendees}`);
    lines.push(`ORGANIZER:CN=${user.name}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

// 下载 ICS 文件
export function downloadICS(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}
