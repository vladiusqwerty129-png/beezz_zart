# Beezz_zart lead quiz: handover for Cursor

Date: 2026-11-26. Prepared by JustWebAgency for the beezz-zart.ca codebase.

## 1. What to build

A 5-question lead quiz for people who click Meta (Facebook and Instagram) ads,
almost all on phones, inside the Instagram or Facebook in-app browser. It ends
in a contact form and a thank-you screen. The artist (Mariia, brand
**Beezz_zart**) speaks in the first person.

The design and all wording are final and approved screen by screen. **Your job
is to put `quiz.html` on the live site and wire up sending and tracking. Do not
change wording, order, images, sizes or layout.** If something looks wrong, ask
Vlad before changing it.

## 2. Files in this folder

- `quiz.html`: the finished quiz, one self-contained file (HTML, CSS, JS). No
  review tools, no test links, no console logging.
- `img/`: the images the quiz uses from this folder:
  - `work-stomach.webp`, `flash-sleeve.webp` (question 1 tiles)
  - `place-arms.webp`, `place-legs.webp`, `place-chest.webp`, `place-back.webp`
    (question 2 tiles)
  - `thanks-freehand.webp` (thank-you photo; it is preloaded 1.5 s after the
    page opens so it always shows)
  - `artist-face.webp`: not shown now; kept only for the agreed rollback of the
    thank-you photo (constant `ARTIST` and the comment in `thanks()`)
- Two images load from the live site and need no copying: `Website
  Images/Projects-2.webp` (start screen and "A large project") and `Website
  Images/Projects-5.webp` ("A medium piece"). The constant `IMG` in `quiz.html`
  points at `https://beezz-zart.ca/Website%20Images/`; on the live site you may
  switch it to a relative path.

Fonts: Google Fonts Inter, Anton and Mr Dafoe (already linked in the file).

## 3. Where it goes

- A new page on beezz-zart.ca. Suggested name `quiz.html` (confirm the final
  URL with Vlad before the ads are set up). Not in the site menu unless Vlad asks.
- Move the `img/` files to a folder of your choice (for example `Website
  Images/quiz/`) and update the paths in `quiz.html` (`PLACE_IMG`, `ARTIST`, the
  two question 1 tiles, the thank-you photo and its preload line).
- Add the same tracking every page has: the Google Tag Manager snippet
  (GTM-PPTTJMDX, head and noscript), `clarity-config.js`, `analytics.js` (Meta
  Pixel PageView and Microsoft Clarity), and `form-submit.js` for the sending
  helpers.
- **Turn off the Meta Pixel's automatic events on the quiz page.** With them on,
  the pixel can send the text of tapped buttons, and every quiz answer is a
  button. The pixel is started in `analytics.js`, so add a page flag: put
  `<script>window.BEEZZ_PIXEL_AUTOCONFIG = false;</script>` before
  `analytics.js` on the quiz page, and in `analytics.js`, just before
  `fbq('init', META_PIXEL_ID)`, add
  `if (window.BEEZZ_PIXEL_AUTOCONFIG === false) window.fbq('set', 'autoConfig', false, META_PIXEL_ID);`.
  Other pages stay as they are.
- Clarity: the answers on the plan screen and the person's name on the
  thank-you screen are already marked `data-clarity-mask="true"` in
  `quiz.html`; Clarity masks form fields by default. Keep both.
- Keep the quiz's own styles; do not load the site's `styles.css` into it, it
  would change the layout.

## 4. Sending and tracking (the INTEGRATION block in `quiz.html`)

`quiz.html` calls three functions on `window.BZQ`. Right now they are stubs that
pretend to succeed. Replace them; apart from these and the paths in section 3,
nothing in the file needs changing.

### 4.1 `BZQ.sendLead(payload)`: send the lead

Called once when the form is valid. Must resolve `{ ok: true }` or throw.
While it runs the button shows "Sending…"; on an error the quiz shows its own
error line and the person can try again (the same `leadId` is reused).

Payload:

```
source:    "quiz"
leadId:    random id for this lead (also used by sendPhotos)
name, phone, email
idea:      what the person typed + "Quiz answers: starting point = ...; spot = ...;
           size = ...; budget = ...; first talk = ..."
quiz:      { starting_point, spot, size, budget, first_talk }   (plain-English labels)
qualified: true for every finished form (see 4.3)
files:     File[] (photos added on the form; may be empty)
```

How:
- Convert `files` with `beezzFilesToPayload(files)` **without the 10 MB
  limit**: it shrinks every photo to 1600 px JPEG 0.8, but the limit check runs
  before shrinking, so a normal large phone photo would fail. **A photo must
  never block the lead:** if converting or sending the photos fails, send the
  lead without them and add "(photo could not be attached)" to `idea`. The form
  has no way to remove a photo, so a photo error would otherwise stop the lead
  on every retry.
- Then POST the JSON to `window.BEEZZ_FORM_ENDPOINT` exactly like
  `beezzSubmitLead()` does.
- **Do not call `beezzSubmitLead()` itself**: it fires `generate_lead` and the
  custom `Lead` event on its own. Make a variant without its tracking block (for
  example `beezzPostLead(payload)`) and use it here.
- **Photos are collected exactly the way the site's contact form already does it**
  (the reference photo upload on the homepage form): same helpers, same endpoint,
  same `files` field. No change to the Google Apps Script is needed. The answers
  travel inside `idea`, so Mariia sees them with the lead; the extra fields
  (`leadId`, `quiz`, `qualified`) can simply be ignored by the script.
