(() => {
  const site = window.SITE, newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('')
  const fields = [{ label: 'name', show: 'Your name', type: 'text', required: true }, { label: 'email', show: 'Email', type: 'email', required: true },
    ...site.fields.map(f => ({ ...f, show: f.label })), { label: 'message', show: 'How can we help?', type: 'long', required: true }]
  Vue.createApp({
    data: () => ({ fields, state: '', key: newKey() }),
    methods: {
      async submit(event) {
        const form = event.target, values = { kind: site.kind, requestKey: this.key }
        for (const [name, value] of new FormData(form)) values[name] = value
        this.state = 'Sending…'
        try {
          const answer = await fetch(site.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
          const body = await answer.json()
          if (!answer.ok) throw new Error(body.error || 'Not sent')
          this.state = 'Sent. Reference #' + body.id
          form.reset(); this.key = newKey()
        } catch (error) { this.state = 'Not sent: ' + error.message }
      }
    },
    template: `<form @submit.prevent="submit"><template v-for="f in fields" :key="f.label">
      <label v-if="f.type === 'tick'" class="tick"><input type="checkbox" :name="f.label" value="Yes"> {{ f.show }}</label>
      <label v-else>{{ f.show }}
        <select v-if="f.type === 'choice'" :name="f.label" :required="f.required"><option value="">Choose…</option><option v-for="o in f.options">{{ o }}</option></select>
        <textarea v-else-if="f.type === 'long'" :name="f.label" :required="f.required" rows="3"></textarea>
        <input v-else :name="f.label" :type="f.type" :required="f.required">
      </label></template><button>Send</button><p class="result" role="status">{{ state }}</p></form>`
  }).mount('#root')
})()
