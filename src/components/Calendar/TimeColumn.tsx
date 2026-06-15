import { getTimeSlots } from '../../utils/dateUtils';

export default function TimeColumn() {
  const slots = getTimeSlots();

  return (
    <div className="w-[72px] flex-shrink-0 bg-white border-r border-gray-200">
      {slots.map((time) => {
        const isHalfHour = time.endsWith(':30');
        return (
          <div
            key={time}
            style={{ height: '48px' }}
            className="pr-3 text-right"
          >
            <span
              className={`text-xs -mt-2 inline-block ${
                isHalfHour ? 'text-gray-400 font-normal' : 'text-gray-700 font-semibold'
              }`}
            >
              {time}
            </span>
          </div>
        );
      })}
    </div>
  );
}
