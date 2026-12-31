import Select from '@/shared/ui/Select';
import { dayOptions, fitDay, monthOptions } from '@/shared/utils/birthday';

interface Props {
  month: string;
  day: string;
  onChange: (month: string, day: string) => void;
  className?: string;
}

export default function BirthdayFields({ month, day, onChange, className }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Select label="Birthday month (optional)" className={className} value={month} options={monthOptions}
        onChange={(e) => onChange(e.target.value, fitDay(e.target.value, day))} />
      <Select label="Birthday day" className={className} value={day} options={dayOptions(month)}
        onChange={(e) => onChange(month, e.target.value)} />
    </div>
  );
}
