"use client";

import { Flag, ShieldAlert, TimerReset, Zap } from "lucide-react";

import { buildDisplayEvents, EVENT_COLORS } from "@/lib/telemetry";
import { EventItem } from "@/types/telemetry";

import { Panel } from "./Panel";

type EventsPanelProps = {
  events: EventItem[];
};

export function EventsPanel({ events }: EventsPanelProps) {
  const timeline = buildDisplayEvents(events);

  return (
    <Panel title="Eventos" eyebrow="Race control" className="min-h-[360px]">
      <div className="relative z-10 space-y-4">
        {timeline.map((event, index) => {
          const color = EVENT_COLORS[event.type] ?? EVENT_COLORS.UNKNOWN;
          const Icon = getEventIcon(event.type);

          return (
            <div
              key={`${event.type}-${event.lap}-${index}`}
              className="flex gap-4 rounded-[24px] border border-white/8 bg-[#08131d] p-4"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{ background: `${color}18`, color }}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/36">
                  {event.lap > 0 ? `Vuelta ${event.lap}` : "Sistema"}
                </p>
                <p className="mt-2 text-sm font-semibold uppercase tracking-[0.08em] text-white">
                  {humanizeEventType(event.type)}
                </p>
                <p className="mt-1 text-sm text-white/56">{event.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function getEventIcon(type: string) {
  switch (type) {
    case "DRS_ENABLED":
    case "DRS_DISABLED":
      return Zap;
    case "SAFETY_CAR":
      return ShieldAlert;
    case "FASTEST_LAP":
      return TimerReset;
    default:
      return Flag;
  }
}

function humanizeEventType(type: string) {
  switch (type) {
    case "DRS_ENABLED":
      return "DRS activado";
    case "DRS_DISABLED":
      return "DRS desactivado";
    case "FASTEST_LAP":
      return "Mejor vuelta";
    case "SAFETY_CAR":
      return "Safety car";
    case "OVERTAKE":
      return "Adelantamiento";
    case "SESSION_STARTED":
      return "Sesión iniciada";
    default:
      return type.replaceAll("_", " ");
  }
}
