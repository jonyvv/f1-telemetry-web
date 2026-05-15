import { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type PanelProps = HTMLAttributes<HTMLDivElement> & {
  title?: string;
  eyebrow?: string;
  children: ReactNode;
};

export function Panel({ title, eyebrow, children, className, ...props }: PanelProps) {
  return (
    <section
      className={cn(
        "telemetry-panel relative overflow-hidden rounded-[24px] border border-white/8 bg-[linear-gradient(180deg,rgba(11,25,38,0.94),rgba(5,11,18,0.96))] p-5 shadow-[0_18px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl",
        className,
      )}
      {...props}
    >
      {(eyebrow || title) && (
        <header className="mb-4 flex items-start justify-between gap-4">
          <div>
            {eyebrow ? (
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-white/35">
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="mt-1 text-[1rem] font-semibold uppercase tracking-[0.12em] text-white">
                {title}
              </h2>
            ) : null}
          </div>
        </header>
      )}
      {children}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_42%)]" />
    </section>
  );
}
