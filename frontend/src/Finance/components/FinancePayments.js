/* src/Finance/components/FinancePayments.js
import React, { useEffect, useState } from "react";
import {jwtDecode} from "jwt-decode";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Table, Button, Badge, Alert, Form, Row, Col } from "react-bootstrap";
import { saveAs } from "file-saver";

const API_URL = "http://localhost:5005/api/payments";

const FinancePayments = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  // Get token and decode
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setError("You are not logged in.");
      return;
    }
    setToken(storedToken);

    try {
      const decoded = jwtDecode(storedToken);
      setUser(decoded);
    } catch (err) {
      console.error("Invalid token", err);
      setError("Invalid session. Please log in again.");
    }
  }, []);

  // Fetch all payments from /finance/all-payments
  const fetchPayments = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/finance/all-payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Server error: ${res.status} ${txt || ''}`.trim());
      }

      const data = await res.json();
      const studentsArray = Array.isArray(data.students) ? data.students : [];
      const allPayments = studentsArray.flatMap((s) =>
        (s.payments || []).map((p) => ({ ...p, studentName: s.student?.fullName || 'Unknown' }))
      );
      setPayments(allPayments);
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch payments");
      setPayments([]);
    }
  };

  useEffect(() => {
    if (token) fetchPayments();
  }, [token]);

  // Apply filters
  useEffect(() => {
    let temp = [...payments];
    if (statusFilter !== "all") temp = temp.filter((p) => p.status === statusFilter);
    if (methodFilter !== "all") temp = temp.filter((p) => p.method === methodFilter);
    setFilteredPayments(temp);
  }, [payments, statusFilter, methodFilter]);

  const handleReview = async (paymentId, status) => {
    try {
      const res = await fetch(`${API_URL}/${paymentId}/review`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update payment status");

      toast.success(`Payment ${status}`);
      fetchPayments();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update payment status");
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "danger";
      case "submitted":
        return "warning";
      default:
        return "secondary";
    }
  };

  const downloadSlip = (url, filename) => {
    saveAs(url, filename);
  };

  const downloadCSV = () => {
    const headers = ["Student Name", "Module", "Amount", "Method", "Status"];
    const rows = filteredPayments.map((p) => [
      p.studentName,
      p.module?.title || "Unknown",
      p.amount,
      p.method,
      p.status,
    ]);
    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = "payments.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container mt-4">
      <ToastContainer />
      <h3 className="mb-4 text-secondary">Finance Payment Dashboard</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="mb-3">
        <Col md={3}>
          <Form.Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="submitted">Submitted</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="slip">Slip</option>
            <option value="visa">Visa</option>
            <option value="credit_card">Credit Card</option>
          </Form.Select>
        </Col>
        <Col md={3}>
          <Button variant="primary" onClick={downloadCSV}>
            Download Table CSV
          </Button>
        </Col>
      </Row>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Student</th>
            <th>Module</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Slip</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredPayments.map((p) => (
            <tr key={p._id}>
              <td>{p.studentName}</td>
              <td>{p.module?.title || "Unknown"}</td>
              <td>${p.amount}</td>
              <td>{p.method}</td>
              <td>
                <Badge bg={getStatusVariant(p.status)}>{p.status}</Badge>
              </td>
              <td>
                {p.method === "slip" && p.slipUpload ? (
                  <Button
                    size="sm"
                    onClick={() =>
                      downloadSlip(
                        `http://localhost:5005/${p.slipUpload}`,
                        `${p.studentName}_slip.pdf`
                      )
                    }
                  >
                    View / Download
                  </Button>
                ) : (
                  "-"
                )}
              </td>
              <td>
                {p.status === "submitted" && (
                  <>
                    <Button
                      size="sm"
                      variant="success"
                      className="me-1"
                      onClick={() => handleReview(p._id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleReview(p._id, "rejected")}
                    >
                      Reject
                    </Button>
                  </>
                )}
                {(p.status === "approved" || p.status === "rejected") && "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default FinancePayments;
*/


// src/Finance/components/FinancePayments.js
import React, { useEffect, useState } from "react";
import {jwtDecode} from "jwt-decode";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Table, Button, Badge, Alert, Form, Row, Col, Modal } from "react-bootstrap";
import { saveAs } from "file-saver";

const API_URL = "http://localhost:5005/api/payments";

