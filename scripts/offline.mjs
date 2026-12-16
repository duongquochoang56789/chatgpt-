// Bake a file:// build so the player never needs a local server or CDN.
import { build } from 'vite'
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
const { output } = await build({
  logLevel: 'error',
  build: {
    write: false,
    assetsInlineLimit: 0,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const names = output.map((f) => f.fileName)
const js = output.filter((f) => f.type === 'chunk')
if (js.length !== 1) throw Error('Expected a single JS bundle ' + names)
const data = (type, v) => 'data:' + type + ';base64,' + Buffer.from(v).toString('base64')
const fonts = output.find((f) => f.fileName.endsWith('.css')).source
const css = fonts.replace(/url\((?:["']?)(?:\.\/)?([^)"']+\.(woff2?))["']?\)/g, (_m, name, ext) => {
  const f = output.find((f) => f.fileName.endsWith(name))
  return 'url(' + data('font/' + ext, f.source) + ')'
})
const images = Object.fromEntries(
  readdirSync('public/art').map((name) => [
    name.split('.')[0],
    readFileSync('public/art/' + name).toString('base64'),
  ]),
)
const art = `
window.HANA_ART={}
for(const [name,data] of Object.entries(${JSON.stringify(images)})){
  const buffer=Uint8Array.from(atob(data), c=>c.charCodeAt(0))
  window.HANA_ART[name]=URL.createObjectURL(new Blob([buffer],{type:"image/webp"}))
}`
const credits = readFileSync('public/THIRD-PARTY.txt', 'utf8').replaceAll('--', '—')
const html = readFileSync('index.html', 'utf8')
  .replaceAll(/\s*<link rel="preload"[^>]+>/g, '')
  .replace('./sakura.svg', data('image/svg+xml', readFileSync('public/sakura.svg')))
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script[^>]+><\/script>/,
    () =>
      '<script>' +
      art +
      '</script>\n<script type="module">' +
      js[0].code.replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
mkdirSync('release', { recursive: true })
writeFileSync('release/Hana.html', html + '\n<!--\n' + credits + '\n-->')
console.log('Created release/Hana.html (' + (html.length / 1048576).toFixed(1) + ' MiB)')
