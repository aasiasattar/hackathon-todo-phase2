"use client";

import { motion } from "framer-motion";
import { Trash2, Calendar, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Task } from "@/types";

/**
 * TaskCard - Displays a single task with checkbox, edit, and delete buttons
 */
export interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  isLoading = false,
  className,
}: TaskCardProps) {
  const { t, language, isRtl } = useTranslation();

  const formattedDate = new Date(task.created_at).toLocaleDateString(
    language === "ur" ? "ur-PK" : "en-US",
    { month: "short", day: "numeric" }
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: isRtl ? 100 : -100 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={cn(
          "group rounded-xl border border-purple-500/20 p-4 transition-all hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/5",
          isRtl
            ? "bg-gradient-to-l from-purple-500/5 to-transparent"
            : "bg-gradient-to-r from-purple-500/5 to-transparent",
          task.completed && "opacity-60",
          className
        )}
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <Checkbox
              checked={task.completed}
              onChange={() => onToggle(task.id)}
              disabled={isLoading}
              aria-label={`${t("tasks.complete")} "${task.title}"`}
              className="border-purple-500/30 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
            />
            {task.completed && (
              <span className={cn(
                "absolute -top-1 text-xs",
                isRtl ? "-left-1" : "-right-1"
              )}>✅</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p
              className={cn(
                "font-medium text-white truncate",
                task.completed && "line-through text-zinc-500"
              )}
            >
              {task.title}
            </p>
            <div className="flex items-center gap-1 mt-1 text-xs text-zinc-500 ltr-content">
              <Calendar className="h-3 w-3" />
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(task)}
              disabled={isLoading}
              className="h-8 w-8 text-zinc-400 hover:text-purple-400 hover:bg-purple-500/10"
              aria-label={`${t("tasks.edit")} "${task.title}"`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task.id)}
              disabled={isLoading}
              className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
              aria-label={`${t("tasks.delete")} "${task.title}"`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
