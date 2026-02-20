"use client";

import { useState, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Save } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Task, TaskUpdate } from "@/types";

/**
 * TaskEditModal - Modal for editing task details
 */
export interface TaskEditModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, data: TaskUpdate) => void;
  isLoading?: boolean;
}

export function TaskEditModal({
  task,
  isOpen,
  onClose,
  onSave,
  isLoading = false,
}: TaskEditModalProps) {
  const { t, isRtl } = useTranslation();
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
    }
  }, [task]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed && task && !isLoading) {
      onSave(task.id, { title: trimmed });
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const isDisabled = isLoading || !title.trim() || title.trim() === task?.title;

  return (
    <AnimatePresence>
      {isOpen && task && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 px-4"
            dir={isRtl ? "rtl" : "ltr"}
          >
            <div className="rounded-2xl bg-gradient-to-b from-purple-500/10 to-[#0f0f18] border border-purple-500/20 p-6 shadow-2xl shadow-purple-500/10 backdrop-blur-xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">✏️</span>
                  <h2 className="text-xl font-bold text-white">
                    {t("tasks.editTask")}
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClose}
                  disabled={isLoading}
                  className="text-zinc-400 hover:text-white hover:bg-white/5"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="task-title"
                    className="text-sm font-medium text-zinc-300"
                  >
                    {t("tasks.taskTitle")}
                  </label>
                  <Input
                    id="task-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t("tasks.taskTitlePlaceholder")}
                    disabled={isLoading}
                    dir={isRtl ? "rtl" : "ltr"}
                    className={cn(
                      "w-full bg-black/30 border-purple-500/20 text-white placeholder:text-zinc-500 focus:border-purple-500/50 focus:ring-purple-500/20",
                      isRtl && "text-right"
                    )}
                    autoFocus
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                    disabled={isLoading}
                    className="flex-1 border-purple-500/20 text-zinc-300 hover:bg-purple-500/10 hover:text-white hover:border-purple-500/40"
                  >
                    {t("tasks.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    disabled={isDisabled}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white border-0 shadow-lg shadow-purple-500/20"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Save className={cn("h-4 w-4", isRtl ? "ml-2" : "mr-2")} />
                        {t("tasks.save")}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
