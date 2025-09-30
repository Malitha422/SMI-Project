import React, { useEffect, useState } from "react";
import {jwtDecode} from "jwt-decode";

const BASE_URL = "http://localhost:5005"; // ✅ Base URL

const Exams = ({ module, token }) => {
  const [exams, setExams] = useState([]);
  const [form, setForm] = useState({
    examName: "",
    venue: "",
    examDate: "",
    durationMinutes: "",
    description: "",
  });
  const [editingExamId, setEditingExamId] = useState(null);
  const [teacherId, setTeacherId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Decode teacherId from token
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.role === "teacher") setTeacherId(decoded.id || decoded._id);
      } catch (err) {
        console.error("Invalid token", err);
      }
    }
  }, [token]);

  // Fetch exams for the module
  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/api/teacher/modules/${module._id}/exams`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (Array.isArray(data)) setExams(data);
    } catch (err) {
      console.error("Error fetching exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (module?._id) fetchExams();
  }, [module?._id]);

  // Handle form input changes
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Create or update exam
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teacherId) return alert("Teacher not identified.");

    try {
      let res, examData;
      const payload = { ...form, teacherId };

      if (editingExamId) {
        res = await fetch(`${BASE_URL}/api/teacher/exams/${editingExamId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update exam");
        examData = await res.json();
        setExams(exams.map((e) => (e._id === editingExamId ? examData : e)));
        setEditingExamId(null);
      } else {
        res = await fetch(`${BASE_URL}/api/teacher/modules/${module._id}/exams`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create exam");
        examData = await res.json();
        setExams([...exams, examData]);
      }

      // Reset form
      setForm({ examName: "", venue: "", examDate: "", durationMinutes: "", description: "" });
    } catch (err) {
      console.error(err);
      alert(editingExamId ? "Error updating exam." : "Error creating exam.");
    }
  };

  // Delete exam
  const deleteExam = async (examId) => {
    if (!window.confirm("Are you sure you want to delete this exam?")) return;

    try {
      const res = await fetch(`${BASE_URL}/api/teacher/exams/${examId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete exam");
      setExams(exams.filter((e) => e._id !== examId));
    } catch (err) {
      console.error(err);
      alert("Error deleting exam.");
    }
  };

  // Start editing
  const startEdit = (exam) => {
    setForm({
      examName: exam.examName,
      venue: exam.venue,
      examDate: exam.examDate.slice(0, 16),
      durationMinutes: exam.durationMinutes,
      description: exam.description || "",
    });
    setEditingExamId(exam._id);
  };

  const cancelEdit = () => {
    setForm({ examName: "", venue: "", examDate: "", durationMinutes: "", description: "" });
    setEditingExamId(null);
  };

  return (
    <div>
      <h5>Exams - {module?.title || "Module"}</h5>

      {/* Add/Edit Exam Form */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="row g-3">
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Exam Name"
              name="examName"
              value={form.examName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Venue"
              name="venue"
              value={form.venue}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <input
              type="datetime-local"
              className="form-control"
              name="examDate"
              value={form.examDate}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <input
              type="number"
              className="form-control"
              placeholder="Duration (minutes)"
              name="durationMinutes"
              value={form.durationMinutes}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-12">
            <textarea
              className="form-control"
              placeholder="Description (optional)"
              name="description"
              value={form.description}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="mt-3">
          <button type="submit" className="btn btn-primary me-2" disabled={loading}>
            {editingExamId ? "Update Exam" : loading ? "Adding..." : "Add Exam"}
          </button>
          {editingExamId && (
            <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Exam List */}
      {exams.length === 0 ? (
        <p className="text-muted">No exams yet for this module.</p>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Exam Name</th>
              <th>Venue</th>
              <th>Date & Time</th>
              <th>Duration</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam._id}>
                <td>{exam.examName}</td>
                <td>{exam.venue}</td>
                <td>{new Date(exam.examDate).toLocaleString()}</td>
                <td>{exam.durationMinutes} min</td>
                <td>{exam.description || "-"}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => startEdit(exam)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteExam(exam._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Exams;
