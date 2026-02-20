import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "default" | "sm" | "lg";
}

export function Container({ className, size = "default", children, ...props }: ContainerProps) {
  const sizes = {
    sm: "max-w-2xl",
    default: "max-w-4xl",
    lg: "max-w-6xl",
  };

  return (
    <div
      className={cn("container mx-auto px-4", sizes[size], className)}
      {...props}
    >
      {children}
    </div>
  );
}
