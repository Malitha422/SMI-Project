import React, { useState, useEffect } from "react";

// Utility to generate a random password
const generatePassword = (length = 10) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
  let pw = "";
  for (let i = 0; i < length; i++) {
    pw += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pw;
};

// Country codes with flags for phone number validation
const countryCodes = [
  { code: '+94', country: 'Sri Lanka', flag: '🇱🇰' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+1', country: 'USA/Canada', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾' }
];

// Finance departments
const financeDepartments = [
  'Finance Management',
  'Accounting',
  'Budgeting & Planning',
  'Audit',
  'Payroll',
  'Student Finance',
  'Procurement',
  'Treasury'
];

const FinanceSection = ({ token }) => {
  const [officers, setOfficers] = useState([]);
  const [financeData, setFinanceData] = useState({
    email: "",
    fullName: "",
    department: "",
    year: "",
    dateOfBirth: "",
    contactNumber: "",
    address: "",
  });
  const [editingOfficer, setEditingOfficer] = useState(null);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [countryCode, setCountryCode] = useState('+94');

  // Validation helpers
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
  const validatePhoneNumber = (phone) => /^\d{7,15}$/.test(phone || "");
  const validateAge = (dateOfBirth) => {
    if (!dateOfBirth) return false;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age >= 21 && age <= 65;
  };

  // Safer validation
  const validateForm = () => {
    const errors = {};
    const fullName = String(financeData.fullName || "");
    const email = String(financeData.email || "");
    const department = String(financeData.department || "");
    const year = String(financeData.year || "");
    const contactNumber = String(financeData.contactNumber || "");
    const address = String(financeData.address || "");

    if (!fullName.trim()) errors.fullName = "Full name is required";
    else if (fullName.trim().length < 2) errors.fullName = "Full name must be at least 2 characters";

    if (!email.trim()) errors.email = "Email is required";
    else if (!validateEmail(email)) errors.email = "Please enter a valid email address";

    if (!department.trim()) errors.department = "Department is required";
    if (!year.trim()) errors.year = "Year/Level is required";

    if (!financeData.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    else if (!validateAge(financeData.dateOfBirth)) errors.dateOfBirth = "Age must be between 21 and 65 years";

    if (!contactNumber.trim()) errors.contactNumber = "Contact number is required";
    else if (!validatePhoneNumber(contactNumber)) errors.contactNumber = "Phone number must be 7-15 digits";

    if (!address.trim()) errors.address = "Address is required";
    else if (address.trim().length < 10) errors.address = "Address must be at least 10 characters";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
  // Fetch all finance officers
  const fetchFinance = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5005/api/admin/finance-officers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setOfficers(data.officers || []);
    } catch (error) {
      console.error("Error fetching finance officers:", error);
      alert("Failed to fetch finance officers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFinance(); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFinanceData({ ...financeData, [name]: value });
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  // Create finance officer
  const createFinance = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const autoPassword = generatePassword();
      setGeneratedPassword(autoPassword);
      setShowPassword(true);

      // Combine country code with phone number
      const fullContactNumber = countryCode + financeData.contactNumber;

      const res = await fetch("http://localhost:5005/api/admin/finance-officers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ 
          ...financeData, 
          contactNumber: fullContactNumber,
          password: autoPassword 
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to create officer");
        return;
      }

      setFinanceData({
        email: "",
        fullName: "",
        department: "",
        year: "",
        dateOfBirth: "",
        contactNumber: "",
        address: "",
      });
      setEditingOfficer(null);
      setValidationErrors({});
      fetchFinance();
    } catch (error) {
      console.error("Error creating finance officer:", error);
      alert("Failed to create finance officer");
    } finally {
      setLoading(false);
    }
  };

  // Start editing officer
  const startEdit = (officer) => {
    setEditingOfficer(officer);
    setValidationErrors({});
    
    // Extract country code and phone number
    let contactNumber = officer.contactNumber || "";
    let selectedCountryCode = "+94";
    
    for (const country of countryCodes) {
      if (contactNumber.startsWith(country.code)) {
        selectedCountryCode = country.code;
        contactNumber = contactNumber.substring(country.code.length);
        break;
      }
    }
    
    setCountryCode(selectedCountryCode);
    setFinanceData({
      fullName: officer.fullName,
      email: officer.email,
      department: officer.department,
      year: officer.year,
      dateOfBirth: officer.dateOfBirth?.slice(0, 10) || "",
      contactNumber: contactNumber,
      address: officer.address,
    });
  };

  // Submit edit
  const submitEdit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      // Combine country code with phone number
      const fullContactNumber = countryCode + financeData.contactNumber;

      const res = await fetch(`http://localhost:5005/api/admin/finance-officers/${editingOfficer._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...financeData,
          contactNumber: fullContactNumber
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to update officer");
        return;
      }

      setEditingOfficer(null);
      setValidationErrors({});
      setFinanceData({
        email: "",
        fullName: "",
        department: "",
        year: "",
        dateOfBirth: "",
        contactNumber: "",
        address: "",
      });
      fetchFinance();
    } catch (error) {
      console.error("Error updating finance officer:", error);
      alert("Failed to update finance officer");
    } finally {
      setLoading(false);
    }
  };

  // Delete officer
  const deleteOfficer = async (id) => {
    if (!window.confirm("Are you sure you want to delete this finance officer?")) return;
    
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5005/api/admin/finance-officers/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to delete officer");
        return;
      }
      fetchFinance();
    } catch (error) {
      console.error("Error deleting finance officer:", error);
      alert("Failed to delete finance officer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="row mb-4">
        <div className="col-12">
          <h4 className="fw-bold text-primary mb-2">
            <i className="fas fa-calculator me-3"></i>Finance Officers Management
          </h4>
          <p className="text-muted">Manage finance staff and their administrative details</p>
        </div>
      </div>

      {/* Generated Password Alert */}
      {showPassword && generatedPassword && (
        <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
          <div className="d-flex align-items-center">
            <i className="fas fa-key fa-2x me-3 text-success"></i>
            <div>
              <h6 className="alert-heading mb-1">Finance Officer Created Successfully!</h6>
              <p className="mb-1">Generated Password: <strong className="text-dark bg-light px-2 py-1 rounded">{generatedPassword}</strong></p>
              <small className="text-muted">Please share this password with the finance officer securely.</small>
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
            {editingOfficer ? "Edit Finance Officer" : "Add New Finance Officer"}
          </h5>
        </div>
        <div className="card-body p-4">
          <form onSubmit={(e) => {
              e.preventDefault();
              editingOfficer ? submitEdit() : createFinance(e);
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
                  value={financeData.fullName}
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
                  value={financeData.email}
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
                  Finance Department
                  <span className="text-danger ms-1">*</span>
                </label>
                <select
                  name="department"
                  value={financeData.department}
                  onChange={handleChange}
                  className={`form-select rounded-pill border-2 ${validationErrors.department ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  disabled={loading}
                >
                  <option value="">Select finance department</option>
                  {financeDepartments.map((dept) => (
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

              {/* Year/Level */}
              <div className="col-md-6">
                <label className="form-label fw-semibold text-dark d-flex align-items-center">
                  <i className="fas fa-layer-group me-2 text-primary"></i>
                  Experience Level
                  <span className="text-danger ms-1">*</span>
                </label>
                <input
                  type="text"
                  name="year"
                  value={financeData.year}
                  onChange={handleChange}
                  className={`form-control rounded-pill border-2 ${validationErrors.year ? 'is-invalid' : ''}`}
                  style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                  placeholder="e.g., Senior, Junior, Manager"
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
                  value={financeData.dateOfBirth}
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
                    value={financeData.contactNumber}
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
                  value={financeData.address}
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
                    {editingOfficer ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  <>
                    <i className={`fas ${editingOfficer ? 'fa-save' : 'fa-plus'} me-2`}></i>
                    {editingOfficer ? "Save Changes" : "Add Finance Officer"}
                  </>
                )}
              </button>
              {editingOfficer && (
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold"
                  onClick={() => {
                    setEditingOfficer(null);
                    setValidationErrors({});
                    setFinanceData({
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

      {/* Finance Officers Table */}
      <div className="card shadow-lg border-0" style={{ borderRadius: '20px' }}>
        <div className="card-header text-white border-0" 
             style={{
               background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
               borderRadius: '20px 20px 0 0'
             }}>
          <h5 className="mb-0 d-flex align-items-center">
            <i className="fas fa-table me-2"></i>
            Finance Officers List ({officers.length})
          </h5>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading finance officers...</p>
            </div>
          ) : officers.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calculator fa-3x text-muted mb-3"></i>
              <p className="text-muted mb-0">No finance officers found. Add your first finance officer!</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0">
                <thead className="table-dark">
                  <tr>
                    <th className="px-4 py-3">Officer ID</th>
                    <th className="px-4 py-3">Full Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3 d-none d-lg-table-cell">Date of Birth</th>
                    <th className="px-4 py-3 d-none d-md-table-cell">Contact Number</th>
                    <th className="px-4 py-3 d-none d-xl-table-cell">Address</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {officers.map((f) => (
                    <tr key={f._id} className="align-middle">
                      <td className="px-4 py-3 fw-semibold text-primary">{f.generatedId}</td>
                      <td className="px-4 py-3">{f.fullName}</td>
                      <td className="px-4 py-3">{f.email}</td>
                      <td className="px-4 py-3">
                        <span className="badge bg-light text-dark rounded-pill px-3 py-2">{f.department}</span>
                      </td>
                      <td className="px-4 py-3">{f.year}</td>
                      <td className="px-4 py-3 d-none d-lg-table-cell">{f.dateOfBirth?.slice(0, 10)}</td>
                      <td className="px-4 py-3 d-none d-md-table-cell">{f.contactNumber}</td>
                      <td className="px-4 py-3 d-none d-xl-table-cell" style={{ maxWidth: '200px' }}>
                        <span className="text-truncate d-block" title={f.address}>{f.address}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="btn-group" role="group">
                          <button 
                            className="btn btn-sm btn-outline-primary rounded-pill me-2 px-3" 
                            onClick={() => startEdit(f)}
                            disabled={loading}
                          >
                            <i className="fas fa-edit me-1"></i>
                            <span className="d-none d-sm-inline">Edit</span>
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger rounded-pill px-3" 
                            onClick={() => deleteOfficer(f._id)}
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

export default FinanceSection;
