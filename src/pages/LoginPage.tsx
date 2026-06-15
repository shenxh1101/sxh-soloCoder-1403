import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { useBookingStore } from '@/store/bookingStore';
import type { User } from '@/types';

export default function LoginPage() {
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const { users, setCurrentUser, currentUser, processNoShows } = useBookingStore();
  const navigate = useNavigate();

  useEffect(() => {
    processNoShows();
  }, [processNoShows]);

  useEffect(() => {
    if (currentUser) {
      navigate('/calendar');
    }
  }, [currentUser, navigate]);

  const handleLogin = () => {
    if (!selectedUserId) return;
    setCurrentUser(selectedUserId);
    navigate('/calendar');
  };

  const getRoleLabel = (role: User['role']) => {
    return role === 'manager' ? '经理' : '员工';
  };

  const getRoleColor = (role: User['role']) => {
    return role === 'manager'
      ? 'bg-purple-100 text-purple-700'
      : 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="min-h-screen bg-primary-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-slide-up">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
            <CalendarDays size={32} className="text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-primary-600 text-center">
            会议室预订系统
          </h1>
          <p className="text-gray-500 mt-2 text-center">请选择您的身份登录</p>
        </div>

        <div className="space-y-6">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择用户
            </label>
            <div className="relative">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors bg-white appearance-none cursor-pointer"
              >
                <option value="" disabled>
                  请选择用户...
                </option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>
            {selectedUserId && (
              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-medium ${getRoleColor(
                    users.find((u) => u.id === selectedUserId)?.role || 'employee'
                  )}`}
                >
                  {getRoleLabel(users.find((u) => u.id === selectedUserId)?.role || 'employee')}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleLogin}
            disabled={!selectedUserId}
            className="w-full py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            登录
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">
            演示系统 - 选择任意用户即可登录体验
          </p>
        </div>
      </div>
    </div>
  );
}
