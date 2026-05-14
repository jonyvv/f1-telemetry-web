"use client";

import { useEffect, useState } from "react";
import { TelemetryData } from "@/types/telemetry";

export function useTelemetry() {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = new WebSocket("ws://127.0.0.1:8000/ws/telemetry");

    socket.onopen = () => {
      setConnected(true);
    };

    socket.onmessage = (event) => {
      const telemetry = JSON.parse(event.data);
      setData(telemetry);
    };

    socket.onclose = () => {
      setConnected(false);
    };

    socket.onerror = () => {
      setConnected(false);
    };

    return () => {
      socket.close();
    };
  }, []);

  return {
    data,
    connected,
  };
}