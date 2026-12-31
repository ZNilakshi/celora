# WedVibe specification

Source: "WedVibe project proposal" (SKYLINE SOFTWARE, Sri Lanka, 28 Dec 2026).
This file holds the Product plan, the plan tables and the common rules.
Build progress is in [PROGRESS.md](PROGRESS.md).

## Common rules

- Tech: latest stable Next.js App Router, React, strict TypeScript, Tailwind, Node route handlers, MongoDB Atlas with Mongoose, Zod, sessions with hashed passwords (iron-session, bcrypt).
- Business logic in `src/server/services`. Prices in one config file.
- Security: check ownership and package on the server for every request; validate input; rate limit public and sign-in routes; images up to 5 MB; escape formula characters in exports; receipts visible only to owner and admin; no secrets in code or logs; keys go in `.env.local`.
- Links: `name.domain.com`; shared `/invite`; private `/i/name-xxxx` with a secure random suffix; guests never log in; private events never appear publicly; revoked links show a friendly page.
- Language and money: English, Sinhala, Tamil; LKR; Asia/Colombo.
- Design: original artwork and layouts only. Mobile first from 360px.
- Never invent prices, reviews or bank details.
- Event types: Wedding, Homecoming, Birthday, Corporate, Baby Shower, each with its own form fields.
- One payment, no yearly fee. Unpaid users can create and preview, not share. Paid users can upgrade, never downgrade.

## Plans (prices are to be confirmed)

| Wedding | Essential | Complete (most popular) | Signature Custom | Signature Luxe |
|---|---|---|---|---|
| Price (LKR) | 5,000 | 10,000 | 20,000 | 100,000 |
| Best for | One event | Wedding and homecoming | A design of your own | Couples who want it all handled |
| What you get | 1 invitation website | 2 invitation websites | Designed for you by our team | Your whole wedding, handled for you |
| Design | Ready-made template | Ready-made template | Made for you | Made for you |
| Guest gallery | Add Rs. 2,000 | Add Rs. 2,000 | Free | Free |

| Birthday | Essential | Complete (most popular) |
|---|---|---|
| Price (LKR) | 5,000 | 10,000 |
| Best for | One event | Big event |
| What you get | 1 invitation website | Customize |

| Baby shower | Basic | Plus |
|---|---|---|
| Price (LKR) | 3,900 | 6,900 |
| Includes | To confirm | Private guest links, photo album |

| Corporate | Basic | Business |
|---|---|---|
| Price (LKR) | 15,000 (to confirm) | 35,000 (to confirm) |
| Includes | Company logo and colours, private guest links, table seating, guest list export | Branded design made for you |

| Wedding album website | Price (LKR) |
|---|---|
| 25 photos | 25,000 |
| 50 photos | 35,000 |

Add-on: Guest gallery, Rs. 2,000. Guests upload photos and videos; the host chooses which appear.
Pay once, with no yearly or renewal fees. Invitations stay online for the lifetime of the WedVibe service. A host or guest can ask for their data to be deleted.

## What makes WedVibe ours

| Idea | What the couple and guests get |
|---|---|
| Enter once | Names, date and venue fill the invitation, website, messages, planner and countdown |
| Five places, not a long menu | Home, Studio, Guests, Planner, Memories |
| Envelope opening | Each guest opens an animated envelope with their own name on it |
| One guest link for everything | Invitation, reply, map, own table, photo upload and thank-you note |
| Sri Lankan at heart | Poruwa and nekath times, homecoming, Sinhala, Tamil and English, own artwork |
| Next best step | Home always shows the one thing to do now |

All designs, wording, icons and page layouts are made for WedVibe. Nothing is copied from another site.

## How the pages connect

Website and samples -> 3-step sign-up -> choose a design -> Home.
Home -> Studio (invitation, website, pay and publish), Guests (list, links, replies, tables), Planner (checklist, budget, vendors, drinks), Memories (album, wishes, thank-you notes).
All four feed the guest's private link (no login): envelope, invitation, reply, table, photos, thank you.
Replies from the guest link update Home, Guests and tables at once. Account, members, help and billing open from the avatar on every page.

## Every page

### Before sign-in

| Page | What is on it | Leads to |
|---|---|---|
| Landing | Envelope animation, live sample, how it works, plans, real reviews only, WhatsApp | Samples, sign-up |
| Designs | All templates with a live phone preview and filters | Sign-up with that design |
| Plans | Comparison, add-ons, common questions | Sign-up |
| Sign-up | Names, then date and venue, then phone, email and password. "Help me set up" option | Design choice, Home |
| Sign-in and reset | Email, password, reset link | Home |
| Terms, privacy, refunds | Plain-language policies | Footer of every page |

