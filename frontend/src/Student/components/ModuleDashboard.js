/*import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Modal, Button, Form } from "react-bootstrap";
import "react-toastify/dist/ReactToastify.css";
import "../css/ModuleDashboard.css";
import {jwtDecode} from "jwt-decode";

const API_URL = "http://localhost:5005/api/student";

const ModuleDashboard = ({ module, token }) => {
  const [activeTab, setActiveTab] = useState("schedules");
  const [schedules, setSchedules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const studentId = token ? jwtDecode(token).id || jwtDecode(token).generatedId : null;

  // -----------------------------
  // Fetch all module data
  // -----------------------------
  useEffect(() => {
    if (!token || !module?._id) return;

    const fetchModuleData = async () => {
      try {
        setLoading(true);

        // Schedules
        const schedulesRes = await fetch(
          `http://localhost:5005/api/teacher/modules/${module._id}/schedules`
        );
        setSchedules(await schedulesRes.json());

        // Assignments
        const assignmentsRes = await fetch(
          `http://localhost:5005/api/teacher/modules/${module._id}/assignments`
        );
        const assignmentsData = await assignmentsRes.json();

        // Submissions
        const submissionsRes = await fetch(
          `${API_URL}/assignments/submissions/${module._id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const submissionsData = await submissionsRes.json();

        const studentSubmissions = submissionsData.filter(
          (s) => (s.student?._id || s.studentId) === studentId
        );

        const mappedAssignments = assignmentsData.map((a) => {
          const submission = studentSubmissions.find(
            (s) => s.assignment._id === a._id
          );
          return {
            ...a,
            submissionStatus: submission ? submission.status : "pending",
            submissionFile: submission ? submission.file : null,
            submissionId: submission ? submission._id : null,
          };
        });

        setAssignments(mappedAssignments);
        setSubmissions(studentSubmissions);

        // Grades (fetch teacher-given grades)
        const gradesRes = await fetch(
          `${API_URL}/modules/${module._id}/grades`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const gradesData = await gradesRes.json();
        setGrades(gradesData);

        // Exams
        const examsRes = await fetch(
          `http://localhost:5005/api/teacher/modules/${module._id}/exams`
        );
        setExams(await examsRes.json());
      } catch (err) {
        console.error("Error fetching module data:", err);
        toast.error("Failed to fetch module data.");
      } finally {
        setLoading(false);
      }
    };

    fetchModuleData();
  }, [module, token, studentId]);

  // -----------------------------
  // Modal handlers
  // -----------------------------
  const openModal = (assignment) => {
    setSelectedAssignment(assignment);
    setFile(null);
    setShowModal(true);
  };
  const closeModal = () => {
    setSelectedAssignment(null);
    setFile(null);
    setShowModal(false);
  };
  const handleFileChange = (e) => setFile(e.target.files[0]);

  // -----------------------------
  // Submit assignment
  // -----------------------------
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
          headers: { Authorization: `Bearer ${token}` },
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

      setSubmissions((prev) => [
        ...prev,
        { assignmentId: selectedAssignment._id, file: file.name, studentId },
      ]);

      closeModal();
    } catch (err) {
      console.error(err);
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading module data...</p>
      </div>
    );

  const tabs = [
    { id: "schedules", label: "Schedules" },
    { id: "assignments", label: "Assignments" },
    { id: "grades", label: "Grades" },
    { id: "exams", label: "Exams" },
  ];

  return (
    <div className="modern-dashboard">
      <ToastContainer />
      <header className="dashboard-header">
        <h2>{module.title}</h2>
        <p>{module.description}</p>
      </header>


      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>


      <div className="tab-content">

        {activeTab === "schedules" && (
          <div className="cards-grid">
            {schedules.length > 0 ? (
              schedules.map((s) => (
                <div key={s._id} className="modern-card schedule-card">
                  <h5>{s.topic}</h5>
                  <p>
                    <strong>{s.date}</strong> at <strong>{s.time}</strong>
                  </p>
                </div>
              ))
            ) : (
              <p>No schedules yet.</p>
            )}
          </div>
        )}


        {activeTab === "assignments" && (
          <div className="cards-grid">
            {assignments.length > 0 ? (
              assignments.map((a) => {
                const submitted = a.submissionStatus === "submitted";
                const gradeObj = grades.find((g) => g.assignmentId === a._id);
                const showGrade = submitted && gradeObj?.grade !== null;

                return (
                  <div key={a._id} className="modern-card assignment-card">
                    <h5>{a.title}</h5>
                    <p className="due-date">
                      Due:{" "}
                      {a.dueDate
                        ? new Date(a.dueDate).toLocaleDateString()
                        : "N/A"}
                    </p>
                    <p>{a.description}</p>

                    <div className="card-footer">
                      <span
                        className={`badge ${
                          submitted ? "submitted" : "pending"
                        }`}
                      >
                        {submitted ? "Submitted" : "Pending"}
                      </span>
                      {!submitted ? (
                        <button
                          className="btn-submit"
                          onClick={() => openModal(a)}
                        >
                          Submit
                        </button>
                      ) : showGrade ? (
                        <button
                          className="btn-view-grade"
                          onClick={() =>
                            toast.info(
                              `Grade for ${a.title}: ${gradeObj.grade}`,
                              { autoClose: 3000, theme: "colored" }
                            )
                          }
                        >
                          View Grade
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            ) : (
              <p>No assignments yet.</p>
            )}
          </div>
        )}


        {activeTab === "grades" && (
          <div className="cards-grid">
            {grades.length > 0 ? (
              grades.map((g) => (
                <div key={g.assignmentId} className="modern-card grade-card">
                  <h5>{g.title}</h5>
                  <p className="grade">
                    {g.grade !== null ? (
                      <span className="grade-value">{g.grade}</span>
                    ) : (
                      <span className="grade-pending">Not graded yet</span>
                    )}
                  </p>
                </div>
              ))
            ) : (
              <p>No grades yet.</p>
            )}
          </div>
        )}


        {activeTab === "exams" && (
          <div className="cards-grid">
            {exams.length > 0 ? (
              exams.map((exam) => (
                <div key={exam._id} className="modern-card exam-card">
                  <h5>{exam.examName}</h5>
                  <p>
                    <strong>Venue:</strong> {exam.venue}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(exam.examDate).toLocaleString()}
                  </p>
                  <p>
                    <strong>Duration:</strong> {exam.durationMinutes} min
                  </p>
                </div>
              ))
            ) : (
              <p>No exams scheduled yet.</p>
            )}
          </div>
        )}
      </div>


      <Modal show={showModal} onHide={closeModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Submit Assignment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAssignment && (
            <>
              <h5>{selectedAssignment.title}</h5>
              <p>{selectedAssignment.description}</p>
              <Form.Group controlId="formFile">
                <Form.Label>Upload ZIP File</Form.Label>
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
            onClick={closeModal}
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

export default ModuleDashboard;
*/



