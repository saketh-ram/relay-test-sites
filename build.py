"""Builds 20 made-up business websites that send their forms to Relay. Run: python build.py

keys.json holds the public form keys from Relay: {"sparkle-cleaning": "<key>"}. A site without a key says it is not connected.
"""
import html
import json
import os
from pathlib import Path

ROOT = Path(__file__).parent
RELAY = os.environ.get('RELAY_URL', 'https://relayhq.app')
esc = html.escape


def f(label, kind='text', required=False, options=()):
    return dict(label=label, type=kind, required=required, options=list(options))


def site(slug, name, trade, color, method, tagline, test, setup, fields=(), kind='Lead', **more):
    return dict(slug=slug, name=name, trade=trade, color=color, method=method, tagline=tagline, test=test, setup=setup,
                fields=list(fields), kind=kind, **more)


METHODS = {
    'frame': "Relay's form embedded in the page", 'button': 'A button that opens the Relay form over the page', 'link': 'A link to the form hosted by Relay',
    'html': 'Own HTML form, no JavaScript', 'multipart': 'Own HTML form with file upload, no JavaScript', 'json': 'Own form sent with fetch as JSON',
    'formdata': 'Own form sent with fetch, with files', 'steps': 'Own multi-step form', 'react': 'React form', 'angular': 'Angular form',
    'vue': 'Vue form', 'two': 'Two forms on one page', 'shop': 'Relay shop', 'chat': 'Relay chat assistant and a form link'}

