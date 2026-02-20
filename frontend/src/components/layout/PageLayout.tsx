import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export interface PageLayoutProps {
  children: ReactNode;
  className?: string;
  centered?: boolean;
}

export function PageLayout({ children, className, centered }: PageLayoutProps) {
  return (
    <main
      className={cn(
        "min-h-[calc(100vh-3.5rem)] py-8",
        centered && "flex items-center justify-center",
        className
      )}
    >
      {children}
    </main>
  );
}
