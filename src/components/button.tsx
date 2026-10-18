import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "ink" | "line" | "ghost";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({ variant = "primary", className, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-[scale,background-color,border-color] duration-150 ease-out active:not-disabled:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40",
        variant === "primary" && "bg-stamp text-on-stamp",
        variant === "ink" && "bg-ink text-card",
        variant === "line" && "border border-line bg-card text-ink",
        variant === "ghost" && "bg-transparent text-ink",
        className,
      )}
      {...props}
    />
  );
}
