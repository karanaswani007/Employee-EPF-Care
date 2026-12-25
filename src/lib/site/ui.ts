import { cn } from "@/lib/cn";

export function btn(variant: "primary" | "secondary" | "light" = "primary") {
  return cn(
    "interactive-button inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold",
    variant === "primary" && "bg-navy text-on-navy shadow-sm hover:bg-navy-deep hover:shadow-card",
    variant === "secondary" && "border border-navy bg-card text-navy hover:bg-paper",
    variant === "light" && "bg-card text-navy hover:bg-paper",
  );
}

export function fieldClass() {
  return "h-11 w-full rounded-md border border-line bg-card px-3 text-base text-ink outline-none placeholder:text-muted focus:border-royal focus:ring-2 focus:ring-royal/20";
}
