// hooks\useSession.ts

"use client";

import { useEffect, useState } from "react";
import { JWTPayload } from "@/lib/auth";

export function useSession() {
  const [session, setSession] = useState<JWTPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        setSession(data);
        setLoading(false);
      })
      .catch(() => {
        setSession(null);
        setLoading(false);
      });
  }, []);

  return { session, loading };
}
