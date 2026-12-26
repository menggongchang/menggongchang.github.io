#!/bin/bash
set -euo pipefail

echo -e "\033[0;32mDeploying updates to GitHub...\033[0m"

# Clean previous build artifacts while preserving public/.git
if [ -d public ]; then
  find public -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
fi

# Build the project.
hugo -t even --minify

# Go to public folder
cd public

# Add changes to git.
git add -A

if git diff --cached --quiet; then
  echo "No changes to deploy."
  exit 0
fi

# Commit changes.
msg="rebuilding site $(date '+%Y-%m-%d %H:%M:%S')"
if [ $# -eq 1 ]; then
  msg="$1"
fi
git commit -m "$msg"

# Push build repo.
git push origin master
