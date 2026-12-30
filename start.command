#!/bin/zsh
cd "$(dirname "$0")"
export PATH="$HOME/.local/node/bin:/usr/local/bin:/opt/homebrew/bin:$PATH"
if ! command -v npm >/dev/null 2>&1; then
  echo "没有找到 npm。请先安装 Node.js，或确认 $HOME/.local/node/bin 可用。"
  exit 1
fi
if [ ! -d node_modules ]; then
  npm install
fi
npm run dev -- --host
