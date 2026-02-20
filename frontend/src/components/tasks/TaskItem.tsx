"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Task } from "@/types";

export interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function TaskItem({ task, onToggle, onDelete, isLoading }: TaskItemProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={cn(
        "flex items-center gap-3 p-4 rounded-lg border bg-white dark:bg-zinc-900",
        "border-zinc-200 dark:border-zinc-800",
        "transition-shadow hover:shadow-md"
      )}
    >
      <Checkbox
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        disabled={isLoading}
        aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
      />

      <span
        className={cn(
          "flex-1 text-sm",
          task.completed && "line-through text-zinc-500 dark:text-zinc-400"
        )}
      >
        {task.title}
      </span>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(task.id)}
        disabled={isLoading}
        className="text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-500"
        aria-label={`Delete "${task.title}"`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}