SITES = [
    site('sparkle-cleaning', 'Sparkle & Co Cleaning', 'Cleaning', '#0f766e', 'frame', 'Homes and offices, spotless.',
         'Embed that resizes itself, ready-made form, visitor confirmation email', 'New form from the Quote request template. Turn on the confirmation email.'),
    site('crust-and-crumb', 'Crust & Crumb Bakery', 'Bakery', '#b45309', 'html', 'Celebration cakes made to order.',
         'Plain HTML post, date, choice and number fields, Relay thank-you page', 'A form named Cake order.',
         [f('Pick-up date', 'date', True), f('Cake size', 'choice', True, ['6 inch', '8 inch', '10 inch']), f('Number of guests', 'number'), f('Eggless', 'tick')]),
    site('glow-salon', 'Glow Studio Salon', 'Salon', '#be185d', 'react', 'Hair, nails and skin.',
         'React form sending JSON, repeat-safe key', 'A form named Salon booking.',
         [f('Service', 'choice', True, ['Cut', 'Colour', 'Nails', 'Facial']), f('Preferred day', 'date', True), f('Time', 'choice', True, ['Morning', 'Afternoon', 'Evening'])]),
    site('ironclad-gym', 'Ironclad Fitness', 'Gym', '#1d4ed8', 'angular', 'Train with people who show up.',
         'Angular form, several choices', 'A form named Membership.',
         [f('Plan', 'choice', True, ['Monthly', 'Quarterly', 'Yearly']), f('Goals', 'multi', False, ['Strength', 'Weight loss', 'Mobility'])]),
    site('pipewise-plumbing', 'Pipewise Plumbing', 'Plumbing', '#0369a1', 'button', 'Leaks fixed the same day.',
         'Pop-up form button, urgency answers, photo upload', 'New form from the Repair request template.'),
    site('volt-electric', 'Volt Electrical', 'Electrician', '#a16207', 'link', 'Sockets, lights and car chargers.',
         'Hosted link and "where it came from" tracking (?from=Flyer)', 'New form from the Quote request template.', link_from='Flyer'),
    site('green-thumb', 'Green Thumb Gardens', 'Gardening', '#15803d', 'multipart', 'Lawns, hedges and patios.',
         'File upload without JavaScript, allowed websites', 'A form named Garden work. Files on. Allowed website: the address of this site.',
         [f('What do you need?', 'multi', True, ['Mowing', 'Hedges', 'Planting', 'Paving']), f('Address or area', 'text', True), f('Photos', 'file')]),
    site('brightwall-painting', 'Brightwall Painters', 'Painting', '#7c3aed', 'formdata', 'Inside and out.',
         'File upload with fetch, errors shown on the page', 'A form named Painting quote. Files on.',
         [f('Where?', 'choice', True, ['Inside', 'Outside', 'Both']), f('Which rooms or walls?'), f('Photos', 'file')]),
    site('happy-paws', 'Happy Paws Grooming', 'Pet grooming', '#c2410c', 'frame', 'Clean, calm, happy pets.',
         'Booking a free time, appointment reminders', 'New form from the Appointment template, then set Bookable times.'),
    site('lingua-tutors', 'Lingua Tutors', 'Tutoring', '#4338ca', 'frame', 'Clases particulares, one to one.',
         'Form in Spanish, answer-by time', 'A form named Lessons. Set the form language to Spanish and a response target.'),
    site('summit-events', 'Summit Workshops', 'Events', '#9f1239', 'frame', 'Weekend classes, small groups.',
         'Limited places, closing the form, several requests', 'New form from the Workshop template. Set 2 places per session.'),
    site('fixit-appliance', 'FixIt Appliance Repair', 'Repair', '#334155', 'json', 'Washers, ovens and fridges.',
         'Fetch JSON, a question that appears only after an answer', 'A form named Repair.',
         [f('Appliance', 'choice', True, ['Washer', 'Oven', 'Fridge', 'Other']), f('Which appliance?'), f('Does it still work?', 'choice', False, ['Yes', 'Partly', 'No'])],
         show_when=['Which appliance?', 'Appliance', 'Other']),
    site('cornerstone-cafe', 'Cornerstone Cafe', 'Cafe feedback', '#92400e', 'vue', 'Tell us how we did.',
         'Vue form, feedback goes to the Experience team', 'A form named Cafe feedback.',
         [f('How did we do?', 'choice', True, ['Very good', 'Good', 'Okay', 'Poor']), f('May we quote you?', 'tick')], kind='Feedback'),
    site('quickmove-removals', 'QuickMove Removals', 'Removals', '#0e7490', 'steps', 'Boxes, vans and careful hands.',
         'Multi-step form sent once, phone number', 'A form named Moving quote.',
         [f('Moving from', 'text', True), f('Moving to', 'text', True), f('Moving date', 'date'), f('Rooms', 'number'), f('Phone', 'tel', True)]),
    site('northstar-realty', 'Northstar Property', 'Property', '#1e3a8a', 'two', 'Lettings and sales.',
         'Two forms in one account, enquiry and complaint routed differently', 'Two forms: Viewing request and Report a problem.',
         [f('Property', 'text', True), f('Budget')]),
    site('lumen-studio', 'Lumen Photo Studio', 'Hiring', '#111827', 'frame', 'We are hiring an assistant.',
         'Job application with a PDF CV', 'New form from the Job application template. Files on.'),
    site('petal-florist', 'Petal & Stem', 'Florist', '#db2777', 'shop', 'Fresh flowers, ready to collect.',
         'Shop: products, options, pick-up slot, order alerts, rehearsal payment', 'Set up the shop with three bouquets and pick-up times.'),
    site('harbor-bikes', 'Harbor Bikes', 'Bike shop', '#065f46', 'chat', 'Service, repair and hire.',
         'Chat that answers from files, unanswered questions become requests', 'Turn on the chat assistant and add a file with opening hours and prices.'),
    site('ledger-accounts', 'Ledger & Lane Accountants', 'Accounting', '#374151', 'html', 'Tax and bookkeeping for small firms.',
         'Own thank-you page, custom alert subject and reply address, labels by word', 'A form named Enquiry. Thank-you address: thanks.html of this site. Label rule: "tax".',
         [f('Company name'), f('Service', 'choice', True, ['Tax return', 'Bookkeeping', 'Payroll'])], thanks=True),
    site('shield-security', 'Shield Security', 'Spam tests', '#7f1d1d', 'json', 'Alarms and cameras.',
         'Honeypot rejection, spam word rules, rate limit, assignment', 'A form named Security enquiry. Add a spam rule for "casino". Turn on automatic assignment.',
         [f('Property type', 'choice', True, ['Home', 'Business'])], bot=True),
]


