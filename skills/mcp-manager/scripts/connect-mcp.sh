#!/usr/bin/env bash
#
# connect-mcp.sh - Connect to a specific MCP server
#
# Usage: ./connect-mcp.sh <mcp-name> [--test] [--info]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REGISTRY_FILE="$SCRIPT_DIR/../references/mcp-registry.json"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Flags
TEST_MODE=false
INFO_ONLY=false

usage() {
    echo "Usage: $0 <mcp-name> [options]"
    echo ""
    echo "Connect to a specific MCP documentation server."
    echo ""
    echo "Available MCPs:"
    echo "  nextjs       - Next.js App Router documentation"
    echo "  react        - React 19 documentation"
    echo "  tailwind     - Tailwind CSS v4 documentation"
    echo "  typescript   - TypeScript 5.x documentation"
    echo "  better-auth  - Better Auth documentation"
    echo "  fastapi      - FastAPI documentation"
    echo "  sqlmodel     - SQLModel documentation"
    echo "  neon         - Neon Postgres documentation"
    echo ""
    echo "Options:"
    echo "  --test       Test the connection without starting server"
    echo "  --info       Show MCP configuration info only"
    echo "  -h, --help   Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 nextjs           # Connect to Next.js docs server"
    echo "  $0 fastapi --test   # Test FastAPI connection"
    echo "  $0 react --info     # Show React MCP info"
}

log() {
    echo -e "${BLUE}[MCP]${NC} $1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

info() {
    echo -e "${CYAN}ℹ${NC} $1"
}

# Get MCP configuration from registry (with fallback)
get_mcp_config() {
    local mcp_name="$1"
    local field="$2"

    # Try jq first
    if command -v jq &> /dev/null && [[ -f "$REGISTRY_FILE" ]]; then
        jq -r ".mcps[\"$mcp_name\"].$field // empty" "$REGISTRY_FILE"
        return
    fi

    # Fallback: hardcoded values for known MCPs
    case "$mcp_name" in
        nextjs)
            case "$field" in
                name) echo "Next.js Documentation" ;;
                url) echo "https://nextjs.org/docs" ;;
                version) echo "15.x" ;;
                category) echo "frontend" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        react)
            case "$field" in
                name) echo "React Documentation" ;;
                url) echo "https://react.dev" ;;
                version) echo "19.x" ;;
                category) echo "frontend" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        tailwind)
            case "$field" in
                name) echo "Tailwind CSS Documentation" ;;
                url) echo "https://tailwindcss.com/docs" ;;
                version) echo "4.x" ;;
                category) echo "styling" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        typescript)
            case "$field" in
                name) echo "TypeScript Documentation" ;;
                url) echo "https://www.typescriptlang.org/docs" ;;
                version) echo "5.x" ;;
                category) echo "language" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        better-auth)
            case "$field" in
                name) echo "Better Auth Documentation" ;;
                url) echo "https://www.better-auth.com/docs" ;;
                version) echo "latest" ;;
                category) echo "auth" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        fastapi)
            case "$field" in
                name) echo "FastAPI Documentation" ;;
                url) echo "https://fastapi.tiangolo.com" ;;
                version) echo "0.115.x" ;;
                category) echo "backend" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        sqlmodel)
            case "$field" in
                name) echo "SQLModel Documentation" ;;
                url) echo "https://sqlmodel.tiangolo.com" ;;
                version) echo "0.0.x" ;;
                category) echo "database" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        neon)
            case "$field" in
                name) echo "Neon Postgres Documentation" ;;
                url) echo "https://neon.tech/docs" ;;
                version) echo "latest" ;;
                category) echo "database" ;;
                package) echo "@anthropic/mcp-docs-server" ;;
                *) echo "" ;;
            esac
            ;;
        *)
            echo ""
            ;;
    esac
}

