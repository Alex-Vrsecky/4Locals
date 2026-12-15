import Link from "next/link";

const DONATE_URL = "https://donate.stripe.com/28E28t0hu0wx6ph2MV4Ni08";

export default function Footer() {
  return (
    <footer className="flex flex-col items-center gap-4 px-2 py-8 text-center text-xs text-zinc-500">
      <div className="flex max-w-xs flex-col items-center gap-3">
        <p className="leading-relaxed text-zinc-700">
          <span className="font-bold text-zinc-900">
            Just like them, we&apos;re locals too.
          </span>{" "}
          Every 1,000 visits costs us up to about A$62 in map and search fees.
        </p>
        <a
          href={DONATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          Chip in
        </a>
      </div>
      <p>
        A{" "}
        <a
          href="https://jamesvrseckydigital.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-zinc-700 underline-offset-4 hover:text-emerald-600 hover:underline"
        >
          jamesvrseckydigital
        </a>{" "}
        production
      </p>
      <Link
        href="/terms"
        className="-mt-2 text-[10px] text-zinc-400 underline underline-offset-4 hover:text-zinc-700"
      >
        Terms of use
      </Link>
    </footer>
  );
}
