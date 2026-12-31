# WedVibe

Online invitations for weddings, homecomings, birthdays, corporate events and baby showers, by SKYLINE SOFTWARE.

- What we are building: [docs/SPEC.md](docs/SPEC.md)
- What is done and what is waiting: [docs/PROGRESS.md](docs/PROGRESS.md)

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs everything (Node 22.18 or later is best) |
| `npm run dev` | Runs the website at http://localhost:3000, with a database on this computer |
| `npm run make-admin -- name@example.com` | Gives that account admin rights, or makes a new admin account (keep `npm run dev` running) |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests at 360px (needs Google Chrome) |
| `npm run typecheck`, `npm run lint` | Code checks |
| `node scripts/screenshots.mjs` | Saves screenshots to `screenshots/` while the app is running |

Copy `env.example` to `.env.local` to add the WhatsApp number, email, database and email service. Everything can stay empty for development.

## Accounts, payments and the database

- Customers sign in at `/sign-in` and use `/app`. Admins use the same sign-in and go to `/admin`.
- The admin adds the bank details at `/admin/settings`. Customers cannot pay before that.
- A customer sends a bank slip, the admin approves or rejects it, and only then can the customer publish. On plans with two invitations, one payment and one publish button cover both the wedding and the homecoming.
- Guests never sign in. Each one has a private link, which opens after publishing and can be switched off.
- Members (partner or family) can manage guests and planning, but cannot pay, publish or edit the invitation. `accessEvent` lets them in; `ownEvent` does not.
- Without `MONGODB_URI`, a real MongoDB runs on this computer and keeps its data in `.data/db`. Deleting `.data` deletes those accounts.
- MongoDB is downloaded the first time it is needed. If that download is blocked, install it from conda-forge into `.data/mongodb`: `micromamba create -p .data/mongodb -c conda-forge mongodb=8.3`.
- Without Resend keys, emails such as password reset links are printed in the terminal, in development only.

On the live website, `MONGODB_URI`, `SESSION_SECRET` and `APP_URL` are required, the site needs HTTPS, and the hosting proxy must set `x-forwarded-for`.

## Add a design

1. Create `templates/<category>/<name>/`. Categories: `wedding`, `birthday`, `corporate`, `baby-shower`.
2. Add `Template.tsx`, `config.ts` and `thumbnail.jpg`. Copy an existing folder to start.
3. With `npm run dev` running, `npm run thumbnails -- <category>/<name>` takes the thumbnail for you, and `wide.jpg`, the computer view for the wall on the home page. The file must exist first, so any JPG will do to begin with.
4. Commit and deploy. The design appears in the gallery with no other change.

## Make a design for one customer

1. Open Admin, Designs, and the customer. The page shows a command with that customer's code, such as `npm run new-design -- wv-a1b2c3 wedding/araliya`. The second part is the design to start from.
2. Run it in the project folder. It makes `templates/custom/wv-a1b2c3/`. Change `Template.tsx` (layout), `art.tsx` (drawings) and `config.ts` (name and colours). With `npm run dev` running, see it at `/preview/custom/wv-a1b2c3/en`.
3. While you work, send progress messages and pictures from the same admin page. The customer sees them on Home.
4. Take the thumbnail (`npm run thumbnails -- custom/wv-a1b2c3`), then commit and deploy.
5. On the admin page, choose the design and save. The customer now sees a live preview with their own details. Set Progress to "Ready for the customer to check" and send a message.
6. The customer approves it or asks for changes. Approving puts it on their invitation, and they publish as usual.

Custom designs never appear in the gallery, and only that customer can use them. Do not put names in the folder name, because browsers can read it. Keep the folder while the invitation is online.

### A customer's photo website

1. Open Admin, Photo websites, and the customer. The page shows a command with their code, such as `npm run new-photo-website -- ph-a1b2c3 newborn`. The last word is the example to start from: `wedding`, `wedding-pre-shoot`, `newborn` or `pregnancy`.
2. Run it in the project folder. It makes `templates/photo-websites/ph-a1b2c3/`. Change the text, and which photo goes where, in `words.ts`. Change the layout and colours in `Site.tsx`. The customer's photos come from their dashboard by themselves.
3. Look at it with "Preview the website" on the same admin page. When the words are right, set `ready: true` in `words.ts`.
4. Deploy, so the hosted website has the folder. Then choose Published on the admin page and give it an address. It opens at `/photos/<address>`.

## Where things live

- `src/config/plans.ts`: every price
- `src/config/site.ts`: contact details and the "Draft" notice on policy pages
- `src/server/services`: the rules for accounts, invitations, payments and admin
- `src/server/schemas.ts`: checks on everything users send
- `src/components/ui`: buttons, cards, inputs, bottom bar, bottom sheet (see them at `/design-system`)
- `src/components/invitation`: envelope, countdown, music, map and reply form, shared by all designs
