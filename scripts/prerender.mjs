// Renders the built SPA once with headless Chrome and writes the fully
// mounted DOM back into dist/index.html, so crawlers that don't execute JS
// (search engines, AI scrapers) see real content instead of an empty <div id="root">.
import { preview } from 'vite'
import puppeteer from 'puppeteer'
import { writeFileSync } from 'node:fs'

const server = await preview({ preview: { port: 4173 }, logLevel: 'silent' })
const url = server.resolvedUrls.local[0]

const browser = await puppeteer.launch()
const page = await browser.newPage()
await page.goto(url, { waitUntil: 'networkidle0' })
const html = await page.content()
await browser.close()
await new Promise((resolve) => server.httpServer.close(resolve))

writeFileSync('dist/index.html', html)
console.log('Prerendered dist/index.html')
