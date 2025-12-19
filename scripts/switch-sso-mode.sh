#!/bin/bash

# SSO Mode Switcher Script for login-poc
# Usage: ./scripts/switch-sso-mode.sh [subdomain|different-domain]

MODE=${1:-""}

if [ -z "$MODE" ]; then
  echo "Usage: ./scripts/switch-sso-mode.sh [subdomain|different-domain]"
  echo ""
  echo "Current SSO mode:"
  if [ -f .env.local ]; then
    grep NEXT_PUBLIC_SSO_MODE .env.local || echo "  Not set (auto-detect)"
  else
    echo "  Not set (auto-detect)"
  fi
  exit 1
fi

if [ "$MODE" != "subdomain" ] && [ "$MODE" != "different-domain" ]; then
  echo "Error: Mode must be 'subdomain' or 'different-domain'"
  exit 1
fi

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
  touch .env.local
fi

# Remove existing SSO_MODE line
sed -i '/NEXT_PUBLIC_SSO_MODE/d' .env.local

# Add new SSO_MODE
echo "NEXT_PUBLIC_SSO_MODE=$MODE" >> .env.local

if [ "$MODE" == "subdomain" ]; then
  echo "✅ Switched to SUBDOMAIN mode"
  echo ""
  echo "⚠️  Don't forget to set NEXT_PUBLIC_ROOT_DOMAIN in .env.local:"
  echo "   Example: NEXT_PUBLIC_ROOT_DOMAIN=example.com"
else
  echo "✅ Switched to DIFFERENT-DOMAIN mode"
fi

echo ""
echo "📝 Restart your dev server for changes to take effect:"
echo "   npm run dev"

