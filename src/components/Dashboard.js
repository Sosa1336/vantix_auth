import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function Dashboard() {
  const { user, logout } = useAuth();
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLicense, setEditingLicense] = useState(null);
  const [formData, setFormData] = useState({
    key: '',
    name: '',
    type: 'standard',
    status: 'active',
    expiryDate: ''
  });

  useEffect(() => {
    fetchLicenses();
  }, []);

  const fetchLicenses = async () => {
    try {
      const response = await axios.get(`${API_URL}/licenses`);
      setLicenses(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch licenses');
      console.error('Error fetching licenses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLicense = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/licenses`, formData);
      setShowModal(false);
      setFormData({ key: '', name: '', type: 'standard', status: 'active', expiryDate: '' });
      fetchLicenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create license');
    }
  };

  const handleUpdateLicense = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/licenses/${editingLicense.id}`, formData);
      setShowModal(false);
      setEditingLicense(null);
      setFormData({ key: '', name: '', type: 'standard', status: 'active', expiryDate: '' });
      fetchLicenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update license');
    }
  };

  const handleDeleteLicense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this license?')) {
      return;
    }
    try {
      await axios.delete(`${API_URL}/licenses/${id}`);
      fetchLicenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete license');
    }
  };

  const openEditModal = (license) => {
    setEditingLicense(license);
    setFormData({
      key: license.key,
      name: license.name,
      type: license.type,
      status: license.status,
      expiryDate: license.expiryDate ? license.expiryDate.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingLicense(null);
    setFormData({ key: '', name: '', type: 'standard', status: 'active', expiryDate: '' });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingLicense(null);
    setFormData({ key: '', name: '', type: 'standard', status: 'active', expiryDate: '' });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'status-badge active';
      case 'inactive':
        return 'status-badge inactive';
      case 'expired':
        return 'status-badge expired';
      default:
        return 'status-badge';
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>License Dashboard</h1>
          <p>Welcome, {user?.username}!</p>
        </div>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        <div className="dashboard-actions">
          <button onClick={openCreateModal} className="create-button">
            + Create New License
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading licenses...</div>
        ) : (
          <div className="licenses-table-container">
            <table className="licenses-table">
              <thead>
                <tr>
                  <th>License Key</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Expiry Date</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {licenses.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="no-data">
                      No licenses found. Create your first license!
                    </td>
                  </tr>
                ) : (
                  licenses.map((license) => (
                    <tr key={license.id}>
                      <td className="license-key">{license.key}</td>
                      <td>{license.name}</td>
                      <td>{license.type}</td>
                      <td>
                        <span className={getStatusBadgeClass(license.status)}>
                          {license.status}
                        </span>
                      </td>
                      <td>
                        {license.expiryDate
                          ? new Date(license.expiryDate).toLocaleDateString()
                          : 'No expiry'}
                      </td>
                      <td>
                        {new Date(license.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button
                          onClick={() => openEditModal(license)}
                          className="edit-button"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteLicense(license.id)}
                          className="delete-button"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingLicense ? 'Edit License' : 'Create New License'}</h2>
            <form onSubmit={editingLicense ? handleUpdateLicense : handleCreateLicense}>
              <div className="form-group">
                <label>License Key</label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                  required
                  placeholder="Enter license key"
                />
              </div>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Enter license name"
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
              <div className="form-group">
                <label>Expiry Date (optional)</label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={closeModal} className="cancel-button">
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  {editingLicense ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

