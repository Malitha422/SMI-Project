// src/Finance/pages/FinanceExpenses.js
import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Table,
  Button,
  Badge,
  Alert,
  Form,
  Row,
  Col,
  Modal,
  Card,
} from "react-bootstrap";

const API_URL = "http://localhost:5005/api/expenses";

const FinanceExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    category: "",
    date: "",
  });

  // Load token + decode
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setError("You are not logged in.");
      return;
    }
    setToken(storedToken);

    try {
      const decoded = jwtDecode(storedToken);
      console.log("Decoded JWT:", decoded);
      setUser(decoded);
    } catch (err) {
      console.error("Invalid token", err);
      setError("Invalid session. Please log in again.");
    }
  }, []);

  // Fetch expenses
  const fetchExpenses = async () => {
    if (!token || !user) return;
    try {
      const res = await fetch(`${API_URL}?financeId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setExpenses(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch expenses");
    }
  };

  useEffect(() => {
    if (token && user) fetchExpenses();
  }, [token, user]);

  // Handle form input
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Add or update expense
  const handleSave = async () => {
    try {
      const financeId = user?.id; // 🔑 take financeId from JWT
      const payload = { ...formData, financeId };

      const method = editingExpense ? "PUT" : "POST";
      const url = editingExpense
        ? `${API_URL}/${editingExpense._id}`
        : API_URL;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save expense");

      toast.success(
        editingExpense ? "Expense updated successfully" : "Expense added successfully"
      );
      setShowModal(false);
      setEditingExpense(null);
      setFormData({
        title: "",
        description: "",
        amount: "",
        category: "",
        date: "",
      });
      fetchExpenses();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to save expense");
    }
  };

  // Edit expense
  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      date: expense.date ? expense.date.substring(0, 10) : "",
    });
    setShowModal(true);
  };

  // Delete expense
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete expense");
      toast.success("Expense deleted successfully");
      fetchExpenses();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to delete expense");
    }
  };

  return (
    <div className="container mt-4">
      <ToastContainer />
      <h3 className="mb-4 text-secondary">Finance Expenses</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Summary Card */}
      <Card className="mb-4 shadow-sm">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <div>
            <h5>Total Expenses</h5>
            <h3 className="text-danger">
              Rs.{" "}
              {expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0)}
            </h3>
          </div>
          <Button onClick={() => setShowModal(true)}>+ Add Expense</Button>
        </Card.Body>
      </Card>

      {/* Table */}
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Category</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e._id}>
              <td>{e.title}</td>
              <td>{e.description || "-"}</td>
              <td>
                <Badge bg="danger">Rs. {e.amount}</Badge>
              </td>
              <td>{e.category}</td>
              <td>{new Date(e.date).toLocaleDateString()}</td>
              <td>
                <Button
                  size="sm"
                  variant="warning"
                  className="me-2"
                  onClick={() => handleEdit(e)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(e._id)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingExpense ? "Edit Expense" : "Add Expense"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter expense title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter description"
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Amount</Form.Label>
                  <Form.Control
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Control
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="Enter category"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowModal(false);
              setEditingExpense(null);
              setFormData({
                title: "",
                description: "",
                amount: "",
                category: "",
                date: "",
              });
            }}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editingExpense ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default FinanceExpenses;
