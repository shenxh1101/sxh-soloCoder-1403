import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Users,
  Monitor,
  PenTool,
  Video,
  Calendar,
  MapPin,
  Download,
  CheckCircle2,
} from 'lucide-react';
import Layout from '@/components/Layout';
import Empty from '@/components/Empty';
import { useBookingStore } from '@/store/bookingStore';
import { canCheckIn } from '@/utils/checkInUtils';
import { formatDateTime } from '@/utils/dateUtils';
import { generateICalContent, downloadICS } from '@/utils/exportUtils';
import type { Booking } from '@/types';

export default function MyBookingsPage() {
  const {
    currentUser,
    bookings,
    rooms,
    users,
    checkIn,
    isUserRestricted,
    processNoShows,
  } = useBookingStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    processNoShows();
  }, [processNoShows]);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return bookings
      .filter((b) => b.userId === currentUser.id)
      .sort(
        (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
      );
  }, [bookings, currentUser]);

  const restricted = isUserRestricted();

  const getStatusLabel = (status: Booking['status']) => {
    switch (status) {
      case 'approved':
        return '已批准';
      case 'pending':
        return '待审批';
      case 'rejected':
        return '已拒绝';
    }
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
    }
  };

  const getRoom = (roomId: string) => rooms.find((r) => r.id === roomId);

  const handleCheckIn = (bookingId: string) => {
    checkIn(bookingId);
  };

  const handleExportICS = (booking: Booking) => {
    const room = getRoom(booking.roomId);
    const user = users.find((u) => u.id === booking.userId);
    if (!room || !user) return;
    const content = generateICalContent(booking, room, user);
    downloadICS(content, `${booking.title}.ics`);
  };

  if (!currentUser) return null;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">我的预订</h1>

        {restricted && currentUser.restrictedUntil && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
            <AlertTriangle size={22} className="text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-800">预订功能已被限制</p>
              <p className="text-sm text-red-600 mt-1">
                由于您连续 {currentUser.consecutiveNoShows} 次未签到，预订功能已被限制。
                <br />
                限制将在 {new Date(currentUser.restrictedUntil).toLocaleDateString('zh-CN')} 后解除。
              </p>
            </div>
          </div>
        )}

        {myBookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
            <Empty />
            <p className="text-center text-gray-500 mt-4">暂无预订记录</p>
          </div>
        ) : (
          <div className="space-y-4">
            {myBookings.map((booking) => {
              const room = getRoom(booking.roomId);
              const canCheckInNow = booking.status === 'approved' && canCheckIn(booking.startTime) && !booking.checkedIn;
              const equipmentTags = [];
              if (booking.needsProjector) equipmentTags.push('投影仪');
              if (booking.needsWhiteboard) equipmentTags.push('白板');
              if (booking.needsVideoConf) equipmentTags.push('视频会议');

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(
                            booking.status
                          )}`}
                        >
                          {getStatusLabel(booking.status)}
                        </span>
                        {booking.checkedIn && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-teal-100 text-teal-700 rounded-md text-xs font-medium">
                            <CheckCircle2 size={12} />
                            已签到
                          </span>
                        )}
                        {booking.noShowRecorded && (
                          <span className="inline-flex px-2.5 py-1 bg-red-100 text-red-700 rounded-md text-xs font-medium">
                            未到
                          </span>
                        )}
                        {booking.isRecurring && (
                          <span className="inline-flex px-2.5 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-medium">
                            周期
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        {booking.title}
                      </h3>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar size={16} className="text-gray-400 shrink-0" />
                          <span>{formatDateTime(new Date(booking.startTime))} - {formatDateTime(new Date(booking.endTime)).split(' ')[1]}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin size={16} className="text-gray-400 shrink-0" />
                          <span>{room?.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users size={16} className="text-gray-400 shrink-0" />
                          <span>{booking.attendees} 人</span>
                        </div>
                        {equipmentTags.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {booking.needsProjector && (
                              <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                                <Monitor size={14} />
                                投影仪
                              </span>
                            )}
                            {booking.needsWhiteboard && (
                              <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                                <PenTool size={14} />
                                白板
                              </span>
                            )}
                            {booking.needsVideoConf && (
                              <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                                <Video size={14} />
                                视频会议
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() => handleExportICS(booking)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Download size={16} />
                        导出ICS
                      </button>
                      {canCheckInNow && (
                        <button
                          onClick={() => handleCheckIn(booking.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                        >
                          <CheckCircle2 size={16} />
                          签到
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
