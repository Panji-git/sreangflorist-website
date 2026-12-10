import { useRef } from 'react';

/**
 * Segmented numeric OTP input with auto-advance, backspace navigation, and paste support.
 */
export default function OtpInput({
  value = '',
  onChange,
  length = 6,
  disabled = false,
}) {
  const inputRefs = useRef([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const updateAt = (index, char) => {
    const next = [...digits];
    next[index] = char;
    onChange(next.join(''));
  };

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      updateAt(index, '');
      return;
    }

    if (raw.length > 1) {
      const pasted = raw.slice(0, length).split('');
      const next = Array.from({ length }, (_, i) => pasted[i] || digits[i] || '');
      onChange(next.join(''));
      const focusIdx = Math.min(raw.length, length - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    updateAt(index, raw);
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        updateAt(index, '');
      } else if (index > 0) {
        updateAt(index - 1, '');
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  return (
    <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit OTP ke-${index + 1}`}
          value={digit}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onFocus={(e) => e.target.select()}
          className="h-12 w-full rounded-xl border border-[#D6E0DB] bg-white text-center text-lg font-bold text-sreang-ink shadow-xs transition focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/40 disabled:opacity-60"
        />
      ))}
    </div>
  );
}
