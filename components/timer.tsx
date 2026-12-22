"use client";

import { useEffect, useState } from "react";

const twoDigits = (value: number) => String(value).padStart(2, "0");

// "1:05:09" and counting.
export function Timer({ since }: { since: Date }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const seconds = Math.max(0, Math.floor((now - since.getTime()) / 1000));
  const time = [
    Math.floor(seconds / 3600),
    twoDigits(Math.floor(seconds / 60) % 60),
    twoDigits(seconds % 60),
  ].join(":");

  return (
    // The server rendered it a moment ago, so the text may differ by a second.
    <span role="timer" className="tabular-nums" suppressHydrationWarning>
      {time}
    </span>
  );
}
