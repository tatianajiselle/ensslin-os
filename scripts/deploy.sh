#!/usr/bin/env bash
set -euo pipefail

host="${DEPLOY_HOST:?set DEPLOY_HOST to the server login, for example deploy@example.com}"
root="${DEPLOY_ROOT:-/var/www/ensslin-os}"

cd "$(dirname "$0")/.."

npm run build
rsync -az --delete-after --delay-updates --rsync-path="sudo rsync" --exclude key.js --exclude .DS_Store --exclude Caddyfile dist/ "$host:$root/"
rsync -az --rsync-path="sudo rsync" deploy/Caddyfile "$host:$root/Caddyfile"
ssh "$host" "sudo chown -R root:root '$root' && sudo systemctl reload caddy"
