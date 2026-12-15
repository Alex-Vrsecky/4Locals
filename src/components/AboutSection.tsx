const POINTS = [
  {
    title: "Find who's near you",
    body: "Local grocers, farms and butchers in your area, all in one place.",
  },
  {
    title: "Back the little guy",
    body: "Small businesses doing the right thing deserve your weekly shop.",
  },
  {
    title: "Keep it in the community",
    body: "Your money stays local, paying local wages and growing your neighbourhood.",
  },
];

export default function AboutSection() {
  return (
    <section className="flex flex-col gap-6 bg-white px-2 pt-8 pb-10 text-zinc-900">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black leading-tight tracking-tight">
          What we&apos;re <span className="text-emerald-600">about</span>
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600">
          4Locals is made by locals, for locals. We help you find and support
          the independent businesses that make your community what it is.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {POINTS.map((point) => (
          <li
            key={point.title}
            className="flex flex-col gap-1 border border-emerald-600 p-3"
          >
            <h3 className="text-base font-bold leading-tight">{point.title}</h3>
            <p className="text-xs leading-snug text-zinc-600">{point.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
