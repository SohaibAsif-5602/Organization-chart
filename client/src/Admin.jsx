import  { useState, useEffect, useCallback } from 'react';
import './Admin.css';
import { useNavigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import API_BASE_URL from './services/api.js';
import { adminApi, getAdminToken } from './services/adminApi.js';

function Admin() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('members');
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAdminToken()));
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'admin' });
  const [members, setMembers] = useState([]);
  const [bpsOptions, setBpsOptions] = useState([]);
  const [branchOptions, setBranchOptions] = useState([]);

  const [newBps, setNewBps] = useState('');
  const [editingBpsId, setEditingBpsId] = useState(null);
  const [editingBpsValue, setEditingBpsValue] = useState('');

  const [newBranch, setNewBranch] = useState('');
  const [editingBranchId, setEditingBranchId] = useState(null);
  const [editingBranchName, setEditingBranchName] = useState('');

  const [parentSearch, setParentSearch] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState(null);

  const [form, setForm] = useState({
    BPS: '',
    memberName: '',
    designation: '',
    Branch: '',
    email: '',
    contactNumber: '',
    parentId: '',
    imageLink: ''
  });

  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [modalMessage, setModalMessage] = useState(null);

  const fetchMembers = useCallback(async () => {
    try {
      const response = await adminApi.get(`${API_BASE_URL}/`);
      setMembers(response.data);
    } catch (err) {
      console.error('Error fetching members', err);
    }
  }, []);

  const fetchBps = useCallback(async () => {
    try {
      const response = await adminApi.get('/api/metadata/bps');
      setBpsOptions(response.data);
    } catch (err) {
      console.error('Error fetching BPS options', err);
    }
  }, []);

  const fetchBranches = useCallback(async () => {
    try {
      const response = await adminApi.get('/api/metadata/branches');
      setBranchOptions(response.data);
    } catch (err) {
      console.error('Error fetching branch options', err);
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    await Promise.all([fetchMembers(), fetchBps(), fetchBranches()]);
  }, [fetchMembers, fetchBps, fetchBranches]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated, fetchAllData]);

  const handleLoginInputChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await adminApi.post('/api/auth/login', loginForm);
      localStorage.setItem('adminToken', response.data.token);
      setIsAuthenticated(true);
      setModalMessage('Login successful');
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Invalid credentials');
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setEditMode(false);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === 'parentId') {
      const selectedParent = members.find((m) => m.id === value);
      setParentSearch(selectedParent ? selectedParent.memberName : '');
    }
  };

  const buildMemberPayload = () => {
    const payload = new FormData();
    payload.append('BPS', form.BPS || '');
    payload.append('memberName', form.memberName || '');
    payload.append('designation', form.designation || '');
    payload.append('Branch', form.Branch || '');
    payload.append('email', form.email || '');
    payload.append('contactNumber', form.contactNumber || '');
    payload.append('parentId', form.parentId || '');
    payload.append('imageLink', form.imageLink || '');
    if (selectedImageFile) {
      payload.append('image', selectedImageFile);
    }
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = buildMemberPayload();
      if (editMode) {
        await adminApi.put(`/api/members/${editingId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await adminApi.post('/api/members', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      await fetchAllData();
      setForm({
        BPS: '',
        memberName: '',
        designation: '',
        Branch: '',
        email: '',
        contactNumber: '',
        parentId: '',
        imageLink: '',
      });
      setParentSearch('');
      setSelectedImageFile(null);
      setEditMode(false);
      setEditingId(null);
      setModalMessage(editMode ? 'Member updated successfully' : 'Member created successfully');
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
      }
      setModalMessage(error.response?.data?.msg || 'Error saving member');
    }
  };

  const handleEdit = (member) => {
    setForm({
      BPS: member.BPS ?? '',
      memberName: member.memberName ?? '',
      designation: member.designation ?? '',
      Branch: member.Branch ?? '',
      email: member.email ?? '',
      contactNumber: member.contactNumber ?? '',
      parentId: member.parentId ?? '',
      imageLink: member.imageLink ?? '',
    });
    const parent = members.find((m) => m.id === member.parentId);
    setParentSearch(parent ? parent.memberName : '');
    setSelectedImageFile(null);
    setEditingId(member.id);
    setEditMode(true);
  };

  const handleDelete = async (id, childrenIds) => {
    if (childrenIds && childrenIds.length > 0) {
      setModalMessage('This member has children and cannot be deleted.'); // Show modal with message
      return;
    }

    try {
      await adminApi.delete(`/api/members/${id}`);
      await fetchMembers();
    } catch (error) {
      console.error("Error deleting member:", error);
      if (error.response?.status === 401) {
        logout();
      }
      setModalMessage(error.response?.data?.msg || 'Error deleting member');
    }
  };

  const handleImageUploadChange = (e) => {
    const file = e.target.files?.[0] || null;
    setSelectedImageFile(file);
  };

  const handleParentSearch = (e) => {
    const value = e.target.value;
    setParentSearch(value);

    const exactMatch = members.find(
      (member) => member.memberName.toLowerCase() === value.toLowerCase() && member.id !== editingId
    );

    setForm((prev) => ({
      ...prev,
      parentId: exactMatch ? exactMatch.id : '',
    }));
  };

  const handleParentSelect = (id) => {
    const selectedParent = members.find((member) => member.id === id);
    setForm((prev) => ({ ...prev, parentId: id }));
    setParentSearch(selectedParent ? selectedParent.memberName : '');
  };

  const filteredParents = members
    .filter((member) => member.id !== editingId)
    .filter((member) =>
      member.memberName.toLowerCase().includes(parentSearch.toLowerCase())
    );

  const createBps = async () => {
    try {
      await adminApi.post('/api/metadata/bps', { value: newBps });
      setNewBps('');
      await fetchBps();
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Error creating BPS');
    }
  };

  const updateBps = async () => {
    try {
      await adminApi.put(`/api/metadata/bps/${editingBpsId}`, { value: editingBpsValue });
      setEditingBpsId(null);
      setEditingBpsValue('');
      await fetchBps();
      await fetchMembers();
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Error updating BPS');
    }
  };

  const deleteBps = async (id) => {
    try {
      await adminApi.delete(`/api/metadata/bps/${id}`);
      await fetchBps();
      await fetchMembers();
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Error deleting BPS');
    }
  };

  const createBranch = async () => {
    try {
      await adminApi.post('/api/metadata/branches', { name: newBranch });
      setNewBranch('');
      await fetchBranches();
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Error creating branch');
    }
  };

  const updateBranch = async () => {
    try {
      await adminApi.put(`/api/metadata/branches/${editingBranchId}`, { name: editingBranchName });
      setEditingBranchId(null);
      setEditingBranchName('');
      await fetchBranches();
      await fetchMembers();
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Error updating branch');
    }
  };

  const deleteBranch = async (id) => {
    try {
      await adminApi.delete(`/api/metadata/branches/${id}`);
      await fetchBranches();
      await fetchMembers();
    } catch (error) {
      setModalMessage(error.response?.data?.msg || 'Error deleting branch');
    }
  };

  const closeModal = () => {
    setModalMessage(null);
  };

  const resolveImageUrl = (imageLink) => {
    if (!imageLink) return '';
    if (imageLink.startsWith('http://') || imageLink.startsWith('https://')) {
      return imageLink;
    }
    if (imageLink.startsWith('/')) {
      return `${API_BASE_URL}${imageLink}`;
    }
    return imageLink;
  };

  const adminSections = [
    { id: 'members', label: 'Create / Edit Member' },
    { id: 'bps', label: 'BPS Options' },
    { id: 'branches', label: 'Branch Options' },
    { id: 'list', label: 'Members List' },
  ];

  if (!isAuthenticated) {
    return (
      <div>
        <Header title="Admin Login">
          <button className="page-header__btn" onClick={() => navigate('/')}>
            Go to Chart
          </button>
        </Header>
        <div className="admin-container login-wrapper">
          <form className="login-form" onSubmit={handleLogin}>
            <h2>Admin Panel Login</h2>
            <p className="hint">Default credentials: admin / admin</p>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={loginForm.username}
              onChange={handleLoginInputChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={handleLoginInputChange}
              required
            />
            <button type="submit">Login</button>
          </form>
        </div>

        {modalMessage && (
          <div className="modal">
            <div className="modal-content">
              <p>{modalMessage}</p>
              <button onClick={closeModal}>Close</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <Header title="National Assembly Organization Chart">
        <button className="page-header__btn" onClick={logout}>Logout</button>
        <button className="page-header__btn" onClick={() => navigate('/')}>
          Go to Chart
        </button>
      </Header>

      <div className="admin-container admin-layout">
        <aside className="admin-sidenav">
          <h3>Admin Menu</h3>
          <div className="admin-sidenav__items">
            {adminSections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`admin-sidenav__btn ${activeSection === section.id ? 'active' : ''}`}
                onClick={() => setActiveSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
        </aside>

        <section className="admin-content">
          {activeSection === 'members' && (
            <>
              <h2>{editMode ? 'Update Member' : 'Create Member'}</h2>
              <form onSubmit={handleSubmit} className="member-form">
                <select name="BPS" value={form.BPS} onChange={handleChange}>
                  <option value="">Select BPS</option>
                  {bpsOptions.map((bps) => (
                    <option key={bps.id} value={bps.value}>{bps.value}</option>
                  ))}
                </select>

                <input type="text" name="memberName" placeholder="Member Name" value={form.memberName} onChange={handleChange} required />
                <input type="text" name="designation" placeholder="Designation" value={form.designation} onChange={handleChange} />

                <select name="Branch" value={form.Branch} onChange={handleChange}>
                  <option value="">Select Branch</option>
                  {branchOptions.map((branch) => (
                    <option key={branch.id} value={branch.name}>{branch.name}</option>
                  ))}
                </select>

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  name="contactNumber"
                  placeholder="Contact Number"
                  value={form.contactNumber}
                  onChange={handleChange}
                />

                <div className="parent-search-block">
                  <input
                    type="text"
                    placeholder="Search parent by name"
                    value={parentSearch}
                    onChange={handleParentSearch}
                  />
                  <select
                    name="parentId"
                    value={form.parentId}
                    onChange={(e) => handleParentSelect(e.target.value)}
                  >
                    <option value="">No Parent (Root)</option>
                    {filteredParents.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.memberName} ({member.designation || 'No designation'})
                      </option>
                    ))}
                  </select>
                </div>

                <input type="text" name="imageLink" placeholder="Image URL (optional)" value={form.imageLink} onChange={handleChange} />
                <input type="file" accept="image/*" onChange={handleImageUploadChange} />
                <button type="submit">{editMode ? 'Update' : 'Add'} Member</button>
              </form>
            </>
          )}

          {activeSection === 'bps' && (
            <div className="meta-panel">
              <h3>BPS CRUD</h3>
              <div className="inline-actions">
                <input
                  type="number"
                  placeholder="New BPS"
                  value={newBps}
                  onChange={(e) => setNewBps(e.target.value)}
                />
                <button type="button" onClick={createBps}>Add BPS</button>
              </div>

              <ul className="meta-list">
                {bpsOptions.map((bps) => (
                  <li key={bps.id}>
                    {editingBpsId === bps.id ? (
                      <>
                        <input
                          type="number"
                          value={editingBpsValue}
                          onChange={(e) => setEditingBpsValue(e.target.value)}
                        />
                        <button type="button" onClick={updateBps}>Save</button>
                        <button type="button" onClick={() => setEditingBpsId(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <span>BPS {bps.value}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBpsId(bps.id);
                            setEditingBpsValue(String(bps.value));
                          }}
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => deleteBps(bps.id)}>Delete</button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeSection === 'branches' && (
            <div className="meta-panel">
              <h3>Branch CRUD</h3>
              <div className="inline-actions">
                <input
                  type="text"
                  placeholder="New Branch"
                  value={newBranch}
                  onChange={(e) => setNewBranch(e.target.value)}
                />
                <button type="button" onClick={createBranch}>Add Branch</button>
              </div>

              <ul className="meta-list">
                {branchOptions.map((branch) => (
                  <li key={branch.id}>
                    {editingBranchId === branch.id ? (
                      <>
                        <input
                          type="text"
                          value={editingBranchName}
                          onChange={(e) => setEditingBranchName(e.target.value)}
                        />
                        <button type="button" onClick={updateBranch}>Save</button>
                        <button type="button" onClick={() => setEditingBranchId(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <span>{branch.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBranchId(branch.id);
                            setEditingBranchName(branch.name);
                          }}
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => deleteBranch(branch.id)}>Delete</button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeSection === 'list' && (
            <>
              <h2>Members List</h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>BPS</th>
                      <th>Member Name</th>
                      <th>Designation</th>
                      <th>Branch</th>
                      <th>Email</th>
                      <th>Contact</th>
                      <th>Parent</th>
                      <th>Children IDs</th>
                      <th>Image</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member) => (
                      <tr key={member.id}>
                        <td>{member.id}</td>
                        <td>{member.BPS}</td>
                        <td>{member.memberName}</td>
                        <td>{member.designation}</td>
                        <td>{member.Branch}</td>
                        <td>{member.email || '-'}</td>
                        <td>{member.contactNumber || '-'}</td>
                        <td>{members.find((m) => m.id === member.parentId)?.memberName || '-'}</td>
                        <td>{Array.isArray(member.childrenIds) ? member.childrenIds.join(', ') : member.childrenIds}</td>
                        <td>
                          {member.imageLink ? (
                            <a href={resolveImageUrl(member.imageLink)} target="_blank" rel="noreferrer">View</a>
                          ) : '-'}
                        </td>
                        <td>
                          <button type="button" onClick={() => {
                            handleEdit(member);
                            setActiveSection('members');
                          }}>
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDelete(member.id, member.childrenIds)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>

      {modalMessage && (
        <div className="modal">
          <div className="modal-content">
            <p>{modalMessage}</p>
            <button onClick={closeModal}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
