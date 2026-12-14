/** Теги кейса: рядок таблеток з тонкою рамкою. Спільне для списку робіт і сторінки кейса. */
export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="rounded-control border border-ink-muted px-3 py-2 text-body text-ink">
          {tag}
        </li>
      ))}
    </ul>
  );
}
