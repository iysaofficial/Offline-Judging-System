"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Navigation() {
  const router = useRouter();
  const [juryName, setJuryName] = useState("Loading...");

  useEffect(() => {
    const stored = localStorage.getItem("juryData");
    if (!stored) {
      router.push("/loginpage");
      return;
    }

    const user = JSON.parse(stored);
    setJuryName(user.name);
  }, []);

  const logout = () => {
    document.cookie = "jurySession=; path=/; max-age=0;";
    localStorage.removeItem("juryData");
    router.push("/loginpage");
  };

  return (
    <nav className="navbar navbar-light bg-white shadow-sm px-3 py-3">
      <div className="container-fluid">

        <span className="navbar-brand mb-0 h5">
          👋 Selamat bertugas, <strong>{juryName}</strong>!
        </span>

        <button className="btn btn-outline-danger btn-sm" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
