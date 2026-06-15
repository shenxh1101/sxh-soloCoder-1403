// 格式化日期为 YYYY-MM-DD
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 格式化时间为 HH:mm
export function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// 格式化日期时间为 YYYY-MM-DD HH:mm
export function formatDateTime(date: Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

// 将日期字符串和时间字符串解析为 Date 对象
export function parseDateTime(dateStr: string, timeStr: string): Date {
  return new Date(`${dateStr}T${timeStr}:00`);
}

// 返回 08:00 到 20:00 每30分钟的时间数组
export function getTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 8; hour <= 20; hour++) {
    if (hour === 20) {
      slots.push('20:00');
    } else {
      slots.push(`${String(hour).padStart(2, '0')}:00`);
      slots.push(`${String(hour).padStart(2, '0')}:30`);
    }
  }
  return slots;
}

// 返回给定日期所在周的7天（周一到周日）
export function getWeekDates(date: Date): Date[] {
  const result: Date[] = [];
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  for (let i = 0; i < 7; i++) {
    const temp = new Date(d);
    temp.setDate(d.getDate() + i);
    result.push(temp);
  }
  return result;
}

// 在给定日期上添加指定周数
export function addWeeks(date: Date, weeks: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + weeks * 7);
  return result;
}

// 判断两个日期是否为同一天
export function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// 将时间字符串转换为从午夜开始的分钟数，如 "09:30" 返回 570
export function getMinutesSinceMidnight(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// 计算两个分钟时间点之间的时长（分钟数）
export function minutesToDuration(startMin: number, endMin: number): number {
  return endMin - startMin;
}

// 判断给定日期字符串是否为今天
export function isToday(dateStr: string): boolean {
  const today = new Date();
  const target = new Date(dateStr);
  return isSameDay(today, target);
}
