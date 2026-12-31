# Results

## 31 December 2026, local Relay (current code, not yet released)

All 20 sites passed with `check.cjs` against a throwaway local Relay. No message was sent.

Seen: one 404 in the browser console on the Volt Electrical hosted-link page; cause not checked.

## 30 December 2026, published sites against relayhq.app (Relay 0.409)

All 20 sites passed at 390 px wide: each sent a made-up request, or placed a shop order, or asked the chat.
Run again with `live.cjs`.

Also checked in the desk: the shop order arrived, the confirmation email for Sparkle shows as Sent, the chat listed a
question it could not answer, and the robot button on Shield Security was refused.

Seen on the way:
- A send within a second or so of opening the hosted form went to the plain thank-you page instead of the reference number.
- A click while the pop-up form was still resizing missed its checkbox. After a few seconds it worked.
- "Do you hire out tandem bicycles?" started a quote request in the chat, so it was not listed as unanswered.
- `https://relayhq.app/favicon.ico` answers 401.

Not tested: that uploaded files open in the desk, alert emails arriving, a full workshop session, a spam word, a send from
a website that is not allowed, the shop's rehearsal payment, automatic assignment (needs a second team member).
