import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import {jwtDecode} from "jwt-decode";

const API_URL = "http://localhost:5005/api/student";

const Profile = () => {
  const [profile, setProfile] = useState({});
  const [edit, setEdit] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const token = localStorage.getItem("token");
  const [studentId, setStudentId] = useState(null);

  // Decode student ID from token
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setStudentId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error("Invalid token:", err);
    }
  }, [token]);

  // Fetch profile details
  useEffect(() => {
    if (!token || !studentId) return;

    setLoading(true);
    axios
      .get(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setProfile(res.data);
        setEdit(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch profile");
        setLoading(false);
      });
  }, [token, studentId]);

  const handleSave = () => {
    axios
      .put(`${API_URL}/profile`, edit, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        setProfile(edit);
        toast.success("Profile updated successfully!");
        setShowModal(false);
      })
      .catch((err) => {
        console.error(err);
        toast.error(err.response?.data?.message || "Update failed");
      });
  };

  return (
    <div className="container mt-4">
      <ToastContainer />
      <h3 className="mb-4 text-secondary">My Profile</h3>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <div className="card shadow-sm p-4" style={{ borderRadius: "15px", background: "#f8f9fa" }}>
          <p><strong>Full Name:</strong> {profile.fullName || "-"}</p>
          <p><strong>Email:</strong> {profile.email || "-"}</p>
          <p><strong>Contact Number:</strong> {profile.contactNumber || "-"}</p>
          <p><strong>Location:</strong> {profile.address || "-"}</p>
          <p><strong>Date of Birth:</strong> {profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : "-"}</p>
          <p><strong>Father Name:</strong> {profile.fatherName || "-"}</p>
          <p><strong>Mother Name:</strong> {profile.motherName || "-"}</p>
          <p><strong>Blood Group:</strong> {profile.bloodGroup || "-"}</p>
          <p><strong>Previous Qualification:</strong> {profile.previousQualification || "-"}</p>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            Edit Profile
          </Button>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Full Name</Form.Label>
              <Form.Control type="text" value={edit.fullName || ""} onChange={(e) => setEdit({ ...edit, fullName: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" value={profile.email || ""} disabled />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Contact Number</Form.Label>
              <Form.Control type="text" value={edit.contactNumber || ""} onChange={(e) => setEdit({ ...edit, contactNumber: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Address</Form.Label>
              <Form.Control type="text" value={edit.address || ""} onChange={(e) => setEdit({ ...edit, address: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Date of Birth</Form.Label>
              <Form.Control type="date" value={edit.dateOfBirth ? new Date(edit.dateOfBirth).toISOString().substr(0, 10) : ""} onChange={(e) => setEdit({ ...edit, dateOfBirth: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Father Name</Form.Label>
              <Form.Control type="text" value={edit.fatherName || ""} onChange={(e) => setEdit({ ...edit, fatherName: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Mother Name</Form.Label>
              <Form.Control type="text" value={edit.motherName || ""} onChange={(e) => setEdit({ ...edit, motherName: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Blood Group</Form.Label>
              <Form.Control type="text" value={edit.bloodGroup || ""} onChange={(e) => setEdit({ ...edit, bloodGroup: e.target.value })} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Previous Qualification</Form.Label>
              <Form.Control type="text" value={edit.previousQualification || ""} onChange={(e) => setEdit({ ...edit, previousQualification: e.target.value })} />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>Save Changes</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Profile;
