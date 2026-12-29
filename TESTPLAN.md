# Test plan

| # | Site | How it connects | What it tests | Set up in Relay | Result |
|---|---|---|---|---|---|
| 1 | [Sparkle & Co Cleaning](sparkle-cleaning/index.html) | Relay's form embedded in the page | Embed that resizes itself, ready-made form, visitor confirmation email | New form from the Quote request template. Turn on the confirmation email. | |
| 2 | [Crust & Crumb Bakery](crust-and-crumb/index.html) | Own HTML form, no JavaScript | Plain HTML post, date, choice and number fields, Relay thank-you page | A form named Cake order. | |
| 3 | [Glow Studio Salon](glow-salon/index.html) | React form | React form sending JSON, repeat-safe key | A form named Salon booking. | |
| 4 | [Ironclad Fitness](ironclad-gym/index.html) | Angular form | Angular form, several choices | A form named Membership. | |
| 5 | [Pipewise Plumbing](pipewise-plumbing/index.html) | A button that opens the Relay form over the page | Pop-up form button, urgency answers, photo upload | New form from the Repair request template. | |
| 6 | [Volt Electrical](volt-electric/index.html) | A link to the form hosted by Relay | Hosted link and "where it came from" tracking (?from=Flyer) | New form from the Quote request template. | |
| 7 | [Green Thumb Gardens](green-thumb/index.html) | Own HTML form with file upload, no JavaScript | File upload without JavaScript, allowed websites | A form named Garden work. Files on. Allowed website: the address of this site. | |
| 8 | [Brightwall Painters](brightwall-painting/index.html) | Own form sent with fetch, with files | File upload with fetch, errors shown on the page | A form named Painting quote. Files on. | |
| 9 | [Happy Paws Grooming](happy-paws/index.html) | Relay's form embedded in the page | Booking a free time, appointment reminders | New form from the Appointment template, then set Bookable times. | |
| 10 | [Lingua Tutors](lingua-tutors/index.html) | Relay's form embedded in the page | Form in Spanish, answer-by time | A form named Lessons. Set the form language to Spanish and a response target. | |
| 11 | [Summit Workshops](summit-events/index.html) | Relay's form embedded in the page | Limited places, closing the form, several requests | New form from the Workshop template. Set 2 places per session. | |
| 12 | [FixIt Appliance Repair](fixit-appliance/index.html) | Own form sent with fetch as JSON | Fetch JSON, a question that appears only after an answer | A form named Repair. | |
| 13 | [Cornerstone Cafe](cornerstone-cafe/index.html) | Vue form | Vue form, feedback goes to the Experience team | A form named Cafe feedback. | |
| 14 | [QuickMove Removals](quickmove-removals/index.html) | Own multi-step form | Multi-step form sent once, phone number | A form named Moving quote. | |
| 15 | [Northstar Property](northstar-realty/index.html) | Two forms on one page | Two forms in one account, enquiry and complaint routed differently | Two forms: Viewing request and Report a problem. | |
| 16 | [Lumen Photo Studio](lumen-studio/index.html) | Relay's form embedded in the page | Job application with a PDF CV | New form from the Job application template. Files on. | |
| 17 | [Petal & Stem](petal-florist/index.html) | Relay shop | Shop: products, options, pick-up slot, order alerts, rehearsal payment | Set up the shop with three bouquets and pick-up times. | |
| 18 | [Harbor Bikes](harbor-bikes/index.html) | Relay chat assistant and a form link | Chat that answers from files, unanswered questions become requests | Turn on the chat assistant and add a file with opening hours and prices. | |
| 19 | [Ledger & Lane Accountants](ledger-accounts/index.html) | Own HTML form, no JavaScript | Own thank-you page, custom alert subject and reply address, labels by word | A form named Enquiry. Thank-you address: thanks.html of this site. Label rule: "tax". | |
| 20 | [Shield Security](shield-security/index.html) | Own form sent with fetch as JSON | Honeypot rejection, spam word rules, rate limit, assignment | A form named Security enquiry. Add a spam rule for "casino". Turn on automatic assignment. | |
