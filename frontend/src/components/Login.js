import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:5005/api/auth";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const navigate = useNavigate();

  // Validation function
  const validateForm = () => {
    const errors = {};
    
    if (!identifier.trim()) {
      errors.identifier = "Email or ID is required";
    } else if (identifier.includes("@")) {
      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(identifier)) {
        errors.identifier = "Please enter a valid email address";
      }
    } else if (identifier.length < 3) {
      errors.identifier = "ID must be at least 3 characters long";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters long";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      if (data.generatedId) localStorage.setItem("generatedId", data.generatedId);

      // Redirect based on role
      switch (data.role) {
        case "admin": navigate("/admin"); break;
        case "owner": navigate("/owner"); break;
        case "teacher": navigate("/teacher"); break;
        case "finance": navigate("/finance"); break;
        default: navigate("/student");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center position-relative overflow-hidden" 
         style={{ 
           background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #667eea 100%)',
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
        </div>
      </div>

      <div className="container position-relative" style={{ zIndex: 1 }}>
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-7">
            <div className="card shadow-2xl border-0 backdrop-blur" 
                 style={{ 
                   borderRadius: '25px',
                   background: 'rgba(255, 255, 255, 0.95)',
                   backdropFilter: 'blur(20px)',
                   boxShadow: '0 25px 45px rgba(0,0,0,0.1)',
                   border: '1px solid rgba(255, 255, 255, 0.2)'
                 }}>
              
              <div className="card-header text-center border-0 bg-transparent pt-5 pb-2">
                <div className="mb-4">
                  {/* Institute Logo/Icon */}
                  <div className="institute-logo mb-4">
                    <div className="logo-circle mx-auto d-flex align-items-center justify-content-center" 
                         style={{
                           width: '80px',
                           height: '80px',
                           background: 'linear-gradient(45deg, #667eea, #764ba2)',
                           borderRadius: '50%',
                           boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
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
                    Welcome Back
                  </h1>
                  <p className="text-muted mb-1" style={{ fontSize: '1.1rem' }}>
                    SMI Institute Management System
                  </p>
                  <p className="text-muted small">
                    <i className="fas fa-shield-check me-1 text-success"></i>
                    Secure • Trusted • Excellence
                  </p>
                </div>
              </div>
              
              <div className="card-body px-5 pb-5">
                <form onSubmit={handleLogin} noValidate>
                  {/* Email/ID Input */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-dark d-flex align-items-center">
                      <i className="fas fa-user me-2 text-primary"></i>
                      Email or Student ID
                      <span className="text-danger ms-1">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0" 
                            style={{ borderRadius: '15px 0 0 15px', borderColor: validationErrors.identifier ? '#dc3545' : '#dee2e6' }}>
                        <i className={`fas ${identifier.includes('@') ? 'fa-envelope' : 'fa-id-card'} text-muted`}></i>
                      </span>
                      <input
                        className={`form-control border-start-0 bg-light ${validationErrors.identifier ? 'is-invalid' : ''}`}
                        style={{ 
                          borderRadius: '0 15px 15px 0',
                          borderColor: validationErrors.identifier ? '#dc3545' : '#dee2e6',
                          fontSize: '1.05rem',
                          padding: '12px 16px'
                        }}
                        type="text"
                        placeholder="Enter your email or student ID"
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          if (validationErrors.identifier) {
                            setValidationErrors({...validationErrors, identifier: ''});
                          }
                        }}
                        disabled={loading}
                      />
                    </div>
                    {validationErrors.identifier && (
                      <div className="invalid-feedback d-block mt-1">
                        <i className="fas fa-exclamation-circle me-1"></i>
                        {validationErrors.identifier}
                      </div>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-dark d-flex align-items-center">
                      <i className="fas fa-lock me-2 text-primary"></i>
                      Password
                      <span className="text-danger ms-1">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0" 
                            style={{ borderRadius: '15px 0 0 15px', borderColor: validationErrors.password ? '#dc3545' : '#dee2e6' }}>
                        <i className="fas fa-key text-muted"></i>
                      </span>
                      <input
                        className={`form-control border-start-0 border-end-0 bg-light ${validationErrors.password ? 'is-invalid' : ''}`}
                        style={{ 
                          borderColor: validationErrors.password ? '#dc3545' : '#dee2e6',
                          fontSize: '1.05rem',
                          padding: '12px 16px'
                        }}
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password (min 6 characters)"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (validationErrors.password) {
                            setValidationErrors({...validationErrors, password: ''});
                          }
                        }}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary border-start-0"
                        style={{ borderRadius: '0 15px 15px 0', borderColor: validationErrors.password ? '#dc3545' : '#dee2e6' }}
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                    {validationErrors.password && (
                      <div className="invalid-feedback d-block mt-1">
                        <i className="fas fa-exclamation-circle me-1"></i>
                        {validationErrors.password}
                      </div>
                    )}
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="rememberMe" />
                      <label className="form-check-label text-muted" htmlFor="rememberMe">
                        Remember me
                      </label>
                    </div>
                    <a href="#" className="text-primary text-decoration-none small fw-semibold">
                      <i className="fas fa-question-circle me-1"></i>
                      Forgot Password?
                    </a>
                  </div>

                  {/* Submit Button */}
                  <button 
                    className="btn btn-primary w-100 rounded-pill py-3 fw-semibold mb-3 position-relative"
                    style={{ 
                      background: loading ? '#6c757d' : 'linear-gradient(45deg, #667eea, #764ba2)',
                      border: 'none',
                      fontSize: '1.1rem',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                    }}
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Signing In...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Sign In to SMI
                      </>
                    )}
                  </button>
                </form>

                {/* Error Alert */}
                {error && (
                  <div className="alert alert-danger rounded-pill text-center mb-3" 
                       style={{ 
                         background: 'linear-gradient(45deg, #ff6b6b, #ee5a52)',
                         border: 'none',
                         color: 'white'
                       }}>
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                {/* Register Link */}
                <div className="text-center mt-4">
                  <p className="text-muted mb-0">
                    New to SMI Institute? 
                  </p>
                  <button
                    className="btn btn-link text-primary fw-semibold p-0 text-decoration-none"
                    style={{ fontSize: '1.05rem' }}
                    onClick={() => navigate('/register')}
                  >
                    <i className="fas fa-user-plus me-1"></i>
                    Create Your Account
                  </button>
                </div>

                {/* Quick Access Links */}
                <div className="text-center mt-4 pt-3 border-top">
                  <small className="text-muted d-block mb-2">Quick Access</small>
                  <div className="d-flex justify-content-center gap-3">
                    <span className="badge bg-light text-dark px-3 py-2">
                      <i className="fas fa-user-shield me-1"></i>
                      Admin
                    </span>
                    <span className="badge bg-light text-dark px-3 py-2">
                      <i className="fas fa-chalkboard-teacher me-1"></i>
                      Teacher
                    </span>
                    <span className="badge bg-light text-dark px-3 py-2">
                      <i className="fas fa-user-graduate me-1"></i>
                      Student
                    </span>
                    <span className="badge bg-light text-dark px-3 py-2">
                      <i className="fas fa-calculator me-1"></i>
                      Finance
                    </span>
                  </div>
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

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-20px) rotate(120deg); }
          66% { transform: translateY(10px) rotate(240deg); }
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
          opacity: 0.1;
          animation: float 6s ease-in-out infinite;
        }

        .shape-1 {
          top: 10%;
          left: 10%;
          width: 80px;
          height: 80px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 50%;
          animation-delay: 0s;
        }

        .shape-2 {
          top: 20%;
          right: 10%;
          width: 60px;
          height: 60px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 20px;
          animation-delay: 2s;
        }

        .shape-3 {
          bottom: 30%;
          left: 20%;
          width: 100px;
          height: 100px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 30px;
          animation-delay: 4s;
        }

        .shape-4 {
          bottom: 10%;
          right: 20%;
          width: 70px;
          height: 70px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 50%;
          animation-delay: 1s;
        }

        .shape-5 {
          top: 50%;
          left: 5%;
          width: 50px;
          height: 50px;
          background: linear-gradient(45deg, #fff, #f0f0f0);
          border-radius: 10px;
          animation-delay: 3s;
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4) !important;
        }

        .card:hover {
          transform: translateY(-5px);
          transition: transform 0.3s ease;
        }

        .logo-circle:hover {
          transform: scale(1.1);
          transition: transform 0.3s ease;
        }

        .input-group:focus-within .input-group-text {
          border-color: #667eea;
          background-color: rgba(102, 126, 234, 0.1);
        }

        .form-control:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
        }
      `}</style>
    </div>
  );
};

export default Login;
