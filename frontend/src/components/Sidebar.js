import React from "react";

const Sidebar = ({ title, menu, activeTab, setActiveTab, onLogout }) => (
  <aside className="sidebar">
    <div className="sidebar-header">{title}</div>
    <ul className="menu">
      {menu.map((item) => (
        <li
          key={item.key}
          className={activeTab === item.key ? "active" : ""}
          onClick={() => setActiveTab(item.key)}
        >
          {item.icon && <span className="me-2">{item.icon}</span>}
          {item.label}
        </li>
      ))}
    </ul>
    {onLogout && <div className="logout-btn" onClick={onLogout}>Logout</div>}
  </aside>
);

export default Sidebar;
