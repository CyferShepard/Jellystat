import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function SortHeader({
  label,
  active,
  desc,
  onClick,
  className,
}: {
  label: React.ReactNode;
  active: boolean;
  desc?: boolean;
  onClick: () => void;
  className?: string;
}) {
  const Icon = !active ? ArrowUpDown : desc ? ArrowDown : ArrowUp;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("inline-flex cursor-pointer items-center gap-1 uppercase hover:text-foreground", active && "text-foreground", className)}
    >
      {label}
      <Icon className={cn("size-3", !active && "opacity-40")} />
    </button>
  );
}
