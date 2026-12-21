// Builds index.html from the two Claude Design boards in design/.
// The desktop board shows above 760px wide, the mobile board below.
import { readFileSync, writeFileSync } from 'node:fs';

const ACCENT = '#C8F046';
const PDF = 'resume/CV-LionelAndrieu.pdf';
const CLASSIC = 'classic/';
const STACK = ['React', 'Next.js', 'React Native', 'TypeScript', 'Node.js', 'GraphQL', 'AWS', 'Azure DevOps', 'ContentStack', 'Expo', 'Jest', 'Serverless'];

function board(file, prefix) {
  const src = readFileSync(new URL(`./design/${file}`, import.meta.url), 'utf8');
  const css = src.match(/<style>([\s\S]*?)<\/style>/)[1];
  let body = src.match(/<\/helmet>\s*([\s\S]*?)<\/x-dc>/)[1];

  body = body
    .replaceAll('{{accent}}', ACCENT)
    .replaceAll('{{clock}}', '<span data-clock>Sydney · local time</span>')
    .replace(/<sc-for[^>]*>\s*([\s\S]*?)\s*<\/sc-for>/, (_, tpl) =>
      [...STACK, ...STACK].map((t) => tpl.replace('{{m.t}}', t)).join('\n'))
    .replaceAll('https://www.landrieu.cc/resume/CV-LionelAndrieu.pdf', PDF)
    .replaceAll(`href="${PDF}"`, `href="${PDF}" target="_blank" rel="noopener"`)
    .replace(/href="(https:\/\/(?:github|linkedin)\.com[^"]*)"/g, 'href="$1" target="_blank" rel="noopener"')
    // No photo for now (Leo, 2026-12-21): the placeholder is left out.
    .replace(/<div data-picture-slot[^>]*>[^<]*<\/div>\s*/, '')
    // A link to the previous version in the footer.
    .replace(/<span>© 2026<\/span>/, `<span><a class="lnk" href="${CLASSIC}">Previous version</a> · © 2026</span>`);

  if (prefix) {
    // The mobile board gets its own ids so anchors work while the other board is hidden.
    body = body.replace(/id="([a-z]+)"/g, `id="${prefix}$1"`).replace(/href="#([a-z]+)"/g, `href="#${prefix}$1"`);
  }
  return { css, body };
}

const desk = board('Main.dc.html');
const mob = board('Mobile.dc.html', 'm-');

const scope = (css, sel) => css
  .replace('*{box-sizing:border-box}', `${sel} *{box-sizing:border-box}`)
  .replace(/body\{[^}]*\}/, '');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Lionel Andrieu · Full-stack engineer in Sydney</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="Lionel Andrieu">
<meta name="description" content="Web resume of Lionel Andrieu, full-stack engineer in Sydney: React, React Native, Next.js and Node.js for enterprise teams.">
<meta name="theme-color" content="#0A0C10">
<meta property="og:type" content="website">
<meta property="og:title" content="Lionel Andrieu · Web resume">
<meta property="og:description" content="Full-stack engineer in Sydney with 7+ years shipping React, React Native and Node.js products.">
<meta property="og:image" content="https://www.landrieu.cc/img/linkedin_thumbnail.png">
<meta property="og:url" content="https://www.landrieu.cc/">
<link rel="canonical" href="https://www.landrieu.cc/">
<link rel="icon" href="favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap">
<style>
body{margin:0;background:#0A0C10}
html{scroll-behavior:smooth}
.v-mob{display:none}
@media (max-width:760px){.v-desk{display:none}.v-mob{display:block}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
<style>
${scope(desk.css, '.v-desk')}
</style>
<style>
${scope(mob.css, '.v-mob')}
</style>
</head>
<body>
<div class="v-desk">
${desk.body.trim()}
</div>
<div class="v-mob">
${mob.body.trim()}
</div>
<script>
(function () {
  var els = document.querySelectorAll('[data-clock]');
  function tick() {
    try {
      var t = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
      els.forEach(function (el) { el.textContent = 'Sydney · ' + t.toLowerCase(); });
    } catch (e) {}
  }
  tick();
  setInterval(tick, 20000);
})();
</script>
</body>
</html>
`;

writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('index.html', html.length, 'bytes');