import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Modal, Button, Form } from "react-bootstrap";
import "react-toastify/dist/ReactToastify.css";
import "../css/ModuleDashboard.css";
import { jwtDecode } from "jwt-decode";

const API_URL = "http://localhost:5005/api/student";
const FILE_BASE_URL = "http://localhost:5005"; // base path to serve uploads

const ModuleDashboard = ({ module, token }) => {
  const [activeTab, setActiveTab] = useState("schedules");
  const [schedules, setSchedules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const studentId = token
    ? jwtDecode(token).id || jwtDecode(token).generatedId
    : null;

  // -----------------------------
  // Fetch all module data
  // -----------------------------
  useEffect(() => {
    if (!token || !module?._id) return;

    const fetchModuleData = async () => {
      try {
        setLoading(true);

        // Schedules
        const schedulesRes = await fetch(
          `http://localhost:5005/api/teacher/modules/${module._id}/schedules`
        );
        setSchedules(await schedulesRes.json());

        // Assignments
        const assignmentsRes = await fetch(
          `http://localhost:5005/api/teacher/modules/${module._id}/assignments`
        );
        const assignmentsData = await assignmentsRes.json();

        // Submissions
        const submissionsRes = await fetch(
          `${API_URL}/assignments/submissions/${module._id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const submissionsData = await submissionsRes.json();

        const studentSubmissions = submissionsData.filter(
          (s) => (s.student?._id || s.studentId) === studentId
        );

        const mappedAssignments = assignmentsData.map((a) => {
          const submission = studentSubmissions.find(
            (s) => s.assignment._id === a._id
          );
          return {
            ...a,
            submissionStatus: submission ? submission.status : "pending",
            submissionFile: submission ? submission.file : null,
            submissionId: submission ? submission._id : null,
          };
        });

        setAssignments(mappedAssignments);
        setSubmissions(studentSubmissions);

        // Grades
        const gradesRes = await fetch(
          `${API_URL}/modules/${module._id}/grades`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const gradesData = await gradesRes.json();
        setGrades(gradesData);

        // Exams
        const examsRes = await fetch(
          `http://localhost:5005/api/teacher/modules/${module._id}/exams`
        );
        setExams(await examsRes.json());
      } catch (err) {
        console.error("Error fetching module data:", err);
        toast.error("Failed to fetch module data.");
      } finally {
        setLoading(false);
      }
    };

    fetchModuleData();
  }, [module, token, studentId]);

  // -----------------------------
  // Modal handlers
  // -----------------------------
  const openModal = (assignment) => {
    setSelectedAssignment(assignment);
    setFile(null);
    setShowModal(true);
  };
  const closeModal = () => {
    setSelectedAssignment(null);
    setFile(null);
    setShowModal(false);
  };
  const handleFileChange = (e) => setFile(e.target.files[0]);

  // -----------------------------
  // Submit assignment
  // -----------------------------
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
          headers: { Authorization: `Bearer ${token}` },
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

      setSubmissions((prev) => [
        ...prev,
        { assignmentId: selectedAssignment._id, file: file.name, studentId },
      ]);

      closeModal();
    } catch (err) {
      console.error(err);
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading module data...</p>
      </div>
    );

  const tabs = [
    { id: "schedules", label: "Schedules" },
    { id: "assignments", label: "Assignments" },
    { id: "grades", label: "Grades" },
    { id: "exams", label: "Exams" },
  ];

  return (
    <div className="modern-dashboard">
      <ToastContainer />
      <header className="dashboard-header">
        <h2>{module.title}</h2>
        <p>{module.description}</p>
      </header>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Schedules */}
        {activeTab === "schedules" && (
          <div className="cards-grid">
            {schedules.length > 0 ? (
              schedules.map((s) => (
                <div key={s._id} className="modern-card schedule-card">
                  <h5>{s.topic}</h5>
                  <p>
                    <strong>{s.date}</strong> at <strong>{s.time}</strong>
                  </p>

                  {/* Show attached files */}
                  {s.files && s.files.length > 0 && (
                    <div className="files-section">
                      <h6>Files:</h6>
                      <ul>
                        {s.files.map((f, idx) => (
                          <li key={idx}>
                            <a
                              href={`${FILE_BASE_URL}/uploads/lectures/${f.filename}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {f.originalname}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>No schedules yet.</p>
            )}
          </div>
        )}

        {/* Assignments */}
        {activeTab === "assignments" && (
          <div className="cards-grid">
            {assignments.length > 0 ? (
              assignments.map((a) => {
                const submitted = a.submissionStatus === "submitted";
                const gradeObj = grades.find((g) => g.assignmentId === a._id);
                const showGrade = submitted && gradeObj?.grade !== null;

                return (
                  <div key={a._id} className="modern-card assignment-card">
                    <h5>{a.title}</h5>
                    <p className="due-date">
                      Due:{" "}
                      {a.dueDate
                        ? new Date(a.dueDate).toLocaleDateString()
                        : "N/A"}
                    </p>
                    <p>{a.description}</p>

                    {/* Show attached files */}
                    {a.files && a.files.length > 0 && (
                      <div className="files-section">
                        <h6>Files:</h6>
                        <ul>
                          {a.files.map((f, idx) => (
                            <li key={idx}>
                              <a
                                href={`${FILE_BASE_URL}/uploads/lectures/${f.filename}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {f.originalname}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="card-footer">
                      <span
                        className={`badge ${
                          submitted ? "submitted" : "pending"
                        }`}
                      >
                        {submitted ? "Submitted" : "Pending"}
                      </span>
                      {!submitted ? (
                        <button
                          className="btn-submit"
                          onClick={() => openModal(a)}
                        >
                          Submit
                        </button>
                      ) : showGrade ? (
                        <button
                          className="btn-view-grade"
                          onClick={() =>
                            toast.info(
                              `Grade for ${a.title}: ${gradeObj.grade}`,
                              { autoClose: 3000, theme: "colored" }
                            )
                          }
                        >
                          View Grade
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            ) : (
              <p>No assignments yet.</p>
            )}
          </div>
        )}

        {/* Grades Tab */}
        {activeTab === "grades" && (
          <div className="cards-grid">
            {grades.length > 0 ? (
              grades.map((g) => (
                <div key={g.assignmentId} className="modern-card grade-card">
                  <h5>{g.title}</h5>
                  <p className="grade">
                    {g.grade !== null ? (
                      <span className="grade-value">{g.grade}</span>
                    ) : (
                      <span className="grade-pending">Not graded yet</span>
                    )}
                  </p>
                </div>
              ))
            ) : (
              <p>No grades yet.</p>
            )}
          </div>
        )}

        {/* Exams */}
        {activeTab === "exams" && (
          <div className="cards-grid">
            {exams.length > 0 ? (
              exams.map((exam) => (
                <div key={exam._id} className="modern-card exam-card">
                  <h5>{exam.examName}</h5>
                  <p>
                    <strong>Venue:</strong> {exam.venue}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(exam.examDate).toLocaleString()}
                  </p>
                  <p>
                    <strong>Duration:</strong> {exam.durationMinutes} min
                  </p>
                </div>
              ))
            ) : (
              <p>No exams scheduled yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Submission Modal */}
      <Modal show={showModal} onHide={closeModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Submit Assignment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAssignment && (
            <>
              <h5>{selectedAssignment.title}</h5>
              <p>{selectedAssignment.description}</p>
              <Form.Group controlId="formFile">
                <Form.Label>Upload ZIP File</Form.Label>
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
            onClick={closeModal}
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

export default ModuleDashboard;
