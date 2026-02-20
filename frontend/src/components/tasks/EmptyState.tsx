"use client";

import { motion } from "framer-motion";
import { useTranslation } from "@/lib/i18n";

export function EmptyState() {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="text-6xl mb-4"
      >
        📭
      </motion.div>
      <h3 className="text-lg font-medium text-white">
        {t("tasks.emptyTitle")}
      </h3>
      <p className="mt-1 text-sm text-zinc-400">
        {t("tasks.emptyDescription")}
      </p>
    </motion.div>
  );
}
