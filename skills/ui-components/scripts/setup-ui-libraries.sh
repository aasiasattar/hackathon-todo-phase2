#!/usr/bin/env bash
#
# setup-ui-libraries.sh - Install and configure UI libraries for Next.js project
#
# Usage: ./setup-ui-libraries.sh [--skip-shadcn] [--skip-framer] [--dry-run]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Flags
SKIP_SHADCN=false
SKIP_FRAMER=false
DRY_RUN=false

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-shadcn)
            SKIP_SHADCN=true
            shift
            ;;
        --skip-framer)
            SKIP_FRAMER=true
            shift
            ;;
        --dry-run)
            DRY_RUN=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [options]"
            echo ""
            echo "Install and configure UI libraries for Next.js project."
            echo ""
            echo "Options:"
            echo "  --skip-shadcn  Skip shadcn/ui installation"
            echo "  --skip-framer  Skip Framer Motion installation"
            echo "  --dry-run      Show what would be done without executing"
            echo "  -h, --help     Show this help message"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

log() {
    echo -e "${BLUE}[UI Setup]${NC} $1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

run_cmd() {
    if [[ "$DRY_RUN" == "true" ]]; then
        echo -e "  ${CYAN}[DRY RUN]${NC} $1"
    else
        eval "$1"
    fi
}

# Check if in a Next.js project
check_project() {
    log "Checking project structure..."

    if [[ ! -f "package.json" ]]; then
        error "No package.json found. Run this from your Next.js project root."
        exit 1
    fi

    if ! grep -q "next" package.json; then
        warn "This doesn't appear to be a Next.js project"
    else
        success "Next.js project detected"
    fi

    # Check for TypeScript
    if [[ -f "tsconfig.json" ]]; then
        success "TypeScript configured"
    else
        warn "TypeScript not detected - components expect TypeScript"
    fi

    # Check for Tailwind
    if [[ -f "tailwind.config.ts" ]] || [[ -f "tailwind.config.js" ]]; then
        success "Tailwind CSS configured"
    else
        warn "Tailwind CSS not detected - will be configured by shadcn"
    fi
}

# Install core dependencies
install_core_deps() {
    log "Installing core dependencies..."

    # Lucide React (icons)
    log "Installing Lucide React icons..."
    run_cmd "npm install lucide-react"
    success "Lucide React installed"

    # next-themes (dark mode)
    log "Installing next-themes..."
    run_cmd "npm install next-themes"
    success "next-themes installed"

    # date-fns (date formatting)
    log "Installing date-fns..."
    run_cmd "npm install date-fns"
    success "date-fns installed"

    # clsx and tailwind-merge (for cn utility)
    log "Installing class utilities..."
    run_cmd "npm install clsx tailwind-merge"
    success "Class utilities installed"

    # class-variance-authority (for component variants)
    log "Installing class-variance-authority..."
    run_cmd "npm install class-variance-authority"
    success "class-variance-authority installed"
}

# Install Framer Motion
install_framer_motion() {
    if [[ "$SKIP_FRAMER" == "true" ]]; then
        warn "Skipping Framer Motion installation"
        return
    fi

    log "Installing Framer Motion..."
    run_cmd "npm install framer-motion"
    success "Framer Motion installed"
}

# Setup shadcn/ui
setup_shadcn() {
    if [[ "$SKIP_SHADCN" == "true" ]]; then
        warn "Skipping shadcn/ui installation"
        return
    fi

    log "Setting up shadcn/ui..."

    if [[ "$DRY_RUN" == "true" ]]; then
        echo -e "  ${CYAN}[DRY RUN]${NC} npx shadcn@latest init"
        echo -e "  ${CYAN}[DRY RUN]${NC} Would install shadcn components"
        return
    fi

    # Check if already initialized
    if [[ -f "components.json" ]]; then
        warn "shadcn/ui already initialized"
    else
        log "Initializing shadcn/ui (interactive)..."
        npx shadcn@latest init
    fi

    # Install required components
    log "Installing shadcn/ui components..."

    local components=(
        "button"
        "card"
        "input"
        "label"
        "textarea"
        "checkbox"
        "select"
        "badge"
        "avatar"
        "dropdown-menu"
        "popover"
        "calendar"
        "separator"
        "sheet"
        "dialog"
        "toast"
    )

    for component in "${components[@]}"; do
        log "  Adding $component..."
        npx shadcn@latest add "$component" --yes 2>/dev/null || warn "  $component may already exist"
    done

    success "shadcn/ui components installed"
}

# Create utils file if it doesn't exist
create_utils() {
    local utils_path="lib/utils.ts"

    if [[ -f "$utils_path" ]]; then
        success "Utils file already exists"
        return
    fi

    log "Creating utils file..."

    if [[ "$DRY_RUN" == "true" ]]; then
        echo -e "  ${CYAN}[DRY RUN]${NC} Would create $utils_path"
        return
    fi

    mkdir -p lib

    cat > "$utils_path" << 'EOF'
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
EOF

    success "Created $utils_path"
}

# Create theme provider
create_theme_provider() {
    local provider_path="components/providers/theme-provider.tsx"

    if [[ -f "$provider_path" ]]; then
        success "Theme provider already exists"
        return
    fi

    log "Creating theme provider..."

    if [[ "$DRY_RUN" == "true" ]]; then
        echo -e "  ${CYAN}[DRY RUN]${NC} Would create $provider_path"
        return
    fi

    mkdir -p components/providers

    cat > "$provider_path" << 'EOF'
"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
EOF

    success "Created $provider_path"
}

# Main
main() {
    echo ""
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     UI Libraries Setup                     ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
    echo ""

    if [[ "$DRY_RUN" == "true" ]]; then
        warn "Running in DRY RUN mode - no changes will be made"
        echo ""
    fi

    check_project
    echo ""

    install_core_deps
    echo ""

    install_framer_motion
    echo ""

    setup_shadcn
    echo ""

    create_utils
    create_theme_provider
    echo ""

    log "Setup complete!"
    echo ""
    echo "Next steps:"
    echo "  1. Wrap your app with ThemeProvider in app/layout.tsx"
    echo "  2. Add suppressHydrationWarning to <html> tag"
    echo "  3. Import components from @/components/ui/*"
    echo ""
    echo "Example layout.tsx:"
    echo -e "${CYAN}"
    cat << 'EOF'
import { ThemeProvider } from "@/components/providers/theme-provider";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
EOF
    echo -e "${NC}"
}

main "$@"
