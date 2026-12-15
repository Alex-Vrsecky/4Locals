import Link from "next/link";
import Logo from "@/components/Logo";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-(--header-height) max-w-5xl items-center px-4 sm:px-6">
        <Link href="/" aria-label="4Locals home">
          <Logo className="text-4xl" />
        </Link>
      </div>
    </header>
  );
}
