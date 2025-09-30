import React, { useEffect, useState } from "react";

const Assignments = ({ module, token }) => {
  const [assignments, setAssignments] = useState([]);
  const [newAssignment, setNewAssignment] = useState({
    title: "",
    description: "",
    dueDate: "",
    week: "",
    files: [],
  });
  const [grades, setGrades] = useState({}); // { assignmentId: { studentId: grade } }
  const [editing, setEditing] = useState(null); // assignmentId being edited
  const [editValues, setEditValues] = useState({ week: "", title: "", description: "", dueDate: "" });

  // Fetch assignments
  const fetchAssignments = async () => {
    try {
      const res = await fetch(`http://localhost:5005/api/teacher/modules/${module._id}/assignments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const assignmentArray = Array.isArray(data) ? data : [];
      setAssignments(assignmentArray);

      // Initialize grades
      const initialGrades = {};
      assignmentArray.forEach((a) => {
        initialGrades[a._id] = {};
        (a.grades || []).forEach((g) => {
          initialGrades[a._id][g.student._id] = g.grade || "";
        });
      });
      setGrades(initialGrades);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch assignments.");
    }
  };

  // Create assignment with files
  const createAssignment = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", newAssignment.title);
      formData.append("description", newAssignment.description);
      formData.append("dueDate", newAssignment.dueDate);
      formData.append("week", newAssignment.week);
      (newAssignment.files || []).forEach((file) => formData.append("files", file));

      const res = await fetch(`http://localhost:5005/api/teacher/modules/${module._id}/assignments`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create assignment");
      }

      setNewAssignment({ title: "", description: "", dueDate: "", week: "", files: [] });
      fetchAssignments();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  // Delete assignment
  const deleteAssignment = async (id) => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) return;
    try {
      const res = await fetch(`http://localhost:5005/api/teacher/assignments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to delete assignment");
      }
      fetchAssignments();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  // Start editing
  const startEdit = (a) => {
    setEditing(a._id);
    setEditValues({
      week: a.week,
      title: a.title,
      description: a.description,
      dueDate: a.dueDate?.slice(0, 10) || "",
    });
  };

  const cancelEdit = () => setEditing(null);

  const saveEdit = async (id) => {
    try {
      const res = await fetch(`http://localhost:5005/api/teacher/assignments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(editValues),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update assignment");
      }
      setEditing(null);
      fetchAssignments();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  // Save grades
  const saveGrades = async (assignmentId) => {
    const gradeEntries = grades[assignmentId];
    try {
      for (let studentId in gradeEntries) {
        const res = await fetch(`http://localhost:5005/api/teacher/assignments/${assignmentId}/grade`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ studentId, grade: gradeEntries[studentId] }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to save grade");
        }
      }
      alert("Grades saved successfully!");
      fetchAssignments();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  useEffect(() => {
    if (module?._id) fetchAssignments();
  }, [module]);

  return (
    <div className="card p-3 my-3">
      <h5>Assignments</h5>

      {/* Create Assignment Form */}
      <form className="mb-3 row g-2" onSubmit={createAssignment}>
        <div className="col-md-2">
          <input
            type="number"
            placeholder="Week"
            className="form-control"
            value={newAssignment.week}
            onChange={(e) => setNewAssignment({ ...newAssignment, week: e.target.value })}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            placeholder="Title"
            className="form-control"
            value={newAssignment.title}
            onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            placeholder="Description"
            className="form-control"
            value={newAssignment.description}
            onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="date"
            className="form-control"
            value={newAssignment.dueDate}
            onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="file"
            className="form-control"
            multiple
            onChange={(e) => setNewAssignment({ ...newAssignment, files: Array.from(e.target.files) })}
          />
        </div>
        <div className="col-md-12 mt-2">
          <button className="btn btn-primary w-100">Add Assignment</button>
        </div>
      </form>

      {assignments.length === 0 && <p>No assignments yet.</p>}
      {assignments.map((a) => (
        <div key={a._id} className="mb-4 border p-3 rounded">
          <div className="d-flex justify-content-between align-items-center mb-2">
            {editing === a._id ? (
              <div className="d-flex gap-2 w-100">
                <input
                  type="number"
                  className="form-control"
                  value={editValues.week}
                  onChange={(e) => setEditValues({ ...editValues, week: e.target.value })}
                  placeholder="Week"
                />
                <input
                  type="text"
                  className="form-control"
                  value={editValues.title}
                  onChange={(e) => setEditValues({ ...editValues, title: e.target.value })}
                  placeholder="Title"
                />
                <input
                  type="text"
                  className="form-control"
                  value={editValues.description}
                  onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
                  placeholder="Description"
                />
                <input
                  type="date"
                  className="form-control"
                  value={editValues.dueDate}
                  onChange={(e) => setEditValues({ ...editValues, dueDate: e.target.value })}
                />
                <button className="btn btn-success btn-sm" onClick={() => saveEdit(a._id)}>
                  Save
                </button>
                <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <h6>
                  Week {a.week} - {a.title} (Due: {a.dueDate?.slice(0, 10)})
                </h6>
                <div>
                  <button className="btn btn-sm btn-secondary me-2" onClick={() => startEdit(a)}>
                    Edit
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteAssignment(a._id)}>
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
          {editing !== a._id && <p>{a.description}</p>}

          {/* File list */}
          {a.files && a.files.length > 0 && (
            <div>
              <strong>Files:</strong>
              <ul>
                {a.files.map((f, idx) => (
                  <li key={idx}>
                    <a href={`http://localhost:5005/${f.path}`} target="_blank" rel="noreferrer">
                      {f.originalname}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(a.grades || []).length > 0 && editing !== a._id && (
            <>
              <table className="table table-sm table-bordered">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {a.grades.map((g) => (
                    <tr key={g.student._id}>
                      <td>{g.student.fullName}</td>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          value={grades[a._id]?.[g.student._id] || ""}
                          onChange={(e) =>
                            setGrades({
                              ...grades,
                              [a._id]: { ...(grades[a._id] || {}), [g.student._id]: e.target.value },
                            })
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="btn btn-success btn-sm" onClick={() => saveGrades(a._id)}>
                Save Grades
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default Assignments;
