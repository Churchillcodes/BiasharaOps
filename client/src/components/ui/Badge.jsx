import { STATUS_TONES } from '../../constants/statuses.js';

const TONE_CLASSES = {
  primary: 'bg-primary-50 text-primary-700 border-primary-200',
  neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  success: 'bg-success-50 text-success-700 border-neutral-200',
  warning: 'bg-warning-50 text-warning-700 border-neutral-200',
  danger: 'bg-danger-50 text-danger-700 border-neutral-200',
};

export default function Badge({ status, label, tone }) {
  const mapped = status ? STATUS_TONES[status] : null;
  const resolvedTone = tone || mapped?.tone || 'neutral';
  const resolvedLabel = label || mapped?.label || status || '—';

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[12px] font-medium ${TONE_CLASSES[resolvedTone] || TONE_CLASSES.neutral}`}
    >
      {resolvedLabel}
    </span>
  );
}
