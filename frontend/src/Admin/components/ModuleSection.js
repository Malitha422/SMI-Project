import React, { useState, useEffect } from "react";

const ModuleSection = ({ token }) => {
  const [modules, setModules] = useState([]);
  const [moduleData, setModuleData] = useState({
    code: "",
    title: "",
    description: "",
    department: "",
    year: "",
    price: "", // ✅ added price
  });
  const [editingModule, setEditingModule] = useState(null);

  // Fetch modules
  const fetchModules = async () => {
    try {
      const res = await fetch("http://localhost:5005/api/admin/modules", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setModules(data.modules || []);
    } catch (err) {
      console.error("Failed to fetch modules:", err);
    }
  };

  useEffect(() => {
    fetchModules();
  }, []);

  const handleChange = (e) =>
    setModuleData({ ...moduleData, [e.target.name]: e.target.value });

  // Create or update module
  const submitModule = async (e) => {
    e.preventDefault();
    const method = editingModule ? "PUT" : "POST";
    const url = editingModule
      ? `http://localhost:5005/api/admin/modules/${editingModule._id}`
      : "http://localhost:5005/api/admin/modules";

    try {
      await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(moduleData),
      });
      setModuleData({
        code: "",
        title: "",
        description: "",
        department: "",
        year: "",
        price: "", // ✅ reset price
      });
      setEditingModule(null);
      fetchModules();
    } catch (err) {
      console.error("Failed to submit module:", err);
    }
  };

  const startEdit = (m) => {
    setEditingModule(m);
    setModuleData({
      code: m.code,
      title: m.title,
      description: m.description,
      department: m.department,
      year: m.year,
      price: m.price, // ✅ include price when editing
    });
  };

  const deleteModule = async (id) => {
    if (!window.confirm("Are you sure you want to delete this module?")) return;
    try {
      await fetch(`http://localhost:5005/api/admin/modules/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchModules();
    } catch (err) {
      console.error("Failed to delete module:", err);
    }
  };

  // Generate enrollment key
  const generateKey = async (moduleId, type) => {
    try {
      const res = await fetch(
        `http://localhost:5005/api/admin/modules/${moduleId}/generate-${type}-key`,
        { method: "PUT", headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.module) fetchModules();
    } catch (err) {
      console.error(`Failed to generate ${type} key:`, err);
    }
  };

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h4 className="fw-bold text-primary mb-0">
            <i className="fas fa-book-open me-3"></i>Modules Management
          </h4>
          <p className="text-muted">Create and manage academic modules</p>
        </div>
      </div>

      {/* Add/Edit Module Form */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
          <h5 className="mb-0">
            <i className="fas fa-plus-circle me-2"></i>
            {editingModule ? "Edit Module" : "Add New Module"}
          </h5>
        </div>
        <div className="card-body p-4">
          <form onSubmit={submitModule}>
            <div className="row g-3">
              {["code", "title", "description", "department", "year", "price"].map(
                (field) => (
                  <div className="col-md-6 col-lg-4" key={field}>
                    <label className="form-label fw-semibold text-dark">
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                    </label>
                    <input
                      type={field === "price" ? "number" : "text"}
                      name={field}
                      value={moduleData[field]}
                      onChange={handleChange}
                      placeholder={`Enter ${field.charAt(0).toUpperCase() + field.slice(1)}`}
                      className="form-control rounded-pill border-2"
                      style={{borderColor: '#e3f2fd'}}
                      required
                    />
                  </div>
                )
              )}
            </div>

            <div className="d-flex gap-2 mt-4">
              <button className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                <i className={`fas ${editingModule ? 'fa-save' : 'fa-plus'} me-2`}></i>
                {editingModule ? "Save Changes" : "Add Module"}
              </button>
              {editingModule && (
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold"
                  onClick={() => setEditingModule(null)}
                >
                  <i className="fas fa-times me-2"></i>Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Modules Table */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
          <h5 className="mb-0">
            <i className="fas fa-table me-2"></i>Modules List
          </h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover table-striped mb-0">
              <thead className="table-dark">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Year</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Student Key</th>
                  <th className="px-4 py-3">Teacher Key</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {modules.length > 0 ? (
                  modules.map((m) => (
                    <tr key={m._id} className="align-middle">
                      <td className="px-4 py-3 fw-semibold text-primary">{m.code}</td>
                      <td className="px-4 py-3">{m.title}</td>
                      <td className="px-4 py-3">{m.description}</td>
                      <td className="px-4 py-3">
                        <span className="badge bg-light text-dark rounded-pill">{m.department}</span>
                      </td>
                      <td className="px-4 py-3">{m.year}</td>
                      <td className="px-4 py-3 fw-semibold text-success">Rs.{m.price}</td>
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <small className="text-muted">
                            {m.studentEnrollmentKey || "Not generated"}
                          </small>
                          <button
                            className="btn btn-sm btn-outline-info rounded-pill px-3"
                            onClick={() => generateKey(m._id, "student")}
                          >
                            <i className="fas fa-key me-1"></i>Generate
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <small className="text-muted">
                            {m.teacherEnrollmentKey || "Not generated"}
                          </small>
                          <button
                            className="btn btn-sm btn-outline-info rounded-pill px-3"
                            onClick={() => generateKey(m._id, "teacher")}
                          >
                            <i className="fas fa-key me-1"></i>Generate
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="btn-group" role="group">
                          <button
                            className="btn btn-sm btn-outline-primary rounded-pill me-2 px-3"
                            onClick={() => startEdit(m)}
                          >
                            <i className="fas fa-edit me-1"></i>Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => deleteModule(m._id)}
                          >
                            <i className="fas fa-trash me-1"></i>Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="text-center py-5">
                      <div className="text-muted">
                        <i className="fas fa-inbox fa-3x mb-3"></i>
                        <p className="mb-0">No modules available</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModuleSection;
