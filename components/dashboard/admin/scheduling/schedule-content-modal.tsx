'use client';

import { CalendarClock, Loader2, Send, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  formatScheduledDateTime,
  getMinLocalDateTimeInputValue,
  parseFutureScheduleIso,
  toLocalDateTimeInputValue,
} from './schedule-utils';

export type ScheduleContentTarget = {
  id: string;
  title: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
  scheduledPublishAt?: string | null;
};

type ScheduleContentModalProps = {
  target: ScheduleContentTarget | null;
  itemLabel: string;
  isPending: boolean;
  onClose: () => void;
  onSchedule: (id: string, scheduledPublishAtIso: string) => void | Promise<void>;
  onCancelSchedule: (id: string) => void | Promise<void>;
  onPublishNow: (id: string) => void | Promise<void>;
};

export function ScheduleContentModal({
  target,
  itemLabel,
  isPending,
  onClose,
  onSchedule,
  onCancelSchedule,
  onPublishNow,
}: ScheduleContentModalProps) {
  const [dateTimeValue, setDateTimeValue] = useState<string>(() =>
    toLocalDateTimeInputValue(target?.scheduledPublishAt)
  );

  const isScheduled = target?.status === 'SCHEDULED';

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-md max-w-[calc(100%-2rem)] rounded-2xl p-6 text-[#263238]">
        {target ? (
          <>
            <DialogTitle className="flex items-center gap-2 font-nunito text-lg font-bold text-[#174a4d]">
              <CalendarClock className="size-5 text-[#2f7d7e]" />
              {isScheduled ? `Reschedule ${itemLabel}` : `Schedule ${itemLabel}`}
            </DialogTitle>

            <div className="space-y-4">
              <p className="font-manrope text-sm text-[#515b60]">
                <strong className="text-[#263238]">{target.title}</strong> stays hidden from
                families until the scheduled publication date and time.
              </p>

              {isScheduled && target.scheduledPublishAt && (
                <div className="rounded-xl border border-[#c7d2fe] bg-[#eef2ff] px-3.5 py-2.5 font-manrope text-xs text-[#3730a3]">
                  Currently scheduled for{' '}
                  <strong>{formatScheduledDateTime(target.scheduledPublishAt)}</strong>
                </div>
              )}

              <label className="block">
                <span className="font-manrope text-sm font-semibold text-[#263238]">
                  Publish Date &amp; Time *
                </span>
                <input
                  type="datetime-local"
                  value={dateTimeValue}
                  min={getMinLocalDateTimeInputValue()}
                  onChange={(e) => setDateTimeValue(e.target.value)}
                  className="mt-1.5 h-10.5 w-full rounded-xl border border-[#d9e1e0] bg-[#f8fbfa] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e]"
                />
              </label>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    const { iso, error } = parseFutureScheduleIso(dateTimeValue);
                    if (!iso) {
                      toast.error(error ?? 'Please choose a future date and time.');
                      return;
                    }
                    void onSchedule(target.id, iso);
                  }}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2f7d7e] px-4 font-nunito text-sm font-semibold text-white hover:bg-[#174a4d] disabled:opacity-60"
                >
                  {isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CalendarClock className="size-4" />
                  )}
                  {isScheduled ? 'Save Rescheduled Time' : 'Schedule Publication'}
                </button>

                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => void onPublishNow(target.id)}
                    className="inline-flex h-9.5 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#accbcb] bg-[#edf6f2] px-3 font-nunito text-xs font-semibold text-[#174a4d] hover:bg-[#dceee6] disabled:opacity-60"
                  >
                    <Send className="size-3.5" />
                    Publish Now
                  </button>

                  {isScheduled ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => void onCancelSchedule(target.id)}
                      className="inline-flex h-9.5 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#f5c6c6] bg-[#fff5f5] px-3 font-nunito text-xs font-semibold text-[#b24b4b] hover:bg-[#fde8e8] disabled:opacity-60"
                    >
                      <XCircle className="size-3.5" />
                      Cancel Schedule
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={onClose}
                      className="inline-flex h-9.5 cursor-pointer items-center justify-center rounded-full border border-[#dce4e2] bg-white px-3 font-nunito text-xs font-semibold text-[#515b60] hover:bg-[#f4f8f6]"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
