import React from "react";

const TopNav = ({ title, user, time }) => (
  <nav className="top-nav">
    <span className="fw-bold fs-4">{title}{user ? `, ${user}` : ""}</span>
    <span className="datetime">{time}</span>
  </nav>
);

export default TopNav;
