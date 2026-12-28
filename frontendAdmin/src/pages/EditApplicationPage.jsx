import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/api.jsx';
import {
  getApplications,
  updateApplication,
  deleteApplication
} from '../data/applicationsStore';
import '../style/AdminPages.css';

const splitFullName = (fullName = '') => {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  return {
    givenName: parts.slice(0, -1).join(' '),
    surname: parts.at(-1) || '',
  };
};

export default function EditApplicationPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const [editForm, setEditForm] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadApps = async () => {
    try {
      const response = await API.get('/clients');
      const dbClients = response.data;
      if (Array.isArray(dbClients)) {
        const mappedDb = dbClients.map((c, idx) => {
          const nameParts = splitFullName(c.FullName);
          let ref = (c.referenceNo || c.refNo || '').trim();
          if (!ref) {
            const shortHash = c._id ? String(c._id).slice(-6).toUpperCase() : `${100000 + idx}`;
            ref = `2026-${shortHash}`;
          }
          return {
            id: c._id || ref,
            mongoId: c._id,
            referenceNo: ref,
            idType: 'passport',
            idNumber: c.PassportNumber || 'N/A',
            email: c.Email || 'N/A',
            surname: c.Surname || nameParts.surname || 'N/A',
            givenName: c.GivenName || nameParts.givenName,
            dob: c.DOB && !Number.isNaN(new Date(c.DOB).getTime()) ? new Date(c.DOB).toISOString().split('T')[0] : '',
            placeOfBirth: c.POB || '',
            placeOfIssue: c.placeOfIssue || '',
            visaNumber: c.eVisaNumber || c.stickerNumber || '',
            issueDate: c.issueDate || '',
            expiryDate: c.expiryDate || '',
            entries: c.entries || '',
            photo: c.photo || '',
            category: c.Category || 'Tourist Visa',
            status: c.Status || 'Pending',
            submissionDate: c.createdAt ? new Date(c.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            effectiveDate: '',
            remarks: c.Paragraph || ''
          };
        });

        setApplications(mappedDb);
        setErrorMsg('');
        return;
      }
    } catch (e) {
      console.warn('Could not fetch applications from backend DB:', e.message);
      setErrorMsg(e.response?.data?.message || 'Could not load application records. Check that the backend is running and your admin session is valid.');
      setApplications([]);
      return;
    }
  };

  useEffect(() => {
    loadApps();
  }, []);

  const handleSelectForEdit = (app) => {
    setSelectedApp(app);
    setEditForm({ ...app });
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Choose a valid passport photo image.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Passport photo must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setEditForm((prev) => ({ ...prev, photo: String(reader.result || '') }));
    reader.onerror = () => setErrorMsg('Could not read the selected photo.');
    reader.readAsDataURL(file);
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!editForm || !selectedApp) return;

    if (!editForm.idNumber || !editForm.surname) {
      setErrorMsg('Mandatory fields (ID Number, Name) cannot be empty.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (editForm.status === 'Approved') {
      const missing = [
        !String(editForm.placeOfIssue || '').trim() && 'Issued At',
        !String(editForm.issueDate || '').trim() && 'Date of Issue',
        !String(editForm.visaNumber || '').trim() && 'Visa No.',
        !String(editForm.referenceNo || '').trim() && 'Request Id',
        !String(editForm.expiryDate || '').trim() && 'Valid Until',
        !String(editForm.entries || '').trim() && 'Entrances',
      ].filter(Boolean);
      if (missing.length) {
        setErrorMsg(`Approved applications need: ${missing.join(', ')}.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setIsSaving(true);
    try {
      // Persist first so a backend error never reports or displays a local-only edit.
      if (selectedApp.mongoId) {
        await API.put(`/clients/${selectedApp.mongoId}`, {
          referenceNo: editForm.referenceNo,
          refNo: editForm.referenceNo,
          PassportNumber: editForm.idNumber,
          FullName: `${editForm.givenName ? `${editForm.givenName} ` : ''}${editForm.surname}`.trim(),
          GivenName: editForm.givenName,
          Surname: editForm.surname,
          Email: editForm.email,
          Category: editForm.category,
          Status: editForm.status,
          Paragraph: editForm.remarks,
          DOB: editForm.dob || null,
          POB: editForm.placeOfBirth,
          placeOfIssue: editForm.placeOfIssue,
          eVisaNumber: editForm.visaNumber,
          stickerNumber: editForm.visaNumber,
          issueDate: editForm.issueDate,
          expiryDate: editForm.expiryDate,
          entries: editForm.entries,
          photo: editForm.photo || '',
        });
      } else {
        updateApplication(selectedApp.id, editForm);
      }

      setSuccessMsg(`Application ${editForm.referenceNo} updated successfully!`);
      setErrorMsg('');
      await loadApps();
      setSelectedApp({ ...selectedApp, ...editForm, id: selectedApp.id, mongoId: selectedApp.mongoId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error updating application.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id, refNo) => {
    if (window.confirm(`Are you sure you want to delete Application ${refNo}?`)) {
      try {
        if (selectedApp?.mongoId) await API.delete(`/clients/${selectedApp.mongoId}`);
        deleteApplication(id);
        setSuccessMsg(`Application ${refNo} deleted successfully.`);
        setErrorMsg('');
        setSelectedApp(null);
        setEditForm(null);
        await loadApps();
      } catch (error) {
        console.warn('Error deleting application:', error.message);
        setErrorMsg(error.response?.data?.message || 'Could not delete application.');
      }
    }
  };

  const [showAll, setShowAll] = useState(false);

  // Filter apps by either Passport Number OR Reference Number (or Name / Email / Status)
  const hasSearch = searchTerm.trim().length > 0;

  const filteredApps = applications.filter((app) => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return showAll;
    return (
      (app.referenceNo && app.referenceNo.toLowerCase().includes(query)) ||
      (app.idNumber && app.idNumber.toLowerCase().includes(query)) ||
      (app.surname && app.surname.toLowerCase().includes(query)) ||
      (app.email && app.email.toLowerCase().includes(query)) ||
      (app.status && app.status.toLowerCase().includes(query))
    );
  });

  return (
    <div className="admin-page-container">
      <div className="admin-card">
        <div className="admin-card-header flex-between">
          <div>
            <h2>✏️ Edit & Manage Applications</h2>
            <p className="header-subtitle">
              Search by Passport No. or Reference No. to view, edit, or remove application records
            </p>
          </div>
          <button
            type="button"
            className="btn-admin-primary"
            onClick={() => navigate('/new-application')}
          >
            ➕ Register New Application
          </button>
        </div>

        <div className="admin-card-body">
          {successMsg && (
            <div className="admin-alert alert-success">
              <span className="alert-icon">✅</span>
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="admin-alert alert-error">
              <span className="alert-icon">⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Search Filter Bar */}
          <div className="search-filter-box">
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="admin-input search-field"
                placeholder="Type Passport No. or Reference No. to search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setSearchTerm('')}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                className="btn-admin-secondary btn-admin-sm"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll ? '🙈 Hide All' : '👁️ Show All Records'}
              </button>

              <div className="count-badge">
                {hasSearch || showAll ? `Found: ${filteredApps.length}` : 'Search Required'}
              </div>
            </div>
          </div>

          {/* Applications Data Table */}
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ref No.</th>
                  <th>Applicant Name</th>
                  <th>ID Number</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Sub. Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center no-data" style={{ padding: '36px 16px' }}>
                      {!hasSearch && !showAll ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '1.8rem' }}>🔍</span>
                          <span style={{ fontWeight: 'bold', color: '#1e3a8a', fontSize: '0.95rem' }}>
                            Please enter a Passport Number or Reference Number above to search for records.
                          </span>
                          <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            (You can search by Passport No., Reference No., Applicant Name, or Email)
                          </span>
                        </div>
                      ) : (
                        <span>No matching application records found for your search query.</span>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((app) => {
                    const isSelected = selectedApp?.id === app.id;
                    return (
                      <tr
                        key={app.id}
                        className={isSelected ? 'row-selected' : ''}
                      >
                        <td className="font-mono font-bold">{app.referenceNo}</td>
                        <td>{app.givenName ? `${app.givenName} ${app.surname}` : app.surname}</td>
                        <td>
                          <span className="id-badge">{app.idType}</span> {app.idNumber}
                        </td>
                        <td className="small-text">{app.category}</td>
                        <td>
                          <span className={`status-pill status-${app.status.toLowerCase().replace(/\s+/g, '-')}`}>
                            {app.status}
                          </span>
                        </td>
                        <td>{app.submissionDate}</td>
                        <td>
                          <button
                            type="button"
                            className="btn-admin-sm btn-admin-primary"
                            onClick={() => handleSelectForEdit(app)}
                          >
                            Edit ✏️
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Edit Application Form Panel */}
          {selectedApp && editForm && (
            <div className="edit-panel-container" id="edit-form-panel">
              <div className="edit-panel-header">
                <h3>Editing Application: <code className="code-highlight">{selectedApp.referenceNo}</code></h3>
                <button
                  type="button"
                  className="close-panel-btn"
                  onClick={() => {
                    setSelectedApp(null);
                    setEditForm(null);
                  }}
                >
                  ✕ Close Edit Mode
                </button>
              </div>

              <form onSubmit={handleSaveUpdate} className="admin-form">
                <div className="form-grid-3">
                  <div className="admin-form-group">
                    <label htmlFor="editRefNo">Reference Number</label>
                    <input
                      type="text"
                      id="editRefNo"
                      name="referenceNo"
                      className="admin-input font-mono"
                      value={editForm.referenceNo}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="editStatus">Status *</label>
                    <select
                      id="editStatus"
                      name="status"
                      className="admin-select status-select"
                      value={editForm.status}
                      onChange={handleFormChange}
                    >
                      <option value="Under Review">Under Review ⏳</option>
                      <option value="Approved">Approved ✅</option>
                      <option value="Pending Documents">Pending Documents 📄</option>
                      <option value="Processing">Processing ⚙️</option>
                      <option value="Rejected">Rejected ❌</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="editCategory">Category</label>
                    <select
                      id="editCategory"
                      name="category"
                      className="admin-select"
                      value={editForm.category}
                      onChange={handleFormChange}
                    >
                      <option value="Student Visa">Student Visa</option>
                      <option value="Study Visa">Study Visa</option>
                      <option value="Work Visa">Work Visa</option>
                      <option value="Tourist Visa">Tourist Visa</option>
                      <option value="Immigration Non-Resident Workers">Immigration Non-Resident Workers</option>
                      <option value="Immigration Stay/Residence">Immigration Stay/Residence</option>
                      <option value="Traffic Affairs">Traffic Affairs</option>
                      <option value="Immigration Other">Immigration Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid-3">
                  <div className="admin-form-group">
                    <label htmlFor="editIdType">Identification Type</label>
                    <select
                      id="editIdType"
                      name="idType"
                      className="admin-select"
                      value={editForm.idType}
                      onChange={handleFormChange}
                    >
                      <option value="passport">Passport Number</option>
                      <option value="id_card">Identity Card Number</option>
                      <option value="work_permit">Work Permit Number</option>
                      <option value="app_no">Application Number</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="editIdNumber">ID / Passport Number</label>
                    <input
                      type="text"
                      id="editIdNumber"
                      name="idNumber"
                      className="admin-input"
                      value={editForm.idNumber}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="editEmail">Email Address</label>
                    <input
                      type="email"
                      id="editEmail"
                      name="email"
                      className="admin-input"
                      value={editForm.email}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-3">
                  <div className="admin-form-group">
                    <label htmlFor="editGivenName">Given Name(s)</label>
                    <input
                      type="text"
                      id="editGivenName"
                      name="givenName"
                      className="admin-input"
                      value={editForm.givenName || ''}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="editSurname">Surname / Family Name</label>
                    <input
                      type="text"
                      id="editSurname"
                      name="surname"
                      className="admin-input"
                      value={editForm.surname}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="editDob">Date of Birth</label>
                    <input
                      type="date"
                      id="editDob"
                      name="dob"
                      className="admin-input"
                      value={editForm.dob}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="admin-form-group">
                    <label htmlFor="editPlaceOfBirth">Application Place</label>
                    <input type="text" id="editPlaceOfBirth" name="placeOfBirth" className="admin-input" value={editForm.placeOfBirth} onChange={handleFormChange} required />
                  </div>
                  <div className="admin-form-group">
                    <label htmlFor="editPlaceOfIssue">Issued At{editForm.status === 'Approved' ? ' *' : ''}</label>
                    <input type="text" id="editPlaceOfIssue" name="placeOfIssue" className="admin-input" value={editForm.placeOfIssue || ''} onChange={handleFormChange} required={editForm.status === 'Approved'} />
                  </div>
                  <div className="admin-form-group">
                    <label htmlFor="editVisaNumber">Visa No.{editForm.status === 'Approved' ? ' *' : ''}</label>
                    <input type="text" id="editVisaNumber" name="visaNumber" className="admin-input" value={editForm.visaNumber || ''} onChange={handleFormChange} required={editForm.status === 'Approved'} />
                  </div>
                  <div className="admin-form-group">
                    <label htmlFor="editIssueDate">Date of Issue{editForm.status === 'Approved' ? ' *' : ''}</label>
                    <input type="text" id="editIssueDate" name="issueDate" className="admin-input" placeholder="YYYY-MM-DD" value={editForm.issueDate || ''} onChange={handleFormChange} required={editForm.status === 'Approved'} />
                  </div>
                  <div className="admin-form-group">
                    <label htmlFor="editExpiryDate">Valid Until{editForm.status === 'Approved' ? ' *' : ''}</label>
                    <input type="text" id="editExpiryDate" name="expiryDate" className="admin-input" placeholder="YYYY-MM-DD" value={editForm.expiryDate || ''} onChange={handleFormChange} required={editForm.status === 'Approved'} />
                  </div>
                  <div className="admin-form-group">
                    <label htmlFor="editEntries">Entrances{editForm.status === 'Approved' ? ' *' : ''}</label>
                    <select id="editEntries" name="entries" className="admin-select" value={editForm.entries || ''} onChange={handleFormChange} required={editForm.status === 'Approved'}>
                      <option value="">Select entries</option>
                      <option value="ONE">ONE</option>
                      <option value="MULTIPLE">MULTIPLE</option>
                    </select>
                  </div>
                </div>

                <div className="admin-form-group admin-photo-field">
                  <label>Applicant passport photo</label>
                  <div className="admin-photo-upload-row">
                    <label htmlFor="editPassportPhoto" className="admin-photo-picker">{editForm.photo ? 'Replace passport photo' : 'Choose passport photo'}</label>
                    <input type="file" id="editPassportPhoto" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} hidden />
                    {editForm.photo && <img className="admin-photo-preview" src={editForm.photo} alt="Passport photo preview" />}
                    {editForm.photo && <button type="button" className="btn-admin-secondary" onClick={() => setEditForm((previous) => ({ ...previous, photo: '' }))}>Remove photo</button>}
                    {!editForm.photo && <span className="admin-photo-empty-note">No photo uploaded for this record</span>}
                  </div>
                  <small className="admin-photo-help">JPG, PNG, or WEBP · up to 5 MB</small>
                </div>

                <div className="admin-form-group">
                  <label htmlFor="editRemarks">Official Admin Remarks / Notes</label>
                  <textarea
                    id="editRemarks"
                    name="remarks"
                    rows="3"
                    className="admin-textarea"
                    value={editForm.remarks || ''}
                    onChange={handleFormChange}
                  ></textarea>
                </div>

                {isSaving && (
                  <div className="admin-loading-overlay">
                    <div className="admin-spinner"></div>
                    <div>
                      <strong style={{ color: '#0369a1', fontSize: '0.98rem' }}>
                        ⏳ Updating Application Record...
                      </strong>
                      <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#334155' }}>
                        Please wait while the updates are saved to the database.
                      </p>
                    </div>
                  </div>
                )}

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    className="btn-admin-primary"
                    disabled={isSaving}
                    style={{ opacity: isSaving ? 0.8 : 1, cursor: isSaving ? 'not-allowed' : 'pointer' }}
                  >
                    {isSaving ? (
                      <>
                        <span className="btn-spinner"></span>
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      "💾 Save Changes"
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn-admin-danger"
                    onClick={() => handleDelete(selectedApp.id, selectedApp.referenceNo)}
                  >
                    🗑️ Delete Application
                  </button>
                  <button
                    type="button"
                    className="btn-admin-secondary"
                    onClick={() => {
                      setSelectedApp(null);
                      setEditForm(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
