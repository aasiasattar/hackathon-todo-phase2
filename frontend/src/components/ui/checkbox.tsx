"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, checked, onChange, ...props }, ref) => {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <div className="relative">
          <input
            type="checkbox"
            className="sr-only"
            ref={ref}
            checked={checked}
            onChange={onChange}
            {...props}
          />
          <div
            className={cn(
              "h-5 w-5 rounded border-2 transition-colors flex items-center justify-center",
              checked
                ? "bg-zinc-900 border-zinc-900 dark:bg-zinc-50 dark:border-zinc-50"
                : "border-zinc-300 dark:border-zinc-600",
              className
            )}
          >
            {checked && (
              <Check className="h-3.5 w-3.5 text-white dark:text-zinc-900" strokeWidth={3} />
            )}
          </div>
        </div>
        {label && (
          <span className={cn("text-sm", checked && "line-through text-zinc-500")}>
            {label}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
