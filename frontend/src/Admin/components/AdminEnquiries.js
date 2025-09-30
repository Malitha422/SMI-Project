import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Modal, Button, Table, Badge, Spinner, Card, Row, Col, Form, InputGroup, FormControl } from "react-bootstrap";
import "react-toastify/dist/ReactToastify.css";
import "../css/AdminEnquiries.css";

const API_URL = "http://localhost:5005/api/enquiries";

const AdminEnquiries = ({ token }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // ---------------- Reply Modal ----------------
  const [replyEnquiry, setReplyEnquiry] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [creatingMessage, setCreatingMessage] = useState(false);

  // ---------------- Filter & Search ----------------
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  // Fetch enquiries
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL, { headers });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();

      // Notify only once per enquiry

      setEnquiries(data);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to fetch enquiries");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (token) fetchEnquiries();
  }, [token]);

  // ---------------- Reply Modal ----------------
  const openReplyModal = (enquiry) => setReplyEnquiry(enquiry);
  const closeReplyModal = () => { setReplyEnquiry(null); setNewMessage(""); };

  const handleReply = async () => {
    if (!newMessage || !replyEnquiry) return;
    try {
      setCreatingMessage(true);
      const res = await fetch(`${API_URL}/${replyEnquiry._id}/message`, {
        method: "POST", headers, body: JSON.stringify({ message: newMessage })
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();

      setReplyEnquiry(data);
      setEnquiries(prev => prev.map(e => e._id === data._id ? data : e));
      toast.success("Message sent!");
      setNewMessage("");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to send message");
    } finally {
      setCreatingMessage(false);
    }
  };

  // ---------------- Delete Enquiry ----------------
  const handleDeleteEnquiry = async (id) => {
    if (!window.confirm("Are you sure you want to delete this enquiry?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE", headers });
      if (!res.ok) throw new Error(await res.text());
      setEnquiries(prev => prev.filter(e => e._id !== id));
      toast.success("Enquiry deleted!");
    } catch (err) { console.error(err); toast.error(err.message || "Failed to delete enquiry"); }
  };

  // ---------------- New Enquiries ----------------
  const newEnquiries = enquiries.filter(e => !e.messages?.some(m => m.role === "admin"));

  // ---------------- Filter & Search for Table ----------------
  const filteredEnquiries = enquiries.filter(e => {
    const matchesStatus = filterStatus === "all" || (e.messages?.some(m => m.role === "admin") ? filterStatus === "replied" : filterStatus === "pending");
    const studentName = e.student?.fullName || "";
    const matchesSearch = studentName.toLowerCase().includes(searchQuery.toLowerCase()) || e._id.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  // ---------------- Exports: CSV & PDF (no logic changes) ----------------
  const handleDownloadCSV = () => {
    if (!enquiries.length) {
      toast.info("No enquiries to export");
      return;
    }

    const sanitize = (val) => {
      if (val === undefined || val === null) return "";
      const str = String(val).replaceAll('"', '""');
      return /[",\n]/.test(str) ? `"${str}"` : str;
    };

    const headers = [
      "Enquiry ID",
      "Student Name",
      "Type",
      "Title",
      "Description",
      "Date",
      "Status",
      "Messages Count"
    ];

    const rows = enquiries.map(e => {
      const replied = e.messages?.some(m => m.role === "admin");
      return [
        e._id,
        e.student?.fullName || "N/A",
        e.type || "",
        e.title || "",
        e.description || "",
        e.createdAt ? new Date(e.createdAt).toLocaleString() : "",
        replied ? "Replied" : "Pending",
        e.messages?.length ?? 0
      ].map(sanitize).join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const stamp = new Date().toISOString().slice(0,19).replace(/[:T]/g, "-");
    link.download = `enquiries-${stamp}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    if (!enquiries.length) {
      toast.info("No enquiries to export");
      return;
    }

    const stamp = new Date().toLocaleString();
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (!win) {
      toast.error("Popup blocked. Please allow popups to generate the PDF.");
      return;
    }

    const rows = enquiries.map((e, idx) => {
      const replied = e.messages?.some(m => m.role === "admin");
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${(e._id || "").slice(-8)}</td>
          <td>${(e.student?.fullName || "N/A").replace(/</g, "&lt;")}</td>
          <td><span class="badge">${(e.type || "").replace(/</g, "&lt;")}</span></td>
          <td>${(e.title || "").replace(/</g, "&lt;")}</td>
          <td>${(e.createdAt ? new Date(e.createdAt).toLocaleString() : "").replace(/</g, "&lt;")}</td>
          <td>${replied ? "Replied" : "Pending"}</td>
          <td>${e.messages?.length ?? 0}</td>
        </tr>`;
    }).join("");

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Enquiries Report</title>
          <style>
            :root {
              --primary: #667eea;
              --secondary: #764ba2;
            }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif; margin: 0; color: #222; }
            .banner {
              background: linear-gradient(135deg, var(--primary), var(--secondary));
              color: #fff; padding: 28px 24px; text-align: center;
            }
            .banner h1 { margin: 0 0 6px; font-size: 24px; letter-spacing: 1px; }
            .meta { opacity: .9; font-size: 12px; }
            .container { padding: 16px 24px 32px; }
            .stats { display: flex; gap: 12px; margin: 16px 0 20px; }
            .chip { background: #f4f6ff; color: #4f46e5; border: 1px solid #e5e7eb; border-radius: 999px; padding: 6px 12px; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            thead th { background: #0f172a; color: #fff; text-align: left; padding: 10px; position: sticky; top: 0; }
            tbody td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
            tr:nth-child(even) td { background: #fafafa; }
            .badge { background: #eef2ff; color: #3730a3; border-radius: 999px; padding: 2px 8px; font-size: 10px; }
            .footer { margin-top: 24px; text-align: center; color: #6b7280; font-size: 11px; }
            @media print {
              .no-print { display: none !important; }
              thead { display: table-header-group; }
            }
            .actions { text-align: right; margin: 10px 24px; }
            .btn { background: linear-gradient(135deg, var(--primary), var(--secondary)); border: none; color: #fff; padding: 10px 16px; border-radius: 999px; cursor: pointer; }
          </style>
        </head>
        <body>
          <div class="banner">
            <h1>Student Enquiries — Report</h1>
            <div class="meta">Generated on ${stamp}</div>
          </div>

          <div class="actions no-print">
            <button class="btn" onclick="window.print()">Save as PDF</button>
          </div>

          <div class="container">
            <div class="stats">
              <div class="chip">Total: ${enquiries.length}</div>
              <div class="chip">New: ${newEnquiries.length}</div>
              <div class="chip">Replied: ${enquiries.filter(e => e.messages?.some(m => m.role === 'admin')).length}</div>
              <div class="chip">Pending: ${enquiries.filter(e => !e.messages?.some(m => m.role === 'admin')).length}</div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Enquiry ID</th>
                  <th>Student</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Msgs</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
            </table>
            <div class="footer">
              © ${new Date().getFullYear()} Institute Management | Enquiries Report
            </div>
          </div>
        </body>
      </html>
    `;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <h5 className="text-muted">Loading enquiries...</h5>
        <p className="text-muted">Please wait while we fetch the latest enquiries</p>
      </div>
    </div>
  );

  return (
    <div className="container-fluid p-4">
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="text-center mb-4">
            <h2 className="fw-bold text-primary mb-2">
              <i className="fas fa-question-circle me-3"></i>Student Enquiries Management
            </h2>
            <p className="text-muted lead">
              View, reply, and track all student enquiries efficiently
            </p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="card-body text-white text-center p-4">
              <i className="fas fa-inbox fa-2x mb-3"></i>
              <h4 className="fw-bold mb-2">{enquiries.length}</h4>
              <p className="mb-0">Total Enquiries</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <div className="card-body text-white text-center p-4">
              <i className="fas fa-clock fa-2x mb-3"></i>
              <h4 className="fw-bold mb-2">{newEnquiries.length}</h4>
              <p className="mb-0">New Enquiries</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <div className="card-body text-white text-center p-4">
              <i className="fas fa-reply fa-2x mb-3"></i>
              <h4 className="fw-bold mb-2">{enquiries.filter(e => e.messages?.some(m => m.role === "admin")).length}</h4>
              <p className="mb-0">Replied</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <div className="card-body text-white text-center p-4">
              <i className="fas fa-hourglass-half fa-2x mb-3"></i>
              <h4 className="fw-bold mb-2">{enquiries.filter(e => !e.messages?.some(m => m.role === "admin")).length}</h4>
              <p className="mb-0">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* New Enquiries Cards Section */}
      {newEnquiries.length > 0 && (
        <div className="mb-5">
          <h4 className="fw-bold text-danger mb-4">
            <i className="fas fa-exclamation-triangle me-2"></i>
            Urgent: New Enquiries Requiring Attention
          </h4>
          <div className="row g-4">
            {newEnquiries.map(e => (
              <div className="col-xl-4 col-md-6" key={e._id}>
                <div 
                  className="card border-0 shadow-lg h-100 position-relative" 
                  style={{ 
                    borderRadius: '20px', 
                    cursor: "pointer",
                    background: 'linear-gradient(135deg, #fff5f5 0%, #ffe4e6 100%)',
                    border: '2px solid #fecaca',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => openReplyModal(e)}
                  onMouseEnter={(el) => el.target.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(el) => el.target.style.transform = 'translateY(0)'}
                >
                  <div className="position-absolute top-0 end-0 m-3">
                    <span className="badge bg-danger rounded-pill px-3 py-2">
                      <i className="fas fa-bell me-1"></i>NEW
                    </span>
                  </div>
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center mb-3">
                      <div className="rounded-circle bg-danger bg-opacity-10 p-3 me-3">
                        <i className="fas fa-user-graduate fa-lg text-danger"></i>
                      </div>
                      <div>
                        <h5 className="card-title mb-1 fw-bold text-dark">{e.student?.fullName || "N/A"}</h5>
                        <small className="text-muted">
                          <i className="fas fa-calendar me-1"></i>
                          {new Date(e.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                    <span className="badge bg-secondary rounded-pill mb-2 px-3 py-2">{e.type}</span>
                    <h6 className="card-subtitle mb-2 text-primary fw-semibold">{e.title}</h6>
                    <p className="card-text text-muted small" style={{ 
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {e.description}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <small className="text-muted">
                        <i className="fas fa-clock me-1"></i>
                        {new Date(e.createdAt).toLocaleTimeString()}
                      </small>
                      <button className="btn btn-sm btn-danger rounded-pill px-3">
                        <i className="fas fa-reply me-1"></i>Reply Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters and Search Section */}
      <div className="card shadow-lg border-0 mb-4" style={{ borderRadius: '20px' }}>
        <div className="card-header text-white border-0" 
             style={{
               background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
               borderRadius: '20px 20px 0 0'
             }}>
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <h5 className="mb-0 d-flex align-items-center">
              <i className="fas fa-filter me-2"></i>
              Filter & Search Enquiries
            </h5>
            <div className="d-flex gap-2 flex-wrap">
              <button 
                className="btn btn-light btn-sm rounded-pill px-3 fw-semibold"
                onClick={handleDownloadCSV}
                title="Download all enquiries as CSV"
              >
                <i className="fas fa-file-csv me-2 text-primary"></i>
                CSV
              </button>
              <button 
                className="btn btn-outline-light btn-sm rounded-pill px-3 fw-semibold"
                onClick={handleDownloadPDF}
                title="Download a modern PDF report"
              >
                <i className="fas fa-file-pdf me-2"></i>
                PDF
              </button>
            </div>
          </div>
        </div>
        <div className="card-body p-4">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark">
                <i className="fas fa-list me-2 text-primary"></i>Filter by Status
              </label>
              <select 
                className="form-select rounded-pill border-2" 
                style={{ padding: '12px 20px', fontSize: '1rem' }}
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending Reply</option>
                <option value="replied">Already Replied</option>
              </select>
            </div>
            <div className="col-md-8">
              <label className="form-label fw-semibold text-dark">
                <i className="fas fa-search me-2 text-primary"></i>Search Enquiries
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-2 rounded-start-pill">
                  <i className="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-2 rounded-end-pill"
                  style={{ padding: '12px 20px', fontSize: '1rem' }}
                  placeholder="Search by student name or enquiry ID..."
                  value={searchQuery} 
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="card shadow-lg border-0" style={{ borderRadius: '20px' }}>
        <div className="card-header text-white border-0" 
             style={{
               background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
               borderRadius: '20px 20px 0 0'
             }}>
          <h5 className="mb-0 d-flex align-items-center justify-content-between">
            <span>
              <i className="fas fa-table me-2"></i>
              All Enquiries ({filteredEnquiries.length})
            </span>
            <span className="badge bg-light text-dark rounded-pill px-3 py-2">
              Total: {enquiries.length}
            </span>
          </h5>
        </div>
        <div className="card-body p-0">
          {filteredEnquiries.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
              <h5 className="text-muted">No enquiries found</h5>
              <p className="text-muted">
                {searchQuery || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'No student enquiries have been submitted yet'
                }
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0">
                <thead className="table-dark">
                  <tr>
                    <th className="px-4 py-3">
                      <i className="fas fa-user me-2"></i>Student Name
                    </th>
                    <th className="px-4 py-3 d-none d-md-table-cell">
                      <i className="fas fa-hashtag me-2"></i>Enquiry ID
                    </th>
                    <th className="px-4 py-3">
                      <i className="fas fa-tag me-2"></i>Type
                    </th>
                    <th className="px-4 py-3 d-none d-lg-table-cell">
                      <i className="fas fa-calendar me-2"></i>Date
                    </th>
                    <th className="px-4 py-3">
                      <i className="fas fa-info-circle me-2"></i>Status
                    </th>
                    <th className="px-4 py-3 text-center">
                      <i className="fas fa-cogs me-2"></i>Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnquiries.map(e => {
                    const replied = e.messages?.some(m => m.role === "admin");
                    const hasNewMessages = e.messages?.some(m => m.role === "student" && !m.seenByAdmin);
                    
                    return (
                      <tr key={e._id} className="align-middle">
                        <td className="px-4 py-3">
                          <div className="d-flex align-items-center">
                            <div className="rounded-circle bg-primary bg-opacity-10 p-2 me-3">
                              <i className="fas fa-user-graduate text-primary"></i>
                            </div>
                            <div>
                              <div className="fw-semibold text-dark">{e.student?.fullName || "N/A"}</div>
                              <small className="text-muted">{e.title}</small>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 d-none d-md-table-cell">
                          <code className="bg-light px-2 py-1 rounded">{e._id.slice(-8)}</code>
                        </td>
                        <td className="px-4 py-3">
                          <span className="badge bg-secondary rounded-pill px-3 py-2">{e.type}</span>
                        </td>
                        <td className="px-4 py-3 d-none d-lg-table-cell">
                          <div>
                            <div className="text-dark">{new Date(e.createdAt).toLocaleDateString()}</div>
                            <small className="text-muted">{new Date(e.createdAt).toLocaleTimeString()}</small>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {replied ? (
                            <span className="badge bg-success rounded-pill px-3 py-2">
                              <i className="fas fa-check me-1"></i>Replied
                            </span>
                          ) : (
                            <span className="badge bg-warning rounded-pill px-3 py-2">
                              <i className="fas fa-clock me-1"></i>Pending
                            </span>
                          )}
                          {hasNewMessages && (
                            <span className="badge bg-danger rounded-pill ms-1 px-2 py-1">
                              <i className="fas fa-exclamation"></i>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="btn-group" role="group">
                            <button 
                              className="btn btn-sm btn-outline-primary rounded-pill me-2 px-3" 
                              onClick={() => openReplyModal(e)}
                              title="View and Reply"
                            >
                              <i className="fas fa-reply me-1"></i>
                              <span className="d-none d-sm-inline">Reply</span>
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger rounded-pill px-3" 
                              onClick={() => handleDeleteEnquiry(e._id)}
                              title="Delete Enquiry"
                            >
                              <i className="fas fa-trash me-1"></i>
                              <span className="d-none d-sm-inline">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Reply Modal */}
      <Modal show={!!replyEnquiry} onHide={closeReplyModal} size="lg" centered>
        <Modal.Header 
          closeButton 
          className="text-white border-0"
          style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
        >
          <Modal.Title className="d-flex align-items-center">
            <i className="fas fa-comments me-2"></i>
            <div>
              <div>{replyEnquiry?.title}</div>
              <small className="opacity-75">
                From: {replyEnquiry?.student?.fullName || "N/A"}
              </small>
            </div>
            <span className="ms-auto">
              <span className={`badge ${replyEnquiry?.status === "pending" ? "bg-warning" : "bg-success"} rounded-pill px-3 py-2`}>
                {replyEnquiry?.status?.replace("_"," ")}
              </span>
            </span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Enquiry Details */}
          <div className="card border-0 bg-light rounded-3 mb-4">
            <div className="card-body p-3">
              <h6 className="text-primary mb-2">
                <i className="fas fa-info-circle me-2"></i>Original Enquiry
              </h6>
              <p className="mb-2 text-dark">{replyEnquiry?.description}</p>
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  <i className="fas fa-calendar me-1"></i>
                  {new Date(replyEnquiry?.createdAt).toLocaleString()}
                </small>
                <span className="badge bg-secondary rounded-pill px-3 py-1">
                  {replyEnquiry?.type}
                </span>
              </div>
            </div>
          </div>

          <hr className="my-4" />

          {/* Messages Thread */}
          <h6 className="text-dark mb-3">
            <i className="fas fa-comment-dots me-2"></i>
            Conversation Thread ({replyEnquiry?.messages?.length || 0} messages)
          </h6>
          
          <div className="messages-thread" style={{ 
            maxHeight: '300px', 
            overflowY: 'auto',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '15px',
            background: '#f8f9fa'
          }}>
            {replyEnquiry?.messages?.length ? (
              replyEnquiry.messages.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`message d-flex mb-3 ${m.role === "student" ? "justify-content-start" : "justify-content-end"}`}
                >
                  <div 
                    className={`p-3 rounded-3 shadow-sm ${
                      m.role === "student" 
                        ? "bg-white border-start border-4 border-primary" 
                        : "bg-primary text-white"
                    }`}
                    style={{ maxWidth: '75%' }}
                  >
                    <div className="d-flex align-items-center mb-2">
                      <div className={`rounded-circle p-1 me-2 ${m.role === "student" ? "bg-primary" : "bg-white"}`}>
                        <i className={`fas ${m.role === "student" ? "fa-user-graduate" : "fa-user-tie"} ${m.role === "student" ? "text-white" : "text-primary"}`}></i>
                      </div>
                      <strong className={m.role === "student" ? "text-primary" : "text-white"}>
                        {m.role === "student" ? "STUDENT" : "ADMIN"}
                      </strong>
                    </div>
                    <p className="mb-2 lh-base">{m.message}</p>
                    <small className={`opacity-75 ${m.role === "student" ? "text-muted" : "text-white"}`}>
                      <i className="fas fa-clock me-1"></i>
                      {new Date(m.createdAt).toLocaleString()}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <i className="fas fa-comments fa-2x text-muted mb-2"></i>
                <p className="text-muted">No messages yet. Start the conversation!</p>
              </div>
            )}
          </div>

          {/* Reply Form */}
          <div className="mt-4">
            <label className="form-label fw-semibold text-dark">
              <i className="fas fa-reply me-2 text-primary"></i>
              Your Reply
            </label>
            <textarea
              className="form-control border-2"
              style={{ borderRadius: '15px', padding: '15px', fontSize: '1rem' }}
              rows={4}
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              placeholder="Type your response here..."
            />
            <small className="form-text text-muted mt-1">
              <i className="fas fa-lightbulb me-1"></i>
              Be clear and helpful in your response to assist the student effectively.
            </small>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0 p-4">
          <button
            className="btn btn-outline-secondary rounded-pill px-4 py-2"
            onClick={closeReplyModal}
          >
            <i className="fas fa-times me-2"></i>Close
          </button>
          <button
            className="btn btn-primary rounded-pill px-4 py-2"
            style={{ background: 'linear-gradient(45deg, #667eea, #764ba2)', border: 'none' }}
            onClick={handleReply}
            disabled={creatingMessage || !newMessage.trim()}
          >
            {creatingMessage ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Sending...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane me-2"></i>Send Reply
              </>
            )}
          </button>
        </Modal.Footer>
      </Modal>

      {/* Custom CSS */}
      <style jsx>{`
        .btn:hover {
          transform: translateY(-2px);
          transition: all 0.3s ease;
        }
        
        .card:hover {
          transition: transform 0.3s ease;
        }
        
        .table-responsive {
          border-radius: 0 0 20px 20px;
        }
        
        .messages-thread::-webkit-scrollbar {
          width: 6px;
        }
        
        .messages-thread::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .messages-thread::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 10px;
        }
        
        .messages-thread::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
        
        @media (max-width: 768px) {
          .table th,
          .table td {
            padding: 8px 12px !important;
            font-size: 0.9rem;
          }
          
          .btn-group .btn {
            padding: 4px 8px;
            font-size: 0.8rem;
          }
          
          .message {
            font-size: 0.85rem;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminEnquiries;
