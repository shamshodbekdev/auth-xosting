"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";

/** A link to another auth page that carries `?next=` along (chosen plan, domain, …) */
export function KeepNextLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(window.location.search).get("next");
      if (next) setQuery(`?next=${encodeURIComponent(next)}`);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return <Link href={href + query} {...props} />;
}
