import React, { useState } from "react";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";

const DashboardLayout = ({
  sidebarTitle,
  menu,
  user,
  children,
  initialTab = null,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab || menu[0]?.key);
  const time = new Date().toLocaleString();

  return (
    <div className="dashboard-layout">
      <Sidebar
        title={sidebarTitle}
        menu={menu}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={onLogout}
      />
      <main className="main-content">
        <TopNav title={sidebarTitle} user={user} time={time} />
        <section className="content p-4">
          {children(activeTab, setActiveTab)}
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;
