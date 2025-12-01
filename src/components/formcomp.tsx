"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

interface Props {
  participant: any;
  template: any;
  teamId: string;
}

export default function FormComp({ participant, template, teamId }: Props) {
  const router = useRouter();

  const themes = template?.structure?.themes || [];

  const [formData, setFormData] = useState<any>({});
  const [judgeId, setJudgeId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  // ====================================
  // LOAD JURY FROM LOCAL STORAGE
  // ====================================
  useEffect(() => {
    const stored = localStorage.getItem("juryData");
    if (stored) {
      const user = JSON.parse(stored);
      setJudgeId(user.id);
    }
  }, []);

  // ====================================
  // RATING HANDLER
  // ====================================
  const handleRatingChange = (tIndex: number, pIndex: number, rating: number) => {
    const key = `${tIndex}_${pIndex}`;
    setFormData((prev: any) => ({ ...prev, [key]: rating }));
  };

  // ====================================
  // CHECK IF FORM COMPLETE
  // ====================================
  const isComplete = () => {
    let required = 0;
    themes.forEach((theme: any) => {
      required += theme.points.length;
    });
    return Object.keys(formData).length === required;
  };

  // ====================================
  // SCORE CALCULATION
  // ====================================
  const calculateScores = () => {
    const themeScores: number[] = [];

    themes.forEach((theme: any, tIndex: number) => {
      const totalPoints = theme.points.length;
      let sum = 0;

      theme.points.forEach((_: any, pIndex: number) => {
        sum += Number(formData[`${tIndex}_${pIndex}`] || 0);
      });

      const avgTheme = sum / totalPoints;
      themeScores.push(avgTheme);
    });

    const avgAllThemes =
      themeScores.reduce((a, b) => a + b, 0) / themeScores.length;

    const finalScore = avgAllThemes * 20; // convert to 0–100

    return { themeScores, finalScore };
  };

  // ====================================
  // SUBMIT SCORE WITH FULL VALIDATION
  // ====================================
  const handleSubmit = async () => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const { themeScores, finalScore } = calculateScores();

    // ========== INSERT TO SCORES ==========
    const { error: insertError } = await supabase.from("scores").insert({
      judge_id: judgeId,
      team_id: teamId,
      scores_by_theme: themeScores,
      total_score: finalScore,
      raw_points: formData,
    });

    if (insertError) {
      setLoading(false);
      setErrorMessage("Failed to submit evaluation: " + insertError.message);
      return;
    }

    // ========== UPDATE JUDGE ASSIGNMENT ==========
    const { error: updateError } = await supabase
      .from("judge_assignments")
      .update({ status: "completed" })
      .eq("judge_id", judgeId)
      .eq("team_id", teamId);

    if (updateError) {
      setLoading(false);
      setErrorMessage("Score saved, but failed to update assignment!");
      return;
    }

    // SUCCESS
    setSuccessMessage("Evaluation submitted successfully!");

    setTimeout(() => {
      router.push("/dashboardpage");
    }, 1200);
  };

  // ====================================
  // UI RENDER
  // ====================================
  return (
    <div className="container py-4" style={{ maxWidth: 800 }}>

      {/* HEADER */}
      <div className="card p-3 mb-4 text-center shadow-sm">
        <h3 className="text-primary fw-bold">Jury Evaluation Form</h3>
        <h4>{participant.project_title}</h4>
        <p className="text-muted">{participant.school}</p>
        <p className="text-muted">Category: {participant.category}</p>
        <p className="text-muted">Booth: {participant.booth_code}</p>
      </div>

      {/* ERROR MESSAGE */}
      {errorMessage && (
        <div className="alert alert-danger text-center">{errorMessage}</div>
      )}

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="alert alert-success text-center">{successMessage}</div>
      )}

      {/* THEMES */}
      <div className="accordion" id="evaluationAccordion">
        {themes.map((theme: any, tIndex: number) => (
          <div className="accordion-item mb-3" key={theme.id}>
            <h2 className="accordion-header">
              <button
                className={`accordion-button ${tIndex !== 0 ? "collapsed" : ""}`}
                type="button"
                data-bs-toggle="collapse"
                data-bs-target={`#theme_${tIndex}`}
              >
                <strong>{theme.title}</strong>
              </button>
            </h2>

            <div
              id={`theme_${tIndex}`}
              className={`accordion-collapse collapse ${tIndex === 0 ? "show" : ""}`}
            >
              <div className="accordion-body">

                {theme.points.map((point: any, pIndex: number) => (
                  <div key={point.id} className="mb-4">
                    <label className="fw-semibold">
                      {pIndex + 1}. {point.title}
                    </label>

                    <div className="d-flex gap-2 mt-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          className={`btn btn-outline-primary flex-fill ${
                            formData[`${tIndex}_${pIndex}`] === rating ? "active" : ""
                          }`}
                          onClick={() => handleRatingChange(tIndex, pIndex, rating)}
                          disabled={loading}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ACTION BUTTONS */}
      <div className="d-flex justify-content-between mt-4">
        <button
          className="btn btn-secondary"
          onClick={() => router.push("/dashboardpage")}
          disabled={loading}
        >
          Cancel
        </button>

        <button
          className="btn btn-primary"
          disabled={!isComplete() || loading}
          onClick={handleSubmit}
        >
          {loading ? "Submitting..." : "Submit Evaluation"}
        </button>
      </div>
    </div>
  );
}
