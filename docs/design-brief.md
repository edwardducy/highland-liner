# Design brief: booking pages

Status: **approved**. Covers every page except Home: trip results, seats, passenger
details, payment, ticket, find my booking, and error and empty states.

Home is a marketing page: its photo, ticket-shaped search card and contour art are there to sell
the trip. The other pages are task pages, where people are trying to finish something fast on a
360-pixel Android phone over mobile data ([users.md](users.md)). They follow different rules.

## Rules, and where they come from

| #   | Rule                                                                                                                                                                            | Source                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | **Content before decoration.** Remove anything that doesn't help someone decide or act. No dashed route lines, notched cards or contour art outside Home and the boarding pass. | NN/g usability heuristic #8, aesthetic and minimalist design  |
| 2   | **Clear visual hierarchy.** On each screen, one thing is biggest, such as the departure time or the total. Rank the rest by size, weight and colour.                            | NN/g visual design glossary                                   |
| 3   | **Text people can read.** Body text is 16 px. Secondary text is at least 14 px. Only fine print may be 12 px. No small uppercase labels for real content.                       | Material 3 typography                                         |
| 4   | **Contrast at least 4.5:1** for text and 3:1 for control edges. Today `slate-500` on cream is 4.29:1, which fails. Secondary text moves to `slate-600` (6.84:1).                | WCAG 2.2 SC 1.4.3 and 1.4.11                                  |
| 5   | **Tap targets at least 48 × 48 px** on phones: seats, dates, radios and buttons. Keep 8 px between targets.                                                                     | Material 3 (48 dp); WCAG 2.2 SC 2.5.8 sets 24 px as the floor |
| 6   | **Look like other booking sites.** Use familiar patterns: date tabs, a list of departures, a seat map, a summary and a pay button. Avoid inventing new ones.                    | Jakob's law                                                   |
| 7   | **Few choices per screen.** One main button per screen. Show filters only when they narrow something, such as having more than one bus class.                                   | Hick's law                                                    |
| 8   | **Forms in one column, labels above fields.** Mark that all fields are required. Explain why we ask for the phone number. Format the number as it's typed.                      | Baymard checkout research                                     |
| 9   | **Errors: a summary at the top plus a message at each field.** Move focus to the summary, keep everything typed, and use the same wording in both places.                       | GOV.UK Design System, error summary and validation            |
| 10  | **Total price and order summary visible on phones.** Put the summary at the top of checkout. No new or unexplained amounts at the payment step.                                 | NN/g mobile checkout; Baymard travel research                 |
| 11  | **Back always goes one step back.** It never cancels or loses data. Already done for Seats and Details.                                                                         | NN/g heuristic #3, user control and freedom                   |
| 12  | **Every state is designed.** Loading uses skeletons, empty states offer a next step, and errors offer "Try again". A disabled button says why, for example "Choose a seat".     | NN/g heuristics #1 and #9                                     |

## Visual system for booking pages

- **Background:** cream, as today. **Cards:** white, 16 px corners, a 1 px `slate-200` border and a very soft shadow. One card style everywhere.
- **Cards only where they group something:** the order summary, the seat map, lists of choices (fares, payment methods) and the trip list. Form sections and notes sit on the page under a plain heading, with no divider below it.
- **Say it once.** Don't repeat a notice, a price or a rule that's already on the screen.
- **Type:** Inter for everything. Bricolage only for the page heading (24 px) and the large prices and times.
- **Colour has one meaning each:**
  - Green: the main action and "selected".
  - Amber: warnings (few seats left, delayed).
  - Red: errors and cancellations.
  - Grey: secondary information.
- **Buttons:** one solid green main button per screen, 48 px tall. Other actions are outline or text links.
- **Spacing:** an 8 px grid. 16 px page margins on phones.
- **Icons:** only where they speed up scanning (clock, seat, warning). Never as decoration.

## Pages

Wireframes are at 360 px wide. `[ ]` marks a button or tappable area.

### Trip results

```
┌──────────────────────────────────┐
│ Cubao → Baguio            [Edit] │  summary bar; Edit opens route + date
├──────────────────────────────────┤
│ [‹]  Fri 4 │▌Sat 5▐│ Sun 6  [›]  │  date tabs, 48 px tall
├──────────────────────────────────┤
│ 3 trips · fares are per seat     │
│ [All] [Regular] [Deluxe] [First] │  only if more than one class
│ ┌──────────────────────────────┐ │
│ │ 9:30 PM → 2:30 AM⁺¹   ₱1,050 │ │  one row = one link, with chevron
│ │ First Class · 5 hr  9 left  ›│ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ 10:00 PM → 3:00 AM⁺¹    ₱650 │ │
│ │ Regular Aircon · 5 hr   ...  │ │
```

