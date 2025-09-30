import React, { useState } from "react";
import { changePassword } from "../api/auth";

const ChangePassword = () => {
  const [form, setForm] = useState({ oldPassword: "", newPassword: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await changePassword(form);
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Error changing password");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="password" name="oldPassword" placeholder="Old Password" onChange={handleChange} required />
      <input type="password" name="newPassword" placeholder="New Password" onChange={handleChange} required />
      <button type="submit">Change Password</button>
    </form>
  );
};

export default ChangePassword;
