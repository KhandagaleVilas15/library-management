import React, { useState, useEffect } from 'react';
import { settingsService } from '../services';
import { toast } from 'react-toastify';
import './Settings.css';

const Settings = () => {
  const [userSettings, setUserSettings] = useState({
    theme: 'light',
    language: 'en',
    notifications: {
      email: true,
      sms: false,
      inApp: true
    }
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await settingsService.getUserSettings();
      setUserSettings(settings);
    } catch (error) {
      console.error('Failed to load settings');
    }
  };

  const handleSettingsUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await settingsService.updateUserSettings(userSettings);
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await settingsService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      toast.success('Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings">
      <h1>Settings</h1>

      <div className="settings-sections">
        <div className="settings-section">
          <h2>User Preferences</h2>
          <form onSubmit={handleSettingsUpdate}>
            <div className="form-group">
              <label>Theme</label>
              <select
                value={userSettings.theme}
                onChange={(e) => setUserSettings({ ...userSettings, theme: e.target.value })}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            <div className="form-group">
              <label>Language</label>
              <select
                value={userSettings.language}
                onChange={(e) => setUserSettings({ ...userSettings, language: e.target.value })}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
              </select>
            </div>

            <div className="form-group">
              <label>Notifications</label>
              <div className="checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={userSettings.notifications.email}
                    onChange={(e) => setUserSettings({
                      ...userSettings,
                      notifications: {
                        ...userSettings.notifications,
                        email: e.target.checked
                      }
                    })}
                  />
                  Email Notifications
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={userSettings.notifications.sms}
                    onChange={(e) => setUserSettings({
                      ...userSettings,
                      notifications: {
                        ...userSettings.notifications,
                        sms: e.target.checked
                      }
                    })}
                  />
                  SMS Notifications
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={userSettings.notifications.inApp}
                    onChange={(e) => setUserSettings({
                      ...userSettings,
                      notifications: {
                        ...userSettings.notifications,
                        inApp: e.target.checked
                      }
                    })}
                  />
                  In-App Notifications
                </label>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        </div>

        <div className="settings-section">
          <h2>Change Password</h2>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                required
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                required
                minLength="6"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;

