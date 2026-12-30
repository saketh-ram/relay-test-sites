// Sends one request from every site to a throwaway local Relay. Run from the Relay project:
// RELAY_TEST_PORT=9362 python -B Work/browser.py "../../Relay-test-sites/check.cjs"
// The shop and the chat are set up first, as an owner would, and then used as a customer.
const path = require('node:path'), fs = require('node:fs'), os = require('node:os'), http = require('node:http')
const { execFileSync } = require('node:child_process')
const { chromium } = require(path.join(process.cwd(), 'node_modules/playwright-core'))
const base = 'http://127.0.0.1:' + (process.env.RELAY_TEST_PORT || 9347)
const TEMPLATE = { 'sparkle-cleaning': 'quote', 'pipewise-plumbing': 'repair', 'volt-electric': 'quote', 'happy-paws': 'visit', 'summit-events': 'workshop', 'lumen-studio': 'job' }
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
;(async () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'sites-'))
  fs.cpSync(__dirname, copy, { recursive: true, filter: s => !s.includes('.git') })
  const names = JSON.parse(execFileSync('python', ['-c', 'import build,json;print(json.dumps([[s["slug"],s["method"]] for s in build.SITES]))'], { cwd: copy, encoding: 'utf8' }))
  const browser = await chromium.launch({ channel: 'chrome' })
  let server, failed = 0
  try {
    const context = await browser.newContext()
    const desk = await context.newPage()
    await desk.goto(base + '/register')
    await desk.fill('[name=email]', 'sites@example.org')
    await desk.fill('[name=password]', 'sample password')
    await desk.click('#login button')
    await desk.waitForSelector('#tickets article')
    const keys = {}
    for (const [slug, method] of names) {
      if (['shop', 'chat'].includes(method)) continue
      for (const id of method === 'two' ? [slug, slug + ':2'] : [slug]) {
        const template = TEMPLATE[slug]
        const fid = await desk.evaluate(async ([label, template]) => (await api('/forms', template ? { label, template } : { label })).fid, [id.replace(':', ' '), template])
        if (['multipart', 'formdata'].includes(method)) await desk.evaluate(async fid => api('/form-files', { fid, on: true }), fid)
        keys[id] = await desk.evaluate(async fid => (await api('/forms')).forms.find(f => f.fid === fid).access, fid)
      }
    }
    // The chat: a form of its own, switched on for the site's address, with one file to answer from.
    // The site's address is only known once its server listens, so that comes first.
    server = http.createServer((req, res) => {
      let file = path.join(copy, decodeURIComponent(req.url.split('?')[0]))
      if (file.endsWith(path.sep) || file.endsWith('/')) file += 'index.html'
      if (!fs.existsSync(file)) { res.writeHead(404); return res.end() }
      res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8')
      res.end(fs.readFileSync(file))
    })
    await new Promise(r => server.listen(0, '127.0.0.1', r))
    const origin = 'http://127.0.0.1:' + server.address().port
    for (const [slug, method] of names) {
      if (method !== 'chat') continue
      const fid = await desk.evaluate(async label => (await api('/forms', { label })).fid, slug)
      keys[slug] = await desk.evaluate(async fid => (await api('/forms')).forms.find(f => f.fid === fid).access, fid)
      keys['chat:' + slug] = await desk.evaluate(async ([fid, site]) => {
        await api('/assistant-files', { fid, action: 'add', name: 'Opening hours', text: 'Opening hours: we are open Monday to Saturday from 9 to 6.' })
        return (await api('/chat-settings', { fid, enabled: true, site })).public_id
      }, [fid, origin])
    }
    // The shop: three bouquets and two pick-up times, payment as a rehearsal.
    const owner = await desk.evaluate(() => space.owner)
    const shopKey = await desk.evaluate(async owner => {
      const products = [['Spring bunch', 1800], ['Rose dozen', 4200], ['Seasonal basket', 3500]].map(([name, price]) =>
        ({ name, description: '', art: 0, active: true, photo: '', sizes: [{ label: 'Standard', price }], flavors: ['Standard'] }))
      await api('/commerce', { owner, action: 'save', revision: 0, site: '', enabled: true, reason: '', config: { name: 'Petal & Stem',
        pickup: true, delivery: false, location: '2 Market Street', area: '', fee: 0, lead: 0, color: '', zone: 'UTC', slots: { '10:00': 5, '15:00': 5 }, products } })
      return (await api('/commerce', { owner, action: 'read' })).shop.key
    }, owner)
    for (const [slug, method] of names) if (method === 'shop') keys[slug] = shopKey
    fs.writeFileSync(path.join(copy, 'keys.json'), JSON.stringify(keys))
    execFileSync('python', ['build.py'], { cwd: copy, env: { ...process.env, RELAY_URL: base } })
    const visitors = await browser.newContext({ viewport: { width: 390, height: 844 } })

    async function fill(form) {
      for (const box of await form.locator('input:visible, select:visible, textarea:visible').all()) {
        const [tag, type, name] = await box.evaluate(e => [e.tagName, e.type, e.name])
        if (name === 'botcheck') continue
        if (tag === 'SELECT') await box.selectOption({ index: 1 })
        else if (type === 'file') await box.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG })
        else if (type === 'checkbox' || type === 'radio') await box.check()
        else await box.fill(type === 'email' ? 'visitor@example.org' : type === 'date' ? '2027-03-10' : type === 'number' ? '3' : type === 'tel' ? '+15550100200' : 'Test value')
      }
    }

    // A customer orders one bouquet for pick-up and pays nothing online.
    async function order(page) {
      await page.click('a.button')
      await page.getByText('Spring bunch').first().waitFor()
      await page.locator('[data-cake]').first().click()
      await page.click('#add')
      await page.click('#checkout')
      const buyer = page.locator('#buyer')
      await buyer.locator('[name=name]').fill('Test value')
      await buyer.locator('[name=email]').fill('visitor@example.org')
      const day = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10)
      await buyer.locator('[name=date]').fill(day)
      await buyer.locator('.slots select, .slots input[type=radio]').first().waitFor()
      if (await buyer.locator('.slots select').count()) await buyer.locator('.slots select').selectOption({ index: 1 })
      else await buyer.locator('.slots input[type=radio]').first().check()
      await page.click('#place')
      await page.locator('#copyReference').waitFor()
    }

    // A question the file answers, then one it cannot.
    async function ask(page, desk, access) {
      await page.locator('#launcher').click()
      const chat = page.frameLocator('iframe').first()
      await chat.locator('#question').fill('What are your opening hours?')
      await chat.locator('#ask button').click()
      await chat.getByText('Monday to Saturday from 9 to 6').first().waitFor()
      await chat.locator('#question').fill('Do you hire out tandem bicycles?')
      await chat.locator('#ask button').click()
      await chat.locator('#ask button:not([disabled])').waitFor()
      await desk.waitForFunction(async fid => JSON.stringify(await api('/assistant-files', { fid, action: 'list' })).includes('tandem'), await desk.evaluate(async access => (await api('/forms')).forms.find(f => f.access === access).fid, access), { timeout: 8000, polling: 500 })
    }

    for (const [slug, method] of names) {
      if (['shop', 'chat'].includes(method)) {
        const page = await visitors.newPage(), errors = []
        page.on('pageerror', e => errors.push(e.message))
        page.setDefaultTimeout(8000)
        try {
          await page.goto(origin + '/' + slug + '/')
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'wider than the screen')
          if (method === 'shop') await order(page)
          else await ask(page, desk, keys[slug])
          assert(!errors.length, errors.join('; '))
          console.log('PASS', slug, method)
        } catch (error) {
          failed++
          console.log('FAIL', slug, method, error.message.split('\n')[0])
        }
        await page.close()
        continue
      }
      const page = await visitors.newPage(), errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', m => { if (m.type() === 'error') console.log('console', slug, m.text().slice(0, 300)) })
      try {
        await page.goto(origin + '/' + slug + '/')
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'wider than the screen')
        let form
        if (method === 'frame') form = page.frameLocator('iframe').locator('form').first()
        else if (method === 'button') { await page.click('a[data-relay-form]'); form = page.frameLocator('iframe').locator('form').first() }
        else if (method === 'link') { await page.click('a.button'); form = page.locator('form').first() }
        else form = page.locator('form').first()
        await form.waitFor()
        const scope = ['frame', 'button'].includes(method) ? page.frameLocator('iframe') : page
        if (method === 'steps') { await fill(form); await form.locator('.next').click(); }
        const forms = method === 'two' ? await page.locator('form').all() : [form]
        for (const one of forms) {
          if (slug === 'happy-paws') await one.locator('[name=bookedTime]').count()
          await fill(one)
          if (method === 'steps') await one.getByRole('button', { name: 'Send' }).click()
          else await one.locator('button[type=submit], button:not([type])').last().click()
          if (['frame', 'button', 'link'].includes(method)) await scope.getByText('Request received').first().waitFor({ timeout: 8000 })
          else if (['html', 'multipart'].includes(method)) await page.waitForURL('**/received', { timeout: 8000 })
          else await one.getByText('Sent. Reference #').waitFor({ timeout: 8000 })
        }
        if (slug === 'shield-security') {
          await fill(form)
          await form.locator('.bot').click()
          await form.getByText('Not sent').waitFor({ timeout: 8000 })
        }
        assert(!errors.length, errors.join('; '))
        console.log('PASS', slug, method)
      } catch (error) {
        failed++
        console.log('FAIL', slug, method, error.message.split('\n')[0])
      }
      await page.close()
    }
  } finally {
    if (server) server.close()
    await browser.close()
    fs.rmSync(copy, { recursive: true, force: true })
  }
  process.exitCode = failed ? 1 : 0
})().catch(e => { console.error(e); process.exitCode = 1 })
function assert(ok, message) { if (!ok) throw new Error(message) }
