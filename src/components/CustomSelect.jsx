import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function CustomSelect({
  options,
  value,
  onChange,
  placeholder = 'Pilih...',
  className = '',
  buttonClassName = '',
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[var(--page)] px-3.5 py-2 text-left text-sm text-[var(--ink)] transition focus:outline-none ${
          open
            ? 'border-[#f2c230] ring-2 ring-[#f2c230]/25'
            : 'border-[var(--line)] hover:border-[#f2c230]/70'
        } ${buttonClassName}`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-[var(--ink-muted)] transition-transform ${
            open ? 'rotate-180 text-[#f2c230]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-60 overflow-auto rounded-xl border border-[var(--line)] bg-[var(--card)] p-1 shadow-xl"
        >
          {options.map((opt) => {
            const isActive = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#f2c230]/20 font-semibold text-[var(--sb-highlight)]'
                      : 'text-[var(--ink)] hover:bg-[#f2c230]/10'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isActive && <Check size={14} className="shrink-0 text-[#f2c230]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
