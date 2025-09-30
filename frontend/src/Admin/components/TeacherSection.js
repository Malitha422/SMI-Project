import React, { useState, useEffect } from "react";

const countryCodes = [
  { code: "+1", country: "US", flag: "🇺🇸" },
  { code: "+44", country: "UK", flag: "🇬🇧" },
  { code: "+91", country: "IN", flag: "🇮🇳" },
  { code: "+94", country: "LK", flag: "🇱🇰" },
  { code: "+61", country: "AU", flag: "🇦🇺" },
  { code: "+81", country: "JP", flag: "🇯🇵" },
  { code: "+86", country: "CN", flag: "🇨🇳" },
  { code: "+33", country: "FR", flag: "🇫🇷" },
  { code: "+49", country: "DE", flag: "🇩🇪" },
  { code: "+39", country: "IT", flag: "🇮🇹" },
];

const departments = [
  "IT", "Computer Science", "Engineering", "Business Administration",
  "Arts & Literature", "Medicine", "Law", "Architecture", 
  "Mathematics", "Physics", "Chemistry", "Biology"
];

const generatePassword = (length = 8) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
  let pw = "";
  for (let i = 0; i < length; i++) {
    pw += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pw;
};

const TeacherSection = ({ token }) => {
  const [teachers, setTeachers] = useState([]);
  const [countryCode, setCountryCode] = useState("+94");
  const [teacherData, setTeacherData] = useState({
    email: "",
    fullName: "",
    department: "",
    year: "",
    dateOfBirth: "",
    contactNumber: "",
    address: "",
  });
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhoneNumber = (number) => /^[0-9]{7,15}$/.test(number);

  const validateForm = () => {
    const errors = {};

    if (!String(teacherData.fullName).trim()) {
      errors.fullName = "Full name is required";
    } else if (String(teacherData.fullName).trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters";
    }

    if (!String(teacherData.email).trim()) {
      errors.email = "Email is required";
    } else if (!validateEmail(teacherData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!String(teacherData.department).trim()) {
      errors.department = "Department is required";
    }

    if (!String(teacherData.year).trim()) {
      errors.year = "Year is required";
    }

    if (!String(teacherData.dateOfBirth).trim()) {
      errors.dateOfBirth = "Date of birth is required";
    } else {
      const birthDate = new Date(teacherData.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 21 || age > 70) {
        errors.dateOfBirth = "Age must be between 21 and 70 years";
      }
    }

    if (!String(teacherData.contactNumber).trim()) {
      errors.contactNumber = "Contact number is required";
    } else if (!validatePhoneNumber(teacherData.contactNumber)) {
      errors.contactNumber = "Please enter a valid phone number (7-15 digits)";
    }

    if (!String(teacherData.address).trim()) {
      errors.address = "Address is required";
    } else if (String(teacherData.address).trim().length < 10) {
      errors.address = "Address must be at least 10 characters";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
  // Fetch teachers from backend
  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5005/api/admin/teachers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setTeachers(data.teachers || []);
    } catch (error) {
      console.error("Error fetching teachers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTeacherData({ ...teacherData, [name]: value });
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: '' });
    }
  };

  const createTeacher = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    const autoPassword = generatePassword(10);
    setGeneratedPassword(autoPassword);

    try {
      const submitData = {
        ...teacherData,
        contactNumber: countryCode + teacherData.contactNumber,
        password: autoPassword
      };

      const res = await fetch("http://localhost:5005/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        setTeacherData({
          email: "",
          fullName: "",
          department: "",
          year: "",
          dateOfBirth: "",
          contactNumber: "",
          address: "",
        });
        setShowPassword(true);
        fetchTeachers();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create teacher");
      }
    } catch (error) {
      console.error("Error creating teacher:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (teacher) => {
    setEditingTeacher(teacher);
    setTeacherData({
      fullName: teacher.fullName,
      email: teacher.email,
      department: teacher.department,
      year: teacher.year,
      dateOfBirth: teacher.dateOfBirth?.slice(0, 10) || "",
      contactNumber: teacher.contactNumber?.replace(/^\+\d{1,3}/, "") || "",
      address: teacher.address,
    });
    setValidationErrors({});
  };

  const submitEdit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        ...teacherData,
        contactNumber: countryCode + teacherData.contactNumber
      };

      const res = await fetch(`http://localhost:5005/api/admin/teachers/${editingTeacher._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        setEditingTeacher(null);
        setValidationErrors({});
        fetchTeachers();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update teacher");
      }
    } catch (error) {
      console.error("Error updating teacher:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteTeacher = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5005/api/admin/teachers/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        fetchTeachers();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to delete teacher");
      }
    } catch (error) {
      console.error("Error deleting teacher:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="row mb-4">
        <div className="col-12">
          <h4 className="fw-bold text-primary mb-2">
            <i className="fas fa-chalkboard-teacher me-3"></i>Teacher Management
          </h4>
          <p className="text-muted">Manage teaching staff and their details</p>
        </div>
      </div>

      {/* Generated Password Alert */}
      {showPassword && generatedPassword && (
        <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
          <div className="d-flex align-items-center">
            <i className="fas fa-key fa-2x me-3 text-success"></i>
            <div>
              <h6 className="alert-heading mb-1">Teacher Created Successfully!</h6>
              <p className="mb-1">Generated Password: <strong className="text-dark bg-light px-2 py-1 rounded">{generatedPassword}</strong></p>
              <small className="text-muted">Please share this password with the teacher securely.</small>
            </div>
          </div>
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => {setShowPassword(false); setGeneratedPassword("");}}
          ></button>
        </div>
      )}

      {/* Add/Edit Form */}
      <div className="card shadow-lg border-0 mb-4" style={{ borderRadius: '20px' }}>
        <div className="card-header text-white border-0" 
             style={{
               background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
               borderRadius: '20px 20px 0 0'
             }}>
          <h5 className="mb-0 d-flex align-items-center">
            <i className="fas fa-user-plus me-2"></i>
            {editingTeacher ? "Edit Teacher" : "Add New Teacher"}
          </h5>
        </div>
        <div className="card-body p-4">
          <form onSubmit={(e) => {
              e.preventDefault();
              editingTeacher ? submitEdit() : createTeacher(e);
            }}>
            <div className="row g-4">
              {/* Full Name */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-user me-2 text-primary"></i>
                  Full Name
                  <span className="text-danger ms-1">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={teacherData.fullName}
                  onChange={handleChange}
                  className={`form-control rounded-pill border-2 ${validationErrors.fullName ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  placeholder="Enter full name"
                  disabled={loading}
                />
                {validationErrors.fullName && (
                  <div className="invalid-feedback">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.fullName}
                  </div>
                )}
              </div>

              {/* Email */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-envelope me-2 text-primary"></i>
                  Email Address
                  <span className="text-danger ms-1">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={teacherData.email}
                  onChange={handleChange}
                  className={`form-control rounded-pill border-2 ${validationErrors.email ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  placeholder="Enter email address"
                  disabled={loading}
                />
                {validationErrors.email && (
                  <div className="invalid-feedback">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.email}
                  </div>
                )}
              </div>

              {/* Department */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-building me-2 text-primary"></i>
                  Department
                  <span className="text-danger ms-1">*</span>
                </label>
                <select
                  name="department"
                  value={teacherData.department}
                  onChange={handleChange}
                  className={`form-select rounded-pill border-2 ${validationErrors.department ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  disabled={loading}
                >
                  <option value="">Select department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                {validationErrors.department && (
                  <div className="invalid-feedback">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.department}
                  </div>
                )}
              </div>

              {/* Year */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-calendar-alt me-2 text-primary"></i>
                  Teaching Year
                  <span className="text-danger ms-1">*</span>
                </label>
                <input
                  type="text"
                  name="year"
                  value={teacherData.year}
                  onChange={handleChange}
                  className={`form-control rounded-pill border-2 ${validationErrors.year ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  placeholder="e.g., 1st Year, 2nd Year"
                  disabled={loading}
                />
                {validationErrors.year && (
                  <div className="invalid-feedback">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.year}
                  </div>
                )}
              </div>

              {/* Date of Birth */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-calendar me-2 text-primary"></i>
                  Date of Birth
                  <span className="text-danger ms-1">*</span>
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={teacherData.dateOfBirth}
                  onChange={handleChange}
                  className={`form-control rounded-pill border-2 ${validationErrors.dateOfBirth ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  disabled={loading}
                />
                {validationErrors.dateOfBirth && (
                  <div className="invalid-feedback">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.dateOfBirth}
                  </div>
                )}
              </div>

              {/* Contact Number with Country Code */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-phone me-2 text-primary"></i>
                  Contact Number
                  <span className="text-danger ms-1">*</span>
                </label>
                <div className="input-group">
                  <select 
                    className="form-select border-2" 
                    value={countryCode} 
                    onChange={(e) => setCountryCode(e.target.value)}
                    style={{ maxWidth: '140px', borderRadius: '25px 0 0 25px', fontSize: '1.05rem' }}
                    disabled={loading}
                  >
                    {countryCodes.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.flag} {country.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    name="contactNumber"
                    value={teacherData.contactNumber}
                    onChange={handleChange}
                    className={`form-control border-2 ${validationErrors.contactNumber ? 'is-invalid' : ''}`}
                    style={{ padding: '12px 20px', fontSize: '1.05rem', borderRadius: '0 25px 25px 0' }}
                    placeholder="Enter phone number"
                    disabled={loading}
                  />
                </div>
                {validationErrors.contactNumber && (
                  <div className="invalid-feedback d-block">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.contactNumber}
                  </div>
                )}
              </div>

              {/* Address */}
              <div className="col-12">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-map-marker-alt me-2 text-primary"></i>
                  Address
                  <span className="text-danger ms-1">*</span>
                </label>
                <textarea
                  name="address"
                  value={teacherData.address}
                  onChange={handleChange}
                  className={`form-control border-2 ${validationErrors.address ? 'is-invalid' : ''}`}
                  style={{ borderRadius: '15px', padding: '12px 20px', fontSize: '1.05rem' }}
                  rows="3"
                  placeholder="Enter complete address"
                  disabled={loading}
                />
                {validationErrors.address && (
                  <div className="invalid-feedback">
                    <i className="fas fa-exclamation-circle me-1"></i>
                    {validationErrors.address}
                  </div>
                )}
              </div>
            </div>

            <div className="d-flex gap-3 mt-4">
              <button 
                type="submit"
                className="btn btn-primary rounded-pill px-4 py-2 fw-semibold"
                style={{ 
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  border: 'none',
                  fontSize: '1.05rem'
                }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    {editingTeacher ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  <>
                    <i className={`fas ${editingTeacher ? 'fa-save' : 'fa-plus'} me-2`}></i>
                    {editingTeacher ? "Save Changes" : "Add Teacher"}
                  </>
                )}
              </button>
              {editingTeacher && (
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold"
                  onClick={() => {
                    setEditingTeacher(null);
                    setValidationErrors({});
                    setTeacherData({
                      email: "",
                      fullName: "",
                      department: "",
                      year: "",
                      dateOfBirth: "",
                      contactNumber: "",
                      address: "",
                    });
                  }}
                  disabled={loading}
                >
                  <i className="fas fa-times me-2"></i>Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="card shadow-lg border-0" style={{ borderRadius: '20px' }}>
        <div className="card-header text-white border-0" 
             style={{
               background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
               borderRadius: '20px 20px 0 0'
             }}>
          <h5 className="mb-0 d-flex align-items-center">
            <i className="fas fa-table me-2"></i>
            Teachers List ({teachers.length})
          </h5>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading teachers...</p>
            </div>
          ) : teachers.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-chalkboard-teacher fa-3x text-muted mb-3"></i>
              <p className="text-muted mb-0">No teachers found. Add your first teacher!</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0">
                <thead className="table-dark">
                  <tr>
                    <th className="px-4 py-3">Teacher ID</th>
                    <th className="px-4 py-3">Full Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3 d-none d-lg-table-cell">Date of Birth</th>
                    <th className="px-4 py-3 d-none d-md-table-cell">Contact Number</th>
                    <th className="px-4 py-3 d-none d-xl-table-cell">Address</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t) => (
                    <tr key={t._id} className="align-middle">
                      <td className="px-4 py-3 fw-semibold text-primary">{t.generatedId}</td>
                      <td className="px-4 py-3">{t.fullName}</td>
                      <td className="px-4 py-3">{t.email}</td>
                      <td className="px-4 py-3">
                        <span className="badge bg-light text-dark rounded-pill px-3 py-2">{t.department}</span>
                      </td>
                      <td className="px-4 py-3">{t.year}</td>
                      <td className="px-4 py-3 d-none d-lg-table-cell">{t.dateOfBirth?.slice(0, 10)}</td>
                      <td className="px-4 py-3 d-none d-md-table-cell">{t.contactNumber}</td>
                      <td className="px-4 py-3 d-none d-xl-table-cell" style={{ maxWidth: '200px' }}>
                        <span className="text-truncate d-block" title={t.address}>{t.address}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="btn-group" role="group">
                          <button 
                            className="btn btn-sm btn-outline-primary rounded-pill me-2 px-3" 
                            onClick={() => startEdit(t)}
                            disabled={loading}
                          >
                            <i className="fas fa-edit me-1"></i>
                            <span className="d-none d-sm-inline">Edit</span>
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger rounded-pill px-3" 
                            onClick={() => deleteTeacher(t._id)}
                            disabled={loading}
                          >
                            <i className="fas fa-trash me-1"></i>
                            <span className="d-none d-sm-inline">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Custom CSS for enhanced styling */}
      <style jsx>{`
        .btn:hover {
          transform: translateY(-2px);
          transition: all 0.3s ease;
        }
        
        .card:hover {
          transform: translateY(-3px);
          transition: transform 0.3s ease;
        }
        
        .form-control:focus,
        .form-select:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
        }
        
        .table-responsive {
          border-radius: 0 0 20px 20px;
        }
        
        @media (max-width: 768px) {
          .table th,
          .table td {
            padding: 8px 12px !important;
            font-size: 0.9rem;
          }
          
          .btn-group .btn {
            padding: 4px 8px;
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
};

export default TeacherSection;
