import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Modal, Button, Form, Card, Badge, Spinner } from "react-bootstrap";
import "react-toastify/dist/ReactToastify.css";
import "../css/StudentEnquiries.css";
import {jwtDecode} from "jwt-decode";

const API_URL = "http://localhost:5005/api/enquiries";

const StudentEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [creatingEnquiry, setCreatingEnquiry] = useState(false);
  const [newEnquiry, setNewEnquiry] = useState({
    title: "",
    description: "",
    type: "general",
  });
  const [token, setToken] = useState(null);
  const [studentId, setStudentId] = useState(null);

  // --- Edit modal state ---
  const [showEditModal, setShowEditModal] = useState(false);
  const [editEnquiryData, setEditEnquiryData] = useState({
    title: "",
    description: "",
    type: "general",
  });

  // ---------------- Get token & decode student ID ----------------
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      try {
        const decoded = jwtDecode(storedToken);
        setStudentId(decoded.id || decoded.generatedId);
      } catch (err) {
        console.error("Invalid token:", err);
      }
    } else {
      setLoading(false);
      toast.error("No token found. Please log in.");
    }
  }, []);

  // ---------------- Fetch all enquiries ----------------
  const fetchEnquiries = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(API_URL, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server error: ${text}`);
      }
      if (!res.ok) throw new Error(data.message || "Failed to fetch enquiries");

      // Notify student if new admin replies
      data.forEach((enquiry) => {
        const adminMessage = enquiry.messages?.find(
          (m) => m.role === "admin" && !m.seenByStudent
        );
        if (adminMessage) {
          toast.info(`New reply for "${enquiry.title}" from admin`);
          adminMessage.seenByStudent = true;
        }
      });

      setEnquiries(data);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to fetch enquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  if (token && studentId) fetchEnquiries();
}, [token, studentId]);

  // ---------------- Modal handlers ----------------
  const openModal = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setNewMessage("");
    setShowModal(true);
  };
  const closeModal = () => {
    setSelectedEnquiry(null);
    setNewMessage("");
    setShowModal(false);
  };

  const openEditModal = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setEditEnquiryData({
      title: enquiry.title,
      description: enquiry.description,
      type: enquiry.type,
    });
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setSelectedEnquiry(null);
    setEditEnquiryData({ title: "", description: "", type: "general" });
    setShowEditModal(false);
  };

  // ---------------- Reply to an enquiry ----------------
  const handleReply = async () => {
    if (!newMessage || !selectedEnquiry) return;

    const adminReplied = selectedEnquiry.messages?.some(
      (m) => m.role === "admin"
    );
    if (adminReplied) {
      toast.warn("Cannot reply. Admin has already responded.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${selectedEnquiry._id}/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: newMessage }),
      });
      const text = await res.text();
      const data = JSON.parse(text);
      if (!res.ok) throw new Error(data.message || "Failed to send message");

      toast.success("Message sent!");
      setSelectedEnquiry(data);
      setNewMessage("");
      setEnquiries((prev) =>
        prev.map((e) => (e._id === data._id ? data : e))
      );
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to send message");
    }
  };

  // ---------------- Create new enquiry ----------------
  const handleCreateEnquiry = async (e) => {
    e.preventDefault();
    if (!newEnquiry.title || !newEnquiry.description) {
      toast.error("Title and Description are required.");
      return;
    }
    try {
      setCreatingEnquiry(true);
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newEnquiry),
      });
      const text = await res.text();
      const data = JSON.parse(text);
      if (!res.ok) throw new Error(data.message || "Failed to create enquiry");

      toast.success("Enquiry created!");
      setEnquiries((prev) => [data, ...prev]);
      setNewEnquiry({ title: "", description: "", type: "general" });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to create enquiry");
    } finally {
      setCreatingEnquiry(false);
    }
  };

  // ---------------- Edit enquiry ----------------
  const handleEditEnquiry = async () => {
    if (!editEnquiryData.title || !editEnquiryData.description) {
      toast.error("Title and Description are required.");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/${selectedEnquiry._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editEnquiryData),
      });
      const text = await res.text();
      const data = JSON.parse(text);
      if (!res.ok) throw new Error(data.message || "Failed to update enquiry");

      setEnquiries((prev) =>
        prev.map((e) => (e._id === data._id ? data : e))
      );
      toast.success("Enquiry updated!");
      closeEditModal();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update enquiry");
    }
  };

  // ---------------- Delete enquiry ----------------
  const handleDeleteEnquiry = async (id) => {
  const enquiry = enquiries.find((e) => e._id === id);

  if (!enquiry) return;

  // Prevent deletion if admin has replied
  if (enquiry.messages?.some((m) => m.role === "admin")) {
    toast.error("Cannot delete this enquiry. Admin has already responded.");
    return;
  }

  if (!window.confirm("Are you sure you want to delete this enquiry?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    // Parse response
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }

    if (!res.ok) throw new Error(data.message || "Failed to delete enquiry");

    setEnquiries((prev) => prev.filter((e) => e._id !== id));
    toast.success("Enquiry deleted successfully!");
  } catch (err) {
    console.error(err);
    toast.error(err.message || "Failed to delete enquiry");
  }
};


  if (loading)
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p>Loading enquiries...</p>
      </div>
    );

  return (
    <div className="container-fluid">
      <ToastContainer />
      
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <h4 className="fw-bold text-primary mb-0">
            <i className="fas fa-question-circle me-3"></i>My Enquiries
          </h4>
          <p className="text-muted">Manage your academic, finance, or general enquiries</p>
        </div>
      </div>

      {/* Create Enquiry Form */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
          <h5 className="mb-0">
            <i className="fas fa-plus-circle me-2"></i>Create New Enquiry
          </h5>
        </div>
        <div className="card-body p-4">
          <form onSubmit={handleCreateEnquiry}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark">Title</label>
                <input
                  type="text"
                  className="form-control rounded-pill border-2"
                  style={{borderColor: '#e3f2fd'}}
                  placeholder="Enter enquiry title"
                  value={newEnquiry.title}
                  onChange={(e) =>
                    setNewEnquiry({ ...newEnquiry, title: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark">Type</label>
                <select
                  className="form-select rounded-pill border-2"
                  style={{borderColor: '#e3f2fd'}}
                  value={newEnquiry.type}
                  onChange={(e) =>
                    setNewEnquiry({ ...newEnquiry, type: e.target.value })
                  }
                >
                  <option value="general">General</option>
                  <option value="academic">Academic</option>
                  <option value="finance">Finance</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold text-dark">Description</label>
                <textarea
                  className="form-control border-2"
                  style={{borderColor: '#e3f2fd', borderRadius: '15px'}}
                  rows={3}
                  placeholder="Describe your enquiry"
                  value={newEnquiry.description}
                  onChange={(e) =>
                    setNewEnquiry({ ...newEnquiry, description: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="mt-4">
              <button 
                type="submit" 
                className="btn btn-primary rounded-pill px-4 py-2 fw-semibold"
                disabled={creatingEnquiry}
              >
                <i className="fas fa-paper-plane me-2"></i>
                {creatingEnquiry ? "Creating..." : "Create Enquiry"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Enquiries List */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
          <h5 className="mb-0">
            <i className="fas fa-list me-2"></i>Your Enquiries ({enquiries.length})
          </h5>
        </div>
        <div className="card-body p-0">
          {enquiries.length > 0 ? (
            <div className="row g-3 p-4">
              {enquiries.map((e) => (
                <div key={e._id} className="col-lg-4 col-md-6">
                  <div className="card h-100 shadow-sm border-0" style={{borderRadius: '15px'}}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h6 className="card-title fw-bold text-primary mb-0">{e.title}</h6>
                        <span
                          className={`badge rounded-pill ${
                            e.messages?.some((m) => m.role === "admin")
                              ? "bg-success"
                              : e.status === "pending"
                              ? "bg-warning"
                              : "bg-info"
                          }`}
                        >
                          {e.messages?.some((m) => m.role === "admin")
                            ? "Approved"
                            : e.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="card-text text-muted small mb-3">
                        {e.description.length > 100 
                          ? `${e.description.substring(0, 100)}...` 
                          : e.description}
                      </p>
                      <div className="mb-3">
                        <span className="badge bg-light text-dark rounded-pill">
                          <i className="fas fa-tag me-1"></i>{e.type}
                        </span>
                      </div>
                    </div>
                    <div className="card-footer bg-transparent border-0 pt-0">
                      <div className="d-flex gap-2 flex-wrap">
                        <button 
                          className="btn btn-sm btn-outline-primary rounded-pill px-3"
                          onClick={() => openModal(e)}
                        >
                          <i className="fas fa-eye me-1"></i>View
                        </button>
                        {!e.messages?.some((m) => m.role === "admin") && (
                          <>
                            <button
                              className="btn btn-sm btn-outline-warning rounded-pill px-3"
                              onClick={() => openEditModal(e)}
                            >
                              <i className="fas fa-edit me-1"></i>Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger rounded-pill px-3"
                              disabled={e.messages?.some((m) => m.role === "admin")}
                              onClick={() => handleDeleteEnquiry(e._id)}
                            >
                              <i className="fas fa-trash me-1"></i>Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
              <p className="text-muted mb-0">No enquiries found</p>
              <small className="text-muted">Create your first enquiry above</small>
            </div>
          )}
        </div>
      </div>

      {/* Enquiry Detail Modal */}
      <Modal show={showModal} onHide={closeModal} size="lg" centered>
        <div className="modal-content border-0 shadow-lg" style={{borderRadius: '15px'}}>
          <div className="modal-header bg-gradient text-white border-0" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '15px 15px 0 0'}}>
            <h5 className="modal-title">
              <i className="fas fa-comment-dots me-2"></i>
              {selectedEnquiry?.title}
              <span
                className={`badge ms-3 ${
                  selectedEnquiry?.messages?.some((m) => m.role === "admin")
                    ? "bg-success"
                    : selectedEnquiry?.status === "pending"
                    ? "bg-warning"
                    : "bg-info"
                }`}
              >
                {selectedEnquiry?.messages?.some((m) => m.role === "admin")
                  ? "Approved"
                  : selectedEnquiry?.status.replace("_", " ")}
              </span>
            </h5>
            <button className="btn-close btn-close-white" onClick={closeModal}></button>
          </div>
          <div className="modal-body p-4">
            <div className="mb-4">
              <h6 className="fw-bold text-dark">Description:</h6>
              <p className="text-muted">{selectedEnquiry?.description}</p>
            </div>
            
            <hr />
            
            <h6 className="fw-bold text-dark mb-3">
              <i className="fas fa-comments me-2"></i>Messages
            </h6>
            <div className="messages-thread" style={{maxHeight: '300px', overflowY: 'auto'}}>
              {selectedEnquiry?.messages?.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 mb-3 rounded-3 ${
                    m.role === "student" 
                      ? "bg-primary bg-opacity-10 border-start border-4 border-primary" 
                      : "bg-success bg-opacity-10 border-start border-4 border-success"
                  }`}
                >
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <strong className={`badge ${m.role === "student" ? "bg-primary" : "bg-success"}`}>
                      {m.role.toUpperCase()}
                    </strong>
                    <small className="text-muted">{new Date(m.createdAt).toLocaleString()}</small>
                  </div>
                  <p className="mb-0">{m.message}</p>
                </div>
              ))}
            </div>
            
            {!selectedEnquiry?.messages?.some((m) => m.role === "admin") && (
              <div className="mt-4">
                <label className="form-label fw-semibold text-dark">Add Reply</label>
                <textarea
                  className="form-control border-2"
                  style={{borderColor: '#e3f2fd', borderRadius: '10px'}}
                  rows={3}
                  placeholder="Type your reply here..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
              </div>
            )}
          </div>
          <div className="modal-footer border-0 bg-light" style={{borderRadius: '0 0 15px 15px'}}>
            <button className="btn btn-outline-secondary rounded-pill px-4" onClick={closeModal}>
              <i className="fas fa-times me-2"></i>Close
            </button>
            {!selectedEnquiry?.messages?.some((m) => m.role === "admin") && (
              <button className="btn btn-primary rounded-pill px-4" onClick={handleReply}>
                <i className="fas fa-paper-plane me-2"></i>Send Reply
              </button>
            )}
          </div>
        </div>
      </Modal>

      {/* Edit Enquiry Modal */}
      <Modal show={showEditModal} onHide={closeEditModal} size="lg" centered>
        <div className="modal-content border-0 shadow-lg" style={{borderRadius: '15px'}}>
          <div className="modal-header bg-gradient text-white border-0" style={{background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', borderRadius: '15px 15px 0 0', color: '#333'}}>
            <h5 className="modal-title">
              <i className="fas fa-edit me-2"></i>Edit Enquiry
            </h5>
            <button className="btn-close" onClick={closeEditModal}></button>
          </div>
          <div className="modal-body p-4">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark">Title</label>
                <input
                  type="text"
                  className="form-control rounded-pill border-2"
                  style={{borderColor: '#e3f2fd'}}
                  value={editEnquiryData.title}
                  onChange={(e) =>
                    setEditEnquiryData({ ...editEnquiryData, title: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark">Type</label>
                <select
                  className="form-select rounded-pill border-2"
                  style={{borderColor: '#e3f2fd'}}
                  value={editEnquiryData.type}
                  onChange={(e) =>
                    setEditEnquiryData({ ...editEnquiryData, type: e.target.value })
                  }
                >
                  <option value="general">General</option>
                  <option value="academic">Academic</option>
                  <option value="finance">Finance</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold text-dark">Description</label>
                <textarea
                  className="form-control border-2"
                  style={{borderColor: '#e3f2fd', borderRadius: '10px'}}
                  rows={4}
                  value={editEnquiryData.description}
                  onChange={(e) =>
                    setEditEnquiryData({ ...editEnquiryData, description: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
          <div className="modal-footer border-0 bg-light" style={{borderRadius: '0 0 15px 15px'}}>
            <button className="btn btn-outline-secondary rounded-pill px-4" onClick={closeEditModal}>
              <i className="fas fa-times me-2"></i>Cancel
            </button>
            <button className="btn btn-primary rounded-pill px-4" onClick={handleEditEnquiry}>
              <i className="fas fa-save me-2"></i>Save Changes
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StudentEnquiries;