- Mariia must receive: name, phone, email, typed text, the answers and the
  photos. **Answers and photos never go to Meta or Google.**

### 4.2 `BZQ.trackLead(payload)`: count the lead

Called once, only after `sendLead` succeeded.

```
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ event: 'generate_lead', form_name: 'quiz',
                        lead_email: payload.email, lead_phone: payload.phone });
if (window.fbq) fbq('track', 'Lead', { content_name: 'Lead quiz' });   // the STANDARD Lead event
```

- Push to `dataLayer` first: the live GTM container listens for
  `generate_lead` (Google Analytics G-GB3KCNSD2D and the Google Ads tag
  AW-17923428338 are in it), and a blocked pixel must not stop that.
- Use the standard `Lead` event, not `beezzTrackCustom('Lead')`.
- Fire it once per lead, never on the photo uploads, never on page load.
- Do not change the tracking of the site's existing forms.
- **Before any ad set is switched to optimise on this event, Vlad checks what
  the live ad sets optimise on now** (the site's current forms send a custom
  event named "Lead"). Do not touch ad settings.

### 4.3 Who counts as a lead

**Every person who sends the form is a lead, whatever they answered**
(Vlad's decision: someone who is not serious does not finish the quiz). That is
why `qualified` is true for every finished form and `trackLead` always fires
after a successful send. (`qualified` is false only in a broken state with no
size or budget answer, which the quiz flow does not allow.)

### 4.4 `BZQ.sendPhotos(payload)`: photos from the thank-you screen

People with their own idea or a cover-up who did not add a photo on the form
see an upload box on the thank-you screen. Each choice of photos is sent at once.

```
source: "quiz-photo", leadId (same as the lead), name, phone, email, files: File[]
```

- Send them the same way as the site's contact form sends photos: same
  conversion and endpoint as 4.1 (no size limit), as one more submission with
  the person's name, phone and email, `source: "quiz-photo"`, and `idea` set to
  "Extra photos for the quiz lead above (same person)". **No tracking at all**:
  this is not a new lead and must never fire Lead or generate_lead.
- Resolve `{ ok: true }` or throw; the box then shows "Photo added" or "Could
  not send the photo / Tap to try again".

## 5. Fixes on the existing site (same task)

1. **Privacy policy (`privacy-policy.html`) names the wrong owner.** The data
   belongs to Beezz_zart, not to the studio. Change only the name; the address
   stays. The three places, as they must read afterwards:
   - line under the heading: **Beezz_zart · Last updated: [the day you publish]**
   - section 1: **Beezz_zart ("we," "us," or "our"), located at 10 Buttermill
     Ave., Unit 3, Concord, ON L4K 3X4, is committed to ...** (rest unchanged)
   - section 9 contact block:
     **Beezz_zart / 10 Buttermill Ave., Unit 3 / Concord, ON L4K 3X4 / Canada /
     Email: tattoo@beezz-zart.ca** (same line breaks as now)
2. **`links.html` footer** says "Back2LifeInk · Toronto, ON". Replace it with
   **© 2026 Beezz_zart. All rights reserved.** (exactly the footer every other
   page has). Keep the "Privacy Policy" link under it.

Do not do a site-wide replace of "Back2LifeInk". Leave these as they are
(Vlad's decisions): the homepage search description (meta description that
names the studio), the "Where are you located?" FAQ and the footer address
blocks on the homepage and the projects page, the cookie wording in the privacy
policy, and the consent line on all forms.

## 6. Checks before launch

- Real phones: an iPhone (Instagram and Facebook in-app browsers, and Safari)
  and an Android phone. Screens from 360x640 to 414x896; Start must be visible
  without scrolling on 375x667. Expected and fine, do not "fix": on 320x568 the
  plan screen and the thank-you screen need a short scroll.
- All three first answers ("Yes, I have my own idea", "Not yet, help me find
  one", "I want to cover an old tattoo"), back button on every screen, and a
  reload in the middle keeps the progress.
- Form: empty fields show "Please add ...", wrong ones "Please check ...", a
  number starting with + is accepted.
- Photos: from the gallery and from the camera, on the form and on the thank-you
  screen; a phone photo over 10 MB goes through on mobile data; if a photo
  cannot be converted, the lead still arrives (with the note in `idea`).
- A `quiz-photo` send from the thank-you screen reaches Mariia with the photos
  and the "Extra photos for the quiz lead above" note, and fires no tracking.
- With the network off, the form shows its error line and does not move on.
- One test lead reaches Mariia with the answers and photos (agree the test with
  Vlad first; use a phone and inbox the team owns).
- Meta Events Manager > Test events: exactly one standard `Lead` per finished
  form, none for photo uploads, and no automatic button-click events from the
  quiz page. GTM preview: one `generate_lead` with `form_name: quiz`, and the
  Google Analytics and Google Ads tags firing on it.
- Privacy policy and links page show Beezz_zart, not Back2LifeInk.

## 7. Notes

- The thank-you screen promises "I'll text you within 24 hours". If replies
  cannot keep to that, the line has to change (ask Vlad).
- Do not add the studio name, ratings, review stars or a cookie banner to the
  quiz: these were each offered and declined.
- Decisions and reasons are recorded in `../../brief.md` (for Vlad; you do not
  need it to build).
