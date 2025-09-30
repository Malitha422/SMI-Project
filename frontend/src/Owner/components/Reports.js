import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5005/api/owner";

const Reports = ({ token }) => {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [report, setReport] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [dateTime, setDateTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  // Auto fetch current month report
  useEffect(() => {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    fetch(`${API_URL}/monthly-report?month=${currentMonth}&year=${currentYear}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setCurrentReport(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });

    const interval = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, [token]);

  const fetchReport = () => {
    if (!month || !year) return;
    setLoading(true);
    fetch(`${API_URL}/monthly-report?month=${month}&year=${year}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setReport(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const downloadCSV = (m, y) => {
    window.open(
      `${API_URL}/monthly-report/download?month=${m}&year=${y}&token=${token}`,
      "_blank"
    );
  };

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="container-fluid p-4">
      {/* Header Section */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
            <div className="card-body" 
                 style={{ 
                   background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                   borderRadius: '20px'
                 }}>
              <div className="row align-items-center">
                <div className="col-md-8">
                  <div className="d-flex align-items-center text-white">
                    <div className="bg-white bg-opacity-20 rounded-circle p-4 me-4">
                      <i className="fas fa-chart-line fa-3x"></i>
                    </div>
                    <div>
                      <h2 className="fw-bold mb-2">Financial Reports</h2>
                      <p className="mb-0 fs-5 opacity-90">
                        Monthly revenue and expense analysis
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-end">
                  <div className="bg-white bg-opacity-10 rounded-pill px-4 py-3">
                    <div className="text-white">
                      <i className="fas fa-clock me-2"></i>
                      <span className="fw-semibold">{dateTime.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Month Summary */}
      {currentReport && (
        <div className="row mb-5">
          <div className="col-12">
            <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
              <div className="card-header border-0 bg-transparent pt-4">
                <h4 className="fw-bold text-dark mb-0">
                  <i className="fas fa-calendar-check me-2 text-info"></i>
                  {months[new Date().getMonth()]} {new Date().getFullYear()} - Current Month
                </h4>
              </div>
              <div className="card-body p-4">
                <div className="row g-4">
                  <div className="col-lg-4">
                    <div className="card border-0 h-100" 
                         style={{ 
                           background: 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)',
                           borderRadius: '15px'
                         }}>
                      <div className="card-body p-4 text-white text-center">
                        <div className="bg-white bg-opacity-20 rounded-circle p-3 d-inline-block mb-3">
                          <i className="fas fa-arrow-trend-up fa-2x"></i>
                        </div>
                        <h3 className="fw-bold mb-1">Rs. {currentReport.totalIncome.toLocaleString()}</h3>
                        <p className="mb-0 opacity-90">Total Income</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card border-0 h-100" 
                         style={{ 
                           background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
                           borderRadius: '15px'
                         }}>
                      <div className="card-body p-4 text-white text-center">
                        <div className="bg-white bg-opacity-20 rounded-circle p-3 d-inline-block mb-3">
                          <i className="fas fa-arrow-trend-down fa-2x"></i>
                        </div>
                        <h3 className="fw-bold mb-1">Rs. {currentReport.totalExpenses.toLocaleString()}</h3>
                        <p className="mb-0 opacity-90">Total Expenses</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card border-0 h-100" 
                         style={{ 
                           background: currentReport.netProfit >= 0 
                             ? 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)'
                             : 'linear-gradient(135deg, #e67e22 0%, #d35400 100%)',
                           borderRadius: '15px'
                         }}>
                      <div className="card-body p-4 text-white text-center">
                        <div className="bg-white bg-opacity-20 rounded-circle p-3 d-inline-block mb-3">
                          <i className={`fas ${currentReport.netProfit >= 0 ? 'fa-trophy' : 'fa-exclamation-triangle'} fa-2x`}></i>
                        </div>
                        <h3 className="fw-bold mb-1">Rs. {Math.abs(currentReport.netProfit).toLocaleString()}</h3>
                        <p className="mb-0 opacity-90">
                          {currentReport.netProfit >= 0 ? 'Net Profit' : 'Net Loss'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row mt-4">
                  <div className="col-12 text-center">
                    <button
                      className="btn btn-info btn-lg rounded-pill px-5 py-3 fw-semibold"
                      style={{ 
                        background: 'linear-gradient(45deg, #17a2b8, #138496)',
                        border: 'none'
                      }}
                      onClick={() =>
                        downloadCSV(
                          new Date().getMonth() + 1,
                          new Date().getFullYear()
                        )
                      }
                    >
                      <i className="fas fa-download me-2"></i>
                      Download Current Month Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Custom Reports */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
            <div className="card-header border-0 bg-transparent pt-4">
              <h4 className="fw-bold text-dark mb-0">
                <i className="fas fa-search me-2 text-primary"></i>
                Generate Custom Report
              </h4>
            </div>
            <div className="card-body p-4">
              <div className="row g-4 align-items-end">
                <div className="col-md-4">
                  <label className="form-label fw-semibold text-dark">
                    <i className="fas fa-calendar-alt me-2 text-primary"></i>
                    Select Month
                  </label>
                  <select
                    className="form-select rounded-pill py-3"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    style={{ borderWidth: '2px' }}
                  >
                    <option value="">Choose Month</option>
                    {Array.from({length: 12}, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {months[i]} ({i + 1})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold text-dark">
                    <i className="fas fa-calendar me-2 text-success"></i>
                    Select Year
                  </label>
                  <input
                    type="number"
                    className="form-control rounded-pill py-3"
                    style={{ borderWidth: '2px' }}
                    placeholder="e.g. 2025"
                    value={year}
                    min="2020"
                    max="2030"
                    onChange={(e) => setYear(e.target.value)}
                  />
                </div>

                <div className="col-md-4">
                  <button 
                    className="btn btn-primary btn-lg w-100 rounded-pill py-3 fw-semibold"
                    style={{ 
                      background: 'linear-gradient(45deg, #667eea, #764ba2)',
                      border: 'none'
                    }}
                    onClick={fetchReport}
                    disabled={!month || !year || loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Generating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-chart-bar me-2"></i>
                        Generate Report
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Report Results */}
      {report && (
        <div className="row">
          <div className="col-12">
            <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
              <div className="card-header border-0 bg-transparent pt-4">
                <h4 className="fw-bold text-dark mb-0">
                  <i className="fas fa-file-chart-line me-2 text-warning"></i>
                  Report for {months[month - 1]} {year}
                </h4>
              </div>
              <div className="card-body p-4">
                <div className="row g-4">
                  <div className="col-lg-4">
                    <div className="card border-0 h-100" 
                         style={{ 
                           background: 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)',
                           borderRadius: '15px'
                         }}>
                      <div className="card-body p-4 text-white text-center">
                        <div className="bg-white bg-opacity-20 rounded-circle p-3 d-inline-block mb-3">
                          <i className="fas fa-coins fa-2x"></i>
                        </div>
                        <h3 className="fw-bold mb-1">Rs. {report.totalIncome.toLocaleString()}</h3>
                        <p className="mb-0 opacity-90">Income Generated</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card border-0 h-100" 
                         style={{ 
                           background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
                           borderRadius: '15px'
                         }}>
                      <div className="card-body p-4 text-white text-center">
                        <div className="bg-white bg-opacity-20 rounded-circle p-3 d-inline-block mb-3">
                          <i className="fas fa-receipt fa-2x"></i>
                        </div>
                        <h3 className="fw-bold mb-1">Rs. {report.totalExpenses.toLocaleString()}</h3>
                        <p className="mb-0 opacity-90">Expenses Incurred</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card border-0 h-100" 
                         style={{ 
                           background: report.netProfit >= 0 
                             ? 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)'
                             : 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
                           borderRadius: '15px'
                         }}>
                      <div className="card-body p-4 text-white text-center">
                        <div className="bg-white bg-opacity-20 rounded-circle p-3 d-inline-block mb-3">
                          <i className={`fas ${report.netProfit >= 0 ? 'fa-medal' : 'fa-chart-line-down'} fa-2x`}></i>
                        </div>
                        <h3 className="fw-bold mb-1">Rs. {Math.abs(report.netProfit).toLocaleString()}</h3>
                        <p className="mb-0 opacity-90">
                          {report.netProfit >= 0 ? 'Net Profit' : 'Net Loss'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row mt-4">
                  <div className="col-12 text-center">
                    <button
                      className="btn btn-success btn-lg rounded-pill px-5 py-3 fw-semibold"
                      style={{ 
                        background: 'linear-gradient(45deg, #28a745, #20c997)',
                        border: 'none'
                      }}
                      onClick={() => downloadCSV(month, year)}
                    >
                      <i className="fas fa-file-csv me-2"></i>
                      Download Report CSV
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-dark fw-semibold">Loading report data...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
