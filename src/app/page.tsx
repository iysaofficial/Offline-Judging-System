"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation"; // pakai ini untuk App Router (Next.js 13+)

export default function HomeRedirect(): null {
  const router = useRouter();

  useEffect(() => {
    router.replace("/loginpage"); // arahkan ke halaman login
  }, [router]);

  return null; // tidak perlu render apa-apa
}
