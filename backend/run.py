#!/usr/bin/env python3
"""
Startup script for the TaskFlow API.

Usage:
    python run.py          # Development mode (auto-reload)
    python run.py --prod   # Production mode
"""
import sys
import uvicorn


def main():
    # Check for production flag
    is_prod = "--prod" in sys.argv

    if is_prod:
        # Production settings
        uvicorn.run(
            "src.main:app",
            host="0.0.0.0",
            port=8000,
            workers=4,
            log_level="info",
        )
    else:
        # Development settings
        uvicorn.run(
            "src.main:app",
            host="127.0.0.1",
            port=8000,
            reload=True,
            log_level="debug",
        )


if __name__ == "__main__":
    main()
