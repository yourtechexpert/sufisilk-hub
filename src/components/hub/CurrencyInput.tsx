import { useId, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { inrToMinorUnits } from "@/lib/money";

type Props = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type"> & {
  value: string;
  onValueChange: (text: string, minorUnits: number | null) => void;
  allowNegative?: boolean;
};

/** Controlled decimal text preserves incomplete edits; consumers save only valid paise. */
export function CurrencyInput({ value, onValueChange, allowNegative = false, ...props }: Props) {
  const errorId = useId();
  const minor = inrToMinorUnits(value);
  const invalid = Boolean(value) && (minor === null || (!allowNegative && minor < 0));
  return (
    <div className="space-y-1.5">
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">₹</span>
        <Input {...props} className={`pl-7 ${props.className ?? ""}`} type="text" inputMode="decimal"
          value={value} aria-invalid={invalid || props["aria-invalid"]}
          aria-describedby={[props["aria-describedby"], invalid ? errorId : null].filter(Boolean).join(" ") || undefined}
          onChange={(event) => {
            const text = event.target.value;
            const amount = inrToMinorUnits(text);
            onValueChange(text, amount !== null && (allowNegative || amount >= 0) ? amount : null);
          }} />
      </div>
      {invalid && <p id={errorId} role="alert" className="text-xs text-destructive">Enter {allowNegative ? "an" : "a nonnegative"} amount with up to two decimal places.</p>}
    </div>
  );
}