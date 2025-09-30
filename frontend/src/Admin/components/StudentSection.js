import React, { useEffect, useState } from "react";

const StudentSection = ({ token }) => {
  const [pendingStudents, setPendingStudents] = useState([]);
  const [approvedStudents, setApprovedStudents] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [loadingApproved, setLoadingApproved] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");

  // Edit modal state
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: "", email: "", department: "", year: "", contactNumber: "" });

  const fetchPendingStudents = async () => {
    try {
      setLoadingPending(true);
      const res = await fetch("http://localhost:5005/api/admin/pending-students", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      // filter out admin/owner emails
      const filtered = (data.students || []).filter(s => s.email !== "admin@uni.com" && s.email !== "owner@uni.com");
      setPendingStudents(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPending(false);
    }
  };

  const fetchApprovedStudents = async () => {
    try {
      setLoadingApproved(true);
      const res = await fetch("http://localhost:5005/api/admin/students", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      // filter out admin/owner emails
      const filtered = (data.students || []).filter(s => s.email !== "admin@uni.com" && s.email !== "owner@uni.com");
      setApprovedStudents(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingApproved(false);
    }
  };

  const approveStudent = async (id) => {
    try {
      await fetch(`http://localhost:5005/api/admin/approve-student/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPendingStudents();
      fetchApprovedStudents();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await fetch(`http://localhost:5005/api/admin/students/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPendingStudents();
      fetchApprovedStudents();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (student) => {
    setEditingStudent(student);
    setEditForm({
      fullName: student.fullName || "",
      email: student.email || "",
      department: student.department || "",
      year: student.year || "",
      contactNumber: student.contactNumber || "",
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const submitEdit = async () => {
    try {
      await fetch(`http://localhost:5005/api/admin/students/${editingStudent._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });
      setEditingStudent(null);
      fetchApprovedStudents();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPendingStudents();
    fetchApprovedStudents();
  }, [token]);

  // Filter and search approved students safely
  const filteredApproved = approvedStudents.filter((s) => {
    const matchesDept = filterDept ? s.department === filterDept : true;
    const fullName = s.fullName || "";
    const genId = s.generatedId || "";
    const searchLower = search.toLowerCase();
    const matchesSearch =
      fullName.toLowerCase().includes(searchLower) ||
      genId.toLowerCase().includes(searchLower);
    return matchesDept && matchesSearch;
  });

  // Unique departments for filter dropdown
  const departments = [...new Set(approvedStudents.map((s) => s.department))];

  return (
  <div className="container-fluid py-4" style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <div className="row mb-4">
        <div className="col-12">
          <h2 className="mb-5 text-center fw-bold" style={{ letterSpacing: '1px', color: '#222' }}>
            <i className="fas fa-user-graduate me-3"></i>Student Management
          </h2>
          <p className="text-muted text-center">Manage student registrations and approvals</p>
        </div>
      </div>

      {/* Pending Students */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', color: '#333'}}>
          <h5 className="mb-0">
            <i className="fas fa-clock me-2"></i>Pending Students ({pendingStudents.length})
          </h5>
        </div>
        <div className="card-body p-0">
          {loadingPending ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading pending students...</p>
            </div>
          ) : pendingStudents.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
              <p className="text-muted mb-0">No pending students</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0">
                <thead className="table-warning">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingStudents.map((s) => (
                    <tr key={s._id} className="align-middle">
                      <td className="px-4 py-3 fw-semibold">{s.fullName}</td>
                      <td className="px-4 py-3">{s.email}</td>
                      <td className="px-4 py-3">
                        <span className="badge bg-light text-dark rounded-pill">{s.department}</span>
                      </td>
                      <td className="px-4 py-3">{s.year}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="btn-group" role="group">
                          <button
                            className="btn btn-sm btn-outline-success rounded-pill me-2 px-3"
                            onClick={() => approveStudent(s._id)}
                          >
                            <i className="fas fa-check me-1"></i>Approve
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => deleteStudent(s._id)}
                          >
                            <i className="fas fa-times me-1"></i>Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Approved Students */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
          <h5 className="mb-0">
            <i className="fas fa-users me-2"></i>Approved Students ({filteredApproved.length})
          </h5>
        </div>
        <div className="card-body">
          {/* Search and Filter Controls */}
          <div className="row g-3 mb-4">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-light border-0">
                  <i className="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  placeholder="Search by Name or ID"
                  className="form-control border-0 bg-light"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-4">
              <select
                className="form-select border-0 bg-light"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingApproved ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading approved students...</p>
            </div>
          ) : filteredApproved.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-search fa-3x text-muted mb-3"></i>
              <p className="text-muted mb-0">No approved students match your criteria</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0">
                <thead className="table-dark">
                  <tr>
                    <th className="px-4 py-3">Student ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApproved.map((s) => (
                    <tr key={s._id} className="align-middle">
                      <td className="px-4 py-3 fw-semibold text-primary">{s.generatedId}</td>
                      <td className="px-4 py-3">{s.fullName}</td>
                      <td className="px-4 py-3">{s.email}</td>
                      <td className="px-4 py-3">
                        <span className="badge bg-light text-dark rounded-pill">{s.department}</span>
                      </td>
                      <td className="px-4 py-3">{s.year}</td>
                      <td className="px-4 py-3">{s.contactNumber}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="btn-group" role="group">
                          <button
                            className="btn btn-sm btn-outline-primary rounded-pill me-2 px-3"
                            onClick={() => startEdit(s)}
                          >
                            <i className="fas fa-edit me-1"></i>Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => deleteStudent(s._id)}
                          >
                            <i className="fas fa-trash me-1"></i>Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingStudent && (
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <h5 className="modal-title">
                  <i className="fas fa-user-edit me-2"></i>Edit Student
                </h5>
                <button 
                  className="btn-close btn-close-white" 
                  onClick={() => setEditingStudent(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3">
                  {["fullName", "email", "department", "year", "contactNumber"].map((field) => (
                    <div className="col-md-6" key={field}>
                      <label className="form-label fw-semibold text-dark">
                        {field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
                      </label>
                      <input
                        type={field === "year" ? "number" : "text"}
                        className="form-control rounded-pill border-2"
                        style={{borderColor: '#e3f2fd'}}
                        name={field}
                        value={editForm[field]}
                        onChange={handleEditChange}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer border-0 bg-light">
                <button 
                  className="btn btn-outline-secondary rounded-pill px-4" 
                  onClick={() => setEditingStudent(null)}
                >
                  <i className="fas fa-times me-2"></i>Cancel
                </button>
                <button 
                  className="btn btn-primary rounded-pill px-4" 
                  onClick={submitEdit}
                >
                  <i className="fas fa-save me-2"></i>Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentSection;
