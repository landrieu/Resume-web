#!/bin/bash
# Puts the old web resume back at / (undoes deploy.sh). Run: sudo bash ~/web-resume-rollback.sh
set -euo pipefail
cp -a /root/web-resume-2026-12-21/default.nginx /etc/nginx/sites-available/default
nginx -t && systemctl reload nginx && echo "Old resume is back at /"
