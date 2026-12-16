"use client";

import { useEffect, useState } from "react";

export default function CopyrightYear() {
  const [year, setYear] = useState(2026);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- set the current year after mount (prerender-safe)
  useEffect(() => { setYear(new Date().getFullYear()); }, []);
  return <>{year}</>;
}
