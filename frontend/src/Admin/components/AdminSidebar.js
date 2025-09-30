import React, { useState } from "react";
import { FaTachometerAlt, FaUserGraduate, FaChalkboardTeacher, FaMoneyCheckAlt, FaBook, FaQuestionCircle, FaSignOutAlt, FaBars, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const sections = [
  { name: "Dashboard", icon: <FaTachometerAlt />, path: "/admin" },
  { name: "Students", icon: <FaUserGraduate />, path: "/admin/students" },
  { name: "Teachers", icon: <FaChalkboardTeacher />, path: "/admin/teachers" },
  { name: "Finance", icon: <FaMoneyCheckAlt />, path: "/admin/finance" },
  { name: "Modules", icon: <FaBook />, path: "/admin/modules" },
  { name: "Enquiries", icon: <FaQuestionCircle />, path: "/admin/enquiries" },
];

const AdminSidebar = ({ activeSection }) => {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleNavigation = (path) => {
    navigate(path);
    setIsCollapsed(true); // Close sidebar on mobile after navigation
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <>
      {/* Mobile overlay */}
      {!isCollapsed && (
        <div 
          className="d-lg-none position-fixed w-100 h-100" 
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={`sidebar shadow-lg position-fixed h-100 p-3 ${isCollapsed ? 'd-none' : 'd-block'} d-lg-block`}
        style={{
          width: "280px",
          zIndex: 1050,
          borderRadius: "0 20px 20px 0",
          background: "linear-gradient(180deg, #6a11cb, #2575fc)",
          color: "#fff",
          transition: 'all 0.3s ease'
        }}
      >
        {/* Mobile close button */}
        <div className="d-lg-none text-end mb-3">
          <button 
            className="btn btn-link text-white p-0"
            onClick={toggleSidebar}
            style={{ fontSize: '1.5rem' }}
          >
            <FaTimes />
          </button>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="fw-bold fs-4">Admin Panel</div>
        </div>

        <ul className="list-unstyled">
          {sections.map((section) => (
            <li
              key={section.name}
              className={`d-flex align-items-center gap-3 py-2 px-3 rounded mb-2 cursor-pointer ${
                activeSection === section.name ? "active-section" : "hover-section"
              }`}
              onClick={() => handleNavigation(section.path)}
            >
              <span className="fs-5 icon">{section.icon}</span>
              <span className="fw-medium">{section.name}</span>
            </li>
          ))}
        </ul>

        {/* Logout Button */}
        <div className="mt-auto pt-4">
          <div 
            className="d-flex align-items-center gap-3 py-2 px-3 rounded cursor-pointer logout-section"
            onClick={logout}
          >
            <span className="fs-5"><FaSignOutAlt /></span>
            <span className="fw-medium">Logout</span>
          </div>
        </div>

        {/* Sidebar CSS */}
        <style jsx>{`
          .hover-section:hover {
            background: rgba(255, 255, 255, 0.15);
            transform: translateX(5px);
            transition: all 0.25s ease;
          }

          .active-section {
            background: rgba(255, 255, 255, 0.25);
            box-shadow: 0 0 12px rgba(255, 255, 255, 0.5);
            border-left: 4px solid #fff;
          }

          .logout-section:hover {
            background: rgba(231, 76, 60, 0.3);
            transform: translateX(5px);
            transition: all 0.25s ease;
          }

          .cursor-pointer {
            cursor: pointer;
          }

          /* Icon animation on hover */
          .icon {
            transition: transform 0.3s ease, color 0.3s ease;
          }

          .hover-section:hover .icon,
          .active-section .icon {
            transform: scale(1.2);
            color: #fffa;
          }
        `}</style>
      </aside>

      {/* Mobile menu button */}
      <button 
        className={`btn btn-primary position-fixed d-lg-none ${isCollapsed ? 'd-block' : 'd-none'}`}
        style={{ top: '20px', left: '20px', zIndex: 1060 }}
        onClick={toggleSidebar}
      >
        <FaBars />
      </button>
    </>
  );
};

export default AdminSidebar;