- The times and the price are the largest text. "+1" marks arrival the next day.
- Seats left shows only at 10 or fewer, in amber. Sold out, closed and cancelled trips stay in the list, greyed, with the reason.
- Filter chips show only the bus class name; prices are already in the rows.
- The whole row is the tap target. No button inside a link.
- No results: say so plainly and link to the next day.

### Seats

```
┌──────────────────────────────────┐
│ ① Seats ── ② Details ── ③ Pay    │
│ Cubao → Baguio · Sat 5 · 9:30 PM │  compact summary at top
│ Choose your seats                │
│ 25 of 29 open   □ Open ■ Yours ▨ Taken
│ ┌────── front ─────────────────┐ │
│ │ [1] [2]      [3]             │ │  48 px seats
│ │ ...                          │ │
├──────────────────────────────────┤
│ Seats 5, 6 · ₱2,100  [Continue]  │  sticky bar
└──────────────────────────────────┘
```

- Before any seat is chosen, the button reads "Choose a seat" instead of being greyed out with no reason.
- A lost seat shows a red message above the map, and the seat is outlined in red.

### Passenger details

- One column:
  1. Passengers. For each: the seat, full name, and fare type as radios showing each price.
  2. Contact. Name, mobile and email, each with a one-line reason.
- The mobile number is formatted as `0917 123 4567` while typing.
- The ID rule shows under a discounted fare when it's chosen.
- On a failed submit: an error summary at the top with links to each field, and focus moves there.
- The button reads "Continue to payment".

### Payment

```
┌──────────────────────────────────┐
│ Pay within 14:32 — seats held    │  timer, amber under 2 min
│ ┌ Summary ─────────────────────┐ │  at the top on phones
│ │ Cubao → Baguio · Sat 5 9:30PM│ │
│ │ Seat 5 Juan Dela Cruz  ₱1,050│ │
│ │ Seat 6 Maria (Senior)    ₱840│ │
│ │ Total                 ₱1,890 │ │
│ └──────────────────────────────┘ │
│ Pay with  ( ) GCash ( ) Maya ( ) Card │  48 px radio rows
│ Before you pay: refunds, arrive 30 min early, ID │
│ [        Pay ₱1,890        ]     │
│ Release my seats                 │  text link, asks to confirm
```

### Ticket

- Order on phones:
  1. "Paid" heading, then the booking reference with a Copy button.
  2. The boarding passes.
  3. Terminal and "be there by".
  4. Receipt.
- The boarding pass keeps its ticket look, because there it does a job: it is what's shown at boarding.
  - The QR code is at least 160 px, black on white.
  - Name, seat, time and fare type are at least 14 px.
- Delays and cancellations show at the very top, above everything else.

### Find my booking and error pages

- Find my booking: one column, with "On this device" bookings first. The reference field keeps its `HL-` prefix.
- Error and not-found pages: what happened, then one clear next step.

## Out of scope

- Home stays as it is.
- No new features or backend changes. This brief is about layout, readability and interaction only.
- No dark mode.

## How we'll check it

- Screenshots of every page and state at 360 px and 1280 px, reviewed with you before committing.
- Contrast measured for every text and background colour pair used.
- A keyboard-only pass through the whole booking flow.

## Sources

- [NN/g: Aesthetic and minimalist design (heuristic #8)](https://www.nngroup.com/articles/aesthetic-minimalist-design/)
- [NN/g: Visual design glossary](https://www.nngroup.com/articles/visual-design-cheat-sheet/)
- [NN/g: The mobile checkout experience](https://www.nngroup.com/articles/mobile-checkout-ux/)
- [NN/g: User control and freedom (heuristic #3)](https://www.nngroup.com/articles/user-control-and-freedom/)
- [Baymard: Checkout usability research](https://baymard.com/research/checkout-usability)
- [Baymard: Avoid multicolumn forms](https://baymard.com/research-articles/avoid-multi-column-forms)
- [Baymard: Effective input fields](https://baymard.com/blog/input-fields)
- [Baymard: Travel accommodations research](https://baymard.com/blog/new-research-travel-accommodations)
- [GOV.UK Design System: Error summary](https://design-system.service.gov.uk/components/error-summary/)
- [GOV.UK Design System: Recover from validation errors](https://design-system.service.gov.uk/patterns/validation/)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Understanding SC 2.5.8, target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [Material 3: Accessibility, touch targets](https://m3.material.io/foundations/designing/structure) and [typography](https://m3.material.io/styles/typography/applying-type)
- [Laws of UX: Jakob's law](https://lawsofux.com/jakobs-law/) and [Hick's law](https://lawsofux.com/hicks-law/)
