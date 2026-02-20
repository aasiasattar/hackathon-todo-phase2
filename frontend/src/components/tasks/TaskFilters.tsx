"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/**
 * Filter state for task filtering
 */
export interface TaskFiltersState {
  search: string;
  status: "all" | "active" | "completed";
}

export interface TaskFiltersProps {
  filters: TaskFiltersState;
  onFiltersChange: (filters: TaskFiltersState) => void;
  className?: string;
}

export function TaskFilters({
  filters,
  onFiltersChange,
  className,
}: TaskFiltersProps) {
  const { t, isRtl } = useTranslation();
  const hasActiveFilters = filters.search || filters.status !== "all";

  const statusOptions: { value: TaskFiltersState["status"]; labelKey: string; emoji: string }[] = [
    { value: "all", labelKey: "tasks.all", emoji: "📋" },
    { value: "active", labelKey: "tasks.pending", emoji: "⏳" },
    { value: "completed", labelKey: "tasks.completed", emoji: "✅" },
  ];

  const updateFilter = <K extends keyof TaskFiltersState>(
    key: K,
    value: TaskFiltersState[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({ search: "", status: "all" });
  };

  return (
    <div className={cn("flex flex-col sm:flex-row gap-3", className)} dir={isRtl ? "rtl" : "ltr"}>
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className={cn(
          "absolute top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500",
          isRtl ? "right-3" : "left-3"
        )} />
        <Input
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
          placeholder={t("tasks.searchPlaceholder")}
          className={cn(
            "bg-black/30 border-purple-500/20 text-white placeholder:text-zinc-500 focus:border-purple-500/50 focus:ring-purple-500/20",
            isRtl ? "pr-9" : "pl-9"
          )}
          aria-label={t("tasks.searchPlaceholder")}
        />
      </div>

      {/* Status Filter Buttons */}
      <div className="flex items-center gap-1" role="group" aria-label={t("tasks.all")}>
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            variant="outline"
            size="sm"
            onClick={() => updateFilter("status", option.value)}
            aria-pressed={filters.status === option.value}
            className={cn(
              "border-purple-500/20 text-zinc-400 hover:bg-purple-500/10 hover:text-white hover:border-purple-500/40",
              filters.status === option.value && "bg-purple-500/20 border-purple-500/40 text-white"
            )}
          >
            <span className={isRtl ? "ml-1" : "mr-1"}>{option.emoji}</span>
            <span className="hidden sm:inline">{t(option.labelKey)}</span>
          </Button>
        ))}
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="shrink-0 text-zinc-400 hover:text-white hover:bg-white/5"
          aria-label={t("tasks.clearFilters")}
        >
          <X className={cn("h-4 w-4", isRtl ? "ml-1" : "mr-1")} />
          {t("tasks.clearFilters")}
        </Button>
      )}
    </div>
  );
}

/**
 * Helper function to filter tasks based on filter state
 */
export function filterTasks<T extends { id: string; title: string; completed: boolean }>(
  tasks: T[],
  filters: TaskFiltersState
): T[] {
  return tasks.filter((task) => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (!task.title.toLowerCase().includes(searchLower)) {
        return false;
      }
    }

    // Status filter
    if (filters.status === "active" && task.completed) {
      return false;
    }
    if (filters.status === "completed" && !task.completed) {
      return false;
    }

    return true;
  });
}
