"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * TaskForm - Form for creating new tasks
 */
export interface TaskFormProps {
  onSubmit: (title: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function TaskForm({
  onSubmit,
  isLoading = false,
  className,
}: TaskFormProps) {
  const { t, isRtl } = useTranslation();
  const [title, setTitle] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed && !isLoading) {
      onSubmit(trimmed);
      setTitle("");
    }
  };

  const isDisabled = isLoading || !title.trim();

  return (
    <motion.form
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className={cn("flex gap-2", className)}
      dir={isRtl ? "rtl" : "ltr"}
    >
      <Input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("tasks.addTaskPlaceholder")}
        disabled={isLoading}
        dir={isRtl ? "rtl" : "ltr"}
        className={cn(
          "flex-1 bg-black/30 border-purple-500/20 text-white placeholder:text-zinc-500 focus:border-purple-500/50 focus:ring-purple-500/20",
          isRtl && "text-right"
        )}
        aria-label={t("tasks.addTask")}
      />
      <Button
        type="submit"
        disabled={isDisabled}
        className="shrink-0 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white border-0 shadow-lg shadow-purple-500/20"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Plus className={cn("h-4 w-4", isRtl ? "ml-2" : "mr-2")} />
            {t("tasks.addTask")}
          </>
        )}
      </Button>
    </motion.form>
  );
}
