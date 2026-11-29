// Fallback of the <Suspense> boundaries of the pages: a few grey blocks about the size of the content,
// so the page does not jump when the data arrives.
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div aria-hidden className="flex flex-col gap-3">
        <div className="h-16 rounded-lg bg-border" />
        <div className="h-16 rounded-lg bg-border" />
        <div className="h-16 rounded-lg bg-border" />
        <div className="h-16 rounded-lg bg-border" />
      </div>
    </div>
  );
}
