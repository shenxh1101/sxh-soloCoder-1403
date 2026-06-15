import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import CalendarToolbar from '@/components/Calendar/CalendarToolbar';
import DayView from '@/components/Calendar/DayView';
import WeekView from '@/components/Calendar/WeekView';
import BookingModal from '@/components/BookingModal';
import { useBookingStore } from '@/store/bookingStore';
import { formatDate } from '@/utils/dateUtils';
import type { Booking } from '@/types';

export default function CalendarPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [initialRoomId, setInitialRoomId] = useState<string | undefined>();
  const [initialDate, setInitialDate] = useState<string | undefined>();
  const [initialTime, setInitialTime] = useState<string | undefined>();
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const { currentUser, processNoShows, selectedDate, calendarView, setSelectedDate, setCalendarView } = useBookingStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    processNoShows();
  }, [processNoShows]);

  const handleNewBooking = () => {
    setInitialRoomId(undefined);
    setInitialDate(formatDate(selectedDate));
    setInitialTime(undefined);
    setModalOpen(true);
  };

  const handleSlotClickDay = (roomId: string, time: string) => {
    setInitialRoomId(roomId);
    setInitialDate(formatDate(selectedDate));
    setInitialTime(time);
    setModalOpen(true);
  };

  const handleSlotClickWeek = (roomId: string, date: string, time: string) => {
    setInitialRoomId(roomId);
    setInitialDate(date);
    setInitialTime(time);
    setModalOpen(true);
  };

  const handleBookingClick = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const handlePrev = () => {
    const newDate = new Date(selectedDate);
    if (calendarView === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    setSelectedDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(selectedDate);
    if (calendarView === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setSelectedDate(newDate);
  };

  const handleToday = () => {
    setSelectedDate(new Date());
  };

  if (!currentUser) return null;

  return (
    <Layout>
      <div className="max-w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">会议室日历</h1>
          <button
            onClick={handleNewBooking}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm shadow-sm"
          >
            + 新建预订
          </button>
        </div>
        <CalendarToolbar
          view={calendarView}
          date={selectedDate}
          onViewChange={setCalendarView}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
        />
        {calendarView === 'day' ? (
          <DayView
            date={selectedDate}
            onSlotClick={handleSlotClickDay}
            onBookingClick={handleBookingClick}
          />
        ) : (
          <WeekView
            date={selectedDate}
            onSlotClick={handleSlotClickWeek}
            onBookingClick={handleBookingClick}
          />
        )}
      </div>
      <BookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialRoomId={initialRoomId}
        initialDate={initialDate}
        initialTime={initialTime}
      />
      {selectedBooking && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-xl shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{selectedBooking.title}</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <p><span className="text-gray-500">会议室：</span>{useBookingStore.getState().rooms.find(r => r.id === selectedBooking.roomId)?.name}</p>
              <p><span className="text-gray-500">时间：</span>{new Date(selectedBooking.startTime).toLocaleString('zh-CN')} - {new Date(selectedBooking.endTime).toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'})}</p>
              <p><span className="text-gray-500">预订人：</span>{useBookingStore.getState().users.find(u => u.id === selectedBooking.userId)?.name}</p>
              <p><span className="text-gray-500">参会人数：</span>{selectedBooking.attendees} 人</p>
              <p><span className="text-gray-500">设备：</span>{[selectedBooking.needsProjector && '投影仪', selectedBooking.needsWhiteboard && '白板', selectedBooking.needsVideoConf && '视频会议'].filter(Boolean).join('、') || '无'}</p>
              <p><span className="text-gray-500">状态：</span>{selectedBooking.status === 'approved' ? '已批准' : selectedBooking.status === 'pending' ? '待审批' : '已拒绝'}</p>
              {selectedBooking.isRecurring && <p><span className="text-gray-500">周期：</span>每周重复</p>}
              {selectedBooking.checkedIn && <p className="text-green-600">✓ 已签到</p>}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
