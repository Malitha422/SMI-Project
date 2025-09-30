// src/pages/TeacherProfile.js
import React, { useState, useEffect } from "react";
import {jwtDecode} from "jwt-decode";

const TeacherProfile = () => {
  const token = localStorage.getItem("token");
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "" });

  // Decode token to get teacher ID
  const [teacherId, setTeacherId] = useState(null);
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.role === "teacher") setTeacherId(decoded.id);
      } catch (err) {
        console.error("Invalid token", err);
      }
    }
  }, [token]);

  // Fetch profile
  const fetchProfile = async () => {
    if (!teacherId) return;
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5005/api/teacher/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch profile");
      const data = await res.json();
      setTeacher(data.teacher || null);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teacherId) fetchProfile();
  }, [teacherId]);

  // Handle profile update
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5005/api/teacher/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(teacher),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");
      alert("Profile updated successfully");
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  // Handle password change
  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5005/api/teacher/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(passwordData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Password change failed");
      alert("Password updated successfully");
      setPasswordData({ currentPassword: "", newPassword: "" });
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  // Handle account deletion
  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
    try {
      const res = await fetch(`http://localhost:5005/api/teacher/profile`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Deletion failed");
      alert("Account deleted successfully");
      localStorage.removeItem("token");
      window.location.href = "/login";
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };



  if (!teacher) return <p className="text-center text-danger">Teacher profile not found.</p>;

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Teacher Profile</h3>

      {/* Profile Info */}
      {!editMode ? (
        <div className="card p-3 mb-4 shadow-sm">
          <p><strong>Full Name:</strong> {teacher.fullName}</p>
          <p><strong>Email:</strong> {teacher.email}</p>
          <p><strong>Teacher ID:</strong> {teacher.generatedId}</p>
          <p><strong>Department:</strong> {teacher.department}</p>
          <p><strong>Year:</strong> {teacher.year}</p>
          <p><strong>Contact Number:</strong> {teacher.contactNumber}</p>
          <p><strong>Address:</strong> {teacher.address}</p>
          <p><strong>Date of Birth:</strong> {new Date(teacher.dateOfBirth).toLocaleDateString()}</p>

          <button className="btn btn-primary me-2" onClick={() => setEditMode(true)}>
            Edit Profile
          </button>
          <button className="btn btn-danger" onClick={handleDeleteAccount}>
            Delete Account
          </button>
        </div>
      ) : (
        <form className="card p-3 mb-4 shadow-sm" onSubmit={handleUpdate}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={teacher.fullName}
              onChange={(e) => setTeacher({ ...teacher, fullName: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Contact Number</label>
            <input
              type="text"
              className="form-control"
              value={teacher.contactNumber}
              onChange={(e) => setTeacher({ ...teacher, contactNumber: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Address</label>
            <input
              type="text"
              className="form-control"
              value={teacher.address}
              onChange={(e) => setTeacher({ ...teacher, address: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-success me-2">
            Save Changes
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setEditMode(false)}>
            Cancel
          </button>
        </form>
      )}

      {/* Change Password */}
      <form className="card p-3 shadow-sm" onSubmit={handleChangePassword}>
        <h5>Change Password</h5>
        <div className="mb-3">
          <label className="form-label">Current Password</label>
          <input
            type="password"
            className="form-control"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">New Password</label>
          <input
            type="password"
            className="form-control"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            required
          />
        </div>
        <button type="submit" className="btn btn-warning">
          Update Password
        </button>
      </form>
    </div>
  );
};

export default TeacherProfile;
