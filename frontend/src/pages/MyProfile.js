import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './MyProfile.css';

const MyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/users/profile');
      setProfile(response.data);
      setFormData({
        name: response.data.user.name,
        phone: response.data.user.phone || '',
        address: response.data.user.address || {}
      });
    } catch (error) {
      toast.error('Error fetching profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put('/api/users/profile', formData);
      toast.success('Profile updated successfully');
      setEditing(false);
      fetchProfile();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="my-profile">
      <div className="profile-header">
        <h1>My Profile</h1>
        <button
          className="btn-edit"
          onClick={() => setEditing(!editing)}
        >
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="profile-content">
        <div className="profile-info">
          <h2>Personal Information</h2>
          {editing ? (
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={profile.user.email} disabled />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary">Save Changes</button>
            </form>
          ) : (
            <div className="info-display">
              <div className="info-item">
                <strong>Name:</strong> {profile.user.name}
              </div>
              <div className="info-item">
                <strong>Email:</strong> {profile.user.email}
              </div>
              <div className="info-item">
                <strong>Membership ID:</strong> {profile.user.membershipId}
              </div>
              <div className="info-item">
                <strong>Phone:</strong> {profile.user.phone || 'Not provided'}
              </div>
            </div>
          )}
        </div>

        <div className="profile-stats">
          <h2>Statistics</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">Current Loans</div>
              <div className="stat-value">{profile.statistics.currentLoans}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Total Loans</div>
              <div className="stat-value">{profile.statistics.totalLoans}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Outstanding Fines</div>
              <div className="stat-value">${profile.statistics.outstandingFines.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;

