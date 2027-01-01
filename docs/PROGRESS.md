# Progress

| Step | Status |
|---|---|
| Design system and public pages | Built, waiting for approval |
| App screens | Home, Studio, Guests, Planner, Publish, Members, Help and Account work with real data. Memories (album, wishes, thank-you notes) to do |
| Accounts, database and editor | Built. Email verification, own photos and music to do |
| Payment and publishing | Built: bank slip, admin review, publish, share link, upgrades. QR code, link preview photo, cancel and refund to do |
| Guest invitation and replies (first launch) | Built: private link at `/i/name-xxxx`, reply with names, own table, photos, second event |
| Guests, private links and tables | Built: add, Excel and CSV import, list, WhatsApp, replies, seating chart (list and floor plan, chairs, table shapes and groups, hall areas, drag with mouse or finger, automatic seating, undo), print, export, guest gallery. Find Your Seat QR to do |
| Planner | Built: checklist, budget, vendors, drinks. Day timeline and assigning tasks to do |
| Members, help and tour | Built. Help messages arrive at `/admin/messages` |
| Custom design | Built: admin queue at `/admin/designs`, progress messages and pictures, live preview, approve or ask for changes. messages and pictures in both directions. Not built: email alerts |
| Other premium features | |
| Photo websites | Examples built: wedding, wedding with pre-shoot, newborn, pregnancy (`/albums`, and on the home page), each with Preview and Ask. The request needs an account (made in the same form, or sign in), then has its own page `/app/albums/[id]`: progress, up to 25 or 50 photos, and messages. The team works at `/admin/albums`: stages, messages, photo download and the link to the finished website. `npm run new-photo-website` makes the folder `templates/photo-websites/<code>/`, and publishing opens it at `/photos/<address>`. To do: the space customers manage |

## Needed from SKYLINE SOFTWARE before launch

- Final prices. Then set `PRICES_PROVISIONAL` to false in `src/config/plans.ts`.
- What Baby shower Basic includes.
- Refund conditions and time limits, and a check of Terms, Privacy and Refunds. Then set `policiesAreDraft` to false in `src/config/site.ts`.
- WhatsApp number and contact email.
- Bank details, entered at `/admin/settings`.
- A MongoDB Atlas database, a Resend account and hosting for the live website.
- A native speaker's check of the Sinhala and Tamil in `src/lib/labels.ts` (including the new reply, table and photo words) and `src/lib/sample-data.ts`.

## Left for later steps on purpose

