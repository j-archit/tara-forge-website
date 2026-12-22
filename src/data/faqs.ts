import { PAYMENT_TERMS, PRODUCTION_TIMING } from "./siteContent";

export interface FAQItem {
  readonly question: string;
  readonly answer: string;
  readonly link?: { readonly href: string; readonly label: string };
}

export const faqs: readonly FAQItem[] = [
  {
    question: "Where is TaraForge3D based, and where do you deliver?",
    answer: "We’re based in Bangalore and ship custom 3D prints across India. Share your delivery PIN code when requesting a quote so we can confirm shipping options and costs.",
  },
  {
    question: "What materials do you print with?",
    answer: "We print with PLA, PLA+, PETG and TPU. We use PLA and PLA+ for detailed prints, and PETG for functional parts that need better heat resistance and durability. TPU is an option for flexible parts. We confirm each TPU job during quoting, based on your design and how the part will be used.",
  },
  {
    question: "Do you offer small-batch manufacturing?",
    answer: "Yes. We make custom series and small batches. Tell us your quantity and requirements so we can confirm capacity and timing in the quote.",
  },
  {
    question: "How do I get a quote for my 3D printing project?",
    answer: "Email or WhatsApp your design file or project brief, along with the quantity, approximate dimensions, intended use, and delivery PIN code. We respond within 24 hours. If you don’t have a finished design file, share your idea or references so we can discuss what’s needed. Any design work and its cost are agreed separately.",
  },
  {
    question: "Which design file formats can I send?",
    answer: "You can send STL, STEP/STP, or 3MF files for review. If you have a different format, let us know before sending it so we can confirm whether we can work with it.",
  },
  {
    question: "Do you ship across India?",
    answer: "Yes. Shipping is charged separately at the actual carrier cost. Share your delivery PIN code and any required delivery date when requesting a quote. Production and transit time are separate; timing is confirmed for your project.",
    link: { href: "/shipping-returns/", label: "Shipping and returns policy" },
  },
  {
    question: "How long does production take?",
    answer: PRODUCTION_TIMING,
  },
  {
    question: "What payment methods and terms do you offer?",
    answer: PAYMENT_TERMS,
  },
  {
    question: "Can you help optimize my design for 3D printing?",
    answer: "Yes. We can discuss wall thickness, supports, and print orientation while reviewing your project. Any design work and its cost should be agreed in the quote.",
  },
];
