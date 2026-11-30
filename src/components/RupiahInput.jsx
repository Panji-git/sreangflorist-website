import { formatThousandID, parseDigits } from '../data/mockData';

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