- The shared link (`/invite/...`) has no reply form, because it cannot tell who is replying. Guests reply on their private link (`/i/...`).
- Photos: the owner wants real photos and no cartoon drawings on our own pages. All are stock, free for business use, no name needed, and show no clear faces, so nobody looks like a customer. Replace them with the owner's own when there are some. They must not be sold as photos.
  - Flowers on the home page (`src/components/site/flowers/`): only three tulips, red, pink and cream (the owner's wish). Cut out of the "Tulip, Herbarium Editions" poster picture the owner gave; the stems of the red and pink one are made from the stem of the cream one. **Before launch: check that we may use this picture.**
  - The couple on the home page (`src/components/site/couple/`): photos the owner gave, by Let's Marry Studio (letsmarrystudio.com), some with the background taken away. The studio is named under "A website for your photos", and its name stays on the whole photos. **Before launch: get the written yes of the studio and of the couple.**
  - Not used now: the earlier top of the home page, `src/components/site/hero-show.tsx`, with the video "Couple holding hands in a walk" (mixkit.co, item 4624, Mixkit Stock Video Free License) in `public/home/hands.mp4`, `hands.jpg`, and `rings.jpg` (Burst 2146, Creative Commons). Also `sunset.jpg` (Burst 24929).
  - Photo website examples and guest photos: `src/components/albums/samples/`, ordered in `sample-photos.ts`. All from burst.shopify.com, under Creative Commons or "Shopify Some Rights Reserved" (business use allowed, selling the photos is not). Photo numbers: couple 2143 (licence page could not be opened, check it), vows 2146, rings 18328, bouquet 19572, dance 24929, cake 19579, hands 2165, walk 2153, embrace 18207, lake 658, sea 18250, newlyweds 19582, fig-cake 17989, feet 4442, shoes 742, little-hand 7145, teddy 3452, shoulder 2213, white-dress 21309, flower 15497, pink-dress 21306, nursery 744, table 18205, macarons 19450, lights 18830.
  - Scenes beside the features (`scene.tsx`): things fly in over blocks of colour or a photo, and move with the scrolling.
- Phones come first. Features, photo websites and plans are rows to move with a finger (`src/components/ui/rail.tsx`), and the slide shows of designs follow a finger or a mouse (`design-slides.tsx`). On phones the features and the photo websites stay on the screen while the visitor scrolls down, and each bit of scrolling brings the next card from the side (`down` in `rail.tsx`, `.rail-down` in `globals.css`); other parts glide in from the left (`.glide`). The owner asked for this. On computers (from 64rem) the feature list stays on the screen and each half screen of scrolling brings the next name (`.tour` in `globals.css`, `Features` in `features.tsx`).
- Ready hall designs for each kind of event are in `src/lib/halls.ts` (pieces and sizes in feet at the top). The sizes are starting points, not measured from real halls. The small drawings are in `src/components/seating/area-art.tsx`, by the name of the area.
- Seating: everyone on one invitation sits at the same table, each on their own chair. The rules are in `src/lib/seating.ts`, used by both the page and the server.
- "PDF" for the table plan uses the browser's print window ("Save as PDF"), so Sinhala and Tamil names print correctly.
- Guest photos and videos are kept in the database (GridFS): photos up to 5 MB, videos up to 40 MB, 20 files for each guest, 2 GB for each event. The limits are in `src/lib/gallery.ts` and `src/server/services/gallery.ts`. The hosting must allow uploads of 40 MB. If it does not, lower the video limit or move the files to file storage.
- Links: a new invitation gets a random ending. The host can then choose a name such as `nik-lak-wedding` (Edit link on Home). Old names stay with the invitation, so sent links keep working. With `NEXT_PUBLIC_INVITE_DOMAIN` set, links look like `nik-lak-wedding.example.com`; without it, `example.com/invite/nik-lak-wedding`. The domain needs wildcard DNS and a wildcard certificate.
- A member can help with all of the owner's events, not only one.
- One payment and one publish button cover the wedding and the homecoming on Complete, Signature Custom and Signature Luxe (`invitations: 2` in `src/config/plans.ts`). The proposal only says this for Complete; the owner asked for the plans to work the same.
- Customized services (`customDesign` in `src/config/plans.ts`): Signature Custom, Signature Luxe, Birthday Complete, Corporate Business and Baby shower Plus. They can be bought, and the team arranges the custom design by phone. Couples send their phone number and idea with "Tell us your idea" (Plans, Designs, Pay and publish, and Home once a Signature plan is paid). No account is needed. The ideas arrive at `/admin/messages`; no email is sent to the team.
- Home shows one event at a time (the newest, or `?event=`): "What to do next" (`next-step.tsx`), then one box for each website (`setup-panel.tsx`), then the plan. An idea sent from an invitation opens `/app/design/<id>`, where the customer and the team exchange messages and pictures (20 pictures from the customer). Admin, Designs marks unanswered messages, and warns when a design made for another customer is chosen.
- Custom designs live in `templates/custom/<code>/` and go live by deploying, like gallery designs. One `Design` record for each package holds the progress. The Signature plans (`hasTwoDesigns` in `src/config/plans.ts`) have two: one for the wedding and one for the homecoming, each with its own folder. Their idea form asks for the date, venue and idea of both events at once (`startBothDesigns`). After approval the customer can switch between their own design and gallery designs in the editor. Publishing a custom design needs a customized plan (`publishPackage`). The team can start work before payment; nothing stops that.
- Home follows the chosen plan at once, also before paying: a plan with 2 invitations shows a space for the wedding and one for the homecoming (`hasEmptySpace` in `packageView`), and a customized plan shows a space for the customer's own design. Home first shows what the plan pays for (design, then websites). Everything else goes under "Saved from before" (`SavedBefore`). Changing the plan never deletes an invitation or a design. On the Plans page a customized plan has only "Tell us your idea", without "Start free".
- The editor shows the invitation on a phone or a computer (the computer is drawn 1280 px wide and made smaller). Its parts close to one line with a short summary.
- The plan is chosen before paying (from the Plans page, or Change plan on Home and in the editor) and saved as `chosenPlanId`. Pay and publish shows only that plan.
- Designs: 3 wedding, 2 birthday (Sarungal, Rae Eliya), 2 corporate (Meridian, Sandhya), 2 baby shower (Punchi Ali, Sihina). Midnight and Ivory Minimal are still to draw.
- What differs between kinds of events (fields, words, link names) is in `src/lib/event-types.ts`. Side of the family, nekath times and the planner are only for weddings and homecomings.
- The guest gallery is not sold for birthday, corporate and baby shower events, because no price is decided. Set `guestGallery` on a plan in `src/config/plans.ts` to open it.
- Not built yet, although the plans name them: company logo and colours (Corporate Basic).
- Photo website examples (`src/components/albums`) are not templates: the team makes each website in the customer's theme. Their pictures are stock photos, as samples. Only wedding albums have prices, so newborn and pregnancy say "Ask us for the price".
- Look of our own pages: like a printed flower poster (the owner's wish): cream paper, rose and deep red, very large letters with real flowers over them. Light Newsreader headings, Hanken Grotesk text, round buttons and corners. The colours are under `.site-type` in `src/app/globals.css` (the names violet and indigo are older than the colours); invitations keep their own. The home page opens with `story.tsx`: on computers the flowers go to the middle while scrolling and small parts of the app gather around them; the movement is in `globals.css` under `.story`. The other parts start with `poster-head.tsx`. The feature list is `features.tsx`.
- The gallery has one slide show for each kind of event (`src/components/site/design-slides.tsx`) in place of the filters in SPEC.md, as the owner asked. A new template folder joins its slide show by itself.
- The wall of designs on the home page (`features.tsx`) shows `wide.jpg` from each template folder, made by `npm run thumbnails`. A design without that file is only missing from the wall.