# Check if MCP exists in registry
mcp_exists() {
    local mcp_name="$1"

    if ! command -v jq &> /dev/null; then
        # Fallback: check known MCPs
        case "$mcp_name" in
            nextjs|react|tailwind|typescript|better-auth|fastapi|sqlmodel|neon)
                return 0
                ;;
            *)
                return 1
                ;;
        esac
    fi

    local result=$(jq -r ".mcps[\"$mcp_name\"] // empty" "$REGISTRY_FILE")
    [[ -n "$result" ]]
}

# Show MCP info
show_mcp_info() {
    local mcp_name="$1"

    echo ""
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║  MCP Info: $mcp_name${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
    echo ""

    local name=$(get_mcp_config "$mcp_name" "name")
    local url=$(get_mcp_config "$mcp_name" "url")
    local version=$(get_mcp_config "$mcp_name" "version")
    local category=$(get_mcp_config "$mcp_name" "category")
    local package=$(get_mcp_config "$mcp_name" "package")
    local tags=$(get_mcp_config "$mcp_name" "tags | join(\", \")")

    echo "  Name:     $name"
    echo "  URL:      $url"
    echo "  Version:  $version"
    echo "  Category: $category"
    echo "  Package:  $package"
    echo "  Tags:     $tags"
    echo ""

    echo "  Connection command:"
    echo -e "  ${CYAN}npx -y @anthropic/mcp-docs-server --url \"$url\"${NC}"
    echo ""
}

# Test MCP connection
test_mcp_connection() {
    local mcp_name="$1"
    local url=$(get_mcp_config "$mcp_name" "url")

    log "Testing connection to $mcp_name..."

    # Test URL accessibility
    if curl -s --head --connect-timeout 10 "$url" &> /dev/null; then
        success "Documentation URL is accessible: $url"
    else
        error "Cannot reach documentation URL: $url"
        return 1
    fi

    # Test npx package
    log "Verifying MCP package..."
    if npx -y @anthropic/mcp-docs-server --help &> /dev/null; then
        success "MCP docs server package is available"
    else
        error "MCP docs server package not accessible"
        return 1
    fi

    success "Connection test passed for $mcp_name"
    return 0
}

# Generate connection command output
generate_connection_output() {
    local mcp_name="$1"
    local url=$(get_mcp_config "$mcp_name" "url")
    local name=$(get_mcp_config "$mcp_name" "name")

    echo ""
    echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║  Ready to Connect: $mcp_name${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
    echo ""

    info "$name"
    echo ""

    echo "Add to your agent.json mcpServers:"
    echo ""
    echo -e "${CYAN}\"$mcp_name\": {"
    echo "  \"command\": \"npx\","
    echo "  \"args\": [\"-y\", \"@anthropic/mcp-docs-server\", \"--url\", \"$url\"]"
    echo -e "}${NC}"
    echo ""

    echo "Or run directly:"
    echo -e "  ${CYAN}npx -y @anthropic/mcp-docs-server --url \"$url\"${NC}"
    echo ""
}

# Main
main() {
    # Parse arguments
    local mcp_name=""

    while [[ $# -gt 0 ]]; do
        case $1 in
            --test)
                TEST_MODE=true
                shift
                ;;
            --info)
                INFO_ONLY=true
                shift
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
                mcp_name="$1"
                shift
                ;;
        esac
    done

    # Validate MCP name
    if [[ -z "$mcp_name" ]]; then
        error "MCP name is required"
        echo ""
        usage
        exit 1
    fi

    # Normalize MCP name (lowercase)
    mcp_name=$(echo "$mcp_name" | tr '[:upper:]' '[:lower:]')

    # Check if MCP exists
    if ! mcp_exists "$mcp_name"; then
        error "Unknown MCP: $mcp_name"
        echo ""
        echo "Available MCPs: nextjs, react, tailwind, typescript, better-auth, fastapi, sqlmodel, neon"
        exit 1
    fi

    # Execute based on mode
    if [[ "$INFO_ONLY" == "true" ]]; then
        show_mcp_info "$mcp_name"
    elif [[ "$TEST_MODE" == "true" ]]; then
        test_mcp_connection "$mcp_name"
    else
        show_mcp_info "$mcp_name"
        generate_connection_output "$mcp_name"
    fi
}

main "$@"
