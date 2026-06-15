import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Inbox } from 'lucide-react';
import Layout from '@/components/Layout';
import { useBookingStore } from '@/store/bookingStore';
import { formatDateTime } from '@/utils/dateUtils';
import type { Booking } from '@/types';

export default function ApprovalsPage() {
  const {
    currentUser,
    bookings,
    rooms,
    users,
    approveBooking,
    rejectBooking,
    batchApprove,
    batchReject,
  } = useBookingStore();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    } else if (currentUser.role !== 'manager') {
      navigate('/calendar');
    }
  }, [currentUser, navigate]);

  const pendingBookings = useMemo(() => {
    return bookings
      .filter((b) => b.status === 'pending')
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [bookings]);

  const allSelected =
    pendingBookings.length > 0 && selectedIds.size === pendingBookings.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingBookings.map((b) => b.id)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleApprove = (id: string) => {
    approveBooking(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleReject = (id: string) => {
    rejectBooking(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleBatchApprove = () => {
    if (selectedIds.size === 0) return;
    batchApprove(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const handleBatchReject = () => {
    if (selectedIds.size === 0) return;
    batchReject(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const getRoom = (roomId: string) => rooms.find((r) => r.id === roomId);
  const getUser = (userId: string) => users.find((u) => u.id === userId);

  if (!currentUser || currentUser.role !== 'manager') return null;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">审批列表</h1>

        {pendingBookings.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">
                  全选（已选 {selectedIds.size}/{pendingBookings.length}）
                </span>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBatchApprove}
                disabled={selectedIds.size === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check size={16} />
                批量批准
              </button>
              <button
                onClick={handleBatchReject}
                disabled={selectedIds.size === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={16} />
                批量拒绝
              </button>
            </div>
          </div>
        )}

        {pendingBookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Inbox size={36} className="text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg font-medium">暂无待审批的预订</p>
            <p className="text-gray-400 text-sm mt-1">所有预订申请都已处理完毕</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                      <span className="sr-only">选择</span>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      会议主题
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      申请人
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      会议室
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      时间
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      参会人数
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      提交时间
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pendingBookings.map((booking: Booking) => {
                    const room = getRoom(booking.roomId);
                    const user = getUser(booking.userId);
                    return (
                      <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(booking.id)}
                            onChange={() => toggleSelect(booking.id)}
                            className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-medium text-gray-900">{booking.title}</span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{user?.name}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{room?.name}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {formatDateTime(new Date(booking.startTime))}
                          <br />
                          <span className="text-gray-400">
                            至 {formatDateTime(new Date(booking.endTime)).split(' ')[1]}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{booking.attendees} 人</td>
                        <td className="px-4 py-4 text-sm text-gray-500">
                          {formatDateTime(new Date(booking.createdAt))}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleApprove(booking.id)}
                              className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                              title="批准"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => handleReject(booking.id)}
                              className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                              title="拒绝"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
