'use client';

import { CalendarClock, Clock, Loader2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  formatScheduledDateTime,
  getMinLocalDateTimeInputValue,
  parseFutureScheduleIso,
  toLocalDateTimeInputValue,
} from './schedule-utils';

type ScheduleActionBarProps = {
  backHref: string;
  currentStatus?: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
  currentScheduledAt?: string | null;
  isEditMode?: boolean;
  isBusy: boolean;
  activeAction?: 'draft' | 'schedule' | 'publish' | 'cancel-schedule' | null;
  onSaveDraft: () => void;
  onSchedule: (scheduledIso: string) => void;
  onCancelSchedule?: () => void;
  onPublishNow: () => void;
};

export function ScheduleActionBar({
  backHref,
  currentStatus,
  currentScheduledAt,
  isEditMode = false,
  isBusy,
  activeAction = null,
  onSaveDraft,
  onSchedule,
  onCancelSchedule,
  onPublishNow,
}: ScheduleActionBarProps) {
  const isScheduled = currentStatus === 'SCHEDULED';
  const [showSchedulePicker, setShowSchedulePicker] = useState(isScheduled);
  const [scheduleInput, setScheduleInput] = useState(() =>
    toLocalDateTimeInputValue(currentScheduledAt)
  );

  const handleConfirmSchedule = () => {
    const { iso, error } = parseFutureScheduleIso(scheduleInput);
    if (!iso) {
      toast.error(error ?? 'Please select a future date and time.');
      return;
    }
    onSchedule(iso);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-5">
      {isScheduled && currentScheduledAt && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c7d2fe] bg-[#eef2ff] px-3.5 py-2.5 text-xs text-[#3730a3]">
          <span className="flex items-center gap-2 font-manrope font-semibold">
            <Clock className="size-4 shrink-0" />
            Scheduled for {formatScheduledDateTime(currentScheduledAt)} (hidden from public until
            then)
          </span>
          {onCancelSchedule && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancelSchedule}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#a5b4fc] bg-white px-3 py-1 font-nunito text-xs font-semibold text-[#3730a3] hover:bg-[#e0e7ff] disabled:opacity-60"
            >
              {activeAction === 'cancel-schedule' ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <XCircle className="size-3" />
              )}
              Cancel Schedule
            </button>
          )}
        </div>
      )}

      {showSchedulePicker && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#dceeee] bg-[#f7fbfa] p-3.5 sm:flex-row sm:items-end sm:justify-between">
          <label className="block flex-1">
            <span className="font-manrope text-xs font-semibold text-[#174a4d]">
              {isScheduled ? 'Reschedule Date & Time' : 'Schedule Publication Date & Time'}
            </span>
            <input
              type="datetime-local"
              value={scheduleInput}
              min={getMinLocalDateTimeInputValue()}
              onChange={(e) => setScheduleInput(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-[#cbd5d1] bg-white px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e]"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleConfirmSchedule}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#3730a3] px-5 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#2c2585] disabled:opacity-60"
            >
              {activeAction === 'schedule' ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CalendarClock className="size-4" />
              )}
              {isScheduled ? 'Update Schedule' : 'Confirm Schedule'}
            </button>
            {!isScheduled && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setShowSchedulePicker(false)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-[#dce4e2] bg-white px-4 font-nunito text-xs font-semibold text-[#515b60] hover:bg-[#f4f8f6]"
              >
                Close
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={backHref}
          className="inline-flex h-10 items-center justify-center rounded-full border border-[#dce4e2] bg-white px-5 font-nunito text-sm font-semibold text-[#515b60] hover:bg-[#f4f8f6]"
        >
          Cancel
        </Link>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isBusy}
            onClick={onSaveDraft}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#accbcb] bg-white px-5 font-nunito text-sm font-semibold text-[#174a4d] transition-colors hover:bg-[#edf6f2] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {activeAction === 'draft' && <Loader2 className="size-4 animate-spin" />}
            Save as Draft
          </button>

          {!showSchedulePicker && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setShowSchedulePicker(true)}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#c7d2fe] bg-[#eef2ff] px-5 font-nunito text-sm font-semibold text-[#3730a3] transition-colors hover:bg-[#e0e7ff] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CalendarClock className="size-4" />
              Schedule
            </button>
          )}

          <button
            type="button"
            disabled={isBusy}
            onClick={onPublishNow}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#2f7d7e] px-6 font-nunito text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#174a4d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {activeAction === 'publish' && <Loader2 className="size-4 animate-spin" />}
            {isEditMode && currentStatus === 'PUBLISHED' ? 'Save Changes' : 'Publish Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
