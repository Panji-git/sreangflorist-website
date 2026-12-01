import { formatThousandID, parseDigits } from '../shared/utils/formatters';

export default function RupiahInput({
  value,
  onValueChange,
  placeholder = '0',
  ...props
}) {
  const displayValue = formatThousandID(value);

  const handleChange = (e) => {
    const rawDigits = parseDigits(e.target.value);
    onValueChange(rawDigits === '' ? 0 : Number(rawDigits));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={handleChange}
      placeholder={placeholder}
      {...props}
    />
  );
}
