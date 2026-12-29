import '@angular/compiler'
import 'zone.js'
import { Component, signal } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
import { all, newKey, send } from './relay'

@Component({
  selector: 'relay-form', standalone: true,
  template: `<form (submit)="submit($event)">
    @for (f of fields; track f.label) {
      @if (f.type === 'multi') {
        <fieldset><legend>{{ f.show }}</legend>@for (o of f.options; track o) {<label class="tick"><input type="checkbox" [attr.name]="f.label" [value]="o"> {{ o }}</label>}</fieldset>
      } @else {
        <label>{{ f.show }}
          @if (f.type === 'choice') {<select [attr.name]="f.label" [required]="f.required"><option value="">Choose…</option>@for (o of f.options; track o) {<option>{{ o }}</option>}</select>}
          @else if (f.type === 'long') {<textarea [attr.name]="f.label" [required]="f.required" rows="3"></textarea>}
          @else {<input [attr.name]="f.label" [type]="f.type" [required]="f.required">}
        </label>
      }
    }
    <button>Send</button><p class="result" role="status">{{ state() }}</p></form>`
})
class RelayForm {
  site = (window as any).SITE
  fields: any[] = all(this.site.fields)
  state = signal('')
  key = newKey()
  async submit(event: Event) {
    event.preventDefault()
    const form = event.target as HTMLFormElement, values: any = { kind: this.site.kind, requestKey: this.key }
    new FormData(form).forEach((value, name) => values[name] = name in values ? values[name] + ', ' + value : value)
    this.state.set('Sending…')
    try { this.state.set('Sent. Reference #' + await send(this.site.action, values)); form.reset(); this.key = newKey() }
    catch (error: any) { this.state.set('Not sent: ' + error.message) }
  }
}
bootstrapApplication(RelayForm).catch(console.error)
