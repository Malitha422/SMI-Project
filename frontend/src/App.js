import React from "react";
import "./institute-theme.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import RegisterStudent from "./components/StudentRegister";

// Admin Pages
import AdminDashboard from "./Admin/pages/AdminDashboard";
import AdminStudents from "./Admin/pages/Students";
import AdminTeachers from "./Admin/pages/Teachers";
import AdminFinance from "./Admin/pages/FinanceManagement";
import AdminModules from "./Admin/pages/Modules";
import AdminEnquiries from "./Admin/pages/Enquiries";

// Finance Pages
import FinanceDashboard from "./Finance/FinanceDashboard";
import FinancePayments from "./Finance/FinancePayments";
import FinanceExpenses from "./Finance/FinanceExpenses";
import FinanceProfile from "./Finance/FinanceProfile";

// Owner Dashboard
import OwnerDashboard from "./Owner/OwnerDashboard";

// Teacher Pages
import TeachersDashboard from "./Teachers/pages/TeacherDashboard";
import TeacherEnrolledModules from "./Teachers/pages/EnrolledModules";
import TeacherAllModules from "./Teachers/pages/AllModules";
import TeacherProfile from "./Teachers/pages/Profile";

// Student Pages
import StudentDashboard from "./Student/StudentDashboard";
import StudentModules from "./Student/StudentModules";
import StudentAssignments from "./Student/StudentAssignments";
import StudentPayments from "./Student/StudentPayments";
import StudentEnquiries from "./Student/StudentEnquiries";
import StudentProfile from "./Student/StudentProfile";
import PaymentPage from "./Student/components/PaymentPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<RegisterStudent />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/students" element={<AdminStudents />} />
        <Route path="/admin/teachers" element={<AdminTeachers />} />
        <Route path="/admin/finance" element={<AdminFinance />} />
        <Route path="/admin/modules" element={<AdminModules />} />
        <Route path="/admin/enquiries" element={<AdminEnquiries />} />
        
        {/* Finance Routes */}
        <Route path="/finance" element={<FinanceDashboard />} />
        <Route path="/finance/payments" element={<FinancePayments />} />
        <Route path="/finance/expenses" element={<FinanceExpenses />} />
        <Route path="/finance/profile" element={<FinanceProfile />} />
        
        {/* Owner Route */}
        <Route path="/owner" element={<OwnerDashboard />} />
        
        {/* Teacher Routes */}
        <Route path="/teacher" element={<TeachersDashboard />} />
        <Route path="/teacher/enrolled-modules" element={<TeacherEnrolledModules />} />
        <Route path="/teacher/all-modules" element={<TeacherAllModules />} />
        <Route path="/teacher/profile" element={<TeacherProfile />} />
        
        {/* Student Routes */}
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/modules" element={<StudentModules />} />
        <Route path="/student/assignments" element={<StudentAssignments />} />
        <Route path="/student/payments" element={<StudentPayments />} />
        <Route path="/student/enquiries" element={<StudentEnquiries />} />
        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/payment/:paymentId" element={<PaymentPage />} />
      </Routes>
    </Router>
  );
}

export default App;
