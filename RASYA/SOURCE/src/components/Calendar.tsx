import { useState } from 'react';
import { fromISO, toISO } from '../utils/date';

export type DayMark = 'booked' | 'pending' | 'blocked';

interface Props {
  selected?: string;
  onSelect: (iso: string) => void;
  isDisabled: (iso: string) => boolean;
  marks?: Record<string, DayMark>;
  /** Batas navigasi bulan (opsional) */
  minMonth?: string;
  maxMonth?: string;
  showLegend?: boolean;
}

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const markText: Record<DayMark, string> = {
  booked: 'sudah dikonfirmasi',
  pending: 'ada permintaan pending',
  blocked: 'diblokir / tidak tersedia',
};

export default function Calendar({ selected, onSelect, isDisabled, marks = {}, minMonth, maxMonth, showLegend }: Props) {
  const start = selected ? fromISO(selected) : minMonth ? fromISO(minMonth) : new Date();
  const [view, setView] = useState(new Date(start.getFullYear(), start.getMonth(), 1));

  const year = view.getFullYear();
  const month = view.getMonth();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7; // Senin = 0
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: total }, (_, i) => toISO(new Date(year, month, i + 1))),
  ];

  const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();
  const prevDisabled = minMonth ? monthIndex(view) <= monthIndex(fromISO(minMonth)) : false;
  const nextDisabled = maxMonth ? monthIndex(view) >= monthIndex(fromISO(maxMonth)) : false;

  const shift = (n: number) => setView(new Date(year, month + n, 1));
  const label = view.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  return (
    <div className="select-none" role="group" aria-label={`Kalender ${label}`}>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={prevDisabled}
          aria-label="Bulan sebelumnya"
          className="flex h-11 w-11 items-center justify-center border border-ink/20 transition-colors hover:bg-ink hover:text-paper disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-current"
        >
          ←
        </button>
        <p className="font-serif text-2xl font-light capitalize" aria-live="polite">{label}</p>
        <button
          type="button"
          onClick={() => shift(1)}
          disabled={nextDisabled}
          aria-label="Bulan berikutnya"
          className="flex h-11 w-11 items-center justify-center border border-ink/20 transition-colors hover:bg-ink hover:text-paper disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-current"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {DAYS.map((d) => (
          <span key={d} className="py-2 text-[11px] uppercase tracking-[0.15em] text-stone">{d}</span>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <span key={`e${i}`} />;
          const disabled = isDisabled(iso);
          const mark = marks[iso];
          const isSel = iso === selected;
          const day = Number(iso.slice(8));
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-pressed={isSel}
              aria-label={`${fromISO(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${disabled ? ' — tidak tersedia' : ''}${mark ? ` — ${markText[mark]}` : ''}`}
              onClick={() => onSelect(iso)}
              className={`relative aspect-square min-h-[44px] text-sm transition-colors ${
                isSel
                  ? 'bg-ink text-paper'
                  : disabled
                    ? 'cursor-not-allowed text-ink/25 line-through'
                    : 'hover:bg-ink/10'
              }`}
            >
              {day}
              {mark && (
                <span
                  className={`absolute bottom-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${
                    mark === 'booked' ? 'bg-ink' : mark === 'pending' ? 'bg-accent' : 'bg-red-700'
                  } ${isSel && mark === 'booked' ? '!bg-paper' : ''}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {showLegend && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone">
          <li><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-ink" />Confirmed</li>
          <li><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent" />Pending</li>
          <li><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-red-700" />Diblokir</li>
        </ul>
      )}
    </div>
  );
}
