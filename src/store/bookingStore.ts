import { create } from 'zustand';
import type { User, Room, Booking, BookingFormData, CalendarView } from '../types';
import { rooms as initialRooms, users as initialUsers, generateMockBookings } from '../data/initialData';

const STORAGE_KEY = 'meeting_booking_state';

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

interface BookingState {
  currentUser: User | null;
  users: User[];
  rooms: Room[];
  bookings: Booking[];
  selectedDate: Date;
  calendarView: CalendarView;

  setCurrentUser: (userId: string) => void;
  logout: () => void;
  setSelectedDate: (date: Date) => void;
  setCalendarView: (view: CalendarView) => void;
  createBooking: (data: BookingFormData) => Booking | null;
  approveBooking: (bookingId: string) => void;
  rejectBooking: (bookingId: string) => void;
  batchApprove: (bookingIds: string[]) => void;
  batchReject: (bookingIds: string[]) => void;
  checkIn: (bookingId: string) => void;
  processNoShows: () => void;
  isUserRestricted: () => boolean;
}

function loadFromStorage(): Partial<BookingState> | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...parsed,
        selectedDate: new Date(parsed.selectedDate),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function saveToStorage(state: BookingState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    console.error('Failed to save state to localStorage');
  }
}

export const useBookingStore = create<BookingState>((set, get) => {
  const stored = loadFromStorage();
  const mockBookings = stored ? [] : generateMockBookings(initialRooms, initialUsers);

  return {
    currentUser: stored?.currentUser ?? null,
    users: stored?.users ?? initialUsers,
    rooms: stored?.rooms ?? initialRooms,
    bookings: stored?.bookings ?? mockBookings,
    selectedDate: stored?.selectedDate ?? new Date(),
    calendarView: stored?.calendarView ?? 'week',

    setCurrentUser: (userId: string) => {
      const user = get().users.find((u) => u.id === userId) ?? null;
      set((state) => {
        const newState = { ...state, currentUser: user };
        saveToStorage(newState);
        return newState;
      });
    },

    logout: () => {
      set((state) => {
        const newState = { ...state, currentUser: null };
        saveToStorage(newState);
        return newState;
      });
    },

    setSelectedDate: (date: Date) => {
      set((state) => {
        const newState = { ...state, selectedDate: date };
        saveToStorage(newState);
        return newState;
      });
    },

    setCalendarView: (view: CalendarView) => {
      set((state) => {
        const newState = { ...state, calendarView: view };
        saveToStorage(newState);
        return newState;
      });
    },

    createBooking: (data: BookingFormData): Booking | null => {
      const { currentUser, bookings, rooms } = get();
      if (!currentUser) return null;

      const room = rooms.find((r) => r.id === data.roomId);
      if (!room) return null;

      if (data.attendees > room.capacity) return null;

      const recurringGroupId = data.isRecurring ? generateId() : null;
      const weeks = data.isRecurring ? Math.min(data.recurringWeeks, 8) : 1;
      const createdBookings: Booking[] = [];

      for (let week = 0; week < weeks; week++) {
        const bookingDate = new Date(data.date);
        bookingDate.setDate(bookingDate.getDate() + week * 7);

        const startParts = data.startTime.split(':');
        const endParts = data.endTime.split(':');

        const startTime = new Date(bookingDate);
        startTime.setHours(parseInt(startParts[0]), parseInt(startParts[1]), 0, 0);

        const endTime = new Date(bookingDate);
        endTime.setHours(parseInt(endParts[0]), parseInt(endParts[1]), 0, 0);

        const hasConflict = bookings.some((b) => {
          if (b.status === 'rejected') return false;
          if (b.roomId !== data.roomId) return false;
          const bStart = new Date(b.startTime).getTime();
          const bEnd = new Date(b.endTime).getTime();
          const s = startTime.getTime();
          const e = endTime.getTime();
          return s < bEnd && e > bStart;
        });

        if (hasConflict && week === 0) {
          return null;
        }
        if (hasConflict) {
          continue;
        }

        createdBookings.push({
          id: generateId(),
          roomId: data.roomId,
          userId: currentUser.id,
          title: data.title,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          attendees: data.attendees,
          needsProjector: data.needsProjector,
          needsWhiteboard: data.needsWhiteboard,
          needsVideoConf: data.needsVideoConf,
          status: currentUser.role === 'manager' ? 'approved' : 'pending',
          isRecurring: data.isRecurring,
          recurringGroupId,
          checkedIn: false,
          noShowRecorded: false,
          createdAt: new Date().toISOString(),
        });
      }

      if (createdBookings.length === 0) return null;

      set((state) => {
        const newState = { ...state, bookings: [...state.bookings, ...createdBookings] };
        saveToStorage(newState);
        return newState;
      });

      return createdBookings[0];
    },

    approveBooking: (bookingId: string) => {
      set((state) => {
        const newBookings = state.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'approved' as const } : b
        );
        const newState = { ...state, bookings: newBookings };
        saveToStorage(newState);
        return newState;
      });
    },

    rejectBooking: (bookingId: string) => {
      set((state) => {
        const newBookings = state.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'rejected' as const } : b
        );
        const newState = { ...state, bookings: newBookings };
        saveToStorage(newState);
        return newState;
      });
    },

    batchApprove: (bookingIds: string[]) => {
      set((state) => {
        const newBookings = state.bookings.map((b) =>
          bookingIds.includes(b.id) ? { ...b, status: 'approved' as const } : b
        );
        const newState = { ...state, bookings: newBookings };
        saveToStorage(newState);
        return newState;
      });
    },

    batchReject: (bookingIds: string[]) => {
      set((state) => {
        const newBookings = state.bookings.map((b) =>
          bookingIds.includes(b.id) ? { ...b, status: 'rejected' as const } : b
        );
        const newState = { ...state, bookings: newBookings };
        saveToStorage(newState);
        return newState;
      });
    },

    checkIn: (bookingId: string) => {
      set((state) => {
        const booking = state.bookings.find((b) => b.id === bookingId);
        if (!booking) return state;

        const newUsers = state.users.map((u) =>
          u.id === booking.userId ? { ...u, consecutiveNoShows: 0 } : u
        );

        const newBookings = state.bookings.map((b) =>
          b.id === bookingId ? { ...b, checkedIn: true } : b
        );

        const newCurrentUser =
          state.currentUser && state.currentUser.id === booking.userId
            ? { ...state.currentUser, consecutiveNoShows: 0 }
            : state.currentUser;

        const newState = { ...state, users: newUsers, bookings: newBookings, currentUser: newCurrentUser };
        saveToStorage(newState);
        return newState;
      });
    },

    processNoShows: () => {
      const now = new Date();
      set((state) => {
        const noShowBookings: Booking[] = [];
        const newBookings = state.bookings.map((b) => {
          if (b.status !== 'approved') return b;
          if (b.checkedIn || b.noShowRecorded) return b;

          const endTime = new Date(b.endTime);
          if (now > endTime) {
            noShowBookings.push(b);
            return { ...b, noShowRecorded: true };
          }
          return b;
        });

        const userNoShowCount = new Map<string, number>();
        noShowBookings.forEach((b) => {
          userNoShowCount.set(b.userId, (userNoShowCount.get(b.userId) ?? 0) + 1);
        });

        const newUsers = state.users.map((u) => {
          const additionalNoShows = userNoShowCount.get(u.id) ?? 0;
          if (additionalNoShows === 0) return u;

          const newConsecutive = u.consecutiveNoShows + additionalNoShows;
          let restrictedUntil = u.restrictedUntil;

          if (newConsecutive >= 3) {
            const restrictDate = new Date(now);
            restrictDate.setDate(restrictDate.getDate() + 7);
            restrictedUntil = restrictDate.toISOString();
          }

          return {
            ...u,
            consecutiveNoShows: newConsecutive,
            restrictedUntil,
          };
        });

        const newCurrentUser = state.currentUser
          ? newUsers.find((u) => u.id === state.currentUser!.id) ?? state.currentUser
          : state.currentUser;

        const newState = { ...state, users: newUsers, bookings: newBookings, currentUser: newCurrentUser };
        saveToStorage(newState);
        return newState;
      });
    },

    isUserRestricted: () => {
      const { currentUser } = get();
      if (!currentUser) return false;
      if (!currentUser.restrictedUntil) return false;
      return new Date(currentUser.restrictedUntil) > new Date();
    },
  };
});
