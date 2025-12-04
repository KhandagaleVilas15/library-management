import React, { useState, useEffect } from 'react';
import { userService } from '../services';
import { toast } from 'react-toastify';
import './MemberManagement.css';

const MemberManagement = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member',
    phone: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadMembers();
  }, [searchTerm]);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const response = await userService.getUsers({ 
        role: 'member',
        search: searchTerm 
      });
      setMembers(response.users || []);
    } catch (error) {
      toast.error('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userService.createUser(formData);
      toast.success('Member added successfully');
      setShowAddForm(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'member',
        phone: ''
      });
      loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (memberId, currentStatus) => {
    try {
      await userService.updateUser(memberId, { 
        isSuspended: !currentStatus 
      });
      toast.success(`Member ${!currentStatus ? 'suspended' : 'activated'}`);
      loadMembers();
    } catch (error) {
      toast.error('Failed to update member status');
    }
  };

  return (
    <div className="member-management">
      <div className="member-header">
        <h1>Member Management</h1>
        <button className="btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? 'Cancel' : 'Add New Member'}
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by name, email, or membership ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {showAddForm && (
        <div className="add-member-form">
          <h2>Add New Member</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength="6"
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Member'}
            </button>
          </form>
        </div>
      )}

      <div className="members-list">
        {loading ? (
          <div className="loading">Loading members...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Membership ID</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member._id}>
                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>{member.membershipId || 'N/A'}</td>
                  <td>{member.phone || 'N/A'}</td>
                  <td>
                    <span className={`status ${member.isSuspended ? 'suspended' : 'active'}`}>
                      {member.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn-small ${member.isSuspended ? 'btn-success' : 'btn-warning'}`}
                      onClick={() => handleToggleStatus(member._id, member.isSuspended)}
                    >
                      {member.isSuspended ? 'Activate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default MemberManagement;

