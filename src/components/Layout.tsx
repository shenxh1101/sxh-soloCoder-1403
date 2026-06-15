import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar,
  ClipboardList,
  CheckSquare,
  BarChart3,
  LogOut,
  Menu,
  X,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBookingStore } from '@/store/bookingStore';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const currentUser = useBookingStore((state) => state.currentUser);
  const logout = useBookingStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/calendar', label: '日历', icon: Calendar },
    { to: '/my-bookings', label: '我的预订', icon: ClipboardList },
    ...(currentUser?.role === 'manager'
      ? [
          { to: '/approvals', label: '审批列表', icon: CheckSquare },
          { to: '/reports', label: '利用率报告', icon: BarChart3 },
        ]
      : []),
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside
        className={cn(
          'bg-primary-600 text-white flex flex-col transition-all duration-300',
          sidebarOpen ? 'w-64' : 'w-20'
        )}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-primary-700">
          {sidebarOpen && (
            <span className="text-lg font-bold whitespace-nowrap">会议室预订</span>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-primary-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center px-4 py-3 mx-2 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-700 text-white'
                    : 'text-primary-100 hover:bg-primary-700/50 hover:text-white'
                )
              }
            >
              <item.icon size={20} className="shrink-0" />
              {sidebarOpen && <span className="ml-3 whitespace-nowrap">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-primary-700 p-4">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center shrink-0">
              <User size={20} />
            </div>
            {sidebarOpen && (
              <div className="ml-3 min-w-0">
                <p className="font-medium truncate">{currentUser?.name}</p>
                <p className="text-xs text-primary-200 truncate">
                  {currentUser?.role === 'manager' ? '经理' : '员工'}
                </p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 rounded-lg text-primary-100 hover:bg-primary-700/50 hover:text-white transition-colors"
          >
            <LogOut size={20} className="shrink-0" />
            {sidebarOpen && <span className="ml-3">退出登录</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">{children}</div>
      </main>
    </div>
  );
}
