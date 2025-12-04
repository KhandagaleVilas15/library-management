import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Fines.css';

const Fines = () => {
  const [fines, setFines] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    try {
      const response = await axios.get('/api/fines/my-fines');
      setFines(response.data.fines);
      setTotal(response.data.totalOutstanding);
    } catch (error) {
      toast.error('Error fetching fines');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (fineId) => {
    try {
      await axios.post(`/api/fines/${fineId}/pay`, {
        paymentMethod: 'online'
      });
      toast.success('Fine paid successfully');
      fetchFines();
    } catch (error) {
      toast.error('Failed to pay fine');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="fines">
      <h1>My Fines</h1>

      <div className="fines-summary">
        <div className="summary-card">
          <h3>Total Outstanding</h3>
          <div className="amount">${total.toFixed(2)}</div>
        </div>
      </div>

      {fines.length === 0 ? (
        <div className="no-fines">You have no fines</div>
      ) : (
        <div className="fines-list">
          {fines.map(fine => (
            <div key={fine._id} className="fine-card">
              <div className="fine-info">
                <h3>{fine.loan?.book?.title || 'Book'}</h3>
                <p>Amount: ${fine.amount.toFixed(2)}</p>
                <p>Status: <span className={`status ${fine.status}`}>{fine.status}</span></p>
                {fine.paidDate && (
                  <p>Paid on: {new Date(fine.paidDate).toLocaleDateString()}</p>
                )}
              </div>
              {fine.status === 'pending' && (
                <button
                  className="btn-pay"
                  onClick={() => handlePay(fine._id)}
                >
                  Pay Now
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Fines;

