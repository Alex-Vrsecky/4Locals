import { SHARE_IMAGES } from "@/lib/share";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of use | 4Locals",
  description: "The terms for using 4Locals.",
  alternates: { canonical: "/terms" },
  openGraph: {
    url: "/terms",
    title: "Terms of use | 4Locals",
    description: "The terms for using 4Locals.",
    siteName: "4Locals",
    locale: "en_AU",
    type: "website",
    images: SHARE_IMAGES,
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGES[0]],
  },
};

const LAST_UPDATED = "15 December 2026";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "About 4Locals",
    body: [
      "4Locals is a free directory that helps you find independent food businesses near you. It is run by jamesvrseckydigital (“we”, “us”). By using the site you agree to these terms.",
    ],
  },
  {
    title: "Listings are for information only",
    body: [
      "Business names, addresses, ratings and map links come from Google Maps. Some descriptions are written by AI (Google Gemini) and are labelled “Summarized with Gemini”. This information may be incomplete, out of date or wrong.",
      "Always check directly with a business before relying on anything shown here, including opening hours, what they sell, prices, and allergen or dietary information.",
    ],
  },
  {
    title: "No endorsement or affiliation",
    body: [
      "We are not affiliated with, and do not endorse, any business listed or mentioned on this site. Any dealings you have with a business are between you and that business.",
      "Company names and trademarks, including those mentioned in news coverage on this site, belong to their owners. Their mention does not imply any connection with us. Commentary on this site is our opinion; news quotes are attributed to their sources.",
    ],
  },
  {
    title: "Your location and privacy",
    body: [
      "When you tap “My location”, your browser asks for permission to share your location. It is sent to our server and to Google only to find nearby businesses. We don't save it or use it for anything else, though, like most websites, our hosting provider may keep standard request logs for a short time.",
      "To prevent abuse, we briefly keep a count of requests from your IP address. It is held in memory only and cleared automatically.",
    ],
  },
  {
    title: "Third-party services",
    body: [
      "This site uses Google Maps, Google Gemini and Stripe, and links to other websites. Their own terms and privacy policies apply when you use them, and we are not responsible for their content or services.",
    ],
  },
  {
    title: "Donations",
    body: [
      "Donations made through the “Chip in” button are voluntary, go towards the cost of running the site, and are processed by Stripe. They do not buy any goods or services. Contact us if you believe a donation was made in error.",
    ],
  },
  {
    title: "Limitation of liability",
    body: [
      "The site is provided “as is”, without warranties of any kind, to the extent permitted by law. To the extent permitted by law, we are not liable for any loss or damage arising from your use of the site or your reliance on any information on it.",
      "Nothing in these terms excludes, restricts or modifies any right or remedy you have under the Australian Consumer Law or any other law that cannot be excluded.",
    ],
  },
  {
    title: "Changes",
    body: [
      "We may update these terms at any time. The date at the top shows when they last changed. These terms are governed by the laws in force in Australia.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-2 py-8 text-zinc-900">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black leading-tight tracking-tight">
          Terms of <span className="text-emerald-600">use</span>
        </h1>
        <p className="text-xs text-zinc-500">Last updated {LAST_UPDATED}</p>
      </div>

      {SECTIONS.map((section) => (
        <section key={section.title} className="flex flex-col gap-2">
          <h2 className="text-base font-bold leading-tight">
            {section.title}
          </h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="text-xs leading-relaxed text-zinc-600">
              {paragraph}
            </p>
          ))}
        </section>
      ))}

      <section className="flex flex-col gap-2">
        <h2 className="text-base font-bold leading-tight">Contact</h2>
        <p className="text-xs leading-relaxed text-zinc-600">
          Questions about these terms? Get in touch through{" "}
          <a
            href="https://jamesvrseckydigital.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-700 underline underline-offset-4"
          >
            jamesvrseckydigital.com
          </a>
          .
        </p>
      </section>

      <Link
        href="/"
        className="text-xs font-semibold text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
      >
        Back to 4Locals
      </Link>
    </main>
  );
}
