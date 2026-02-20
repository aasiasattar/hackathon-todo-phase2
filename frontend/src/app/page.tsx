"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Mic,
  Globe,
  Cloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
} as const;

export default function HomePage() {
  const { t, isRtl } = useTranslation();

  const features = [
    {
      icon: Mic,
      titleKey: "home.features.voice.title",
      descriptionKey: "home.features.voice.description",
      emoji: "🎤",
    },
    {
      icon: Globe,
      titleKey: "home.features.multilingual.title",
      descriptionKey: "home.features.multilingual.description",
      emoji: "🌍",
    },
    {
      icon: Cloud,
      titleKey: "home.features.sync.title",
      descriptionKey: "home.features.sync.description",
      emoji: "☁️",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]" dir={isRtl ? "rtl" : "ltr"}>
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated gradient orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-20 right-1/4 w-80 h-80 bg-violet-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-indigo-600/20 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />

        {/* Grid Pattern Overlay */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.8'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative container mx-auto px-4 py-24 sm:py-32 lg:py-40">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-center text-center"
          >
            {/* Badge */}
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 rounded-full bg-purple-500/10 border border-purple-500/20 px-4 py-1.5 text-sm font-medium text-purple-300"
            >
              <Sparkles className="h-4 w-4" />
              🎤 {t("home.features.voice.title")}
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={itemVariants}
              className="mt-8 max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
            >
              <span className="text-white">
                {t("home.hero.title")}{" "}
              </span>
              <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">
                {t("home.hero.titleHighlight")}
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-2xl text-lg text-zinc-400 sm:text-xl"
            >
              {t("home.hero.subtitle")}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="mt-10 flex flex-col gap-4 sm:flex-row"
            >
              <Link href="/signup">
                <Button size="lg" className="group w-full sm:w-auto bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white shadow-lg shadow-purple-500/25 border-0">
                  {t("home.hero.cta")}
                  <ArrowRight className={cn("h-4 w-4 transition-transform group-hover:translate-x-1", isRtl ? "mr-2 group-hover:-translate-x-1" : "ml-2")} />
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-purple-500/30 text-zinc-300 hover:bg-purple-500/10 hover:text-white hover:border-purple-500/50">
                  {t("home.hero.ctaSecondary")}
                </Button>
              </Link>
            </motion.div>

            {/* Social Proof */}
            <motion.div
              variants={itemVariants}
              className="mt-12 flex items-center gap-4 text-sm text-zinc-500"
            >
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-8 w-8 rounded-full border-2 border-[#0a0a0f] bg-gradient-to-br from-purple-400 to-violet-500"
                  />
                ))}
              </div>
              <span>
                Trusted by <span className="font-semibold text-zinc-300">2,000+</span> users
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 sm:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/5 to-transparent" />

        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("home.features.title")}
            </h2>
            <p className="mt-4 text-lg text-zinc-400">
              {t("app.description")}
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature) => (
              <motion.div key={feature.titleKey} variants={itemVariants}>
                <div className="group relative h-full overflow-hidden rounded-2xl bg-gradient-to-b from-purple-500/10 to-transparent border border-purple-500/20 p-6 transition-all hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/10">
                  <div className="mb-4 text-4xl">{feature.emoji}</div>
                  <h3 className="text-xl font-semibold text-white">
                    {t(feature.titleKey)}
                  </h3>
                  <p className="mt-2 text-zinc-400">
                    {t(feature.descriptionKey)}
                  </p>
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-purple-500/5 to-violet-500/5 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-purple-500/10 bg-black/30 py-16 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="grid gap-8 sm:grid-cols-3"
          >
            {[
              { value: "10K+", label: "Tasks Completed", emoji: "✅" },
              { value: "99.9%", label: "Uptime", emoji: "⚡" },
              { value: "2K+", label: "Happy Users", emoji: "😊" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl mb-2">{stat.emoji}</div>
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="mt-1 text-zinc-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 sm:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 to-violet-600 px-6 py-16 text-center shadow-2xl shadow-purple-500/20"
          >
            {/* Background decoration */}
            <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />

            <div className="relative">
              <div className="text-5xl mb-6">🚀</div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to boost your productivity?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-purple-100">
                Join thousands of users who have transformed the way they manage tasks.
                Start for free, no credit card required.
              </p>
              <div className="mt-8">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg"
                  >
                    Start Managing Tasks
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-purple-500/10 py-12 bg-black/30">
        <div className="container mx-auto px-4 text-center text-sm text-zinc-500">
          <p>&copy; {new Date().getFullYear()} TaskFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