### Home and Studio

| Page | What is on it | Leads to |
|---|---|---|
| Home | Greeting, countdown, next best step, invitation card, progress, guests, views, replies, awaiting list, quick actions, alerts | Every area |
| Invitations | Wedding and homecoming cards, status, preview, link, QR, rename, delete | Editor |
| Editor | Form and live preview: words, events, photos, music, colours, fonts, sections, languages, link preview | Preview, Publish |
| Website | Cover, story, couple, programme, gallery, dress code, contacts, own sections, reorder | Preview, Publish |
| Custom design | Style notes, colours, 3 references, delivery date, messages, approve or request changes | Editor, payment |
| Pay and publish | Plan, add-ons, total, bank details, receipt upload, approval status | Share |
| Share | Link, custom address, QR, WhatsApp message editor | Guests |

Home sections in detail:

| Section | What it includes |
|---|---|
| Invitation card | Status (Draft or Published), template, plan, names, date, venue, phone preview |
| Card actions | Edit, Preview, Pay and publish with starting price (Rs. 5,000). A note says only you can see it until you publish |
| Getting started | Progress bar with percentage and next step: create account, choose template, add guest list, customize details, publish and share |
| Totals | Total guests, page views (all time and this week), attending, days to the wedding with date |
| Guest responses | Invited and responded counts, percentage replied, attending, maybe, declined, awaiting, link to details |
| Awaiting responses | Guests who have not replied. With no guests, a message asks you to add them |
| Quick actions | Choose template, manage guests, plan wedding, track budget, vendor list |

On phones the sections stack in one column. Birthday accounts show days to the party and hide the planning actions.

### Guests

| Page | What is on it | Leads to |
|---|---|---|
| Add guests | Quick rows, CSV or Excel import, seats, category, side, events, duplicate check | Guest list |
| Guest list | Search, filters, cards, private link, send, edit, revoke, export | Guest detail |
| Guest detail | Replies, names, message, history, record a phone reply | Tables |
| Replies | Accept, maybe, decline, pending per event, remind awaiting guests | Guest list |
| Tables | Floor layout or list, chairs, areas of the hall, drag guests, tables and areas, automatic seating, undo, seat limits, publish seating, PDF and CSV export | Guest link |

### Planner (weddings and homecomings only)

| Page | What is on it | Leads to |
|---|---|---|
| Checklist | Tasks by time left, this week first, own tasks, assign to a member | Budget, vendors |
| Budget | Total, category split, estimated, actual, paid, due dates | Vendors |
| Vendors | Own contacts, quotes, payments, notes, call or WhatsApp | Budget |
| Day timeline | Hour-by-hour plan including nekath times, shareable with vendors | Checklist |
| Drinks calculator | Guests who drink, hours and servings, estimated bottles and cost | Budget |

### Memories and account

| Page | What is on it | Leads to |
|---|---|---|
| Album | Password, folders, full-screen view, download, QR | Guest link |
| Guest wishes | Polaroid photos and messages, approve before showing | Album |
| Thank you | Message and photo to each guest who attended | Guest list |
| Members | Invite partner or family with limited rights (guests and planning, not payment) | Planner, Guests |
| Help | Short tour (can be skipped), how-to for each page, WhatsApp support | Any page |
| Account | Profile, language, payments, download data, delete account | Home |

### Guest and admin pages

| Page | What is on it | Leads to |
|---|---|---|
| Guest invitation | Envelope, invitation, countdown, programme, map, music, reply | Table, album |
| My table and photos | Own table only, upload photos and a wish | Invitation |
| Admin overview | Orders, receipts, custom design queue, alerts | Each order |
| Admin records | Customers, projects, templates, prices, plan changes, activity log | Customer project |

## Premium design

| Part | Rule |
|---|---|
| Colour | Deep emerald #0f4a3c, brass #a9822f, ivory #faf7f0. Brass is for accents only |
| Type | Marcellus headings, Karla text, Noto for Sinhala and Tamil |
| Space | Wide margins, one main action on each screen |
| Surfaces | Soft cards, fine brass lines, gentle shadows |
| Motion | Envelope opening, soft fades. Off when the phone asks for reduced motion |
| Templates | Poruwa Gold, Araliya (frangipani), Nil Manel (water lily), Midnight, Ivory Minimal. All original artwork |

