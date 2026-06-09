import { ReservationStatusEnum } from "../../../common/reservationStatus.enum";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

interface ReservationStatusSelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function ReservationStatusSelect({
  value,
  onChange,
  disabled,
}: ReservationStatusSelectProps) {
  console.log("🚀 ~ ReservationStatusSelect ~ value:", value);
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="w-36">
        <SelectValue placeholder="Update Status" />
      </SelectTrigger>
      <SelectContent>
        {Object.values(ReservationStatusEnum).map((s) => {
          return (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
