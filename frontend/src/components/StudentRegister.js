import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:5005/api";

// Country codes for phone number selection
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
  "Computer Science", "Engineering", "Business Administration", 
  "Arts & Literature", "Medicine", "Law", "Architecture", 
  "Mathematics", "Physics", "Chemistry", "Biology"
];

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const StudentRegister = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [countryCode, setCountryCode] = useState("+94");
  const [formData, setFormData] = useState({
    fullName: "", email: "", password: "", confirmPassword: "", department: "", year: "",
    dateOfBirth: "", contactNumber: "", address: "",
    fatherName: "", motherName: "", previousQualification: "", bloodGroup: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhoneNumber = (number) => {
    const phoneRegex = /^[0-9]{7,15}$/;
    return phoneRegex.test(number);
  };

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const validateStep = (step) => {
    const errors = {};
    
    if (step === 1) {
      // Personal Information Validation
      if (!formData.fullName.trim()) {
        errors.fullName = "Full name is required";
      } else if (formData.fullName.trim().length < 2) {
        errors.fullName = "Full name must be at least 2 characters";
      }

      if (!formData.email.trim()) {
        errors.email = "Email is required";
      } else if (!validateEmail(formData.email)) {
        errors.email = "Please enter a valid email address";
      }

      if (!formData.password) {
        errors.password = "Password is required";
      } else if (!validatePassword(formData.password)) {
        errors.password = "Password must be at least 6 characters long";
      }

      if (!formData.confirmPassword) {
        errors.confirmPassword = "Please confirm your password";
      } else if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match";
      }

      if (!formData.dateOfBirth) {
        errors.dateOfBirth = "Date of birth is required";
      } else {
        const birthDate = new Date(formData.dateOfBirth);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        if (age < 16 || age > 80) {
          errors.dateOfBirth = "Age must be between 16 and 80 years";
        }
      }

      if (!formData.contactNumber.trim()) {
        errors.contactNumber = "Contact number is required";
      } else if (!validatePhoneNumber(formData.contactNumber)) {
        errors.contactNumber = "Please enter a valid phone number (7-15 digits)";
      }
    } else if (step === 2) {
      // Academic Information Validation
      if (!formData.department) {
        errors.department = "Department is required";
      }

      if (!formData.year.trim()) {
        errors.year = "Academic year is required";
      }

      if (!formData.address.trim()) {
        errors.address = "Address is required";
      } else if (formData.address.trim().length < 10) {
        errors.address = "Address must be at least 10 characters";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: '' });
    }
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setValidationErrors({});
    
    if (!validateStep(2)) {
      return;
    }

    setLoading(true);
    
    try {
      // Normalize year: extract number from strings like "1st Year" -> 1
      const normalizedYear = (() => {
        if (!formData.year || formData.year.trim() === "") return undefined;
        const match = String(formData.year).match(/\d+/);
        return match ? Number(match[0]) : undefined;
      })();

      const submitData = {
        ...formData,
        year: normalizedYear,
        contactNumber: countryCode + formData.contactNumber
      };
      
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const data = await res.json();
      
      if (!res.ok) {
        const errorMessage = data.message || data.error || "Registration failed";
        
        // Map specific backend errors to field-level validation
        const newErrors = {};
        const lowerMsg = errorMessage.toLowerCase();
        
        if (lowerMsg.includes("already exists") || lowerMsg.includes("duplicate")) {
          newErrors.email = "This email is already registered";
        }
        if (lowerMsg.includes("invalid email")) {
          newErrors.email = "Please enter a valid email address";
        }
        if (lowerMsg.includes("password") && lowerMsg.includes("least")) {
          newErrors.password = "Password must be at least 6 characters";
        }
        
        if (Object.keys(newErrors).length > 0) {
          setValidationErrors(newErrors);
        }
        
        throw new Error(errorMessage);
      }

      setMessage(data.message || "Registration successful");
      setFormData({
        fullName: "", email: "", password: "", confirmPassword: "", department: "", year: "",
        dateOfBirth: "", contactNumber: "", address: "",
        fatherName: "", motherName: "", previousQualification: "", bloodGroup: ""
      });
      setCurrentStep(1);
      setValidationErrors({});
    } catch (err) { 
      setMessage(err.message || "An error occurred during registration"); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-4 position-relative overflow-hidden" 
         style={{ 
           background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 50%, #43cea2 100%)',
           backgroundSize: '400% 400%',
           animation: 'gradientShift 15s ease infinite'
         }}>
      
      {/* Animated Background Elements */}
      <div className="position-absolute w-100 h-100" style={{ zIndex: 0 }}>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
          <div className="shape shape-6"></div>
        </div>
      </div>

      <div className="container position-relative" style={{ zIndex: 1 }}>
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            <div className="card shadow-2xl border-0 backdrop-blur" 
                 style={{ 
                   borderRadius: '25px',
                   background: 'rgba(255, 255, 255, 0.95)',
                   backdropFilter: 'blur(20px)',
                   boxShadow: '0 25px 45px rgba(0,0,0,0.1)',
                   border: '1px solid rgba(255, 255, 255, 0.2)'
                 }}>
              
              <div className="card-header text-center border-0 bg-transparent pt-5 pb-3">
                <div className="mb-4">
                  {/* Institute Logo */}
                  <div className="institute-logo mb-4">
                    <div className="logo-circle mx-auto d-flex align-items-center justify-content-center" 
                         style={{
                           width: '80px',
                           height: '80px',
                           background: 'linear-gradient(45deg, #43cea2, #185a9d)',
                           borderRadius: '50%',
                           boxShadow: '0 10px 30px rgba(67, 206, 162, 0.3)',
                           overflow: "hidden"
                         }}>
                      <img
                        src="/img/logo.jpeg" // ✅ from public/img/logo.jpeg
                        alt="Institute Logo"
                        style={{
                          width: "100%",   // fills circle
                          height: "100%",
                          objectFit: "cover" // keeps aspect ratio, covers fully
                        }}
                      />
                    </div>
                  </div>
                  
                  <h1 className="fw-bold text-dark mb-2" style={{ fontSize: '2.2rem' }}>
                    Join SMI Institute
                  </h1>
                  <p className="text-muted mb-1" style={{ fontSize: '1.1rem' }}>
                    Start Your Academic Journey
                  </p>
                  <p className="text-muted small">
                    <i className="fas fa-graduation-cap me-1 text-success"></i>
                    Excellence • Innovation • Future
                  </p>
                </div>

                {/* Progress Steps */}
                <div className="progress-steps mb-4">
                  <div className="d-flex justify-content-center align-items-center">
                    <div className={`step-circle ${currentStep >= 1 ? 'active' : ''}`}>
                      <i className="fas fa-user"></i>
                    </div>
                    <div className={`step-line ${currentStep >= 2 ? 'active' : ''}`}></div>
                    <div className={`step-circle ${currentStep >= 2 ? 'active' : ''}`}>
                      <i className="fas fa-graduation-cap"></i>
                    </div>
                  </div>
                  <div className="d-flex justify-content-between mt-2" style={{ maxWidth: '200px', margin: '0 auto' }}>
                    <small className="text-muted">Personal Info</small>
                    <small className="text-muted">Academic Info</small>
                  </div>
                </div>
              </div>
              
              <div className="card-body px-5 pb-5">
                {/* Success/Error Message */}
                {message && (
                  <div className={`alert ${(() => {
                    const msg = message.toLowerCase();
                    return (msg.includes('successful') || msg.includes('registered') || msg.includes('approval')) ? 'alert-success' : 'alert-danger';
                  })()} rounded-pill text-center mb-4`} 
                       style={{
                         background: (() => {
                           const msg = message.toLowerCase();
                           return (msg.includes('successful') || msg.includes('registered') || msg.includes('approval'))
                             ? 'linear-gradient(45deg, #28a745, #20c997)' 
                             : 'linear-gradient(45deg, #dc3545, #c82333)';
                         })(),
                         border: 'none',
                         color: 'white'
                       }}>
                    <i className={`fas ${(() => {
                      const msg = message.toLowerCase();
                      return (msg.includes('successful') || msg.includes('registered') || msg.includes('approval')) ? 'fa-check-circle' : 'fa-exclamation-triangle';
                    })()} me-2`}></i>
                    {message}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  {/* Step 1: Personal Information */}
                  {currentStep === 1 && (
                    <div className="step-content">
                      <div className="step-header mb-4">
                        <h4 className="text-primary mb-3">
                          <i className="fas fa-user me-2"></i>
                          Personal Information
                        </h4>
                        <hr className="text-primary"/>
                      </div>

                      <div className="row">
                        {/* Full Name */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-user me-2 text-primary"></i>
                            Full Name
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <input
                            type="text"
                            className={`form-control rounded-pill ${validationErrors.fullName ? 'is-invalid' : ''}`}
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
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
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-envelope me-2 text-primary"></i>
                            Email Address
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <input
                            type="email"
                            className={`form-control rounded-pill ${validationErrors.email ? 'is-invalid' : ''}`}
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email address"
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          />
                          {validationErrors.email && (
                            <div className="invalid-feedback">
                              <i className="fas fa-exclamation-circle me-1"></i>
                              {validationErrors.email}
                            </div>
                          )}
                        </div>

                        {/* Password */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-lock me-2 text-primary"></i>
                            Password
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <div className="input-group">
                            <input
                              type={showPassword ? "text" : "password"}
                              className={`form-control ${validationErrors.password ? 'is-invalid' : ''}`}
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Create password (min 6 chars)"
                              style={{ padding: '12px 20px', fontSize: '1.05rem', borderRadius: '25px 0 0 25px' }}
                              disabled={loading}
                            />
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              style={{ borderRadius: '0 25px 25px 0' }}
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                            </button>
                          </div>
                          {validationErrors.password && (
                            <div className="invalid-feedback d-block">
                              <i className="fas fa-exclamation-circle me-1"></i>
                              {validationErrors.password}
                            </div>
                          )}
                        </div>

                        {/* Confirm Password */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-lock me-2 text-primary"></i>
                            Confirm Password
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <div className="input-group">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              className={`form-control ${validationErrors.confirmPassword ? 'is-invalid' : ''}`}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="Confirm your password"
                              style={{ padding: '12px 20px', fontSize: '1.05rem', borderRadius: '25px 0 0 25px' }}
                              disabled={loading}
                            />
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              style={{ borderRadius: '0 25px 25px 0' }}
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                            </button>
                          </div>
                          {validationErrors.confirmPassword && (
                            <div className="invalid-feedback d-block">
                              <i className="fas fa-exclamation-circle me-1"></i>
                              {validationErrors.confirmPassword}
                            </div>
                          )}
                        </div>

                        {/* Date of Birth */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-calendar me-2 text-primary"></i>
                            Date of Birth
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <input
                            type="date"
                            className={`form-control rounded-pill ${validationErrors.dateOfBirth ? 'is-invalid' : ''}`}
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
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
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-phone me-2 text-primary"></i>
                            Contact Number
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <div className="input-group">
                            <select 
                              className="form-select" 
                              value={countryCode} 
                              onChange={(e) => setCountryCode(e.target.value)}
                              style={{ maxWidth: '120px', borderRadius: '25px 0 0 25px' }}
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
                              className={`form-control ${validationErrors.contactNumber ? 'is-invalid' : ''}`}
                              name="contactNumber"
                              value={formData.contactNumber}
                              onChange={handleChange}
                              placeholder="Enter phone number"
                              style={{ padding: '12px 20px', fontSize: '1.05rem', borderRadius: '0 25px 25px 0' }}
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

                        {/* Blood Group */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-tint me-2 text-primary"></i>
                            Blood Group
                          </label>
                          <select
                            className="form-select rounded-pill"
                            name="bloodGroup"
                            value={formData.bloodGroup}
                            onChange={handleChange}
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          >
                            <option value="">Select blood group</option>
                            {bloodGroups.map((group) => (
                              <option key={group} value={group}>{group}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Next Button */}
                      <div className="d-flex justify-content-end mt-4">
                        <button 
                          type="button"
                          className="btn btn-primary rounded-pill px-4 py-2"
                          style={{ 
                            background: 'linear-gradient(45deg, #43cea2, #185a9d)',
                            border: 'none',
                            fontSize: '1.05rem'
                          }}
                          onClick={handleNextStep}
                          disabled={loading}
                        >
                          Continue
                          <i className="fas fa-arrow-right ms-2"></i>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Academic Information */}
                  {currentStep === 2 && (
                    <div className="step-content">
                      <div className="step-header mb-4">
                        <h4 className="text-primary mb-3">
                          <i className="fas fa-graduation-cap me-2"></i>
                          Academic & Contact Information
                        </h4>
                        <hr className="text-primary"/>
                      </div>

                      <div className="row">
                        {/* Department */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-building me-2 text-primary"></i>
                            Department
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <select
                            className={`form-select rounded-pill ${validationErrors.department ? 'is-invalid' : ''}`}
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          >
                            <option value="">Select your department</option>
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

                        {/* Academic Year */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-calendar-alt me-2 text-primary"></i>
                            Academic Year
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <input
                            type="text"
                            className={`form-control rounded-pill ${validationErrors.year ? 'is-invalid' : ''}`}
                            name="year"
                            value={formData.year}
                            onChange={handleChange}
                            placeholder="e.g., 1st Year, 2nd Year"
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          />
                          {validationErrors.year && (
                            <div className="invalid-feedback">
                              <i className="fas fa-exclamation-circle me-1"></i>
                              {validationErrors.year}
                            </div>
                          )}
                        </div>

                        {/* Address */}
                        <div className="col-12 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-map-marker-alt me-2 text-primary"></i>
                            Address
                            <span className="text-danger ms-1">*</span>
                          </label>
                          <textarea
                            className={`form-control ${validationErrors.address ? 'is-invalid' : ''}`}
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Enter your complete address"
                            rows="3"
                            style={{ borderRadius: '15px', padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          />
                          {validationErrors.address && (
                            <div className="invalid-feedback">
                              <i className="fas fa-exclamation-circle me-1"></i>
                              {validationErrors.address}
                            </div>
                          )}
                        </div>

                        {/* Father's Name */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-male me-2 text-primary"></i>
                            Father's Name
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-pill"
                            name="fatherName"
                            value={formData.fatherName}
                            onChange={handleChange}
                            placeholder="Enter father's name"
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          />
                        </div>

                        {/* Mother's Name */}
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-female me-2 text-primary"></i>
                            Mother's Name
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-pill"
                            name="motherName"
                            value={formData.motherName}
                            onChange={handleChange}
                            placeholder="Enter mother's name"
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          />
                        </div>

                        {/* Previous Qualification */}
                        <div className="col-12 mb-3">
                          <label className="form-label fw-semibold text-dark d-flex align-items-center">
                            <i className="fas fa-certificate me-2 text-primary"></i>
                            Previous Qualification
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-pill"
                            name="previousQualification"
                            value={formData.previousQualification}
                            onChange={handleChange}
                            placeholder="e.g., A/L, O/L, Diploma"
                            style={{ padding: '12px 20px', fontSize: '1.05rem' }}
                            disabled={loading}
                          />
                        </div>
                      </div>

                      {/* Navigation Buttons */}
                      <div className="d-flex justify-content-between mt-4">
                        <button 
                          type="button"
                          className="btn btn-outline-secondary rounded-pill px-4 py-2"
                          style={{ fontSize: '1.05rem' }}
                          onClick={handlePrevStep}
                          disabled={loading}
                        >
                          <i className="fas fa-arrow-left me-2"></i>
                          Back
                        </button>
                        <button 
                          type="submit"
                          className="btn btn-success rounded-pill px-4 py-2 position-relative"
                          style={{ 
                            background: loading ? '#6c757d' : 'linear-gradient(45deg, #43cea2, #185a9d)',
                            border: 'none',
                            fontSize: '1.05rem',
                            transition: 'all 0.3s ease'
                          }}
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Creating Account...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-user-plus me-2"></i>
                              Create Account
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </form>

                {/* Login Link */}
                <div className="text-center mt-4 pt-3 border-top">
                  <p className="text-muted mb-0">
                    Already have an account? 
                  </p>
                  <button 
                    className="btn btn-link text-primary fw-semibold p-0 text-decoration-none"
                    style={{ fontSize: '1.05rem' }}
                    onClick={() => navigate('/')}
                  >
                    <i className="fas fa-sign-in-alt me-1"></i>
                    Sign In Here
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-4">
              <p className="text-white opacity-75 mb-1">
                <i className="fas fa-shield-alt me-2"></i>
                Powered by SMI Institute Management System
              </p>
              <small className="text-white opacity-50">
                © 2024 SMI Institute. All rights reserved.
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Animations and Styles */}
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-15px) rotate(120deg); }
          66% { transform: translateY(8px) rotate(240deg); }
          100% { transform: translateY(0px) rotate(360deg); }
        }

        .floating-shapes {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .shape {
          position: absolute;
          opacity: 0.08;
          animation: float 8s ease-in-out infinite;
        }

        .shape-1 {
          top: 10%;
          left: 10%;
          width: 60px;
          height: 60px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 50%;
          animation-delay: 0s;
        }

        .shape-2 {
          top: 20%;
          right: 15%;
          width: 80px;
          height: 80px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 20px;
          animation-delay: 2s;
        }

        .shape-3 {
          bottom: 30%;
          left: 20%;
          width: 70px;
          height: 70px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 30px;
          animation-delay: 4s;
        }

        .shape-4 {
          bottom: 20%;
          right: 10%;
          width: 90px;
          height: 90px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 50%;
          animation-delay: 1s;
        }

        .shape-5 {
          top: 60%;
          left: 5%;
          width: 50px;
          height: 50px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 15px;
          animation-delay: 3s;
        }

        .shape-6 {
          top: 80%;
          right: 30%;
          width: 65px;
          height: 65px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 25px;
          animation-delay: 5s;
        }

        .step-circle {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: #e9ecef;
          color: #6c757d;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          transition: all 0.3s ease;
        }

        .step-circle.active {
          background: linear-gradient(45deg, #43cea2, #185a9d);
          color: white;
          transform: scale(1.1);
        }

        .step-line {
          width: 100px;
          height: 3px;
          background: #e9ecef;
          transition: all 0.3s ease;
        }

        .step-line.active {
          background: linear-gradient(45deg, #43cea2, #185a9d);
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(67, 206, 162, 0.4) !important;
        }

        .card:hover {
          transform: translateY(-3px);
          transition: transform 0.3s ease;
        }

        .logo-circle:hover {
          transform: scale(1.1);
          transition: transform 0.3s ease;
        }

        .form-control:focus,
        .form-select:focus {
          border-color: #43cea2;
          box-shadow: 0 0 0 0.2rem rgba(67, 206, 162, 0.25);
        }

        .step-content {
          animation: slideIn 0.5s ease;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default StudentRegister;
