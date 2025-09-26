#!/usr/bin/env bash
set -euo pipefail
TOKEN=${1:-${REACT_APP_GLOBAL_API_TOKEN:-}}
if [ -z "$TOKEN" ]; then
  echo "Usage: ./build-with-token.sh <token> or set REACT_APP_GLOBAL_API_TOKEN env"
  exit 1
fi

# Resolve script directory (works no matter where the script is invoked from)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# frontend root is script_dir/..
FRONTEND_DIR="${SCRIPT_DIR}/.."

pushd "$FRONTEND_DIR" >/dev/null
export REACT_APP_GLOBAL_API_TOKEN="$TOKEN"
echo "Building frontend with REACT_APP_GLOBAL_API_TOKEN (token not shown)..."
npm run build || { echo "npm run build failed"; popd >/dev/null; exit 1; }
echo "Build finished in frontend/build"
popd >/dev/null
