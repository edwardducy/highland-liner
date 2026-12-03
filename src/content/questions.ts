import { DISCOUNT_PERCENT } from "#shared/prices";
import { PAYMENT_WINDOW_MINUTES } from "#shared/time";

export const QUESTIONS = [
  {
    id: "refunds",
    topic: "Refunds",
    question: "Can I get a refund?",
    answer:
      "Tickets can't be refunded, unless we cancel the trip. Then you get your money back in full.",
  },
  {
    id: "fare-discounts",
    topic: "Fare discounts",
    question: "Do students, seniors and PWDs get a discount?",
    answer: `${DISCOUNT_PERCENT}% off. Choose the fare type for each passenger when you book, then show a valid ID when boarding. Without one, you pay the regular fare.`,
  },
  {
    id: "paying",
    topic: "Paying",
    question: "How long do I have to pay?",
    answer: `${PAYMENT_WINDOW_MINUTES} minutes after you enter the passenger details. Your seats are held until then, and released if the booking isn't paid.`,
  },
  {
    id: "baggage",
    topic: "Baggage",
    question: "How much baggage can I bring?",
    answer:
      "One bag up to 20 kg in the baggage hold, plus a small bag on your lap or under your seat. Extra or bulky items are paid for at the terminal.",
  },
  {
    id: "typhoons",
    topic: "Typhoons",
    question: "What if a typhoon cancels my trip?",
    answer:
      "Your ticket will say the trip is cancelled, so check it before you go to the terminal. You get your money back in full.",
  },
];
