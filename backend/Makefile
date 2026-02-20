.PHONY: install dev prod clean test lint

# Install dependencies
install:
	python3 -m venv venv
	./venv/bin/pip install --upgrade pip
	./venv/bin/pip install -r requirements.txt

# Run development server (with auto-reload)
dev:
	./venv/bin/python run.py

# Run production server
prod:
	./venv/bin/python run.py --prod

# Clean up
clean:
	rm -rf __pycache__ .pytest_cache
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true

# Run tests
test:
	./venv/bin/pytest tests/ -v

# Lint code
lint:
	./venv/bin/ruff check src/
	./venv/bin/ruff format src/ --check

# Initialize database
initdb:
	./venv/bin/python -c "from src.core.database import init_db; init_db(); print('Database initialized')"

# Generate JWT secret
secret:
	@python3 -c "import secrets; print(secrets.token_urlsafe(32))"
