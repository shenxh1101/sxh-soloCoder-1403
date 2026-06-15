import type { BookingStatus } from '@/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: BookingStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    pending: {
      bg: 'rgba(251, 191, 36, 0.2)',
      color: '#d97706',
      label: '待审批',
    },
    approved: {
      bg: 'rgba(45, 212, 191, 0.2)',
      color: '#0d9488',
      label: '已批准',
    },
    rejected: {
      bg: 'rgba(248, 113, 113, 0.2)',
      color: '#dc2626',
      label: '已拒绝',
    },
  };

  const { bg, color, label } = config[status];

  return (
    <span
      className={cn(
        'rounded-full px-3 py-1 text-xs font-medium inline-block'
      )}
      style={{ backgroundColor: bg, color }}
    >
      {label}
    </span>
  );
}
