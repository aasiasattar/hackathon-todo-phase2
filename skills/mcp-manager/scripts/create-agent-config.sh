#!/usr/bin/env bash
#
# create-agent-config.sh - Create agent.json configuration for a skill
#
# Usage: ./create-agent-config.sh <skill-name> [mcp1,mcp2,...] [--output <path>] [--preset <preset-name>]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REGISTRY_FILE="$SCRIPT_DIR/../references/mcp-registry.json"
MAPPINGS_FILE="$SCRIPT_DIR/../references/skill-mcp-mappings.json"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Defaults
OUTPUT_PATH=""
PRESET=""
MCPS=""
AUTO_DETECT=true

usage() {
    echo "Usage: $0 <skill-name> [mcp1,mcp2,...] [options]"
    echo ""
    echo "Create an agent.json configuration file for a skill."
    echo ""
    echo "Arguments:"
    echo "  skill-name         Name of the skill/agent"
    echo "  mcp1,mcp2,...      Comma-separated list of MCPs (optional)"
    echo ""
    echo "Options:"
    echo "  --output, -o PATH  Output path for agent.json (default: ./agent.json)"
    echo "  --preset NAME      Use a preset: fullstack, frontend-only, backend-only, minimal"
    echo "  --no-auto          Disable auto-detection of MCPs from skill name"
    echo "  -h, --help         Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 frontend-dev                     # Auto-detect MCPs from name"
    echo "  $0 my-api fastapi,sqlmodel,neon    # Specify MCPs explicitly"
    echo "  $0 fullstack-app --preset fullstack # Use preset"
    echo "  $0 my-skill -o ./skills/my-skill/agent.json"
}

log() {
    echo -e "${BLUE}[Config]${NC} $1"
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

# Get MCP configuration from registry
get_mcp_config() {
    local mcp_name="$1"
    jq -r ".mcps[\"$mcp_name\"]" "$REGISTRY_FILE"
}

# Get preset MCPs
get_preset_mcps() {
    local preset_name="$1"
    jq -r ".presets[\"$preset_name\"] | join(\",\")" "$REGISTRY_FILE"
}

# Auto-detect MCPs based on skill name
auto_detect_mcps() {
    local skill_name="$1"
    local detected_mcps=""

    if ! command -v jq &> /dev/null || [[ ! -f "$MAPPINGS_FILE" ]]; then
        # Fallback: simple pattern matching
        case "$skill_name" in
            *frontend*|*ui*|*component*)
                detected_mcps="nextjs,react,tailwind,typescript"
                ;;
            *backend*|*api*)
                detected_mcps="fastapi,sqlmodel,neon"
                ;;
            *auth*|*login*)
                detected_mcps="better-auth,nextjs"
                ;;
            *database*|*db*|*model*)
                detected_mcps="sqlmodel,neon"
                ;;
            *fullstack*|*implement*)
                detected_mcps="nextjs,react,tailwind,typescript,fastapi,sqlmodel,neon,better-auth"
                ;;
            *)
                detected_mcps="nextjs,typescript"
                ;;
        esac
        echo "$detected_mcps"
        return
    fi

    # Use mappings file for smarter detection
    local skill_lower=$(echo "$skill_name" | tr '[:upper:]' '[:lower:]')
    local mappings_count=$(jq '.mappings | length' "$MAPPINGS_FILE")
    local matched_mcps=()

    for ((i=0; i<mappings_count; i++)); do
        local patterns=$(jq -r ".mappings[$i].patterns[]" "$MAPPINGS_FILE")

        for pattern in $patterns; do
            # Convert glob to regex
            local regex=$(echo "$pattern" | sed 's/\*/.*?/g')
            if [[ "$skill_lower" =~ $regex ]]; then
                local mcps=$(jq -r ".mappings[$i].mcps[]" "$MAPPINGS_FILE")
                for mcp in $mcps; do
                    # Add if not already present
                    if [[ ! " ${matched_mcps[*]} " =~ " $mcp " ]]; then
                        matched_mcps+=("$mcp")
                    fi
                done
                break
            fi
        done
    done

    # If no matches, use defaults
    if [[ ${#matched_mcps[@]} -eq 0 ]]; then
        local defaults=$(jq -r '.defaultMcps | join(",")' "$MAPPINGS_FILE")
        echo "$defaults"
    else
        echo "$(IFS=,; echo "${matched_mcps[*]}")"
    fi
}

# Generate agent.json content
generate_agent_json() {
    local skill_name="$1"
    local mcps_csv="$2"

    IFS=',' read -ra mcp_array <<< "$mcps_csv"

    # Start JSON
    local json="{\n"
    json+="  \"name\": \"$skill_name\",\n"
    json+="  \"description\": \"Agent configuration for $skill_name\",\n"
    json+="  \"mcpServers\": {\n"

    local first=true
    for mcp in "${mcp_array[@]}"; do
        mcp=$(echo "$mcp" | xargs)  # Trim whitespace

        # Get MCP config
        local url=""
        if command -v jq &> /dev/null && [[ -f "$REGISTRY_FILE" ]]; then
            url=$(jq -r ".mcps[\"$mcp\"].url // empty" "$REGISTRY_FILE")
        fi

        # Fallback URLs
        if [[ -z "$url" ]]; then
            case "$mcp" in
                nextjs) url="https://nextjs.org/docs" ;;
                react) url="https://react.dev" ;;
                tailwind) url="https://tailwindcss.com/docs" ;;
                typescript) url="https://www.typescriptlang.org/docs" ;;
                better-auth) url="https://www.better-auth.com/docs" ;;
                fastapi) url="https://fastapi.tiangolo.com" ;;
                sqlmodel) url="https://sqlmodel.tiangolo.com" ;;
                neon) url="https://neon.tech/docs" ;;
                *) continue ;;
            esac
        fi

        if [[ "$first" == "true" ]]; then
            first=false
        else
            json+=",\n"
        fi

        json+="    \"$mcp\": {\n"
        json+="      \"command\": \"npx\",\n"
        json+="      \"args\": [\"-y\", \"@anthropic/mcp-docs-server\", \"--url\", \"$url\"]\n"
        json+="    }"
    done

    json+="\n  }\n"
    json+="}"

    echo -e "$json"
}

