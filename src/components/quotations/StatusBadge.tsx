import { cn } from "@/lib/utils";
import type { QuotationStatus } from "@/mock/quotations";
import { STATUS_META } from "./utils";

export function StatusBadge({ status }: { status: QuotationStatus }) {
  const m = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        m.chip,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}
