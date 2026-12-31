'use client';

/** Hidden field that people never see or fill; bots usually do. Submissions with it filled are dropped. */
export default function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" inert style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <input
        type="text"
        name="hp"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        aria-label="Do not fill"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
