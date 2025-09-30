import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Form, Button, Spinner, Card, Row, Col, Alert } from "react-bootstrap";
import {jwtDecode} from "jwt-decode";

const API_URL = "http://localhost:5005/api/payments";

const PaymentPage = () => {
  const { paymentId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState("");
  const [studentId, setStudentId] = useState("");
  const [formData, setFormData] = useState({
    transactionId: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    slip: null,
  });

  // Decode student ID from JWT
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setStudentId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error("Invalid token:", err);
    }
  }, [token]);

  // Fetch payment
  const fetchPayment = async () => {
    try {
      const res = await fetch(`${API_URL}/student/payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch payments");
      const data = await res.json();
      const p = data.payments.find((p) => p._id === paymentId);
      if (!p) return setPayment(null);
      setPayment(p);
      setMethod(p.method || "");
      setFormData({
        transactionId: p.transactionId || "",
        cardNumber: "",
        expiry: "",
        cvv: "",
        slip: null,
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch payment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paymentId) fetchPayment();
  }, [paymentId]);

  const handleChange = (e) => {
    if (e.target.name === "slip") {
      setFormData({ ...formData, slip: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleMethodChange = (e) => {
    setMethod(e.target.value);
  };

  // Submit payment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!method) return toast.error("Please select a payment method");

    if ((method === "visa" || method === "credit_card") &&
        (!formData.cardNumber || !formData.expiry || !formData.cvv || !formData.transactionId)) {
      return toast.error("Please fill all card details and transaction ID");
    }

    if (method === "slip" && !formData.slip) {
      return toast.error("Please upload a slip");
    }

    const payload = new FormData();
    payload.append("method", method);
    if (method === "visa" || method === "credit_card") {
      payload.append("transactionId", formData.transactionId);
    }
    if (formData.slip) payload.append("slip", formData.slip);

    try {
      const res = await fetch(`${API_URL}/${paymentId}/submit`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      if (!res.ok) throw new Error("Payment submission failed");

      toast.success("Payment submitted! Awaiting finance approval.");
      navigate("/student"); // Back to student dashboard
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Payment submission failed");
    }
  };

  if (loading) return <div className="text-center my-5"><Spinner animation="border" variant="primary" /></div>;
  if (!payment) return <Alert variant="danger">Payment not found</Alert>;

  return (
    <div className="container mt-5">
      <ToastContainer />
      <Card className="shadow-sm">
        <Card.Header className="bg-primary text-white">
          <h4>Pay for {payment.module?.title}</h4>
        </Card.Header>
        <Card.Body>
          <p><strong>Amount:</strong> ${payment.amount}</p>
          <p><strong>Status:</strong> <span className={`text-${payment.status === "approved" ? "success" : payment.status === "rejected" ? "danger" : "warning"}`}>{payment.status}</span></p>
          <p><strong>Student ID:</strong> {studentId}</p>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Payment Method</Form.Label>
              <Form.Select value={method} onChange={handleMethodChange} required>
                <option value="">Select Method</option>
                <option value="visa">Visa</option>
                <option value="credit_card">Credit Card</option>
                <option value="slip">Upload Slip</option>
              </Form.Select>
            </Form.Group>

            {(method === "visa" || method === "credit_card") && (
              <>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Card Number</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="XXXX XXXX XXXX XXXX"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Expiry</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="MM/YY"
                        name="expiry"
                        value={formData.expiry}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>CVV</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="XXX"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Label>Transaction ID</Form.Label>
                  <Form.Control
                    type="text"
                    name="transactionId"
                    value={formData.transactionId}
                    onChange={handleChange}
                    placeholder="Enter transaction ID"
                    required
                  />
                </Form.Group>
              </>
            )}

            {method === "slip" && (
              <>
                <Card className="mb-3 p-3 bg-light">
                  <h6>Bank Account Details</h6>
                  <ul>
                    <li>Bank A: 123-456-789</li>
                    <li>Bank B: 987-654-321</li>
                    <li>Bank C: 555-666-777</li>
                  </ul>
                  <Form.Group className="mb-3">
                    <Form.Label>Upload Slip</Form.Label>
                    <Form.Control
                      type="file"
                      name="slip"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Card>
              </>
            )}

            <Button type="submit" variant="success" className="mt-2 w-100">
              Submit Payment
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default PaymentPage;
