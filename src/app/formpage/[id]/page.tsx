import { supabase } from "@/lib/supabaseClient";
import Navigation from "@/components/navigationcomp";
import FormComp from "@/components/formcomp";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function FormPage({ params }: Props) {
  const { id: teamId } = await params;

  // 1️⃣ Ambil participant
  const { data: participant, error: pErr } = await supabase
    .from("participants")
    .select("*")
    .eq("id", teamId)
    .single();

  if (pErr || !participant) {
    console.log("Participant error:", pErr);
    return (
      <>
        <Navigation />
        <div className="container py-4">Participant not found.</div>
      </>
    );
  }

  // 2️⃣ Ambil template berdasarkan level
  const { data: template } = await supabase
    .from("assessment_templates")
    .select("*")
    .eq("level", participant.level)
    .single();

  return (
    <>
      <Navigation />
      <FormComp
        participant={participant}
        template={template}
        teamId={participant.id}
      />
    </>
  );
}
