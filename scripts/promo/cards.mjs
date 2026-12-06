import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'

const OUT = fileURLToPath(new URL('./cards/', import.meta.url))
await mkdir(OUT, { recursive: true })

const baseCss = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; }
  body {
    background: #F2EDE0; color: #1B1813;
    font-family: "Segoe UI", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    padding: 150px 96px 300px;
    display: flex; flex-direction: column; justify-content: center;
    position: relative; overflow: hidden;
  }
  .serif { font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; font-weight: 600; letter-spacing: -0.02em; line-height: 1.02; }
  .brand { position: absolute; top: 96px; left: 96px; display: flex; align-items: center; gap: 14px; font-size: 30px; font-weight: 600; letter-spacing: -0.01em; }
  .brand i { width: 46px; height: 46px; display: grid; place-items: center; background: #1B1813; color: #F2EDE0; border-radius: 3px; font-family: Georgia, serif; font-style: normal; font-size: 28px; }
  .brand b { color: #A63A24; font-weight: 600; }
  .kicker { font-size: 26px; letter-spacing: 0.02em; color: #6A6252; margin-bottom: 34px; }
  .rule { height: 2px; background: #1B1813; width: 84px; margin: 42px 0; }
  .foot { position: absolute; bottom: 210px; left: 96px; right: 96px; font-size: 24px; color: #6A6252; display: flex; justify-content: space-between; border-top: 1px solid rgba(27,24,19,0.16); padding-top: 26px; }
  .mark { position: absolute; right: -120px; bottom: 340px; width: 620px; height: 620px; border-radius: 50%; border: 2px solid rgba(27,24,19,0.10); }
  .mark::after { content: ""; position: absolute; inset: 90px; border-radius: 50%; border: 2px solid rgba(166,58,36,0.24); }
  .accent { color: #A63A24; }
  .mono { font-family: "Cascadia Mono", Consolas, monospace; }
`

const cards = {
  hook: `<div class="brand"><i>A</i> <span>adjacent<b>.</b></span></div>
    <p class="kicker">The five minute read on your job</p>
    <h1 class="serif" style="font-size:132px">Your job<br>isn't <span class="accent">one</span><br>job.</h1>
    <div class="rule"></div>
    <p style="font-size:40px;line-height:1.35;max-width:760px;color:#3A352B">It's about thirty tasks. AI is taking some of them. Not all of them.</p>
    <div class="mark"></div>
    <div class="foot"><span>Know your next move</span><span class="mono">01 / 03</span></div>`,

  stat: `<div class="brand"><i>A</i> <span>adjacent<b>.</b></span></div>
    <p class="kicker">Titles lie. Tasks don't.</p>
    <h1 class="serif" style="font-size:120px">Score the<br><span class="accent">tasks.</span><br>Keep the rest.</h1>
    <div class="rule"></div>
    <p style="font-size:38px;line-height:1.4;max-width:800px;color:#3A352B">A 0&ndash;100 exposure score, the tasks that are still yours, and three roles you can reach from here.</p>
    <div class="mark"></div>
    <div class="foot"><span>No account. No upload.</span><span class="mono">02 / 03</span></div>`,

  cta: `<div class="brand"><i>A</i> <span>adjacent<b>.</b></span></div>
    <h1 class="serif" style="font-size:168px;line-height:0.92">Know<br>your next<br>move.</h1>
    <div class="rule"></div>
    <p style="font-size:40px;line-height:1.4;max-width:780px;color:#3A352B">Score your job free in the browser. Four weeks, one plan, three adjacent roles.</p>
    <div style="margin-top:64px;display:inline-flex;align-items:center;gap:22px;background:#1B1813;color:#F2EDE0;padding:30px 40px;border-radius:4px;font-size:34px;font-weight:600;align-self:flex-start">
      frost260-sys.github.io/app <span style="color:#F2EDE0">&#8599;</span>
    </div>
    <div class="mark"></div>
    <div class="foot"><span>Free &middot; local-first &middot; no account</span><span class="mono">03 / 03</span></div>`
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })
for (const [name, html] of Object.entries(cards)) {
  await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>' + baseCss + '</style></head><body>' + html + '</body></html>')
  await page.waitForTimeout(250)
  await page.screenshot({ path: OUT + name + '.png' })
  console.log('card', name)
}
await browser.close()
