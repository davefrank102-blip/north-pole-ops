import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { normalizeHex } from '../lib/colors';
import { DEFAULT_DETAIL_COLOR } from '../lib/observations';
import { ColorPicker } from './ColorPicker';

type LineColorPickerProps = {
  label: string;
  value: string;
  onChange: (color: string) => void;
};

type PopoverPlace = { top: number; left: number };

const POPOVER_WIDTH = 268;
const POPOVER_GAP = 8;

function placePopover(trigger: HTMLElement): PopoverPlace {
  const rect = trigger.getBoundingClientRect();
  const left = Math.min(Math.max(8, rect.right - POPOVER_WIDTH), window.innerWidth - POPOVER_WIDTH - 8);
  const below = rect.bottom + POPOVER_GAP;
  const estimatedHeight = 92;
  const top = below + estimatedHeight > window.innerHeight - 8 ? Math.max(8, rect.top - estimatedHeight - POPOVER_GAP) : below;
  return { top, left };
}

export function LineColorPicker({ label, value, onChange }: LineColorPickerProps) {
  const current = normalizeHex(value, DEFAULT_DETAIL_COLOR);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<PopoverPlace>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    setPlace(placePopover(triggerRef.current));
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
      triggerRef.current?.focus();
    };

    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      const colorInput = popoverRef.current?.querySelector('input[type="color"]');
      if (colorInput && document.activeElement === colorInput) return;
      close();
    };

    const onReposition = () => {
      if (triggerRef.current) setPlace(placePopover(triggerRef.current));
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [open]);

  return (
    <div className="line-color">
      <button
        ref={triggerRef}
        type="button"
        className="line-color-trigger"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        title={label}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen((currentOpen) => !currentOpen);
        }}
      >
        <span className="line-color-swatch" style={{ background: current }} />
      </button>
      {open
        ? createPortal(
            <div
              ref={popoverRef}
              id={dialogId}
              className="line-color-popover"
              role="dialog"
              aria-label={label}
              style={{ top: place.top, left: place.left }}
            >
              <ColorPicker compact label={label} value={current} onChange={onChange} />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
