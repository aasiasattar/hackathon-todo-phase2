#!/bin/bash
# Set up environment files for Next.js project
# Usage: setup-env.sh <project-path>

set -e

PROJECT_PATH="${1:-.}"

echo "🔧 Setting up environment files..."
echo "   Path: $PROJECT_PATH"

cd "$PROJECT_PATH"

# Create environment template
cat > .env.local.example << 'EOF'
# ===========================================
# Next.js Environment Configuration
# ===========================================
# Copy this file to .env.local and fill in values

# API Configuration
# -----------------
# Backend API URL (include /api/v1 prefix)
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Authentication (if using Better Auth)
# -------------------------------------
# BETTER_AUTH_SECRET=your-secret-here
# BETTER_AUTH_URL=http://localhost:3000

# Feature Flags (optional)
# ------------------------
# NEXT_PUBLIC_ENABLE_VOICE=false
# NEXT_PUBLIC_ENABLE_I18N=false
EOF

# Create local development env if it doesn't exist
if [ ! -f .env.local ]; then
  cat > .env.local << 'EOF'
# Local Development Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
EOF
  echo "✅ Created .env.local"
else
  echo "⏭️  .env.local already exists, skipping"
fi

# Ensure .env.local is in .gitignore
if [ -f .gitignore ]; then
  if ! grep -q "^\.env\.local$" .gitignore; then
    echo ".env.local" >> .gitignore
    echo "✅ Added .env.local to .gitignore"
  fi
fi

echo ""
echo "✅ Environment setup complete!"
echo ""
echo "Files created:"
echo "  - .env.local.example (template, commit this)"
echo "  - .env.local (local config, gitignored)"
