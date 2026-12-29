// Sends the plain forms with fetch. Without this script they still post to Relay.
(() => {
  const newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('')
  document.querySelectorAll('form').forEach(form => {
    const result = form.querySelector('.result'), steps = [...form.querySelectorAll('.step')]
    const show = n => steps.forEach((s, i) => { s.hidden = i !== n })
    if (steps.length) {
      show(0)
      form.querySelector('.next').onclick = () => { if ([...steps[0].querySelectorAll('input,select,textarea')].every(x => x.reportValidity())) show(1) }
      form.querySelector('.back').onclick = () => show(0)
    }
    if (form.dataset.when) {
      const [child, parent, answer] = JSON.parse(form.dataset.when)
      const box = form.querySelector('div[data-field="' + child + '"]'), from = form.elements[parent]
      const update = () => { box.hidden = from.value !== answer; box.querySelector('input').disabled = box.hidden }
      from.addEventListener('change', update); update()
    }
    const bot = form.querySelector('.bot')
    if (bot) bot.onclick = () => { form.elements.botcheck.checked = true; form.requestSubmit() }
    if (!form.dataset.send) return
    let key = newKey()
    form.addEventListener('submit', async event => {
      event.preventDefault()
      const data = new FormData(form)
      data.set('requestKey', key)
      let options
      if (form.dataset.send === 'formdata') options = { method: 'POST', body: data }
      else {
        const values = {}
        for (const [name, value] of data) values[name] = name in values ? values[name] + ', ' + value : value
        options = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) }
      }
      result.textContent = 'Sending…'
      try {
        const answer = await fetch(form.action, options), body = await answer.json()
        if (!answer.ok) throw new Error(body.error || 'Not sent')
        result.textContent = 'Sent. Reference #' + body.id
        form.reset(); key = newKey()
      } catch (error) {
        result.textContent = 'Not sent: ' + error.message
      } finally {
        form.elements.botcheck.checked = false
      }
    })
  })
})()
