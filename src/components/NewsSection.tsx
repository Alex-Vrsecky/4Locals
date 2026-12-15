import Image from "next/image";

const ARTICLE_URL =
  "https://au.news.yahoo.com/butcher-gains-1000-new-customers-in-a-week-as-aussies-ditch-woolworths-and-coles-083000024.html";

export default function NewsSection() {
  return (
    <section className="flex flex-col gap-3 bg-[#FFCD00] px-2 py-8 text-zinc-900">
      <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-800 uppercase">
        Already happening
      </p>
      <h2 className="text-xl font-black leading-tight tracking-tight">
        <a
          href={ARTICLE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-emerald-800"
        >
          Butcher gains 1,000 new customers in a week as Aussies ditch
          Woolworths and Coles
        </a>
      </h2>
      <div className="flow-root">
        <div className="relative float-left mr-3 mb-2 aspect-644/474 w-[45%] overflow-hidden bg-emerald-800">
          <Image
            src="/farmers-hay-field.jpg"
            alt="Two farmers walking through a field of hay bales"
            fill
            sizes="45vw"
            className="object-cover"
          />
        </div>
        <p className="text-xs leading-relaxed text-zinc-800">
          After the Woolworths cyberattack, Our Cow, a meat subscription
          business working directly with more than 150 farmers, picked up over
          1,000 new customers in under a week.
        </p>
      </div>
      <figure className="border-l-2 border-emerald-800 pl-3">
        <blockquote className="text-sm italic leading-snug text-zinc-900">
          &ldquo;I think the more that actually comes to the surface, the more
          fed up people become.&rdquo;
        </blockquote>
        <figcaption className="mt-2 text-[10px] font-medium text-zinc-800">
          &mdash; Bianca Tarrant, Our Cow co-founder, via{" "}
          <a
            href={ARTICLE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-emerald-800"
          >
            Yahoo News Australia, 14 Dec 2026
          </a>
        </figcaption>
      </figure>
    </section>
  );
}
