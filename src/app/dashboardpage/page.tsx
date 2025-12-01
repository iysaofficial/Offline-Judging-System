import Head from "next/head";
import Navigation from "@/components/navigationcomp";
import Dashboard from "@/components/dashboardcomp";

export default function DashboardPage() {
  return (
    <>
      <Head>
        <title>Dashboard</title>
        <meta name="description" content="Judges Form Page" />
      </Head>
      <Navigation />
      <Dashboard />
    </>
  );
}
