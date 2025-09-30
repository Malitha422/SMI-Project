import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const Schedules = ({ module, token }) => {
  const [schedules, setSchedules] = useState([]);
  const [newSchedule, setNewSchedule] = useState({ week: "", date: "", topic: "", files: [] });
  const [attendance, setAttendance] = useState({});
  const [teacherId, setTeacherId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null); // scheduleId being edited
  const [editValues, setEditValues] = useState({ week: "", date: "", topic: "", files: [] });

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.role === "teacher") setTeacherId(decoded.id);
      } catch (err) {
        console.error("Invalid token", err);
      }
    }
  }, [token]);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5005/api/teacher/modules/${module._id}/schedules`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      const scheduleArray = Array.isArray(data) ? data : data.schedules || [];
      setSchedules(scheduleArray);

      const attState = {};
      scheduleArray.forEach((s) => {
        attState[s._id] = {};
        (s.attendance || []).forEach((a) => {
          attState[s._id][a.student._id] = a.present;
        });
      });
      setAttendance(attState);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Create schedule with file upload
  const createSchedule = async (e) => {
    e.preventDefault();
    const { week, date, topic, files } = newSchedule;
    if (!week || !date || !topic) return alert("All fields are required");

    try {
      const formData = new FormData();
      formData.append("week", week);
      formData.append("date", date);
      formData.append("topic", topic);
      formData.append("teacherId", teacherId);
      (files || []).forEach((file) => formData.append("files", file));

      const res = await fetch(`http://localhost:5005/api/teacher/modules/${module._id}/schedules`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to create schedule");

      setNewSchedule({ week: "", date: "", topic: "", files: [] });
      fetchSchedules();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const startEdit = (s) => {
    setEditing(s._id);
    setEditValues({
      week: s.week,
      date: s.date?.slice(0, 10) || "",
      topic: s.topic,
      files: [],
    });
  };

  const cancelEdit = () => setEditing(null);

  const saveEdit = async (scheduleId) => {
    try {
      const formData = new FormData();
      formData.append("week", editValues.week);
      formData.append("date", editValues.date);
      formData.append("topic", editValues.topic);
      (editValues.files || []).forEach((file) => formData.append("files", file));

      const res = await fetch(`http://localhost:5005/api/teacher/schedules/${scheduleId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to update schedule");

      setEditing(null);
      fetchSchedules();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const deleteSchedule = async (scheduleId) => {
    if (!window.confirm("Are you sure you want to delete this schedule?")) return;

    try {
      const res = await fetch(`http://localhost:5005/api/teacher/schedules/${scheduleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete schedule");

      fetchSchedules();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const markAttendance = async (scheduleId) => {
    const attArray = Object.entries(attendance[scheduleId] || {}).map(([studentId, present]) => ({
      studentId,
      present,
    }));

    try {
      await fetch(`http://localhost:5005/api/teacher/schedules/${scheduleId}/attendance`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ attendance: attArray }),
      });
      alert("Attendance saved successfully!");
      fetchSchedules();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  useEffect(() => {
    if (module?._id) fetchSchedules();
  }, [module]);

  return (
    <div>
      <h5>Schedules & Attendance</h5>

      {/* Create Schedule */}
      <form className="mb-3 row g-2" onSubmit={createSchedule}>
        <div className="col-md-2">
          <input
            type="number"
            placeholder="Week"
            className="form-control"
            value={newSchedule.week}
            onChange={(e) => setNewSchedule({ ...newSchedule, week: e.target.value })}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="date"
            className="form-control"
            value={newSchedule.date}
            onChange={(e) => setNewSchedule({ ...newSchedule, date: e.target.value })}
            required
          />
        </div>
        <div className="col-md-4">
          <input
            type="text"
            placeholder="Topic"
            className="form-control"
            value={newSchedule.topic}
            onChange={(e) => setNewSchedule({ ...newSchedule, topic: e.target.value })}
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="file"
            className="form-control"
            multiple
            onChange={(e) => setNewSchedule({ ...newSchedule, files: Array.from(e.target.files) })}
          />
        </div>
        <div className="col-md-1">
          <button className="btn btn-primary w-100" disabled={loading}>
            {loading ? "Adding..." : "Add"}
          </button>
        </div>
      </form>

      {schedules.length === 0 && <p>No schedules yet.</p>}

      {schedules.map((s) => (
        <div key={s._id} className="mb-3 border p-2 rounded">
          {editing === s._id ? (
            <div className="row g-2">
              <div className="col-md-2">
                <input
                  type="number"
                  className="form-control"
                  value={editValues.week}
                  onChange={(e) => setEditValues({ ...editValues, week: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <input
                  type="date"
                  className="form-control"
                  value={editValues.date}
                  onChange={(e) => setEditValues({ ...editValues, date: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  value={editValues.topic}
                  onChange={(e) => setEditValues({ ...editValues, topic: e.target.value })}
                />
              </div>
              <div className="col-md-2">
                <input
                  type="file"
                  className="form-control"
                  multiple
                  onChange={(e) => setEditValues({ ...editValues, files: Array.from(e.target.files) })}
                />
              </div>
              <div className="col-md-1 d-flex gap-1">
                <button className="btn btn-success btn-sm" onClick={() => saveEdit(s._id)}>
                  Save
                </button>
                <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h6>
                Week {s.week} - {s.topic} ({s.date?.slice(0, 10)})
              </h6>
              {/* File List */}
              {s.files && s.files.length > 0 && (
                <div>
                  <strong>Files:</strong>
                  <ul>
                    {s.files.map((f, idx) => (
                      <li key={idx}>
                        <a href={`http://localhost:5005/${f.path}`} target="_blank" rel="noreferrer">
                          {f.originalname}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mb-2">
                <button className="btn btn-sm btn-secondary me-2" onClick={() => startEdit(s)}>
                  Edit
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => deleteSchedule(s._id)}>
                  Delete
                </button>
              </div>
              {/* Attendance */}
              {(s.attendance || []).length > 0 && (
                <>
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Present</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.attendance.map((a) => (
                        <tr key={a.student._id}>
                          <td>{a.student.fullName}</td>
                          <td>
                            <input
                              type="checkbox"
                              checked={attendance[s._id]?.[a.student._id] ?? a.present}
                              onChange={(e) =>
                                setAttendance({
                                  ...attendance,
                                  [s._id]: { ...(attendance[s._id] || {}), [a.student._id]: e.target.checked },
                                })
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button className="btn btn-success btn-sm" onClick={() => markAttendance(s._id)}>
                    Save Attendance
                  </button>
                </>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default Schedules;
