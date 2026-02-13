import React from "react";
import { api } from "../api";

export function Milestones({ jobId, setBanner }) {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  // Track per-row edit state (drafts)
  const [editingId, setEditingId] = React.useState(null);
  const [draft, setDraft] = React.useState(null);

  async function load() {
    setLoading(true);
    setBanner(null);
    try {
      const r = await api.getMilestones(jobId);
      setItems(r.items || []);
    } catch (e) {
      setBanner({ type: "err", text: e.message });
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    setEditingId(null);
    setDraft(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  function startEdit(m) {
    setEditingId(m.id);
    setDraft({ ...m }); // local copy
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(null);
  }

  function updateDraft(patch) {
    setDraft(d => ({ ...d, ...patch }));
  }

  async function saveEdit() {
    if (!draft) return;
    setBanner(null);

    // Enforce UI rules (candidate will refine)
    // If isComplete true and completionDate empty -> today
    if (draft.isComplete && !draft.completionDate) {
      draft.completionDate = todayISO();
    }
    // If isComplete false -> completionDate null
    if (!draft.isComplete) {
      draft.completionDate = null;
    }

    try {
      // TODO (candidate): ideally send only changed fields, not full object
      await api.updateMilestone(draft.id, {
        responsibleCode: draft.responsibleCode,
        isComplete: draft.isComplete,
        completionDate: draft.completionDate,
        note: draft.note
      });

      setBanner({ type: "ok", text: "Updated successfully." });
      cancelEdit();
      await load();
    } catch (e) {
      if (e.status === 401) {
        setBanner({ type: "err", text: "Session expired. Please login again." });
      } else {
        setBanner({ type: "err", text: e.message });
      }
    }
  }

  return (
    <div className="card">
      <div className="space-between">
        <h3 style={{ marginTop: 0 }}>Milestones — {jobId}</h3>
        <button onClick={load} disabled={loading}>{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {loading ? (
        <div className="small muted">Loading milestones...</div>
      ) : (
        <div className="table-responsive">
          <table className="milestones-table">
            <thead>
              <tr>
                <th style={{ width: 220 }}>Name</th>
                <th style={{ width: 140 }}>Responsible</th>
                <th style={{ width: 110 }}>Complete</th>
                <th style={{ width: 170 }}>Completion Date</th>
                <th>Note</th>
                <th style={{ width: 210 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(m => {
                const isEditing = editingId === m.id;
                const row = isEditing ? draft : m;

                return (
                  <tr 
                    key={m.id}
                    style={{
                      border: isEditing ? "2px solid #ff7a00" : "none",
                      borderRadius: isEditing ? "4px" : "0",
                      transition: "border 0.2s ease"
                    }}
                  >
                    <td data-label="Name">
                      <div><strong>{m.name}</strong></div>
                      <div className="small">ID: {m.id}</div>
                    </td>

                    <td data-label="Responsible">
                      <input
                        value={row?.responsibleCode || ""}
                        disabled={!isEditing}
                        onChange={e => updateDraft({ responsibleCode: e.target.value })}
                      />
                    </td>

                    <td data-label="Complete">
                      <input
                        type="checkbox"
                        checked={!!row?.isComplete}
                        disabled={!isEditing}
                        onChange={e => {
                          const checked = e.target.checked;
                          // Candidate should ensure these rules are applied correctly
                          updateDraft({
                            isComplete: checked,
                            completionDate: checked ? (row.completionDate || todayISO()) : null
                          });
                        }}
                      />
                    </td>

                    <td data-label="Completion Date">
                      <input
                        type="date"
                        value={row?.completionDate || ""}
                        disabled={!isEditing || !row?.isComplete}
                        className={!row?.isComplete ? "muted" : ""}
                        onChange={e => updateDraft({ completionDate: e.target.value || null })}
                      />
                    </td>

                    <td data-label="Note">
                      <textarea
                        value={row?.note || ""}
                        disabled={!isEditing}
                        onChange={e => updateDraft({ note: e.target.value })}
                      />
                    </td>

                    <td data-label="Actions">
                      {!isEditing ? (
                        <button onClick={() => startEdit(m)}>Edit</button>
                      ) : (
                        <div className="row">
                          <button className="primary" onClick={saveEdit}>Save</button>
                          <button onClick={cancelEdit}>Cancel</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan="6" className="small muted">No milestones for this job.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="small" style={{ marginTop: 10 }}>
        Candidate tasks: improve UX, ensure rules, show errors/success clearly, and keep UI responsive.
      </div>
    </div>
  );
}