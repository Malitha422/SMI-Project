// src/Finance/components/FinanceProfile.js
import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Card, Button, Form, Alert, Spinner } from "react-bootstrap";

const API_URL = "http://localhost:5005/api/finance";

const FinanceProfile = () => {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Decode token & set user
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setError("You are not logged in.");
      setLoading(false);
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

  // Fetch finance profile
  const fetchProfile = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();

      setProfile(data.finance || {});
      setForm(data.finance || {});
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch profile");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchProfile();
  }, [token]);

  // Update profile
  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to update profile");

      const data = await res.json();
      setProfile(data.finance);
      setEditMode(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Change password
  const handlePasswordChange = async () => {
    try {
      const res = await fetch(`${API_URL}/profile/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(passwordForm),
      });

      if (!res.ok) throw new Error("Failed to change password");

      const data = await res.json();
      toast.success(data.message);
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setShowPasswordForm(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger" className="mt-4">{error}</Alert>;
  }

  if (!profile) {
    return <Alert variant="warning" className="mt-4">Profile not found</Alert>;
  }

  return (
    <div className="container mt-4">
      <ToastContainer />
      <Card className="shadow p-4">
        <h3 className="mb-4 text-secondary">Finance Manager Profile</h3>

        <p><strong>Generated ID:</strong> {profile.generatedId}</p>
        <p><strong>Email:</strong> {profile.email}</p>

        {editMode ? (
          <>
            <Form.Group className="mb-2">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                value={form.fullName || ""}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Contact Number</Form.Label>
              <Form.Control
                value={form.contactNumber || ""}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Address</Form.Label>
              <Form.Control
                value={form.address || ""}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Form.Group>

            <Button variant="success" onClick={handleUpdate}>
              Save
            </Button>
            <Button
              variant="secondary"
              className="ms-2"
              onClick={() => setEditMode(false)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            <p><strong>Full Name:</strong> {profile.fullName}</p>
            <p><strong>Contact:</strong> {profile.contactNumber}</p>
            <p><strong>Address:</strong> {profile.address}</p>
            <Button variant="primary" onClick={() => setEditMode(true)}>
              Edit Profile
            </Button>
          </>
        )}

        <hr />

        {showPasswordForm ? (
          <>
            <h5>Change Password</h5>
            <Form.Control
              type="password"
              placeholder="Current Password"
              className="mb-2"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
              }
            />
            <Form.Control
              type="password"
              placeholder="New Password"
              className="mb-2"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, newPassword: e.target.value })
              }
            />
            <Button variant="success" onClick={handlePasswordChange}>
              Update Password
            </Button>
            <Button
              variant="secondary"
              className="ms-2"
              onClick={() => setShowPasswordForm(false)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="warning" onClick={() => setShowPasswordForm(true)}>
            Change Password
          </Button>
        )}
      </Card>
    </div>
  );
};

export default FinanceProfile;