## Mobile first

- Bottom bar with Home, Studio, Guests, Planner and Memories.
- Large touch targets, at least 44 px.
- Forms in short steps that save automatically.
- Guest lists show as cards, not wide tables.
- Filters and actions open in a bottom sheet.
- Editor switches between Edit and Preview with one tap.
- Table arrangement uses tap guest, then tap table.
- Guest pages load fast on mobile data, with compressed photos.

## Home page and templates

- Template gallery filtered by Wedding, Birthday, Corporate and Baby Shower. Homecoming uses the wedding templates.
- Several themes in each category, such as floral, minimal, traditional, dark and playful.
- Each card has Preview (a phone frame on the same page) and Create (sign up or sign in, keeping the chosen template).
- After sign-in the user picks Wedding, Homecoming, Birthday, Corporate or Baby Shower. Form fields change to match.
- Template folder: `templates/<category>/<template-name>/` with `Template.tsx`, `config.ts` (name, theme, colours) and `thumbnail.jpg`.
- A build script scans the folders, so a new template appears after commit and deployment with no other code changes. Custom customer designs stay out of the gallery.

## Several events per account

- A user can manage several invitations, each with its own name, status and plan. An event switcher shows which one is being edited.
- The Rs. 10,000 Complete plan creates two events, Wedding and Homecoming, which can be renamed.
- Each has its own invitation, date, venue, guest list, replies, seating, checklist, budget and vendors.
- Couple names are entered once. A summary shows the combined budget, and guests can be copied between events.
- Planning tools appear only for weddings and homecomings.

## Before and after payment

| Free before payment | Unlocked after payment is approved |
|---|---|
| Create invitations, choose and change templates, edit details | Publishing |
| Upload photos and music, preview, add guests | Guest links and QR code |
| Try planning tools, choose or change plan | WhatsApp sharing and collecting replies |

Previews carry a "Preview" watermark so screenshots cannot be used as the real invitation.

## Plan changes

- Before payment is approved, the user can choose any plan.
- After approval, the dashboard shows only higher plans. The user pays the difference, and the new plan starts after admin approval.
- Terms: "You can upgrade your plan at any time by paying the difference. Plans cannot be downgraded after payment is approved."

## Edit and share

- Users can change words, names, date, venue, events, photos, music, colours, fonts, sections, languages and the WhatsApp preview.
- Changes save automatically as a draft. Flow: Edit, Preview, Pay and publish, Share.
- After publishing, Update makes edits live on the same link. A change of date, time or venue prompts the host to tell guests.

## Share on WhatsApp

- General link: Share on WhatsApp opens `https://wa.me/?text=<encoded message and link>`.
- Private link: Send beside each guest opens `https://wa.me/94XXXXXXXXX?text=<encoded message and link>`.
- Phone numbers are saved as digits with the country code. The message can be edited before sharing, and Copy link stays as a backup.
- The guest list shows Sent or Not sent, which the user can change.

## WhatsApp link preview

- Photo, title and short description, with a sample shown before publishing.
- The photo is separate from the invitation photos. Without one, the template's default is used.
- 1200 x 630 px, compressed to under 300 KB.
- `og:title`, `og:description` and `og:image` are set on the server for every invitation page, including private links.
- Addresses and phone numbers stay out of the preview text.

## Find Your Seat

- After publishing the seating, the host downloads a printable QR poster. Wedding and homecoming each have their own.
- Guests scan it at the door without logging in, type their name and pick it from the matches.
- Suggestions appear after 3 letters, in English, Sinhala or Tamil if the name is saved in that language. Repeated searches are limited.
- Identical names show a hint such as "Bride's side". The full guest list and phone numbers are never shown.
- The result shows the table number and its place on the floor plan. Host changes appear immediately.
- A name that is not found shows "Please ask the welcome desk".

## Wedding album websites

The home page also shows sample wedding album websites, each with Preview and Request.

1. The visitor previews a sample.
2. They tap Request and sign up or sign in.
3. Their profile (name, phone, email) is shown to check, and they send the request.
4. The request appears on the admin dashboard with their details and the chosen sample (New, Contacted, In progress, Published).
5. The customer adds photos to the request, up to 25 or 50 by package.
6. The admin contacts them to confirm details and payment.

Each album website also has an extra space where customers add more of their own photos. They look after those photos; SKYLINE SOFTWARE does not manage them.
