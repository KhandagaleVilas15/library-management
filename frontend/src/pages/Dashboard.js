import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FiBook, FiClock, FiAlertCircle, FiTrendingUp } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [currentLoans, setCurrentLoans] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      if (user?.role === 'member') {
        const [loansRes, recommendationsRes] = await Promise.all([
          axios.get('/api/loans/my-loans'),
          axios.get('/api/ai/recommendations')
        ]);
        setCurrentLoans(loansRes.data.filter(loan => loan.status === 'issued' || loan.status === 'overdue'));
        setRecommendations(recommendationsRes.data.books || []);
      } else if (['admin', 'librarian'].includes(user?.role)) {
        const response = await axios.get('/api/reports/dashboard');
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (user?.role === 'member') {
    return (
      <div className="dashboard">
        <h1>Welcome back, {user.name}!</h1>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>Currently Borrowed</h3>
            <div className="stat-value">{currentLoans.length}</div>
            <Link to="/my-loans" className="card-link">View all loans →</Link>
          </div>

          <div className="dashboard-card">
            <h3>Reservations</h3>
            <div className="stat-value">0</div>
            <Link to="/my-reservations" className="card-link">View reservations →</Link>
          </div>

          <div className="dashboard-card">
            <h3>Outstanding Fines</h3>
            <div className="stat-value">$0</div>
            <Link to="/fines" className="card-link">View fines →</Link>
          </div>
        </div>

        {currentLoans.length > 0 && (
          <div className="section">
            <h2>Your Current Loans</h2>
            <div className="loans-list">
              {currentLoans.map(loan => (
                <div key={loan._id} className="loan-card">
                  <div className="loan-info">
                    <h4>{loan.book?.title}</h4>
                    <p>by {loan.book?.author}</p>
                    <p className="due-date">
                      Due: {new Date(loan.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="loan-actions">
                    <button className="btn-secondary">Renew</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="section">
            <h2>Recommended for You</h2>
            <div className="books-grid">
              {recommendations.slice(0, 6).map(book => (
                <Link key={book._id} to={`/books/${book._id}`} className="book-card">
                  <div className="book-cover">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} />
                    ) : (
                      <FiBook size={48} />
                    )}
                  </div>
                  <h4>{book.title}</h4>
                  <p>{book.author}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Admin/Librarian Dashboard
  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <FiBook className="stat-icon" />
          <div>
            <div className="stat-label">Total Books</div>
            <div className="stat-value">{stats?.books?.total || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <FiTrendingUp className="stat-icon" />
          <div>
            <div className="stat-label">Active Loans</div>
            <div className="stat-value">{stats?.loans?.active || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <FiAlertCircle className="stat-icon" />
          <div>
            <div className="stat-label">Overdue</div>
            <div className="stat-value">{stats?.loans?.overdue || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <FiClock className="stat-icon" />
          <div>
            <div className="stat-label">Pending Reservations</div>
            <div className="stat-value">{stats?.reservations?.pending || 0}</div>
          </div>
        </div>
      </div>

      <div className="section">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <Link to="/issue-return" className="action-btn">Issue Book</Link>
          <Link to="/inventory" className="action-btn">Manage Inventory</Link>
          <Link to="/reports" className="action-btn">View Reports</Link>
          <Link to="/members" className="action-btn">Manage Members</Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