def control(x, n):
    label, kind, need = esc(x['label']), x['type'], ' required' if x['required'] else ''
    name = f'name="{label}"'
    if kind == 'choice':
        inner = f'<select id="f{n}" {name}{need}><option value="">Choose…</option>' + ''.join(f'<option>{esc(o)}</option>' for o in x['options']) + '</select>'
    elif kind == 'multi':
        return f'<fieldset data-field="{label}"><legend>{label}</legend>' + ''.join(
            f'<label class="tick"><input type="checkbox" {name} value="{esc(o)}"> {esc(o)}</label>' for o in x['options']) + '</fieldset>'
    elif kind == 'tick':
        return f'<label class="tick" data-field="{label}"><input type="checkbox" {name} value="Yes"{need}> {label}</label>'
    elif kind == 'long':
        inner = f'<textarea id="f{n}" {name}{need} rows="3"></textarea>'
    elif kind == 'file':
        inner = f'<input id="f{n}" type="file" {name} accept=".jpg,.jpeg,.png,.pdf" multiple>'
    else:
        inner = f'<input id="f{n}" type="{kind}" {name}{need}>'
    return f'<div data-field="{label}"><label for="f{n}">{label}</label>{inner}</div>'


BASIC = [f('name', 'text', True), f('email', 'email', True)]
MESSAGE = f('message', 'long', True)
WORDS = {'name': 'Your name', 'email': 'Email', 'message': 'How can we help?'}


def own_form(s, key, ident='enquiry', fields=None, kind=None):
    fields = s['fields'] if fields is None else fields
    method = s['method']
    parts = []
    for n, x in enumerate(BASIC + fields + [MESSAGE]):
        part = control(x, f'{ident}{n}')
        if x['label'] in WORDS:
            part = part.replace(f'>{x["label"]}</label>', f'>{WORDS[x["label"]]}</label>')
        parts.append(part)
    if method == 'steps':
        half = 4
        parts = ['<div class="step">' + ''.join(parts[:half]) + '<button type="button" class="next">Next</button></div>',
                 '<div class="step">' + ''.join(parts[half:]) + '<button type="button" class="back">Back</button> <button>Send</button></div>']
        send = ''
    else:
        send = '<button>Send</button>'
    attrs = f'id="{ident}" action="{RELAY}/submit/{key}" method="post"'
    if method in ('multipart', 'formdata'):
        attrs += ' enctype="multipart/form-data"'
    if method in ('json', 'formdata', 'steps', 'two'):
        attrs += f' data-send="{"formdata" if method == "formdata" else "json"}"'
    if s.get('show_when'):
        attrs += f' data-when="{esc(json.dumps(s["show_when"]))}"'
    hidden = f'<input type="hidden" name="kind" value="{kind or s["kind"]}"><input type="checkbox" name="botcheck" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">'
    if method in ('html', 'multipart'):
        hidden += '<input type="hidden" name="receipt" value="page">'
    bot = '<button type="button" class="bot">Pretend to be a robot (should be refused)</button>' if s.get('bot') else ''
    return f'<form {attrs}>{hidden}{"".join(parts)}{send}{bot}<p class="result" role="status"></p></form>'


