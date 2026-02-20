#!/usr/bin/env bash
#
# generate-component.sh - Generate React component from template
#
# Usage: ./generate-component.sh <component-name> [--type card|form|layout] [--dir <path>]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Defaults
COMPONENT_NAME=""
COMPONENT_TYPE="default"
OUTPUT_DIR="components"

usage() {
    echo "Usage: $0 <component-name> [options]"
    echo ""
    echo "Generate a React component from template."
    echo ""
    echo "Arguments:"
    echo "  component-name    Name of the component (e.g., TaskCard, UserProfile)"
    echo ""
    echo "Options:"
    echo "  --type TYPE       Component type: default, card, form, layout (default: default)"
    echo "  --dir PATH        Output directory (default: components)"
    echo "  -h, --help        Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 TaskCard --type card"
    echo "  $0 SignupForm --type form --dir components/auth"
    echo "  $0 PageHeader --type layout"
}

log() {
    echo -e "${BLUE}[Generate]${NC} $1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

# Convert PascalCase to kebab-case
to_kebab_case() {
    echo "$1" | sed 's/\([A-Z]\)/-\L\1/g' | sed 's/^-//'
}

# Generate default component template
generate_default() {
    local name="$1"
    cat << EOF
"use client";

import { cn } from "@/lib/utils";

/**
 * ${name} - Component description
 */
export interface ${name}Props {
  /** Optional additional CSS classes */
  className?: string;
  /** Component children */
  children?: React.ReactNode;
}

export function ${name}({ className, children }: ${name}Props) {
  return (
    <div className={cn("", className)}>
      {children}
    </div>
  );
}
EOF
}

# Generate card component template
generate_card() {
    local name="$1"
    cat << EOF
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * ${name} - Card component with animations
 */
export interface ${name}Props {
  /** Title of the card */
  title: string;
  /** Optional description */
  description?: string;
  /** Optional status badge */
  status?: "pending" | "active" | "completed";
  /** Edit handler */
  onEdit?: () => void;
  /** Delete handler */
  onDelete?: () => void;
  /** Optional additional CSS classes */
  className?: string;
}

const statusColors = {
  pending: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  active: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
};

export function ${name}({
  title,
  description,
  status,
  onEdit,
  onDelete,
  className,
}: ${name}Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={cn("transition-shadow hover:shadow-md", className)}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-medium">{title}</CardTitle>
          {status && (
            <Badge variant="secondary" className={statusColors[status]}>
              {status}
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          {description && (
            <p className="text-sm text-muted-foreground mb-4">{description}</p>
          )}
          <div className="flex gap-2">
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button variant="destructive" size="sm" onClick={onDelete}>
                Delete
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
EOF
}

# Generate form component template
generate_form() {
    local name="$1"
    cat << EOF
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * ${name} - Form component with validation
 */
export interface ${name}Data {
  title: string;
  description: string;
}

export interface ${name}Props {
  /** Initial form data */
  initialData?: Partial<${name}Data>;
  /** Submit handler */
  onSubmit: (data: ${name}Data) => Promise<void>;
  /** Cancel handler */
  onCancel?: () => void;
  /** Whether form is in loading state */
  isLoading?: boolean;
  /** Optional additional CSS classes */
  className?: string;
}

export function ${name}({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  className,
}: ${name}Props) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={handleSubmit}
      className={cn("space-y-4 rounded-lg border p-4 bg-card", className)}
    >
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter title"
          disabled={isLoading}
          aria-invalid={!!errors.title}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter description"
          rows={3}
          disabled={isLoading}
        />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit
        </Button>
      </div>
    </motion.form>
  );
}
EOF
}

# Generate layout component template
generate_layout() {
    local name="$1"
    cat << EOF
"use client";

import { cn } from "@/lib/utils";

/**
 * ${name} - Layout component
 */
export interface ${name}Props {
  /** Main content */
  children: React.ReactNode;
  /** Optional header content */
  header?: React.ReactNode;
  /** Optional sidebar content */
  sidebar?: React.ReactNode;
  /** Optional footer content */
  footer?: React.ReactNode;
  /** Optional additional CSS classes */
  className?: string;
}

export function ${name}({
  children,
  header,
  sidebar,
  footer,
  className,
}: ${name}Props) {
  return (
    <div className={cn("min-h-screen flex flex-col", className)}>
      {header && (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
          {header}
        </header>
      )}

      <div className="flex-1 flex">
        {sidebar && (
          <aside className="hidden lg:block w-64 border-r bg-muted/40 p-4">
            {sidebar}
          </aside>
        )}

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>

      {footer && (
        <footer className="border-t bg-muted/40 p-4">
          {footer}
        </footer>
      )}
    </div>
  );
}
EOF
}

# Main
main() {
    # Parse arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --type)
                COMPONENT_TYPE="$2"
                shift 2
                ;;
            --dir)
                OUTPUT_DIR="$2"
                shift 2
                ;;
            -h|--help)
                usage
                exit 0
                ;;
            -*)
                error "Unknown option: $1"
                usage
                exit 1
                ;;
            *)
                if [[ -z "$COMPONENT_NAME" ]]; then
                    COMPONENT_NAME="$1"
                fi
                shift
                ;;
        esac
    done

    # Validate component name
    if [[ -z "$COMPONENT_NAME" ]]; then
        error "Component name is required"
        echo ""
        usage
        exit 1
    fi

    # Validate component type
    if [[ ! "$COMPONENT_TYPE" =~ ^(default|card|form|layout)$ ]]; then
        error "Invalid component type: $COMPONENT_TYPE"
        echo "Valid types: default, card, form, layout"
        exit 1
    fi

    # Create output directory
    mkdir -p "$OUTPUT_DIR"

    # Generate filename
    local filename=$(to_kebab_case "$COMPONENT_NAME")
    local filepath="${OUTPUT_DIR}/${filename}.tsx"

    # Check if file exists
    if [[ -f "$filepath" ]]; then
        error "File already exists: $filepath"
        exit 1
    fi

    echo ""
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     Generate Component                     ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
    echo ""

    log "Component: $COMPONENT_NAME"
    log "Type: $COMPONENT_TYPE"
    log "Output: $filepath"
    echo ""

    # Generate component based on type
    case "$COMPONENT_TYPE" in
        card)
            generate_card "$COMPONENT_NAME" > "$filepath"
            ;;
        form)
            generate_form "$COMPONENT_NAME" > "$filepath"
            ;;
        layout)
            generate_layout "$COMPONENT_NAME" > "$filepath"
            ;;
        *)
            generate_default "$COMPONENT_NAME" > "$filepath"
            ;;
    esac

    success "Created $filepath"
    echo ""
    echo "Component structure:"
    echo -e "${CYAN}"
    echo "  - ${COMPONENT_NAME}Props interface"
    echo "  - ${COMPONENT_NAME} function component"
    if [[ "$COMPONENT_TYPE" == "card" ]]; then
        echo "  - Framer Motion animations"
        echo "  - Status badge support"
        echo "  - Edit/Delete actions"
    elif [[ "$COMPONENT_TYPE" == "form" ]]; then
        echo "  - Form validation"
        echo "  - Loading state"
        echo "  - Submit/Cancel handlers"
    elif [[ "$COMPONENT_TYPE" == "layout" ]]; then
        echo "  - Header/Sidebar/Footer slots"
        echo "  - Responsive design"
    fi
    echo -e "${NC}"

    echo "Usage:"
    echo -e "${CYAN}"
    echo "  import { ${COMPONENT_NAME} } from \"@/${filepath%.tsx}\";"
    echo ""
    echo "  <${COMPONENT_NAME} />"
    echo -e "${NC}"
}

main "$@"
