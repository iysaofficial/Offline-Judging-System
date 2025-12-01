// ============================================
// FILE: app/dashboardpage/page.tsx or components/dashboard/dashboardjurycomp.tsx
// ============================================

"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

interface Participant {
  id: string;
  booth_code: string;
  project_title: string;
  school: string;
  category: string;
  level: string;
  status: string; // from judge_assignments
  hasScore: boolean; // apakah sudah submit score
}

export default function DashboardJuri() {
  const router = useRouter();

  const [juryName, setJuryName] = useState<string>("Loading...");
  const [juryId, setJuryId] = useState<string | null>(null);

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [filteredParticipants, setFilteredParticipants] = useState<Participant[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState<boolean>(true);

  // ------------------------------------------
  // 1. Load session user
  // ------------------------------------------
  useEffect(() => {
    const stored = localStorage.getItem("juryData");
    if (!stored) {
      router.push("/loginpage");
      return;
    }

    const user = JSON.parse(stored);
    setJuryName(user.name);
    setJuryId(user.id);
  }, [router]);

  // ------------------------------------------
  // 2. Load participants assigned to this judge
  // ------------------------------------------
  const loadParticipants = async (judgeId: string) => {
    try {
      setLoading(true);

      // ========== 1. AMBIL ASSIGNMENTS ==========
      const { data: assignmentRows, error: assignErr } = await supabase
        .from("judge_assignments")
        .select("team_id, status")
        .eq("judge_id", judgeId);

      if (assignErr) {
        console.error("Error fetching assignments:", assignErr);
        return;
      }

      if (!assignmentRows || assignmentRows.length === 0) {
        setParticipants([]);
        setFilteredParticipants([]);
        setLoading(false);
        return;
      }

      const teamIds = assignmentRows.map((a) => a.team_id);
      const statusMap: Record<string, string> = {};
      assignmentRows.forEach((a) => {
        statusMap[a.team_id] = a.status;
      });

      // ========== 2. AMBIL DATA PESERTA ==========
      const { data: participantRows, error: partErr } = await supabase
        .from("participants")
        .select("*")
        .in("id", teamIds)
        .order("booth_code");

      if (partErr) {
        console.error("Error fetching participants:", partErr);
        return;
      }

      // ========== 3. CEK SCORES (untuk memastikan sudah review atau belum) ==========
      const { data: scoreRows, error: scoreErr } = await supabase
        .from("scores")
        .select("team_id")
        .eq("judge_id", judgeId)
        .in("team_id", teamIds);

      if (scoreErr) {
        console.error("Error fetching scores:", scoreErr);
      }

      // Buat set untuk team_id yang sudah punya score
      const completedTeamIds = new Set(scoreRows?.map((s) => s.team_id) || []);

      // ========== 4. GABUNGKAN DATA ==========
      const finalData: Participant[] = participantRows.map((p) => ({
        ...p,
        status: statusMap[p.id] || "not_started",
        hasScore: completedTeamIds.has(p.id), // TRUE jika sudah submit score
      }));

      setParticipants(finalData);
      setFilteredParticipants(finalData);

    } catch (error) {
      console.error("Error in loadParticipants:", error);
    } finally {
      setLoading(false);
    }
  };

  // run loader after judgeId ready
  useEffect(() => {
    if (juryId) loadParticipants(juryId);
  }, [juryId]);

  // ------------------------------------------
  // 3. Filter kategori
  // ------------------------------------------
  useEffect(() => {
    if (selectedCategory === "All") {
      setFilteredParticipants(participants);
    } else {
      setFilteredParticipants(
        participants.filter((p) => p.category === selectedCategory)
      );
    }
  }, [selectedCategory, participants]);

  // ------------------------------------------
  // 4. Stats (berdasarkan hasScore, bukan status)
  // ------------------------------------------
  const total = participants.length;
  const reviewed = participants.filter((p) => p.hasScore).length; // Gunakan hasScore
  const progressPercentage = total > 0 ? (reviewed / total) * 100 : 0;

  const categories = ["All", ...new Set(participants.map((p) => p.category))];

  // ------------------------------------------
  // 5. Review button
  // ------------------------------------------
  const handleReviewClick = (id: string) => {
    router.push(`/formpage/${id}`);
  };

  // ------------------------------------------
  // 6. Logout
  // ------------------------------------------
  const handleLogout = () => {
    localStorage.removeItem("juryData");
    router.push("/loginpage");
  };

  // ------------------------------------------
  // RENDER
  // ------------------------------------------
  return (
    <div className="min-vh-100 bg-light">
      <div className="container py-4">

        {/* ========== Header with Greeting & Logout ========== */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3>
            <i className="bi bi-hand-wave-fill text-warning me-2"></i>
            Selamat bertugas, {juryName}!
          </h3>
          <button className="btn btn-outline-danger" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
        </div>

        {/* ========== Progress Section ========== */}
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">
              <i className="bi bi-bar-chart-fill text-primary me-2"></i>
              Progress Penilaian
            </h5>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold">
                Progress: {reviewed} / {total} peserta
              </span>
              <span className="badge bg-primary fs-6 px-3">
                {progressPercentage.toFixed(0)}%
              </span>
            </div>

            <div className="progress" style={{ height: "12px" }}>
              <div
                className="progress-bar bg-primary"
                role="progressbar"
                style={{ width: `${progressPercentage}%` }}
                aria-valuenow={progressPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
              ></div>
            </div>

            {total === reviewed && total > 0 && (
              <div className="alert alert-success mt-3 mb-0" role="alert">
                <i className="bi bi-check-circle-fill me-2"></i>
                <strong>Selamat!</strong> Anda telah menyelesaikan semua penilaian.
              </div>
            )}
          </div>
        </div>

        {/* ========== Filter Section ========== */}
        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-funnel-fill text-primary"></i>
                <label className="fw-semibold mb-0">Filter Kategori:</label>
                <select
                  className="form-select form-select-sm"
                  style={{ width: "auto", minWidth: "150px" }}
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  disabled={loading}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <span className="badge bg-secondary fs-6">
                Menilai {filteredParticipants.filter(p => p.hasScore).length} dari {filteredParticipants.length} peserta
              </span>
            </div>
          </div>
        </div>

        {/* ========== Table Section ========== */}
        <div className="card shadow-sm">
          <div className="card-header bg-white">
            <h5 className="mb-0">
              <i className="bi bi-list-ul text-primary me-2"></i>
              Daftar Peserta
            </h5>
          </div>

          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mt-3">Loading participants...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-4">No</th>
                      <th>Booth</th>
                      <th>Project Title</th>
                      <th>School</th>
                      <th className="text-center">Category</th>
                      <th className="text-center">Level</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredParticipants.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-5">
                          <i className="bi bi-inbox" style={{ fontSize: "3rem", opacity: 0.3 }}></i>
                          <p className="text-muted mt-2 mb-0">Tidak ada peserta</p>
                        </td>
                      </tr>
                    ) : (
                      filteredParticipants.map((p, i) => (
                        <tr key={p.id}>
                          <td className="px-4">{i + 1}</td>
                          <td>
                            <span className="badge bg-primary">{p.booth_code}</span>
                          </td>
                          <td className="fw-semibold">{p.project_title}</td>
                          <td>{p.school}</td>
                          <td className="text-center">
                            <span className="badge bg-info">{p.category}</span>
                          </td>
                          <td className="text-center">
                            <span className="badge bg-secondary">{p.level}</span>
                          </td>

                          <td className="text-center">
                            {p.hasScore ? (
                              <button 
                                className="btn btn-success btn-sm" 
                                disabled
                                title="Penilaian telah selesai"
                              >
                                <i className="bi bi-check-circle-fill me-1"></i>
                                Done Review
                              </button>
                            ) : (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleReviewClick(p.id)}
                                title="Klik untuk mulai menilai"
                              >
                                <i className="bi bi-pencil-square me-1"></i>
                                Review Now
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Card Footer with Stats */}
          {!loading && filteredParticipants.length > 0 && (
            <div className="card-footer bg-light">
              <div className="row text-center">
                <div className="col-md-4">
                  <small className="text-muted d-block">Total Assigned</small>
                  <strong className="fs-5">{filteredParticipants.length}</strong>
                </div>
                <div className="col-md-4">
                  <small className="text-muted d-block">Completed</small>
                  <strong className="fs-5 text-success">
                    {filteredParticipants.filter(p => p.hasScore).length}
                  </strong>
                </div>
                <div className="col-md-4">
                  <small className="text-muted d-block">Remaining</small>
                  <strong className="fs-5 text-warning">
                    {filteredParticipants.filter(p => !p.hasScore).length}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}