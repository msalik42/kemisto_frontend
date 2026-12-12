"use client";
import { useEffect } from "react";
export default function Tracker() {
  useEffect(() => {
    function send(type: string) {
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
        keepalive: true,
      }).catch(() => {});
    }
    send(
      new URLSearchParams(window.location.search).get("q") ? "search" : "visit",
    );
    function click(event: MouseEvent) {
      const link = (event.target as Element)?.closest?.(
        'a[href^="tel:"],a[href^="mailto:"]',
      );
      if (link) send("contact");
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
