#!/usr/bin/env bash
set -e

cd backend

# Create virtualenv if it doesn't exist
if [ ! -d ".venv" ]; then
  python -m venv .venv
fi

# Activate
source .venv/Scripts/activate 2>/dev/null || source .venv/bin/activate

# Install deps
pip install -r requirements.txt -q

# Install Playwright browsers (only needed if using Playwright scraper fallback)
# playwright install chromium

# Copy env if missing
if [ ! -f ".env" ]; then
  cp .env.example .env
fi

# Run
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
