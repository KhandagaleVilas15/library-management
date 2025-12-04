import React, { useState, useEffect } from 'react';
import { reportService } from '../services';
import { toast } from 'react-toastify';
import './Reports.css';

const Reports = () => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeReport, setActiveReport] = useState('dashboard');

  useEffect(() => {
    if (activeReport === 'dashboard') {
      loadDashboardStats();
    }
  }, [activeReport]);

  const loadDashboardStats = async () => {
    setLoading(true);
    try {
      const data = await reportService.getDashboardStats();
      setDashboardStats(data);
    } catch (error) {
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      const data = await reportService.getLoansReport({ format: 'excel' });
      // Create download link
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `loans-report-${new Date().toISOString()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report exported successfully');
    } catch (error) {
      toast.error('Failed to export report');
    }
  };

  return (
    <div className="reports">
      <h1>Reports & Analytics</h1>

      <div className="report-tabs">
        <button
          className={activeReport === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveReport('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={activeReport === 'loans' ? 'active' : ''}
          onClick={() => setActiveReport('loans')}
        >
          Loans Report
        </button>
        <button
          className={activeReport === 'overdue' ? 'active' : ''}
          onClick={() => setActiveReport('overdue')}
        >
          Overdue Books
        </button>
        <button
          className={activeReport === 'popular' ? 'active' : ''}
          onClick={() => setActiveReport('popular')}
        >
          Popular Books
        </button>
      </div>

      <div className="report-content">
        {activeReport === 'dashboard' && (
          <div className="dashboard-stats">
            {loading ? (
              <div className="loading">Loading statistics...</div>
            ) : dashboardStats ? (
              <>
                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>Total Books</h3>
                    <p className="stat-value">{dashboardStats.books?.total || 0}</p>
                    <p className="stat-label">Available: {dashboardStats.books?.available || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Total Members</h3>
                    <p className="stat-value">{dashboardStats.members?.total || 0}</p>
                    <p className="stat-label">Active: {dashboardStats.members?.active || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Active Loans</h3>
                    <p className="stat-value">{dashboardStats.loans?.active || 0}</p>
                    <p className="stat-label">Total: {dashboardStats.loans?.total || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Overdue Loans</h3>
                    <p className="stat-value">{dashboardStats.loans?.overdue || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Total Fines</h3>
                    <p className="stat-value">${dashboardStats.fines?.total || 0}</p>
                    <p className="stat-label">Collected: ${dashboardStats.fines?.collected || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Pending Reservations</h3>
                    <p className="stat-value">{dashboardStats.reservations?.pending || 0}</p>
                    <p className="stat-label">Total: {dashboardStats.reservations?.total || 0}</p>
                  </div>
                </div>

                <div className="popular-books-section">
                  <h2>Popular Books</h2>
                  <div className="popular-books-list">
                    {dashboardStats.popularBooks?.map((item, index) => (
                      <div key={index} className="popular-book-item">
                        <span className="rank">#{index + 1}</span>
                        <div className="book-info">
                          <h4>{item.book?.title}</h4>
                          <p>{item.book?.author}</p>
                        </div>
                        <span className="loan-count">{item.loanCount} loans</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}

        {activeReport === 'loans' && (
          <div className="loans-report">
            <div className="report-actions">
              <button className="btn-primary" onClick={() => handleExport('excel')}>
                Export to Excel
              </button>
            </div>
            <p>Loans report functionality coming soon...</p>
          </div>
        )}

        {activeReport === 'overdue' && (
          <div className="overdue-report">
            <p>Overdue books report functionality coming soon...</p>
          </div>
        )}

        {activeReport === 'popular' && (
          <div className="popular-report">
            <p>Popular books report functionality coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;

