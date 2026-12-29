import React, { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { all, newKey, send } from './relay'

function RelayForm({ site }) {
  const [state, setState] = useState(''), key = useRef(newKey())
  async function submit(event) {
    event.preventDefault()
    const form = event.target, data = new FormData(form), values = { kind: site.kind, requestKey: key.current }
    for (const [name, value] of data) values[name] = name in values ? values[name] + ', ' + value : value
    setState('Sending…')
    try { setState('Sent. Reference #' + await send(site.action, values)); form.reset(); key.current = newKey() }
    catch (error) { setState('Not sent: ' + error.message) }
  }
  const field = f => f.type === 'choice'
    ? <select name={f.label} required={f.required}><option value="">Choose…</option>{f.options.map(o => <option key={o}>{o}</option>)}</select>
    : f.type === 'long' ? <textarea name={f.label} required={f.required} rows="3" />
    : <input name={f.label} type={f.type} required={f.required} />
  return <form onSubmit={submit}>{all(site.fields).map(f => <label key={f.label}>{f.show}{field(f)}</label>)}
    <button>Send</button><p className="result" role="status">{state}</p></form>
}
createRoot(document.getElementById('root')).render(<RelayForm site={window.SITE} />)
