import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './MyLoans.css';

const MyLoans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const response = await axios.get('/api/loans/my-loans');
      setLoans(response.data);
    } catch (error) {
      toast.error('Error fetching loans');
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async (loanId) => {
    try {
      await axios.post(`/api/loans/${loanId}/renew`);
      toast.success('Loan renewed successfully!');
      fetchLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to renew loan');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="my-loans">
      <h1>My Loans</h1>

      {loans.length === 0 ? (
        <div className="no-loans">You have no loans</div>
      ) : (
        <div className="loans-table">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Fine</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loans.map(loan => (
                <tr key={loan._id}>
                  <td>
                    <div className="book-info">
                      <strong>{loan.book?.title}</strong>
                      <span>{loan.book?.author}</span>
                    </div>
                  </td>
                  <td>{new Date(loan.issueDate).toLocaleDateString()}</td>
                  <td>{new Date(loan.dueDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status ${loan.status}`}>
                      {loan.status}
                    </span>
                  </td>
                  <td>
                    {loan.calculatedFine > 0 ? `$${loan.calculatedFine.toFixed(2)}` : '-'}
                  </td>
                  <td>
                    {loan.status === 'issued' && loan.canRenew && (
                      <button
                        className="btn-renew"
                        onClick={() => handleRenew(loan._id)}
                      >
                        Renew
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyLoans;

