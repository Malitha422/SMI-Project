import React, { useEffect, useState } from "react";
import {jwtDecode} from "jwt-decode";

const BASE_URL = "http://localhost:5005";

const GradingPage = ({ module }) => {
  const token = localStorage.getItem("token");
  const [assignments, setAssignments] = useState([]);
  const [submissionsByAssignment, setSubmissionsByAssignment] = useState({});
  const [grades, setGrades] = useState({}); // { submissionId: grade }
  const [teacherId, setTeacherId] = useState(null);

  // Decode teacher ID
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setTeacherId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error("Invalid token:", err);
    }
  }, [token]);

  // Fetch assignments
  const fetchAssignments = async () => {
    try {
      const res = await fetch(
        `${BASE_URL}/api/teacher/modules/${module._id}/assignments`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setAssignments(data);
    } catch (err) {
      console.error("Error fetching assignments:", err);
    }
  };

  // Fetch submissions grouped by assignment
  const fetchSubmissions = async () => {
    try {
      const res = await fetch(
        `${BASE_URL}/api/student/assignments/submissions/${module._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();

      const grouped = {};
      data.forEach((sub) => {
        const assignmentId = sub.assignment._id;
        if (!grouped[assignmentId]) grouped[assignmentId] = [];
        grouped[assignmentId].push(sub);
      });
      setSubmissionsByAssignment(grouped);
    } catch (err) {
      console.error("Error fetching submissions:", err);
    }
  };

  useEffect(() => {
    if (module?._id && token) {
      fetchAssignments();
      fetchSubmissions();
    }
  }, [module?._id, token]);

  // Track grade input
  const handleGradeChange = (submissionId, value) => {
    setGrades((prev) => ({ ...prev, [submissionId]: value }));
  };

  // Save or update grade
  const handleSaveGrade = async (submission) => {
    const grade = grades[submission._id];
    if (grade === undefined || grade === "") {
      return alert("Enter a grade first");
    }

    try {
      const res = await fetch(
        `${BASE_URL}/api/teacher/assignments/${submission.assignment._id}/grade`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            studentId: submission.student._id,
            grade: Number(grade),
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save grade");

      alert(`✅ Grade saved for ${submission.student.fullName}`);
      fetchSubmissions();
    } catch (err) {
      console.error(err);
      alert("Error saving grade");
    }
  };

  // Delete grade
  const handleDeleteGrade = async (submission) => {
    if (!window.confirm(`Delete grade for ${submission.student.fullName}?`)) return;

    try {
      const res = await fetch(
        `${BASE_URL}/api/teacher/assignments/${submission.assignment._id}/grade/${submission.student._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete grade");

      alert(`✅ Grade deleted for ${submission.student.fullName}`);
      fetchSubmissions();
    } catch (err) {
      console.error(err);
      alert("Error deleting grade");
    }
  };

  return (
    <div className="grading-page">
      <h4>Grading - {module?.title || "Module"}</h4>

      {assignments.length === 0 && <p className="text-muted">No assignments yet.</p>}

      {assignments.map((assignment) => (
        <div key={assignment._id} className="mb-5">
          <h5>{assignment.title}</h5>
          <p>{assignment.description}</p>

          {submissionsByAssignment[assignment._id]?.length === 0 && (
            <p className="text-muted">No submissions yet.</p>
          )}

          {submissionsByAssignment[assignment._id]?.length > 0 && (
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>File</th>
                  <th>Status</th>
                  <th>Grade</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissionsByAssignment[assignment._id].map((sub) => (
                  <tr key={sub._id}>
                    <td>{sub.student.generatedId || "N/A"}</td>
                    <td>
                      {sub.file ? (
                        <a
                          href={`${BASE_URL}/${sub.file}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Download
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{sub.status}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="form-control"
                        value={grades[sub._id] ?? sub.grade ?? ""}
                        onChange={(e) =>
                          handleGradeChange(sub._id, e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-success me-2"
                        onClick={() => handleSaveGrade(sub)}
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteGrade(sub)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
};

export default GradingPage;
