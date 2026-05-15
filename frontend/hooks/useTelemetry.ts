"use client";

import { startTransition, useEffect } from "react";
import { useEffectEvent } from "react";

import { TelemetryData } from "@/types/telemetry";
import { useTelemetryStore } from "@/store/useTelemetryStore";

export function useTelemetry() {
  const telemetry = useTelemetryStore((state) => state.telemetry);
  const connected = useTelemetryStore((state) => state.connected);
  const ingestTelemetry = useTelemetryStore((state) => state.ingestTelemetry);
  const setConnected = useTelemetryStore((state) => state.setConnected);

  const handleMessage = useEffectEvent((event: MessageEvent<string>) => {
    const nextTelemetry = JSON.parse(event.data) as TelemetryData;
    startTransition(() => {
      ingestTelemetry(nextTelemetry);
    });
  });

  useEffect(() => {
    const socket = new WebSocket("ws://127.0.0.1:8000/ws/telemetry");

    socket.onopen = () => {
      setConnected(true);
    };

    socket.onmessage = handleMessage;

    socket.onclose = () => {
      setConnected(false);
    };

    socket.onerror = () => {
      setConnected(false);
    };

    return () => {
      socket.close();
    };
  }, [handleMessage, setConnected]);

  return {
    data: telemetry,
    connected,
  };
}
