import React from "react";
import { api } from "../api";
import { Milestones } from "./Milestones";

export function Dashboard({ setBanner }) {
  const [search, setSearch] = React.useState("");
  const [jobs, setJobs] = React.useState([]);
  const [selectedJobId, setSelectedJobId] = React.useState(null);
  const [loadingJobs, setLoadingJobs] = React.useState(false);

  // Debounced jobs search
  React.useEffect(() => {
    const t = setTimeout(async () => {
      setLoadingJobs(true);
      try {
        const r = await api.getJobs(search);
        setJobs(r.items || []);
      } catch (e) {
        if (e.status === 401) {
          setBanner({ type: "err", text: "Session expired. Please login again." });
        } else {
          setBanner({ type: "err", text: e.message });
        }
      } finally {
        setLoadingJobs(false);
      }
    }, 300);

    return () => clearTimeout(t);
  }, [search, setBanner]);

  return (
    <div className="row" style={{ alignItems: "stretch" }}>
      <div className="card" style={{ flex: 1, minWidth: 320 }}>
        <div className="space-between">
          <h3 style={{ marginTop: 0 }}>Jobs</h3>
          <span className="small">{loadingJobs ? "Loading..." : `${jobs.length} result(s)`}</span>
        </div>
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <svg
            style={{ position: "absolute", left: "12px", width: "18px", height: "18px", color: "#b0b0b0", pointerEvents: "none" }}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            style={{ width: "100%", boxSizing: "border-box", paddingLeft: "40px" }}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by jobId, customer, description..."
          />
        </div>
        <div style={{ marginTop: 12 }}>
          {jobs.map(j => (
            <div
              key={j.jobId}
              className="card"
              style={{
                marginBottom: 10,
                cursor: "pointer",
                borderColor: j.jobId === selectedJobId ? "#ff7a00" : "#404040",
                borderWidth: j.jobId === selectedJobId ? "2px" : "1px",
                transition: "border-color 0.2s ease, border-width 0.2s ease"
              }}
              onClick={() => setSelectedJobId(j.jobId)}
            >
              <div><strong>{j.jobId}</strong> — {j.customer}</div>
              <div className="small">{j.description}</div>
            </div>
          ))}
          {jobs.length === 0 && <div className="small muted">No jobs found.</div>}
        </div>
      </div>

      <div style={{ flex: 2, minWidth: 520 }}>
        {selectedJobId ? (
          <Milestones jobId={selectedJobId} setBanner={setBanner} />
        ) : (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Milestones</h3>
            <div className="small muted">Select a job to view milestones.</div>
          </div>
        )}
      </div>
    </div>
  );
}