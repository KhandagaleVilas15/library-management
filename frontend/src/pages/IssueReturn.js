import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './IssueReturn.css';

const IssueReturn = () => {
  const [activeTab, setActiveTab] = useState('issue');
  const [issueData, setIssueData] = useState({ bookId: '', memberId: '' });
  const [returnData, setReturnData] = useState({ loanId: '' });
  const [loading, setLoading] = useState(false);

  const handleIssue = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/loans/issue', issueData);
      toast.success('Book issued successfully');
      setIssueData({ bookId: '', memberId: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to issue book');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/loans/return', returnData);
      toast.success('Book returned successfully');
      setReturnData({ loanId: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to return book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="issue-return">
      <h1>Issue / Return Books</h1>

      <div className="tabs">
        <button
          className={activeTab === 'issue' ? 'active' : ''}
          onClick={() => setActiveTab('issue')}
        >
          Issue Book
        </button>
        <button
          className={activeTab === 'return' ? 'active' : ''}
          onClick={() => setActiveTab('return')}
        >
          Return Book
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'issue' ? (
          <form onSubmit={handleIssue} className="issue-form">
            <div className="form-group">
              <label>Member ID / Email</label>
              <input
                type="text"
                value={issueData.memberId}
                onChange={(e) => setIssueData({ ...issueData, memberId: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Book ISBN / ID</label>
              <input
                type="text"
                value={issueData.bookId}
                onChange={(e) => setIssueData({ ...issueData, bookId: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Issue Book'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReturn} className="return-form">
            <div className="form-group">
              <label>Loan ID</label>
              <input
                type="text"
                value={returnData.loanId}
                onChange={(e) => setReturnData({ ...returnData, loanId: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Return Book'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default IssueReturn;

