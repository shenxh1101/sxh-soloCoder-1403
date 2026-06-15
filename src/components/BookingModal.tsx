import { useState, useEffect, useMemo } from 'react';
import { X, AlertTriangle, CheckCircle, Monitor, PenTool, Video, RefreshCw } from 'lucide-react';
import { useBookingStore } from '@/store/bookingStore';
import { formatDate, getTimeSlots, parseDateTime } from '@/utils/dateUtils';
import { checkConflict, checkCapacity, checkEquipment, findAlternativeRooms } from '@/utils/conflictUtils';
import type { BookingFormData, AlternativeRoom } from '@/types';
import { cn } from '@/lib/utils';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  initialRoomId?: string;
  initialDate?: string;
  initialTime?: string;
}

export default function BookingModal({
  open,
  onClose,
  initialRoomId,
  initialDate,
  initialTime,
}: BookingModalProps) {
  const { rooms, bookings, currentUser, createBooking, isUserRestricted } = useBookingStore();

  const today = formatDate(new Date());

  const [formData, setFormData] = useState<BookingFormData>({
    roomId: initialRoomId || rooms[0]?.id || '',
    title: '',
    date: initialDate || today,
    startTime: initialTime || '09:00',
    endTime: '10:00',
    attendees: 1,
    needsProjector: false,
    needsWhiteboard: false,
    needsVideoConf: false,
    isRecurring: false,
    recurringWeeks: 8,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setFormData({
        roomId: initialRoomId || rooms[0]?.id || '',
        title: '',
        date: initialDate || today,
        startTime: initialTime || '09:00',
        endTime: '10:00',
        attendees: 1,
        needsProjector: false,
        needsWhiteboard: false,
        needsVideoConf: false,
        isRecurring: false,
        recurringWeeks: 8,
      });
      setErrors({});
    }
  }, [open, initialRoomId, initialDate, initialTime, rooms, today]);

  const timeSlots = getTimeSlots();
  const startTimeSlots = timeSlots.filter((t) => t !== '20:00');
  const endTimeSlots = useMemo(() => {
    const startIdx = timeSlots.indexOf(formData.startTime);
    return timeSlots.filter((_, idx) => idx > startIdx);
  }, [formData.startTime, timeSlots]);

  useEffect(() => {
    const startIdx = timeSlots.indexOf(formData.startTime);
    const endIdx = timeSlots.indexOf(formData.endTime);
    if (endIdx <= startIdx && endTimeSlots.length > 0) {
      setFormData((prev) => ({ ...prev, endTime: endTimeSlots[0] }));
    }
  }, [formData.startTime, endTimeSlots, timeSlots, formData.endTime]);

  const selectedRoom = rooms.find((r) => r.id === formData.roomId);

  const conflictInfo = useMemo(() => {
    if (!formData.roomId || !formData.date || !formData.startTime || !formData.endTime) {
      return null;
    }
    const start = parseDateTime(formData.date, formData.startTime);
    const end = parseDateTime(formData.date, formData.endTime);
    const conflicts = checkConflict(bookings, formData.roomId, start, end);
    const capacityOk = selectedRoom ? checkCapacity(selectedRoom, formData.attendees) : true;
    const equipment = selectedRoom
      ? checkEquipment(
          selectedRoom,
          formData.needsProjector,
          formData.needsWhiteboard,
          formData.needsVideoConf
        )
      : { ok: true, missing: [] };

    return {
      hasConflict: conflicts.length > 0 || !capacityOk || !equipment.ok,
      conflictBookings: conflicts,
      capacityOk,
      equipmentOk: equipment.ok,
      missingEquipment: equipment.missing,
    };
  }, [formData, bookings, selectedRoom]);

  const alternativeRooms: AlternativeRoom[] = useMemo(() => {
    if (!formData.date || !formData.startTime || !formData.endTime) return [];
    const start = parseDateTime(formData.date, formData.startTime);
    const end = parseDateTime(formData.date, formData.endTime);
    return findAlternativeRooms(
      rooms,
      bookings,
      start,
      end,
      formData.attendees,
      formData.needsProjector,
      formData.needsWhiteboard,
      formData.needsVideoConf,
      formData.roomId
    ).filter((a) => a.available);
  }, [formData, rooms, bookings]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = '请输入会议主题';
    if (!formData.roomId) newErrors.roomId = '请选择会议室';
    if (!formData.date) newErrors.date = '请选择日期';
    if (!formData.startTime) newErrors.startTime = '请选择开始时间';
    if (!formData.endTime) newErrors.endTime = '请选择结束时间';
    if (formData.attendees < 1) newErrors.attendees = '参会人数至少1人';
    if (selectedRoom && formData.attendees > selectedRoom.capacity) {
      newErrors.attendees = `参会人数不能超过会议室容量(${selectedRoom.capacity}人)`;
    }
    if (formData.isRecurring && (formData.recurringWeeks < 1 || formData.recurringWeeks > 8)) {
      newErrors.recurringWeeks = '重复周数需在1-8之间';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (conflictInfo?.hasConflict) return;
    if (isUserRestricted()) return;

    const result = createBooking(formData);
    if (result) {
      onClose();
    }
  };

  const handleSelectAlternative = (roomId: string) => {
    setFormData((prev) => ({ ...prev, roomId }));
  };

  if (!open) return null;

  const restricted = isUserRestricted();

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[560px] rounded-xl shadow-2xl animate-slide-up max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{ borderRadius: '12px' }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <h3 className="text-lg font-semibold text-gray-900">预订会议室</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
          {restricted && currentUser?.restrictedUntil && (
            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">账户已被限制</p>
                <p className="text-sm text-red-600">
                  您的账户因多次未签到已被限制预订，限制将在{' '}
                  {new Date(currentUser.restrictedUntil).toLocaleDateString('zh-CN')} 后解除
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              会议室 <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.roomId}
              onChange={(e) => setFormData((prev) => ({ ...prev, roomId: e.target.value }))}
              className={cn(
                'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                errors.roomId ? 'border-red-400' : 'border-gray-300'
              )}
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}（{room.capacity}人）
                </option>
              ))}
            </select>
            {errors.roomId && (
              <p className="text-xs text-red-500 mt-1">{errors.roomId}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              会议主题 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="请输入会议主题"
              className={cn(
                'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                errors.title ? 'border-red-400' : 'border-gray-300'
              )}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              参会人数 <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              max={selectedRoom?.capacity || 100}
              value={formData.attendees}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, attendees: parseInt(e.target.value) || 0 }))
              }
              className={cn(
                'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                errors.attendees ? 'border-red-400' : 'border-gray-300'
              )}
            />
            {errors.attendees && (
              <p className="text-xs text-red-500 mt-1">{errors.attendees}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.date}
                min={today}
                onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                className={cn(
                  'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                  errors.date ? 'border-red-400' : 'border-gray-300'
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                开始时间 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.startTime}
                onChange={(e) => setFormData((prev) => ({ ...prev, startTime: e.target.value }))}
                className={cn(
                  'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                  errors.startTime ? 'border-red-400' : 'border-gray-300'
                )}
              >
                {startTimeSlots.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                结束时间 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.endTime}
                onChange={(e) => setFormData((prev) => ({ ...prev, endTime: e.target.value }))}
                className={cn(
                  'w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                  errors.endTime ? 'border-red-400' : 'border-gray-300'
                )}
              >
                {endTimeSlots.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">设备需求</label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.needsProjector}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, needsProjector: e.target.checked }))
                  }
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <Monitor size={16} className="text-gray-500" />
                <span className="text-sm text-gray-700">投影仪</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.needsWhiteboard}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, needsWhiteboard: e.target.checked }))
                  }
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <PenTool size={16} className="text-gray-500" />
                <span className="text-sm text-gray-700">白板</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.needsVideoConf}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, needsVideoConf: e.target.checked }))
                  }
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <Video size={16} className="text-gray-500" />
                <span className="text-sm text-gray-700">视频会议</span>
              </label>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <label className="flex items-center gap-2 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={formData.isRecurring}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, isRecurring: e.target.checked }))
                }
                className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <RefreshCw size={16} className="text-gray-500" />
              <span className="text-sm text-gray-700">周期性预订</span>
            </label>
            {formData.isRecurring && (
              <div className="ml-6">
                <label className="block text-sm text-gray-600 mb-1">重复周数</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={formData.recurringWeeks}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      recurringWeeks: Math.min(8, Math.max(1, parseInt(e.target.value) || 1)),
                    }))
                  }
                  className={cn(
                    'w-32 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors',
                    errors.recurringWeeks ? 'border-red-400' : 'border-gray-300'
                  )}
                />
                {errors.recurringWeeks && (
                  <p className="text-xs text-red-500 mt-1">{errors.recurringWeeks}</p>
                )}
              </div>
            )}
          </div>

          {conflictInfo && conflictInfo.hasConflict && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
                <p className="font-medium text-red-800 text-sm">存在预订冲突</p>
              </div>
              <ul className="text-xs text-red-700 space-y-1 ml-6">
                {conflictInfo.conflictBookings.length > 0 && (
                  <li>• 该时间段已有 {conflictInfo.conflictBookings.length} 个预订</li>
                )}
                {!conflictInfo.capacityOk && (
                  <li>• 参会人数超过会议室容量</li>
                )}
                {!conflictInfo.equipmentOk && (
                  <li>• 会议室缺少设备：{conflictInfo.missingEquipment.join('、')}</li>
                )}
              </ul>
            </div>
          )}

          {alternativeRooms.length > 0 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={18} className="text-green-600 shrink-0" />
                <p className="font-medium text-green-800 text-sm">推荐可用会议室</p>
              </div>
              <div className="flex flex-wrap gap-2 ml-6">
                {alternativeRooms.map((alt) => (
                  <button
                    key={alt.room.id}
                    onClick={() => handleSelectAlternative(alt.room.id)}
                    className="px-3 py-1.5 bg-white border border-green-300 rounded-md text-sm text-green-700 hover:bg-green-50 transition-colors"
                  >
                    {alt.room.name}（{alt.room.capacity}人）
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!conflictInfo ? false : conflictInfo.hasConflict || restricted}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            提交预订
          </button>
        </div>
      </div>
    </div>
  );
}
