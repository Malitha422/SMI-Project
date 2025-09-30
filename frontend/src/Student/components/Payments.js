import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Spinner, Button, Card, Row, Col, Badge } from "react-bootstrap";
import {jwtDecode} from "jwt-decode";

const API_URL = "http://localhost:5005/api/payments";

const Payments = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [studentId, setStudentId] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Decode JWT for studentId
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setStudentId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  // Fetch payments
  const fetchPayments = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/student/payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch payments");
      const data = await res.json();
      setPayments(data.payments || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) fetchPayments();
  }, [studentId]);

  const getStatusVariant = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "danger";
      default:
        return "warning";
    }
  };

  // Separate payments into pending and history
  const pendingPayments = payments.filter((p) => p.status === "pending");
  const paymentHistory = payments.filter((p) => p.status !== "pending");

  return (
    <div className="container mt-4">
      <ToastContainer />
      <h3 className="mb-4 text-secondary">My Payments</h3>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          {/* Pending Payments */}
          <h4 className="mb-3">Pending Payments</h4>
          {pendingPayments.length ? (
            <Row>
              {pendingPayments.map((p) => (
                <Col key={p._id} md={4} className="mb-3">
                  <Card className="shadow-sm h-100">
                    <Card.Body>
                      <Card.Title>{p.module?.title}</Card.Title>
                      <Card.Text>
                        <strong>Amount:</strong> Rs.{p.amount} <br />
                        <strong>Method:</strong> {p.method || "Not selected"} <br />
                        <strong>Status:</strong>{" "}
                        <Badge bg={getStatusVariant(p.status)}>{p.status}</Badge>
                      </Card.Text>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => navigate(`/payment/${p._id}`)}
                      >
                        Pay Now
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <p className="text-muted mb-5">No pending payments</p>
          )}

          {/* Payment History */}
          <h4 className="mb-3 mt-5">Payment History</h4>
          {paymentHistory.length ? (
            <Row>
              {paymentHistory.map((p) => (
                <Col key={p._id} md={4} className="mb-3">
                  <Card className="shadow-sm h-100">
                    <Card.Body>
                      <Card.Title>{p.module?.title}</Card.Title>
                      <Card.Text>
                        <strong>Amount:</strong> ${p.amount} <br />
                        <strong>Method:</strong> {p.method || "Not selected"} <br />
                        <strong>Status:</strong>{" "}
                        <Badge bg={getStatusVariant(p.status)}>{p.status}</Badge>
                      </Card.Text>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <p className="text-muted">No payment history</p>
          )}
        </>
      )}
    </div>
  );
};

export default Payments;
