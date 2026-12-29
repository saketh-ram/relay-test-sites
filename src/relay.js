// Shared by the React, Angular and Vue forms.
export const newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('')
export async function send(action, values) {
  const answer = await fetch(action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
  const body = await answer.json()
  if (!answer.ok) throw new Error(body.error || 'Not sent')
  return body.id
}
export const all = fields => [
  { label: 'name', show: 'Your name', type: 'text', required: true }, { label: 'email', show: 'Email', type: 'email', required: true },
  ...fields.map(f => ({ ...f, show: f.label })), { label: 'message', show: 'How can we help?', type: 'long', required: true }]
