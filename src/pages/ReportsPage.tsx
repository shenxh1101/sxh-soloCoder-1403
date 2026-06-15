import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Users } from 'lucide-react';
import Layout from '@/components/Layout';
import { useBookingStore } from '@/store/bookingStore';
import { calculateWeeklyUtilization, getRecentWeeks } from '@/utils/reportUtils';
import { exportToCSV } from '@/utils/exportUtils';
import { formatDate } from '@/utils/dateUtils';
import type { WeeklyUtilization } from '@/types';

const BAR_COLORS = [
  'bg-primary-500',
  'bg-success',
  'bg-warning',
  'bg-purple-500',
  'bg-pink-500',
];

export default function ReportsPage() {
  const { currentUser, bookings, rooms } = useBookingStore();
  const navigate = useNavigate();
  const recentWeeks = useMemo(() => getRecentWeeks(4), []);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(3);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    } else if (currentUser.role !== 'manager') {
      navigate('/calendar');
    }
  }, [currentUser, navigate]);

  const selectedWeek = recentWeeks[selectedWeekIndex];

  const utilizationData: WeeklyUtilization[] = useMemo(() => {
    if (!selectedWeek) return [];
    return calculateWeeklyUtilization(bookings, rooms, selectedWeek.start);
  }, [bookings, rooms, selectedWeek]);

  const handleExportCSV = () => {
    exportToCSV(utilizationData);
  };

  const getBarColor = (percent: number): string => {
    if (percent >= 80) return 'bg-green-500';
    if (percent >= 50) return 'bg-primary-500';
    if (percent >= 30) return 'bg-warning';
    return 'bg-gray-400';
  };

  if (!currentUser || currentUser.role !== 'manager') return null;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">会议室利用率报告</h1>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            <Download size={18} />
            导出CSV
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择周
          </label>
          <select
            value={selectedWeekIndex}
            onChange={(e) => setSelectedWeekIndex(parseInt(e.target.value))}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors bg-white"
          >
            {recentWeeks.map((week, idx) => (
              <option key={idx} value={idx}>
                {formatDate(week.start)} ~ {formatDate(week.end)}
                {idx === recentWeeks.length - 1 ? '（本周）' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {utilizationData.map((data, idx) => (
            <div
              key={data.roomId}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {data.roomName}
                  </h3>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-xs">
                      <Users size={12} />
                      {rooms.find((r) => r.id === data.roomId)?.capacity}人
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-gray-900">
                    {data.utilizationPercent}
                  </span>
                  <span className="text-gray-500">%</span>
                </div>
              </div>

              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                  style={{ width: `${Math.min(100, data.utilizationPercent)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  已用 <span className="font-medium text-gray-700">{data.bookedHours}</span> 小时
                </span>
                <span className="text-gray-500">
                  总 <span className="font-medium text-gray-700">{data.totalHours}</span> 小时
                </span>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${getBarColor(data.utilizationPercent)}`} />
                  <span className="text-xs text-gray-500">
                    {data.utilizationPercent >= 80
                      ? '利用率高'
                      : data.utilizationPercent >= 50
                      ? '利用率正常'
                      : data.utilizationPercent >= 30
                      ? '利用率偏低'
                      : '利用率较低'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
