import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { jwtDecode } from "jwt-decode";

const API_URL = "http://localhost:5005/api/student";

const Assignments = () => {
  const [modules, setModules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModule, setActiveModule] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  // ✅ Decode student ID
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setStudentId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error("Invalid token:", err);
    }
  }, [token]);

  // ✅ Fetch enrolled modules
  useEffect(() => {
    if (!token) return;
    const fetchModules = async () => {
      try {
        const res = await fetch(`${API_URL}/modules`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch modules");
        const data = await res.json();
        setModules(data);
        if (data.length > 0) setActiveModule(data[0]._id);
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch modules");
      }
    };
    fetchModules();
  }, [token]);

  // ✅ Fetch assignments with submission status
  useEffect(() => {
    if (!modules.length || !token || !studentId) return;
    const fetchAssignments = async () => {
      setLoading(true);
      try {
        const allAssignments = [];

        for (const mod of modules) {
          const res = await fetch(`${API_URL}/modules/${mod._id}/assignments`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const assignmentsData = await res.json();

          const submissionsRes = await fetch(
            `${API_URL}/assignments/submissions/${mod._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const submissionsData = await submissionsRes.json();

          const studentSubmissions = submissionsData.filter(
            (s) =>
              (s.student?._id || s.studentId) === studentId // ✅ match by student
          );

          allAssignments.push(
            ...assignmentsData.map((a) => {
              const submission = studentSubmissions.find(
                (s) => s.assignment._id === a._id
              );
              return {
                ...a,
                moduleTitle: mod.title,
                moduleCode: mod.code,
                submissionStatus: submission ? submission.status : "pending",
                submissionFile: submission ? submission.file : null,
                submissionId: submission ? submission._id : null,
              };
            })
          );
        }

        setAssignments(allAssignments);
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch assignments");
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [modules, token, studentId]);

  // ✅ Modal handlers
  const handleOpenModal = (assignment) => {
    setSelectedAssignment(assignment);
    setFile(null);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setSelectedAssignment(null);
    setFile(null);
    setShowModal(false);
  };
  const handleFileChange = (e) => setFile(e.target.files[0]);

  // ✅ Submit assignment
  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!file || !selectedAssignment) {
      toast.error("Please select a ZIP file to submit");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setSubmitting(true);
      const res = await fetch(
        `${API_URL}/assignments/${selectedAssignment._id}/submit`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Submission failed");

      toast.success(data.message || "Assignment submitted successfully!");

      setAssignments((prev) =>
        prev.map((a) =>
          a._id === selectedAssignment._id
            ? { ...a, submissionStatus: "submitted", submissionFile: file.name }
            : a
        )
      );

      handleCloseModal();
    } catch (err) {
      console.error(err);
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (!token)
    return (
      <p className="text-center mt-5">
        Please log in to view your assignments.
      </p>
    );
  if (loading) return <p className="text-center mt-5">Loading assignments...</p>;

  const currentModule = modules.find((m) => m._id === activeModule);
  const pendingAssignments = assignments.filter(
    (a) =>
      a.moduleCode === currentModule?.code && a.submissionStatus !== "submitted"
  );

  const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

  return (
    <div className="container mt-4">
      <ToastContainer />
      <h3 className="mb-4 text-secondary">Assignments</h3>

      {/* ✅ Module Tabs */}
      {modules.length > 0 && (
        <div className="mb-4 d-flex flex-wrap gap-2">
          {modules.map((mod) => (
            <button
              key={mod._id}
              className={`btn px-4 py-2 rounded-pill ${
                activeModule === mod._id
                  ? "btn-soft-primary"
                  : "btn-outline-secondary"
              }`}
              onClick={() => setActiveModule(mod._id)}
            >
              {mod.title} ({mod.code})
            </button>
          ))}
        </div>
      )}

      {/* ✅ Pending Assignments */}
      <div className="row">
        {pendingAssignments.length === 0 && (
          <p className="text-muted">No pending assignments for this module.</p>
        )}

        {pendingAssignments.map((a) => (
          <div key={a._id} className="col-md-6 mb-4">
            <div
              className="card shadow-sm h-100 p-4 d-flex flex-column"
              style={{ borderRadius: "15px", background: "#f8f9fa" }}
            >
              <h5
                className={`mb-2 ${
                  isOverdue(a.dueDate) ? "text-danger" : "text-dark"
                }`}
              >
                {a.title}{" "}
                {isOverdue(a.dueDate) && (
                  <span className="badge bg-danger">Overdue</span>
                )}
              </h5>
              <p className="text-muted">{a.description}</p>
              <p className="mb-1">
                <strong>Module:</strong> {a.moduleTitle} ({a.moduleCode})
              </p>
              <p className="mb-2">
                <strong>Due:</strong>{" "}
                <span className={isOverdue(a.dueDate) ? "text-danger" : ""}>
                  {a.dueDate
                    ? new Date(a.dueDate).toLocaleDateString()
                    : "N/A"}
                </span>
              </p>

              {a.files?.length > 0 && (
                <div className="mb-2">
                  <strong>Files:</strong>
                  <ul className="mb-0">
                    {a.files.map((f, idx) => (
                      <li key={idx}>
                        <a
                          href={`/` + f.path}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {f.originalname}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                className="mt-auto btn-soft-success"
                onClick={() => handleOpenModal(a)}
              >
                Submit Assignment
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* ✅ Submission Modal */}
      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Submit Assignment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAssignment && (
            <>
              <p>
                <strong>Assignment:</strong> {selectedAssignment.title}
              </p>
              <p>
                <strong>Description:</strong> {selectedAssignment.description}
              </p>
              <Form.Group controlId="formFile" className="mb-3">
                <Form.Label>Upload ZIP file</Form.Label>
                <Form.Control
                  type="file"
                  accept=".zip"
                  onChange={handleFileChange}
                />
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={handleCloseModal}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmitAssignment}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Assignments;
