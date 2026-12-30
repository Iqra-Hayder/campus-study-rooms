// The study day runs 08:00 to 20:00. This strip shows where a slot sits inside it.
const OPEN = 8 * 60;
const SPAN = 12 * 60;

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const percent = (time: string) => ((minutes(time) - OPEN) / SPAN) * 100;

export function SlotBar({ slots }: { slots: { startTime: string; endTime: string }[] }) {
  return (
    <div aria-hidden="true">
      <div className="relative h-3 overflow-hidden rounded-sm bg-[repeating-linear-gradient(90deg,var(--color-line)_0_calc(100%/12-2px),transparent_0_calc(100%/12))]">
        {slots.map(({ startTime, endTime }) => (
          <span
            key={startTime}
            className="absolute inset-y-0 bg-marker"
            style={{ left: `${percent(startTime)}%`, width: `${percent(endTime) - percent(startTime)}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>8 am</span>
        <span>2 pm</span>
        <span>8 pm</span>
      </div>
    </div>
  );
}
