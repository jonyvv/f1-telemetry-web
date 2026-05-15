type SectionHeaderProps = {
  title: string;
  subtitle: string;
  accent?: string;
};

export function SectionHeader({
  title,
  subtitle,
  accent = "#39ff88",
}: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <div className="mb-2 h-1.5 w-16 rounded-full" style={{ background: accent }} />
        <h2 className="text-[1.6rem] font-semibold uppercase tracking-[0.14em] text-white">
          {title}
        </h2>
        <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/42">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
