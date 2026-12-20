import { WINTER_SWATCHES, normalizeHex } from '../lib/colors';

type ColorPickerProps = {
  label: string;
  value: string;
  onChange: (color: string) => void;
  compact?: boolean;
};

export function ColorPicker({ label, value, onChange, compact = false }: ColorPickerProps) {
  const current = normalizeHex(value, '#86efac');
  return (
    <div className={compact ? 'color-picker compact' : 'color-picker'}>
      {compact ? null : <span className="color-picker-label">{label}</span>}
      <div className="swatch-row" role="listbox" aria-label={label}>
        {WINTER_SWATCHES.map((swatch) => {
          const selected = current === swatch;
          return (
            <button
              key={swatch}
              type="button"
              role="option"
              aria-selected={selected}
              aria-label={`${label} ${swatch}`}
              className={selected ? 'swatch on' : 'swatch'}
              style={{ background: swatch }}
              onClick={() => onChange(swatch)}
            />
          );
        })}
        <label className="swatch custom" title="Custom color">
          <span className="sr">Custom {label}</span>
          <input
            type="color"
            value={current}
            aria-label={`Custom ${label}`}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
