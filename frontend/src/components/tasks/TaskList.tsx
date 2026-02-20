"use client";

import { AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { TaskCard } from "./TaskCard";
import { EmptyState } from "./EmptyState";
import type { Task } from "@/types";

/**
 * TaskList - Displays a list of tasks with animations
 * @example
 * <TaskList tasks={tasks} onToggle={handleToggle} onEdit={handleEdit} onDelete={handleDelete} />
 */
export interface TaskListProps {
  /** Array of tasks to display */
  tasks: Task[];
  /** Callback when task completion is toggled */
  onToggle: (id: string) => void;
  /** Callback when task edit is requested */
  onEdit: (task: Task) => void;
  /** Callback when task is deleted */
  onDelete: (id: string) => void;
  /** Whether the list is in a loading state */
  isLoading?: boolean;
  /** Optional additional CSS classes */
  className?: string;
}

export function TaskList({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  isLoading = false,
  className,
}: TaskListProps) {
  if (tasks.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className={cn("space-y-3", className)} role="list" aria-label="Task list">
      <AnimatePresence mode="popLayout">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
            isLoading={isLoading}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
