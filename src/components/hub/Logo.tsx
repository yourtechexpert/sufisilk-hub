export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-brand-plum" />
      <path
        d="M16 6c3 3.2 4.5 5.8 4.5 8.2A4.5 4.5 0 0 1 16 18.7a4.5 4.5 0 0 1-4.5-4.5C11.5 11.8 13 9.2 16 6Z"
        className="fill-brand-gold"
      />
      <path d="M10 22.5h12M12 26h8" strokeWidth="1.6" strokeLinecap="round" className="stroke-brand-ivory" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <LogoMark />
      <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
        <div className="truncate font-display text-[17px] font-semibold tracking-[0.14em]">SUFISILK</div>
        <div className="truncate text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">Business Hub</div>
      </div>
    </div>
  );
}
