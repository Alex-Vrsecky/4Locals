type CardListProps = {
  count?: number;
};

/** Placeholder cards shown while results are loading. */
export default function CardList({ count = 6 }: CardListProps) {
  return (
    <ul className="flex w-full flex-col gap-2" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="h-28 w-full animate-pulse bg-zinc-100" />
      ))}
    </ul>
  );
}
