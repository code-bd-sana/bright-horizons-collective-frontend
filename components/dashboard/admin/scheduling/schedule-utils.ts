export function toLocalDateTimeInputValue(value?: string | Date | null): string {
  const date = value ? new Date(value) : getDefaultScheduleDate();
  if (Number.isNaN(date.getTime())) {
    return toLocalDateTimeInputValue(getDefaultScheduleDate());
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getDefaultScheduleDate(): Date {
  const next = new Date();
  next.setDate(next.getDate() + 1);
  next.setHours(9, 0, 0, 0);
  return next;
}

export function getMinLocalDateTimeInputValue(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}

export function formatScheduledDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function parseFutureScheduleIso(localDateTime: string): {
  iso: string | null;
  error?: string;
} {
  if (!localDateTime.trim()) {
    return { iso: null, error: 'Please select a date and time to schedule.' };
  }
  const parsed = new Date(localDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return { iso: null, error: 'Please enter a valid scheduled date and time.' };
  }
  if (parsed.getTime() < Date.now() - 30_000) {
    return { iso: null, error: 'Scheduled publication time must be in the future.' };
  }
  return { iso: parsed.toISOString() };
}
