"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import FormComp from "@/components/formcomp";

interface Props {
  teamId: string;
}

export default function FormPageClient({ teamId }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [participant, setParticipant] = useState<any>(null);
  const [template, setTemplate] = useState<any>(null);
  const [judgeId, setJudgeId] = useState<string>("");

  useEffect(() => {
    const stored = localStorage.getItem("juryData");
    if (!stored) {
      router.push("/loginpage");
      return;
    }

    const user = JSON.parse(stored);
    setJudgeId(user.id);

    loadData(teamId);
  }, [teamId]);

  const loadData = async (teamId: string) => {
    setLoading(true);

    const { data: participantData } = await supabase
      .from("participants")
      .select("*")
      .eq("id", teamId)
      .single();

    if (!participantData) {
      setParticipant(null);
      setLoading(false);
      return;
    }

    setParticipant(participantData);

    const { data: templateData } = await supabase
      .from("assessment_templates")
      .select("*")
      .eq("level", participantData.level)
      .single();

    setTemplate(templateData);
    setLoading(false);
  };

  if (loading) return <div>Loading...</div>;
  if (!participant) return <div>Participant not found.</div>;
  if (!template) return <div>Template not found.</div>;

  return (
    <FormComp
      participant={participant}
      template={template}
      teamId={participant.id}
    />
  );
}
