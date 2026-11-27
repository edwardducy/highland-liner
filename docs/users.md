# Our users

Who books on this site, what they're dealing with, and what that means for the design. Use this
to check any page or feature: does it help these people?

Based on desk research (November 2026) and the owner's own experience booking provincial buses
online. Some points are evidence, some are educated guesses; the guesses are marked. The full
research, with sources, is in [research/visitors.md](research/visitors.md).

## Who comes to the site

Everyone rides provincial buses, but the people who book **online** are the ones who already trust
online services and know how to use them. That's who we design for.

| Who                          | Example                                                                           | What they want most                                                     |
| ---------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Going home**               | A worker from Tarlac or Ilocos living in Manila, a student at a Baguio university | Speed. They know the route and just want a seat. Often price-sensitive. |
| **Leisure traveler**         | Friends, couples or families going to Baguio for a weekend or holiday             | Certainty: a seat, the right terminal, what to expect.                  |
| **Booking for someone else** | An adult child booking for their parents                                          | Clear fares and discounts, a ticket they can forward.                   |
| **First-timer**              | A tourist going to Baguio for the first time, sometimes a foreigner               | Explanations: which terminal, how long, which bus class.                |

Almost all of them are Filipino: in early 2025, only about 3% of Baguio's visitors were from
abroad.

## Their situation

- **On an Android phone.** About 6 in 10 page views in the Philippines are on mobile, 86% of those
  on Android. The most common screen is **360 pixels wide**. Desktop still matters (about 4 in 10),
  for people booking from work.
- **On mobile data.** Speeds are below the world median and worse outside Metro Manila. Pages must
  be light and survive a dropped connection.
- **Paying with GCash or Maya.** E-wallets are more common than bank accounts, and only about 15% of
  adults have a credit card. 41% of people who abandoned an online purchase said their preferred
  payment method was missing.
- **Traveling at peak times.** Holy Week, Undas (around November 1) and Christmas sell out days
  ahead, and the trip back to Manila surges too. The site's reputation is decided in these weeks.
- **Often traveling at night.** Late-night and early-morning trips are common, so dates and times
  are easy to misread.

## What worries them

| Worry                            | Where it comes from                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| "Will I get a seat?"             | Peak trips sell out; online seats are sometimes given away or not honored.                  |
| "Will I still have to queue?"    | Most sites email a voucher that must be printed and exchanged at a counter.                 |
| "Which terminal, and how early?" | Operators have several Manila terminals; advice ranges from 20 to 45 minutes early.         |
| "Will my discount apply?"        | Students, seniors and PWDs get 20% off by law, but some sites only sell it at the terminal. |
| "Is this site real?"             | Fake Facebook pages have sold bus tickets that don't exist.                                 |
| "What if the trip is cancelled?" | Trips get cancelled for typhoons or schedule cuts, often without notice.                    |

## What they've learned to expect

From the owner's experience: Philippine bus booking sites feel **weird and clunky**, as if the
frustrations of the ticket counter were copied into the website. Visitors arrive expecting
friction. Being simple and predictable is itself a way to stand out.

## What this means for the design

1. **Mobile first, at 360 pixels.** Then make sure desktop looks right too.
2. **Light and resilient.** Fast on slow data; a booking survives a dropped connection.
3. **Seats left, always visible.** Warn when few remain; offer other times when sold out.
4. **A ticket that boards.** No printing, no exchanging at a counter.
5. **Discounts online, per passenger.** Say clearly which ID to show at boarding.
6. **Exact terminal and one arrival rule** on every ticket.
7. **No surprises before paying.** Show the full price, fees and refund rules up front.
8. **Plain English, short words.** Use the terms people already know: terminal, CR, senior/PWD
   discount.
9. **Visibly trustworthy.** One official site, and a clear statement that we never ask for payment
   by remittance or personal GCash transfer.

## What we don't know yet

These are guesses until someone talks to real riders:

- The actual mix of riders by age, income and reason for travel. No public survey exists.
- How far ahead people book outside peak seasons.
- Whether a Filipino or Taglish option would help, or if English is enough.
- How boarding works at highway stops like Tarlac Exit.
- The current rule for children's fares.
