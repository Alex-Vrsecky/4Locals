type LogoProps = {
  className?: string;
  showTagline?: boolean;
};

const TAGLINE = "made by locals";

export default function Logo({ className = "", showTagline = true }: LogoProps) {
  return (
    <span
      className={`inline-flex flex-col items-stretch font-sans select-none ${className}`}
    >
      <span className="font-extrabold tracking-tighter leading-none">
        <span className="text-emerald-600">4</span>
        <span>Locals</span>
      </span>
      {showTagline && (
        <span className="mt-[0.15em] flex justify-between text-[0.3em] font-medium uppercase leading-none text-zinc-500">
          <span className="sr-only">{TAGLINE}</span>
          {TAGLINE.split("").map((char, i) => (
            <span key={i} aria-hidden="true">
              {char === " " ? " " : char}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