def body(s, keys):
    key, method = keys.get(s['slug']), s['method']
    second = keys.get(s['slug'] + ':2')
    needed = key and (method != 'two' or second) and (method != 'chat' or keys.get('chat:' + s['slug']))
    if not needed:
        return '<p class="off"><strong>Not connected yet.</strong> This test site is waiting for its form in Relay.</p>'
    if method == 'frame':
        return f'<iframe src="{RELAY}/e/{key}" title="{esc(s["name"])} form" loading="lazy"></iframe><script src="{RELAY}/relay-form.js" async></script>'
    if method == 'button':
        return f'<p><a class="button" data-relay-form href="{RELAY}/f/{key}">Request a visit</a></p><script src="{RELAY}/relay-form.js" async></script>'
    if method == 'link':
        return f'<p><a class="button" href="{RELAY}/f/{key}?from={s["link_from"]}">Open our request form</a></p>'
    if method == 'shop':
        return f'<p><a class="button" href="{RELAY}/shop/{key}">Order flowers</a></p>'
    if method == 'chat':
        return (f'<p>Ask the assistant in the corner, or <a href="{RELAY}/f/{key}">send us a request</a>.</p>'
                f'<script defer src="{RELAY}/relay-widget.js" data-relay="{keys["chat:" + s["slug"]]}"></script>')
    if method in ('react', 'angular', 'vue'):
        config = json.dumps(dict(action=f'{RELAY}/submit/{key}', kind=s['kind'], fields=s['fields'])).replace('<', '\\u003c')
        root = '<relay-form></relay-form>' if method == 'angular' else '<div id="root"></div>'
        libs = {'react': ['../assets/react.js'], 'angular': ['../assets/angular.js'],
                'vue': ['https://unpkg.com/vue@3.5.13/dist/vue.global.prod.js', '../assets/vue-form.js']}[method]
        return root + f'<script>window.SITE={config}</script>' + ''.join(f'<script src="{x}"></script>' for x in libs)
    if method == 'two':
        return ('<h2>Book a viewing</h2>' + own_form(s, key) + '<h2>Report a problem</h2>'
                + own_form(s, second, 'problem', [f('Property', 'text', True), f('How urgent is it?', 'choice', True, ['It can wait', 'This week', 'Today'])], 'Complaint')
                + '<script src="../assets/send.js"></script>')
    script = '<script src="../assets/send.js"></script>' if method in ('json', 'formdata', 'steps') else ''
    return own_form(s, key) + script


def page(title, color, content, depth='../'):
    return (f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<meta name="robots" content="noindex,nofollow"><title>{esc(title)} (test)</title><link rel="stylesheet" href="{depth}assets/style.css"></head>'
            f'<body style="--accent:{color}"><p class="banner">Test website. This business is made up. Please do not enter real details.</p>{content}</body></html>\n')


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8', newline='\n')


def build():
    keys = json.loads((ROOT / 'keys.json').read_text(encoding='utf-8'))
    cards, plan = [], []
    for n, s in enumerate(SITES, 1):
        content = (f'<header><p>{esc(s["trade"])}</p><h1>{esc(s["name"])}</h1><p>{esc(s["tagline"])}</p></header><main>{body(s, keys)}'
                   f'<aside><h2>What this site tests</h2><p>{esc(METHODS[s["method"]])}. {esc(s["test"])}.</p><p><a href="../">All test sites</a></p></aside></main>')
        write(ROOT / s['slug'] / 'index.html', page(s['name'], s['color'], content))
        if s.get('thanks'):
            write(ROOT / s['slug'] / 'thanks.html', page('Thank you', s['color'], f'<header><h1>Thank you</h1><p>{esc(s["name"])} has your request.</p></header><main><p><a href="./">Back</a></p></main>'))
        state = 'Connected' if keys.get(s['slug']) else 'Not connected yet'
        cards.append(f'<li style="--accent:{s["color"]}"><a href="{s["slug"]}/">{esc(s["name"])}</a><span>{esc(METHODS[s["method"]])}</span><small>{state}</small></li>')
        plan.append(f'| {n} | [{s["name"]}]({s["slug"]}/index.html) | {METHODS[s["method"]]} | {s["test"]} | {s["setup"]} | |')
    write(ROOT / 'index.html', page('Relay test sites', '#4338ca', f'<header><h1>Relay test sites</h1><p>Twenty made-up businesses for testing Relay.</p></header><main><ol>{"".join(cards)}</ol></main>', ''))
    write(ROOT / 'TESTPLAN.md', '# Test plan\n\n| # | Site | How it connects | What it tests | Set up in Relay | Result |\n|---|---|---|---|---|---|\n' + '\n'.join(plan) + '\n')
    write(ROOT / '.nojekyll', '')


if __name__ == '__main__':
    build()
