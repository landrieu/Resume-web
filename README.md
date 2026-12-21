# Web resume (www.landrieu.cc)

- **New version** (root of this repo), live at https://www.landrieu.cc/ since 2026-12-21. Built from the Claude Design
  artifact "Lionel Andrieu — Web Resume" (https://claude.ai/artifact/MxnQbxveczfRu1q5inFnpj), boards `Main` (desktop) and `Mobile`.
- **Previous version** (`classic/`, 2020 to 2026), still public at https://www.landrieu.cc/classic/.

## Files

- `design/` the two design boards. `node build.mjs` turns them into `index.html`
  (desktop board above 760px wide, mobile board below). Edit a board, then rebuild.
- `index.html`, `favicon.ico`, `img/`, `resume/`, `robots.txt`, `sitemap.xml` are what the server serves at `/`.
- `classic/` the old site, unchanged.
- `deploy.sh` / `rollback.sh` the one-time server switch (done 2026-12-21): `/var/www/home` serves `/`,
  the old `/var/www/resume` serves `/classic/`.
- `preview/` screenshots.

## Updating the live site

```bash
rsync -a --exclude classic --exclude design --exclude preview --exclude '*.sh' --exclude '*.mjs' --exclude '*.md' --exclude _config.yml --exclude .git ./ lio@159.203.32.51:web-resume-2026/
ssh -t lio@159.203.32.51 'sudo cp -r ~/web-resume-2026/. /var/www/home/'
```
