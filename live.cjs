// Sends a made-up request from every published site to the real Relay, so it creates requests and alert emails there.
// Run from the Relay project's Work folder: node ../../Relay-test-sites/live.cjs [slug ...]
const { chromium } = require(require('node:path').join(process.cwd(), 'node_modules/playwright-core'))
const origin = 'https://saketh-ram.github.io/relay-test-sites'
const only = process.argv.slice(2)
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const names = JSON.parse(require('node:child_process').execFileSync('python', ['-B', '-c', 'import build,json;print(json.dumps([[s["slug"],s["method"]] for s in build.SITES]))'], { cwd: __dirname, encoding: 'utf8' })).filter(x => !only.length || only.includes(x[0]))
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  let failed = 0
  try {
    const visitors = await browser.newContext({ viewport: { width: 390, height: 844 } })
    async function fill(form, mail = 'visitor@example.org') {
      for (const box of await form.locator('input:visible, select:visible, textarea:visible').all()) {
        const [tag, type, name] = await box.evaluate(e => [e.tagName, e.type, e.name])
        if (name === 'botcheck') continue
        if (name === 'callback') { console.log('callback consent box is visible'); continue }
        if (tag === 'SELECT') await box.selectOption({ index: 1 })
        else if (type === 'file') await box.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG })
        else if (type === 'checkbox' || type === 'radio') await box.check()
        else await box.fill(type === 'email' ? mail : type === 'date' ? '2027-03-10' : type === 'number' ? '3' : type === 'tel' ? '+15550100200' : 'Test value')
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
    async function ask(page) {
      await page.locator('#launcher').click()
      const chat = page.frameLocator('iframe').first()
      await chat.locator('#question').fill('What are your opening hours?')
      await chat.locator('#ask button').click()
      await chat.getByText('Monday to Saturday from 9 to 6').first().waitFor()
      await chat.locator('#question').fill('Is there parking for wheelchairs?')
      await chat.locator('#ask button').click()
      await page.waitForTimeout(6000)
    }

    for (const [slug, method] of names) {
      if (['shop', 'chat'].includes(method)) {
        const page = await visitors.newPage(), errors = []
        page.on('response', r => { if (r.status() === 401) console.log('401 from', r.url().replace(/(f|e|submit|seen)\/[^/?]+/, '$1/…')) }); page.on('pageerror', e => errors.push(e.message))
        page.setDefaultTimeout(8000)
        try {
          await page.goto(origin + '/' + slug + '/')
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'wider than the screen')
          if (method === 'shop') await order(page)
          else await ask(page)
          assert(!errors.length, errors.join('; '))
          console.log('PASS', slug, method)
        } catch (error) {
          failed++
          console.log('FAIL', slug, method, error.message.split('\n')[0]); await page.screenshot({ path: require('node:os').tmpdir() + '/' + slug + '-fail.png', fullPage: true })
        }
        await page.close()
        continue
      }
      const page = await visitors.newPage(), errors = []
      page.on('response', r => { if (r.status() === 401) console.log('401 from', r.url().replace(/(f|e|submit|seen)\/[^/?]+/, '$1/…')) }); page.on('pageerror', e => errors.push(e.message))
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
        await page.waitForTimeout(3500)
        const scope = ['frame', 'button'].includes(method) ? page.frameLocator('iframe') : page
        if (method === 'steps') { await fill(form); await form.locator('.next').click(); }
        const forms = method === 'two' ? await page.locator('form').all() : [form]
        for (const one of forms) {
          if (slug === 'happy-paws') await one.locator('[name=bookedTime]').count()
          await fill(one, slug === 'sparkle-cleaning' ? 'smartycoolsak@gmail.com' : undefined)
          if (method === 'steps') await one.getByRole('button', { name: 'Send' }).click()
          else await one.locator('button[type=submit], button:not([type])').last().click()
          if (['frame', 'button', 'link'].includes(method)) await scope.getByText(/Request received|Solicitud recibida/).first().waitFor({ timeout: 8000 })
          else if (['html', 'multipart'].includes(method)) await page.waitForURL(/(received|thanks\.html)/, { timeout: 8000 })
          else await one.getByText('Sent. Reference #').waitFor({ timeout: 8000 })
        }
        if (slug === 'shield-security') {
          await fill(form)
          await form.locator('.bot').click()
          await form.getByText('Not sent').waitFor({ timeout: 8000 })
        }
        assert(!errors.length, errors.join('; '))
        console.log('PASS', slug, method, page.url().replace(/(f|e)\/[^/?]+/, '$1/…'))
      } catch (error) {
        failed++
        console.log('FAIL', slug, method, error.message.split('\n')[0]); await page.screenshot({ path: require('node:os').tmpdir() + '/' + slug + '-fail.png', fullPage: true })
      }
      await page.close()
      await new Promise(r => setTimeout(r, 4000))
    }
  } finally {
    await browser.close()
  }
  process.exitCode = failed ? 1 : 0
})().catch(e => { console.error(e); process.exitCode = 1 })
function assert(ok, message) { if (!ok) throw new Error(message) }