# Main
main() {
    local skill_name=""

    # Parse arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --output|-o)
                OUTPUT_PATH="$2"
                shift 2
                ;;
            --preset)
                PRESET="$2"
                shift 2
                ;;
            --no-auto)
                AUTO_DETECT=false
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
                if [[ -z "$skill_name" ]]; then
                    skill_name="$1"
                elif [[ -z "$MCPS" ]]; then
                    MCPS="$1"
                fi
                shift
                ;;
        esac
    done

    # Validate skill name
    if [[ -z "$skill_name" ]]; then
        error "Skill name is required"
        echo ""
        usage
        exit 1
    fi

    # Set default output path
    if [[ -z "$OUTPUT_PATH" ]]; then
        OUTPUT_PATH="./agent.json"
    fi

    echo ""
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║  Create Agent Configuration                ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
    echo ""

    log "Skill: $skill_name"

    # Determine MCPs to use
    local final_mcps=""

    if [[ -n "$PRESET" ]]; then
        log "Using preset: $PRESET"
        final_mcps=$(get_preset_mcps "$PRESET")
        if [[ -z "$final_mcps" || "$final_mcps" == "null" ]]; then
            error "Unknown preset: $PRESET"
            echo "Available presets: fullstack, frontend-only, backend-only, minimal"
            exit 1
        fi
    elif [[ -n "$MCPS" ]]; then
        log "Using specified MCPs"
        final_mcps="$MCPS"
    elif [[ "$AUTO_DETECT" == "true" ]]; then
        log "Auto-detecting MCPs from skill name..."
        final_mcps=$(auto_detect_mcps "$skill_name")
    else
        error "No MCPs specified and auto-detection disabled"
        exit 1
    fi

    log "MCPs: $final_mcps"
    echo ""

    # Generate configuration
    local config=$(generate_agent_json "$skill_name" "$final_mcps")

    # Output
    if [[ "$OUTPUT_PATH" == "-" ]]; then
        echo "$config"
    else
        # Create directory if needed
        local output_dir=$(dirname "$OUTPUT_PATH")
        mkdir -p "$output_dir"

        echo "$config" > "$OUTPUT_PATH"
        success "Created: $OUTPUT_PATH"

        echo ""
        echo "Configuration:"
        echo -e "${CYAN}"
        cat "$OUTPUT_PATH"
        echo -e "${NC}"
    fi

    echo ""
    log "Done! Add this agent.json to your skill or project."
}

main "$@"
