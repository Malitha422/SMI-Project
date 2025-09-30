import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import ModuleDashboard from "./ModuleDashboard";

const BASE_URL = "http://localhost:5005/api";
const MODULES_API = `${BASE_URL}/admin/modules`;
const STUDENT_ENROLL_API = `${BASE_URL}/student/modules`;

const Modules = ({ token: propToken }) => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState(null);
  const [enrollKeys, setEnrollKeys] = useState({});
  const [studentId, setStudentId] = useState("");

  // Use token from prop or localStorage
  const token = propToken || localStorage.getItem("token");

  // Decode token to get student ID
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setStudentId(decoded.id || decoded.generatedId);
      } catch (err) {
        console.error("Invalid token:", err);
      }
    }
  }, [token]);

  // Fetch all modules from admin API
  useEffect(() => {
    if (!token) return;

    const fetchModules = async () => {
      setLoading(true);
      try {
        const res = await fetch(MODULES_API, {
          headers: {
            Authorization: `Bearer ${token}`, // send token
          },
        });
        if (!res.ok) throw new Error("Failed to fetch modules");

        const data = await res.json();
        const allModules = data.modules || [];

        const modulesWithStatus = allModules.map((mod) => ({
          ...mod,
          enrolled: mod.enrolledStudents?.some(
            (s) => s.toString() === studentId
          ),
        }));
        setModules(modulesWithStatus);
      } catch (err) {
        console.error("Error fetching modules:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchModules();
  }, [token, studentId]);

  // Handle enrollment for a module
  const handleEnroll = async (moduleId) => {
    const key = enrollKeys[moduleId];
    if (!key) return alert("Enter enrollment key!");
    if (!token) return alert("No valid token found. Please log in.");

    try {
      const res = await fetch(`${STUDENT_ENROLL_API}/${moduleId}/enroll`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ enrollmentKey: key }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Enrollment failed");

      alert(data.message || "Enrolled successfully");

      // Clear enrollment key
      setEnrollKeys((prev) => ({ ...prev, [moduleId]: "" }));

      // Update enrolled status
      setModules((prev) =>
        prev.map((m) =>
          m._id === moduleId ? { ...m, enrolled: true } : m
        )
      );

      // Open module dashboard
      setSelectedModule(modules.find((m) => m._id === moduleId));
    } catch (err) {
      console.error(err);
      alert(err.message || "Enrollment failed");
    }
  };

  if (loading) return <p>Loading modules...</p>;
  if (selectedModule) return <ModuleDashboard module={selectedModule} token={token} />;

  return (
    <div className="container mt-4">
      <h3>Available Modules</h3>
      <div className="row">
        {modules.length > 0 ? (
          modules.map((mod) => (
            <div key={mod._id} className="col-md-4 mb-3">
              <div className="card shadow-sm h-100">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{mod.title}</h5>
                  <p className="card-text">{mod.description}</p>
                  <p>
                    <strong>Code:</strong> {mod.code} <br />
                    <strong>Department:</strong> {mod.department} <br />
                    <strong>Year:</strong> {mod.year} <br />
                    <strong>Price:</strong> {mod.price}
                  </p>

                  {mod.enrolled ? (
                    <button
                      className="btn btn-success mt-auto w-100"
                      onClick={() => setSelectedModule(mod)}
                    >
                      Enter Module
                    </button>
                  ) : (
                    <div className="mt-auto">
                      <input
                        type="text"
                        className="form-control mb-2"
                        placeholder="Enter enrollment key"
                        value={enrollKeys[mod._id] || ""}
                        onChange={(e) =>
                          setEnrollKeys((prev) => ({
                            ...prev,
                            [mod._id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        className="btn btn-primary w-100"
                        onClick={() => handleEnroll(mod._id)}
                      >
                        Enroll & Select
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No modules found</p>
        )}
      </div>
    </div>
  );
};

export default Modules;
