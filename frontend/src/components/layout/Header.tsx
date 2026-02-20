"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckSquare, LogOut, User, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useTranslation } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Header() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const { t, isRtl } = useTranslation();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-purple-500/10 bg-black/40 backdrop-blur-xl"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="container flex h-16 items-center px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg group">
          <div className="relative">
            <CheckSquare className="h-6 w-6 text-purple-500 transition-transform group-hover:scale-110" />
            <div className="absolute inset-0 blur-lg bg-purple-500/30 -z-10" />
          </div>
          <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">
            {t("app.title")}
          </span>
        </Link>

        <nav className={cn("flex items-center gap-4", isRtl ? "mr-auto" : "ml-auto")}>
          {/* Language Switcher */}
          <LanguageSwitcher variant="compact" />

          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-purple-500" />
          ) : isAuthenticated ? (
            <>
              <Link
                href="/tasks"
                className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                {t("nav.tasks")}
              </Link>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
                <User className="h-4 w-4 text-purple-400" />
                <span className="text-sm text-zinc-300 hidden sm:inline">{user?.name}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-zinc-400 hover:text-white hover:bg-white/5"
              >
                <LogOut className={cn("h-4 w-4", isRtl ? "ml-2" : "mr-2")} />
                <span className="hidden sm:inline">{t("nav.signOut")}</span>
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className="text-sm text-zinc-400 hover:text-white transition-colors"
              >
                {t("nav.signIn")}
              </Link>
              <Link href="/signup">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white border-0 shadow-lg shadow-purple-500/25"
                >
                  {t("home.hero.cta")}
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
