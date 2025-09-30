import React from "react";
import { NavLink } from "react-router-dom";
import { Book, Calendar, Clipboard, DollarSign, User, Home, Award, LogOut } from "lucide-react";

const Sidebar = () => {
  return (
    <div className="sidebar bg-dark text-white p-3 vh-100">
      <h4 className="mb-4">Student Portal</h4>
      <nav className="nav flex-column">
        <NavLink to="/dashboard" className="nav-link text-white"><Home size={18}/> Dashboard</NavLink>
        <NavLink to="/modules" className="nav-link text-white"><Book size={18}/> Modules</NavLink>
        <NavLink to="/schedules" className="nav-link text-white"><Calendar size={18}/> Schedules</NavLink>
        <NavLink to="/assignments" className="nav-link text-white"><Clipboard size={18}/> Assignments</NavLink>
        <NavLink to="/grades" className="nav-link text-white"><Award size={18}/> Grades</NavLink>
        <NavLink to="/payments" className="nav-link text-white"><DollarSign size={18}/> Payments</NavLink>
        <NavLink to="/profile" className="nav-link text-white"><User size={18}/> Profile</NavLink>
        <a href="/logout" className="nav-link text-white"><LogOut size={18}/> Logout</a>
      </nav>
    </div>
  );
};

export default Sidebar;
