#!/bin/bash
# Puts the new web resume live on www.landrieu.cc and keeps the old one at /classic/.
# Run on the server as: sudo bash ~/web-resume-deploy.sh
# Before: the new files are in ~lio/web-resume-2026 (copied there without sudo).
set -euo pipefail

NEW_SRC=/home/lio/web-resume-2026
NEW_DIR=/var/www/home
OLD_DIR=/var/www/resume
CONF=/etc/nginx/sites-available/default
BACKUP=/root/web-resume-2026-12-21

[ "$(id -u)" = 0 ] || { echo "Run with sudo"; exit 1; }
[ -f "$NEW_SRC/index.html" ] || { echo "Missing $NEW_SRC/index.html"; exit 1; }
grep -q $'^\t\troot /var/www/resume;$' "$CONF" || { echo "Homepage root line not found in $CONF, nothing changed"; exit 1; }

mkdir -p "$BACKUP"
cp -a "$CONF" "$BACKUP/default.nginx"

# 1. New site, owned by root, read-only for everyone else.
rm -rf "$NEW_DIR"
cp -r "$NEW_SRC" "$NEW_DIR"
chown -R root:root "$NEW_DIR"
find "$NEW_DIR" -type d -exec chmod 755 {} +
find "$NEW_DIR" -type f -exec chmod 644 {} +

# 2. nginx: / serves the new site, /classic/ serves the old folder unchanged.
python3 - "$CONF" <<'PY'
import sys
p = sys.argv[1]
s = open(p).read()
old = "\tlocation / {\n\t\troot /var/www/resume;\n\t\tindex index.html index.htm;\n\t}\n"
new = ("\tlocation / {\n\t\troot /var/www/home;\n\t\tindex index.html index.htm;\n\t}\n\n"
       "\t# Previous web resume (2020 to 2026), kept public\n"
       "\tlocation = /classic {\n\t\treturn 301 /classic/;\n\t}\n"
       "\tlocation /classic/ {\n\t\talias /var/www/resume/;\n\t\tindex index.html;\n\t}\n")
assert s.count(old) == 1, "location / block not found exactly once"
open(p, "w").write(s.replace(old, new))
PY

if nginx -t; then
  systemctl reload nginx
  echo "Done. New: https://www.landrieu.cc/  Old: https://www.landrieu.cc/classic/"
else
  echo "nginx test failed, putting the old config back"
  cp -a "$BACKUP/default.nginx" "$CONF"
  nginx -t && systemctl reload nginx
  exit 1
fi
