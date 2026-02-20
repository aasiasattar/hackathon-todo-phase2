#!/usr/bin/env bash
#
# setup-all-mcps.sh - Setup and verify all MCP servers for the hackathon project
#
# Usage: ./setup-all-mcps.sh [--dry-run] [--verbose]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REGISTRY_FILE="$SCRIPT_DIR/../references/mcp-registry.json"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Flags
DRY_RUN=false
VERBOSE=false

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --dry-run)
            DRY_RUN=true
            shift
            ;;
        --verbose|-v)
            VERBOSE=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [--dry-run] [--verbose]"
            echo ""
            echo "Options:"
            echo "  --dry-run    Show what would be done without executing"
            echo "  --verbose    Show detailed output"
            echo "  -h, --help   Show this help message"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

log() {
    echo -e "${BLUE}[MCP Manager]${NC} $1"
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

verbose() {
    if [[ "$VERBOSE" == "true" ]]; then
        echo -e "  ${BLUE}→${NC} $1"
    fi
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."

    # Check Node.js
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        success "Node.js installed: $NODE_VERSION"

        # Check if version is 18+
        MAJOR_VERSION=$(echo "$NODE_VERSION" | sed 's/v//' | cut -d. -f1)
        if [[ $MAJOR_VERSION -lt 18 ]]; then
            warn "Node.js 18+ recommended (found $NODE_VERSION)"
        fi
    else
        error "Node.js not found. Please install Node.js 18+"
        exit 1
    fi

    # Check npm
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        success "npm installed: $NPM_VERSION"
    else
        error "npm not found"
        exit 1
    fi

    # Check npx
    if command -v npx &> /dev/null; then
        success "npx available"
    else
        error "npx not found"
        exit 1
    fi

    # Check jq for JSON parsing
    if command -v jq &> /dev/null; then
        success "jq installed"
    else
        warn "jq not installed - some features may be limited"
    fi
}

# Verify MCP package is accessible
verify_mcp_package() {
    log "Verifying MCP docs server package..."

    if [[ "$DRY_RUN" == "true" ]]; then
        echo "  [DRY RUN] Would verify: @anthropic/mcp-docs-server"
        return 0
    fi

    if npx -y @anthropic/mcp-docs-server --help &> /dev/null; then
        success "@anthropic/mcp-docs-server is accessible"
    else
        warn "@anthropic/mcp-docs-server may need to be downloaded on first use"
    fi
}

# Test each MCP endpoint
test_mcp_endpoints() {
    log "Testing MCP documentation endpoints..."

    if ! command -v jq &> /dev/null; then
        warn "Skipping endpoint tests (jq not installed)"
        return 0
    fi

    if [[ ! -f "$REGISTRY_FILE" ]]; then
        error "Registry file not found: $REGISTRY_FILE"
        return 1
    fi

    local mcps=$(jq -r '.mcps | keys[]' "$REGISTRY_FILE")

    for mcp in $mcps; do
        local url=$(jq -r ".mcps[\"$mcp\"].url" "$REGISTRY_FILE")
        local name=$(jq -r ".mcps[\"$mcp\"].name" "$REGISTRY_FILE")

        verbose "Testing: $name ($url)"

        if [[ "$DRY_RUN" == "true" ]]; then
            echo "  [DRY RUN] Would test: $mcp -> $url"
            continue
        fi

        # Quick connectivity check (just DNS/TCP, not full content)
        if curl -s --head --connect-timeout 5 "$url" &> /dev/null; then
            success "$mcp: $name"
        else
            warn "$mcp: $name (endpoint unreachable - may work with MCP)"
        fi
    done
}

# Display registry summary
show_registry_summary() {
    log "MCP Registry Summary:"
    echo ""

    if ! command -v jq &> /dev/null || [[ ! -f "$REGISTRY_FILE" ]]; then
        echo "  Available MCPs: nextjs, react, tailwind, typescript, better-auth, fastapi, sqlmodel, neon"
        return 0
    fi

    echo "  ┌─────────────────┬──────────────┬─────────────────────────────────┐"
    echo "  │ MCP Name        │ Category     │ Documentation URL               │"
    echo "  ├─────────────────┼──────────────┼─────────────────────────────────┤"

    local mcps=$(jq -r '.mcps | keys[]' "$REGISTRY_FILE")
    for mcp in $mcps; do
        local category=$(jq -r ".mcps[\"$mcp\"].category" "$REGISTRY_FILE")
        local url=$(jq -r ".mcps[\"$mcp\"].url" "$REGISTRY_FILE")
        printf "  │ %-15s │ %-12s │ %-31s │\n" "$mcp" "$category" "$url"
    done

    echo "  └─────────────────┴──────────────┴─────────────────────────────────┘"
    echo ""

    log "Available Presets:"
    local presets=$(jq -r '.presets | keys[]' "$REGISTRY_FILE")
    for preset in $presets; do
        local mcps_list=$(jq -r ".presets[\"$preset\"] | join(\", \")" "$REGISTRY_FILE")
        echo "  • $preset: $mcps_list"
    done
}

# Generate default agent.json if not exists
generate_default_config() {
    local project_root="${1:-$(pwd)}"
    local config_file="$project_root/agent.json"

    if [[ -f "$config_file" ]]; then
        log "agent.json already exists at $config_file"
        return 0
    fi

    if [[ "$DRY_RUN" == "true" ]]; then
        echo "[DRY RUN] Would create: $config_file"
        return 0
    fi

    log "Creating default agent.json..."

    # Copy from assets if available
    local assets_config="$SCRIPT_DIR/../assets/agent.json"
    if [[ -f "$assets_config" ]]; then
        cp "$assets_config" "$config_file"
        success "Created agent.json from template"
    else
        warn "No template found, skipping agent.json creation"
    fi
}

# Main execution
main() {
    echo ""
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     MCP Manager - Setup All MCPs           ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
    echo ""

    if [[ "$DRY_RUN" == "true" ]]; then
        warn "Running in DRY RUN mode - no changes will be made"
        echo ""
    fi

    check_prerequisites
    echo ""

    verify_mcp_package
    echo ""

    test_mcp_endpoints
    echo ""

    show_registry_summary
    echo ""

    log "Setup complete!"
    echo ""
    echo "Next steps:"
    echo "  1. Run: ./connect-mcp.sh <mcp-name> to test individual MCPs"
    echo "  2. Run: ./create-agent-config.sh <skill-name> to create agent.json"
    echo "  3. Copy agent.json to your project root"
    echo ""
}

main "$@"