const FinancePayments = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalSlipUrl, setModalSlipUrl] = useState("");
  const [modalStudentName, setModalStudentName] = useState("");

  // Get token and decode
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setError("You are not logged in.");
      return;
    }
    setToken(storedToken);

    try {
      const decoded = jwtDecode(storedToken);
      setUser(decoded);
    } catch (err) {
      console.error("Invalid token", err);
      setError("Invalid session. Please log in again.");
    }
  }, []);

  // Fetch all payments
  const fetchPayments = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/finance/all-payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      const allPayments = data.students.flatMap((s) =>
        (s.payments || []).map((p) => ({ ...p, studentName: s.student.fullName }))
      );
      setPayments(allPayments);
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch payments");
      setPayments([]);
    }
  };

  useEffect(() => {
    if (token) fetchPayments();
  }, [token]);

  // Apply filters
  useEffect(() => {
    let temp = [...payments];
    if (statusFilter !== "all") temp = temp.filter((p) => p.status === statusFilter);
    if (methodFilter !== "all") temp = temp.filter((p) => p.method === methodFilter);
    setFilteredPayments(temp);
  }, [payments, statusFilter, methodFilter]);

  const handleReview = async (paymentId, status) => {
    try {
      const res = await fetch(`${API_URL}/${paymentId}/review`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update payment status");

      toast.success(`Payment ${status}`);
      fetchPayments();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update payment status");
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "danger";
      case "submitted":
        return "warning";
      default:
        return "secondary";
    }
  };

  const downloadSlip = (url, filename) => {
    saveAs(url, filename);
  };

  const openSlipModal = (url, studentName) => {
    console.log("Opening slip modal with URL:", url);
    const fullUrl = `http://localhost:5005/${url}`;
    console.log("Full URL:", fullUrl);
    setModalSlipUrl(fullUrl);
    setModalStudentName(studentName);
    setShowModal(true);
  };

  const downloadCSV = () => {
    const headers = ["Student Name", "Module", "Amount", "Method", "Status"];
    const rows = filteredPayments.map((p) => [
      p.studentName,
      p.module?.title || "Unknown",
      p.amount,
      p.method,
      p.status,
    ]);
    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = "payments.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-vh-100" style={{ background: '#f8f9fa' }}>
      <ToastContainer />
      
      {/* Header Section */}
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-12">
            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
              <div className="card-body" 
                   style={{ 
                     background: 'rgba(255, 255, 255, 0.95)',
                     borderRadius: '15px'
                   }}>
                <div className="d-flex align-items-center">
                  <div className="bg-primary bg-opacity-10 rounded-3 p-3 me-3">
                    <i className="fas fa-credit-card fa-2x text-primary"></i>
                  </div>
                  <div>
                    <h3 className="mb-1 fw-bold text-dark">Payment Management Dashboard</h3>
                    <p className="mb-0 text-muted">Review and manage student payment submissions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-4 pb-4">
        {error && (
          <div className="alert alert-danger rounded-pill text-center mb-4" role="alert">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error}
          </div>
        )}

        {/* Filter Controls */}
        <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-3 mb-3 mb-md-0">
                <label className="form-label fw-semibold">
                  <i className="fas fa-filter me-2 text-success"></i>
                  Status Filter
                </label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-pill"
                >
                  <option value="all">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </Form.Select>
              </div>
              <div className="col-md-3 mb-3 mb-md-0">
                <label className="form-label fw-semibold">
                  <i className="fas fa-wallet me-2 text-primary"></i>
                  Payment Method
                </label>
                <Form.Select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="rounded-pill"
                >
                  <option value="all">All Methods</option>
                  <option value="slip">Bank Slip</option>
                  <option value="visa">Visa Card</option>
                  <option value="credit_card">Credit Card</option>
                </Form.Select>
              </div>
              <div className="col-md-3 mb-3 mb-md-0">
                <label className="form-label fw-semibold text-transparent">Export</label>
                <div>
                  <Button 
                    variant="success" 
                    onClick={downloadCSV}
                    className="rounded-pill px-4"
                    style={{ 
                      background: 'linear-gradient(45deg, #28a745, #20c997)',
                      border: 'none'
                    }}
                  >
                    <i className="fas fa-download me-2"></i>
                    Export CSV
                  </Button>
                </div>
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold text-transparent">Stats</label>
                <div className="d-flex">
                  <div className="badge bg-primary rounded-pill px-3 py-2 me-2">
                    <i className="fas fa-list me-1"></i>
                    Total: {filteredPayments.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payments Table */}
        <div className="card border-0 shadow-sm" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
          <div className="card-header bg-transparent border-0 pt-4 pb-0">
            <h5 className="mb-3 text-dark fw-bold">
              <i className="fas fa-table me-2 text-primary"></i>
              Payment Records
            </h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <Table hover className="modern-table mb-0">
                <thead>
                  <tr style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-user me-2 text-primary"></i>
                      Student
                    </th>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-book me-2 text-info"></i>
                      Module
                    </th>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-dollar-sign me-2 text-success"></i>
                      Amount
                    </th>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-credit-card me-2 text-warning"></i>
                      Method
                    </th>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-check-circle me-2 text-success"></i>
                      Status
                    </th>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-file-pdf me-2 text-danger"></i>
                      Receipt
                    </th>
                    <th className="border-0 py-3 text-dark">
                      <i className="fas fa-cog me-2 text-secondary"></i>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p, index) => (
                    <tr key={p._id} className="border-bottom">
                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          <div className="bg-primary bg-opacity-10 rounded-3 p-2 me-3">
                            <i className="fas fa-user text-primary"></i>
                          </div>
                          <span className="fw-semibold text-dark">{p.studentName}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="badge bg-info bg-opacity-10 text-info rounded-3 px-3 py-2">
                          {p.module?.title || "Unknown"}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="fw-bold text-success fs-6">Rs. {p.amount}</span>
                      </td>
                      <td className="py-3">
                        <span className={`badge rounded-3 px-3 py-2 ${
                          p.method === 'slip' ? 'bg-warning bg-opacity-10 text-warning' :
                          p.method === 'visa' ? 'bg-primary bg-opacity-10 text-primary' :
                          'bg-info bg-opacity-10 text-info'
                        }`}>
                          <i className={`fas ${
                            p.method === 'slip' ? 'fa-file-upload' :
                            p.method === 'visa' ? 'fa-credit-card' :
                            'fa-credit-card'
                          } me-1`}></i>
                          {p.method}
                        </span>
                      </td>
                      <td className="py-3">
                        <Badge 
                          bg={getStatusVariant(p.status)} 
                          className="rounded-3 px-3 py-2"
                        >
                          <i className={`fas ${
                            p.status === 'approved' ? 'fa-check' :
                            p.status === 'rejected' ? 'fa-times' :
                            'fa-clock'
                          } me-1`}></i>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3">
                        {p.method === "slip" && p.slipUpload ? (
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="rounded-3"
                            onClick={() => openSlipModal(p.slipUpload, p.studentName)}
                          >
                            <i className="fas fa-eye me-1"></i>
                            View
                          </Button>
                        ) : (
                          <span className="text-muted">
                            <i className="fas fa-minus"></i>
                          </span>
                        )}
                      </td>
                      <td className="py-3">
                        {p.status === "submitted" && (
                          <div className="d-flex gap-1">
                            <Button
                              size="sm"
                              variant="success"
                              className="rounded-3 px-3"
                              onClick={() => handleReview(p._id, "approved")}
                            >
                              <i className="fas fa-check me-1"></i>
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              className="rounded-3 px-3"
                              onClick={() => handleReview(p._id, "rejected")}
                            >
                              <i className="fas fa-times me-1"></i>
                              Reject
                            </Button>
                          </div>
                        )}
                        {(p.status === "approved" || p.status === "rejected") && (
                          <span className="text-muted">
                            <i className="fas fa-check-circle me-1"></i>
                            Processed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {filteredPayments.length === 0 && (
              <div className="text-center py-5">
                <div className="mb-3">
                  <i className="fas fa-credit-card fa-3x text-muted opacity-50"></i>
                </div>
                <h5 className="text-muted">No payments found</h5>
                <p className="text-muted">Try adjusting your filters or check back later.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slip Preview Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header 
          closeButton 
          className="border-0"
          style={{ background: 'rgba(255, 255, 255, 0.95)' }}
        >
          <Modal.Title className="text-dark">
            <i className="fas fa-file-pdf me-2 text-danger"></i>
            Payment Slip - {modalStudentName}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <iframe
            src={modalSlipUrl}
            title="Slip Preview"
            style={{ width: "100%", height: "500px", border: "none" }}
          />
        </Modal.Body>
        <Modal.Footer className="border-0" style={{ background: 'rgba(255, 255, 255, 0.95)' }}>
          <Button
            variant="outline-secondary"
            onClick={() => setShowModal(false)}
            className="rounded-3 px-4"
          >
            <i className="fas fa-times me-2"></i>
            Close
          </Button>
          <Button
            variant="success"
            onClick={() => downloadSlip(modalSlipUrl, `${modalStudentName}_slip.pdf`)}
            className="rounded-3 px-4"
          >
            <i className="fas fa-download me-2"></i>
            Download
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default FinancePayments;
