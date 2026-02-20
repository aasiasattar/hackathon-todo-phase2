"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, AlertCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Container } from "@/components/layout/Container";
import {
  TaskForm,
  TaskList,
  TaskFilters,
  TaskEditModal,
  filterTasks,
  type TaskFiltersState,
} from "@/components/tasks";
import { VoiceInputButton } from "@/components/voice";
import { useTranslation } from "@/lib/i18n";
import { findMatchingTask, type ParsedCommand } from "@/lib/voice";
import { api } from "@/lib/api";
import { tokenStorage } from "@/lib/auth/client";
import type { Task, TaskUpdate } from "@/types";

export default function TasksPage() {
  const router = useRouter();
  const { t, isRtl } = useTranslation();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<TaskFiltersState>({
    search: "",
    status: "all",
  });

  // Loading states
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [operatingTaskId, setOperatingTaskId] = useState<string | null>(null);

  // Edit modal state
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Voice command feedback
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  // Fetch tasks from API
  const fetchTasks = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<Task[]>("/tasks");
      setTasks(data);
    } catch (err) {
      console.error("[Tasks] Failed to fetch tasks:", err);
      const message = err instanceof Error ? err.message : "Failed to load tasks";

      // If unauthorized, redirect to signin
      if (message.includes("Not authenticated") || message.includes("401")) {
        tokenStorage.clearTokens();
        router.push("/signin");
        return;
      }

      setError(message);
    } finally {
      setIsLoadingTasks(false);
    }
  }, [router]);

  // Load tasks on mount
  useEffect(() => {
    // Check if user is authenticated
    if (!tokenStorage.hasTokens()) {
      router.push("/signin");
      return;
    }

    fetchTasks();
  }, [fetchTasks, router]);

  // Create new task
  const handleCreateTask = useCallback(async (title: string) => {
    setIsCreating(true);
    setError(null);

    try {
      const newTask = await api.post<Task>("/tasks", { title });
      setTasks((prev) => [newTask, ...prev]);
    } catch (err) {
      console.error("[Tasks] Failed to create task:", err);
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setIsCreating(false);
    }
  }, []);

  // Toggle task completion
  const handleToggleTask = useCallback(async (id: string) => {
    setOperatingTaskId(id);
    setError(null);

    try {
      const updatedTask = await api.post<Task>(`/tasks/${id}/toggle`);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
    } catch (err) {
      console.error("[Tasks] Failed to toggle task:", err);
      setError(err instanceof Error ? err.message : "Failed to update task");
    } finally {
      setOperatingTaskId(null);
    }
  }, []);

  // Open edit modal
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsEditModalOpen(true);
  };

  // Save edited task
  const handleSaveTask = async (id: string, data: TaskUpdate) => {
    setIsSaving(true);
    setError(null);

    try {
      const updatedTask = await api.patch<Task>(`/tasks/${id}`, data);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      setIsEditModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      console.error("[Tasks] Failed to update task:", err);
      setError(err instanceof Error ? err.message : "Failed to update task");
    } finally {
      setIsSaving(false);
    }
  };

  // Close edit modal
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingTask(null);
  };

  // Delete task
  const handleDeleteTask = useCallback(async (id: string) => {
    setOperatingTaskId(id);
    setError(null);

    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      console.error("[Tasks] Failed to delete task:", err);
      setError(err instanceof Error ? err.message : "Failed to delete task");
    } finally {
      setOperatingTaskId(null);
    }
  }, []);

  // Handle voice commands
  const handleVoiceCommand = useCallback(async (command: ParsedCommand) => {
    console.log("[Voice] Command received:", command);

    if (command.type === "unknown" || !command.payload) {
      setVoiceFeedback(t("voice.commandFailed"));
      setTimeout(() => setVoiceFeedback(null), 3000);
      return;
    }

    try {
      switch (command.type) {
        case "create":
          await handleCreateTask(command.payload);
          setVoiceFeedback(`✓ ${t("voice.commands.create")}: ${command.payload}`);
          break;

        case "complete": {
          const taskToComplete = findMatchingTask(tasks.filter(t => !t.completed), command.payload);
          if (taskToComplete) {
            await handleToggleTask(taskToComplete.id);
            setVoiceFeedback(`✓ ${t("voice.commands.complete")}: ${taskToComplete.title}`);
          } else {
            setVoiceFeedback(t("voice.commandFailed"));
          }
          break;
        }

        case "delete": {
          const taskToDelete = findMatchingTask(tasks, command.payload);
          if (taskToDelete) {
            await handleDeleteTask(taskToDelete.id);
            setVoiceFeedback(`✓ ${t("voice.commands.delete")}: ${taskToDelete.title}`);
          } else {
            setVoiceFeedback(t("voice.commandFailed"));
          }
          break;
        }

        default:
          setVoiceFeedback(t("voice.commandFailed"));
      }
    } catch (err) {
      console.error("[Voice] Command execution failed:", err);
      setVoiceFeedback(t("voice.commandFailed"));
    }

    setTimeout(() => setVoiceFeedback(null), 3000);
  }, [tasks, t, handleCreateTask, handleToggleTask, handleDeleteTask]);

  const filteredTasks = filterTasks(tasks, filters);
  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  // Show loading spinner while fetching tasks
  if (isLoadingTasks) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]" dir={isRtl ? "rtl" : "ltr"}>
        <Header />
        <main className="py-8">
          <Container size="sm">
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <Loader2 className="h-10 w-10 animate-spin text-purple-500" />
                <div className="absolute inset-0 blur-xl bg-purple-500/30" />
              </div>
              <p className="mt-4 text-zinc-400">{t("tasks.loading")}</p>
            </div>
          </Container>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]" dir={isRtl ? "rtl" : "ltr"}>
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[100px]" />
      </div>

      <Header />

      <main className="relative py-8">
        <Container size="sm">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Page Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="text-5xl mb-4"
              >
                📝
              </motion.div>
              <h1 className="text-3xl font-bold text-white">
                {t("tasks.title")}
              </h1>
              <p className="text-zinc-400 mt-1">{t("tasks.subtitle")}</p>
              <div className="mt-2 flex items-center justify-center gap-4 text-sm">
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <span className="text-lg">📋</span>
                  {t("tasks.taskCount", { count: activeCount })} {t("tasks.pending").toLowerCase()}
                </span>
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <span className="text-lg">✅</span>
                  {completedCount} {t("tasks.completed").toLowerCase()}
                </span>
              </div>
            </div>

            {/* Voice Command Feedback */}
            {voiceFeedback && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-xl bg-purple-500/10 border border-purple-500/20 p-4 text-sm text-purple-400 text-center"
              >
                🎤 {voiceFeedback}
              </motion.div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>{error}</p>
                <button
                  onClick={() => setError(null)}
                  className={`${isRtl ? "mr-auto" : "ml-auto"} text-red-400/60 hover:text-red-400 transition-colors`}
                >
                  {t("common.close")}
                </button>
              </motion.div>
            )}

            {/* Task Form */}
            <div className="rounded-2xl bg-gradient-to-b from-purple-500/10 to-transparent border border-purple-500/20 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-3 text-sm text-zinc-400">
                <span className="text-lg">✍️</span>
                <span>{t("tasks.addTask")}</span>
              </div>
              <TaskForm onSubmit={handleCreateTask} isLoading={isCreating} />
            </div>

            {/* Filters */}
            <TaskFilters filters={filters} onFiltersChange={setFilters} />

            {/* Task List */}
            <div className="space-y-3">
              <TaskList
                tasks={filteredTasks}
                onToggle={handleToggleTask}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                isLoading={!!operatingTaskId}
              />
            </div>

            {/* Filter Results Info */}
            {filteredTasks.length !== tasks.length && (
              <p className="text-sm text-zinc-500 text-center">
                {t("tasks.taskCount", { count: filteredTasks.length })} / {tasks.length}
              </p>
            )}

            {/* Empty state encouragement */}
            {tasks.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-lg font-medium text-white">{t("tasks.emptyTitle")}</h3>
                <p className="text-zinc-400 mt-1">{t("tasks.emptyDescription")}</p>
              </motion.div>
            )}
          </motion.div>
        </Container>
      </main>

      {/* Voice Input FAB */}
      <VoiceInputButton
        variant="fab"
        onCommand={handleVoiceCommand}
      />

      {/* Edit Modal */}
      <TaskEditModal
        task={editingTask}
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onSave={handleSaveTask}
        isLoading={isSaving}
      />
    </div>
  );
}
