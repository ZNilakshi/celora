/** How-to steps for each page. Keep them in step with the screens. */
export const HELP = [
  { id: "invitation", title: "Edit your invitation", href: "/app/studio", steps: ["Open Studio and choose the invitation.", "Change the names, date, venue, words and programme.", "Tap Preview to see it as a guest does. Changes save by themselves."] },
  { id: "publish", title: "Pay and publish", href: "/app/pay", steps: ["Check your plan on Home. To choose another one, tap Change plan. Then tap Pay and publish.", "Pay by bank transfer, using the details and reference on the page.", "Upload a photo or PDF of your bank slip.", "When we approve it, tap the publish button. Your links open at once.", "To choose the name in your link, tap Edit link on Home. We tell you if a name is not available."] },
  { id: "own-design", title: "Follow your own design", href: "/app", steps: ["On Home, tap Tell us your idea. You need a customized plan.", "Your idea opens the messages with our team. Write there any time, and add pictures.", "The phone on Home shows your design as we make it. Our team does the design, so there is nothing for you to edit.", "When it is ready, open the preview, then approve it or ask for changes.", "If a name, date or venue changes, tap Names, date and venue under the phone."] },
  { id: "add-guests", title: "Add guests", href: "/app/guests/add", steps: ["Choose the category for these guests, and the side and events for a wedding.", "Type one name for each invitation, and how many seats it has.", "For a long list, choose Import a file and pick an Excel or CSV file. Rows with a problem are shown, so you can fix them."] },
  { id: "links", title: "Send private links", href: "/app/guests", steps: ["Publish first. Each guest then has a private link.", "Tap Send on WhatsApp beside a guest. WhatsApp opens with the message ready.", "To change the words, tap WhatsApp message. To change the name in a guest's link, tap Edit link.", "If a link reaches the wrong person, tap Edit guest, then Switch off the link. You can make a new one after that."] },
  { id: "replies", title: "Follow replies", href: "/app/guests/replies", steps: ["Guests answer on their private link, and you see it here.", "If someone answers by phone, tap Record a reply.", "Choose No reply yet, then Remind, to send a WhatsApp reminder."] },
  { id: "tables", title: "Arrange tables", href: "/app/guests/tables", steps: ["Choose a hall design. Tables, poruwa, buffet and more are placed for you.", "Drag anything to move it. On a phone, press and hold first. Tap a table or area for more: edit, size, copy or delete. Add has more pieces to drag in.", "Tap a guest, then tap a table. Or drag them to a chair. Seat guests finds a place for everyone else.", "When it is ready, tap Show tables to guests. Print it, or export it for the hall."] },
  { id: "gallery", title: "Check guest photos", href: "/app/guests/gallery", steps: ["Guests add photos and videos from their private link.", "Tap Show to let other guests see a photo, or Hide to keep it away.", "Download all saves everything that is not hidden in one zip file."] },
  { id: "checklist", title: "Use the checklist", href: "/app/planner", steps: ["Tap Use the ready list to start with common tasks.", "Tick a task when it is done. Late tasks and this week come first.", "Add your own tasks, or edit any task."] },
  { id: "budget", title: "Follow your budget", href: "/app/planner/budget", steps: ["Choose your total and tap Use this budget. The usual costs are added for you, and you can change each one.", "Add other costs with an estimate, then the actual price and what you have paid.", "Vendors are counted by themselves, so do not add them again."] },
  { id: "vendors", title: "Keep your vendors", href: "/app/planner/vendors", steps: ["Tap what you need, such as Photographer, and write who you booked, with their phone number, cost and what you have paid.", "Call or message them from the card."] },
  { id: "drinks", title: "Plan the drinks", href: "/app/planner/drinks", steps: ["Enter how many guests drink, for how many hours.", "Set the share of each drink, and type your shop's prices.", "Tap Save and add to budget to put the estimate in your budget."] },
  { id: "members", title: "Invite someone to help", href: "/app/members", steps: ["Type their name and make a link.", "Send them the link. It works once, for 14 days.", "They can manage guests and planning. They cannot pay, publish or change the invitation."] },
] as const;

export const QUESTIONS = [
  ["Do guests need an account?", "No. A guest opens their private link and replies there."],
  ["Can I change the invitation after I publish it?", "Yes. Change it, then tap Update. The links stay the same."],
  ["How do I pay?", "By bank transfer. Upload your bank slip on the payment page, and we check it by hand."],
  ["How do I get a design of my own?", "Choose a customized plan, such as Signature Custom for a wedding or Complete for a birthday. Tap Tell us your idea on Home. You can then send messages and pictures to our team, and follow the progress."],
  ["Can I change my plan?", "You can move to a higher plan by paying the difference. Plans cannot be lowered after a payment is approved."],
  ["Can other guests see my guest list?", "No. A guest sees only the invitation, their own reply, their own table and the photos you choose to show."],
  ["Do I pay every year?", "No. You pay once."],
] as const;

/** Pages of the tour. Each address stays on its page, so the tour never gets lost. */
export const TOUR = [
  { href: "/app", title: "This is Home", text: "“What to do next” always shows the one thing to do now. Your invitation is beside it, as your guests will see it." },
  { href: "/app", title: "Studio", text: "In Studio you change names, words, date and venue, and see the invitation as your guests will. If our team makes your design, you follow it there." },
  { href: "/app/guests", title: "Guests", text: "Add guests here. After you publish, each one gets a private link to send on WhatsApp." },
  { href: "/app/guests/replies", title: "Replies", text: "See who is coming. You can also record replies people give you by phone." },
  { href: "/app/guests/tables", title: "Tables", text: "Add tables and areas, then drag or tap guests to their chairs." },
  { href: "/app/planner", title: "Planner", text: "Your checklist, budget, vendors and drinks are here, for weddings and homecomings." },
  { href: "/app/help", title: "Help", text: "Steps for every page are here, and you can write to us. Open it any time from Account." },
] as const;
