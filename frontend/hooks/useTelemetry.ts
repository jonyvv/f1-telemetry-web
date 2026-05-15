"use client";

import { useEffect } from "react";

import { TelemetryData } from "@/types/telemetry";
import { useTelemetryStore } from "@/store/useTelemetryStore";

function resolveTelemetryWsUrl() {
  if (typeof window === "undefined") {
    return "ws://127.0.0.1:8000/ws/telemetry";
  }

  const explicitUrl = process.env.NEXT_PUBLIC_TELEMETRY_WS_URL;
  if (explicitUrl) {
    return explicitUrl;
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const hostname = window.location.hostname || "127.0.0.1";
  return `${protocol}//${hostname}:8000/ws/telemetry`;
}

export function useTelemetry() {
  const telemetry = useTelemetryStore((state) => state.telemetry);
  const connected = useTelemetryStore((state) => state.connected);
  const reconnecting = useTelemetryStore((state) => state.reconnecting);
  const lastMessageAt = useTelemetryStore((state) => state.lastMessageAt);
  const packetsReceived = useTelemetryStore((state) => state.packetsReceived);
  const ingestTelemetry = useTelemetryStore((state) => state.ingestTelemetry);
  const setConnectionState = useTelemetryStore((state) => state.setConnectionState);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let cancelled = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    const connect = () => {
      if (cancelled) {
        return;
      }

      socket = new WebSocket(resolveTelemetryWsUrl());

      socket.onopen = () => {
        attempt = 0;
        setConnectionState({ connected: true, reconnecting: false });
      };

      socket.onmessage = (event) => {
        try {
          const nextTelemetry = JSON.parse(event.data) as TelemetryData;
          ingestTelemetry(nextTelemetry);
        } catch (error) {
          console.error("Failed to parse telemetry payload", error);
        }
      };

      socket.onclose = () => {
        if (cancelled) {
          return;
        }

        setConnectionState({ connected: false, reconnecting: true });
        const delay = Math.min(5000, 1000 * 2 ** attempt);
        attempt += 1;
        reconnectTimer = setTimeout(connect, delay);
      };

      socket.onerror = () => {
        setConnectionState({ connected: false, reconnecting: true });
        socket?.close();
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      socket?.close();
    };
  }, [ingestTelemetry, setConnectionState]);

  return {
    data: telemetry,
    connected,
    reconnecting,
    lastMessageAt,
    packetsReceived,
  };
}
