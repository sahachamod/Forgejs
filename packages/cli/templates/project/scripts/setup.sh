#!/usr/bin/env bash
set -euo pipefail

echo "=== __APP_NAME__ Development Setup ==="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "Node.js is not installed. Please install Node.js 18+ from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "Node.js 18+ is required. You have $(node -v)"
  exit 1
fi
echo "Node.js $(node -v)"

# Check npm
if command -v npm &> /dev/null; then
  echo "npm $(npm -v)"
else
  echo "npm not found"
  exit 1
fi

# Check Docker (optional)
if command -v docker &> /dev/null; then
  echo "Docker $(docker --version | awk '{print $3}' | tr -d ',')"
else
  echo "Docker not found (optional — needed for database containers)"
fi

echo ""

# Install dependencies
echo "Installing dependencies..."
npm install

echo ""

# Copy env file if it doesn't exist
if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    echo "Created .env from .env.example — edit it with your settings"
  fi
else
  echo ".env already exists"
fi

echo ""
echo "Setup complete! Run 'forgejs dev' to start developing."
