#!/bin/bash
# Initialize Next.js 16 project with App Router, TypeScript, and Tailwind CSS
# Usage: init-nextjs.sh <project-path> [project-name]

set -e

PROJECT_PATH="${1:-.}"
PROJECT_NAME="${2:-frontend}"

echo "🚀 Initializing Next.js project..."
echo "   Path: $PROJECT_PATH"
echo "   Name: $PROJECT_NAME"

# Create project directory if it doesn't exist
mkdir -p "$PROJECT_PATH"
cd "$PROJECT_PATH"

# Initialize Next.js with standard options
npx create-next-app@latest "$PROJECT_NAME" \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-npm

cd "$PROJECT_NAME"

# Create additional directories
mkdir -p src/components/ui
mkdir -p src/lib
mkdir -p src/services

# Create API client
cat > src/lib/api.ts << 'EOF'
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error?.message || 'API request failed');
  }

  return res.json();
}
EOF

# Create environment template
cat > .env.local.example << 'EOF'
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
EOF

# Copy to .env.local for development
cp .env.local.example .env.local

echo ""
echo "✅ Next.js project initialized successfully!"
echo ""
echo "Next steps:"
echo "  cd $PROJECT_PATH/$PROJECT_NAME"
echo "  npm run dev"
echo ""
echo "Open http://localhost:3000 to view your app."
