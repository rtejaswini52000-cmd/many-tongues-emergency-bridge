export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-emergency" />
      <path d="M27 14h10v13h13v10H37v13H27V37H14V27h13z" className="fill-emergency-foreground" />
    </svg>
  );
}
