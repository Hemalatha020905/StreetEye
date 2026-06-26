import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase/config';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, collection, onSnapshot, deleteDoc, updateDoc } from 'firebase/firestore';
import emailjs from '@emailjs/browser';

const ADMIN_PASSWORD = 'admin@streeteye2024';
const EMAILJS_SERVICE_ID = 'service_jtk5c0g';
const EMAILJS_TEMPLATE_ID = 'template_nswzbci';
const EMAILJS_PUBLIC_KEY = 'bc47FvDyNp43BYaZl';

const departments = [
  '🚧 Roads & Infrastructure',
  '💧 Water & Sewage',
  '💡 Electricity & Lighting',
  '🗑️ Waste Management',
  '🌳 Parks & Environment',
  '🏛️ General Administration',
];

function AdminPage() {
  const [isAuth, setIsAuth] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [authorities, setAuthorities] = useState([]);
  const [requests, setRequests] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('requests');

  useEffect(() => {
    if (!isAuth) return;
    const unsub1 = onSnapshot(collection(db, 'authorities'), snap => {
      setAuthorities(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsub2 = onSnapshot(collection(db, 'requests'), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setRequests(data.sort((a, b) => b.createdAt - a.createdAt));
    });
    return () => { unsub1(); unsub2(); };
  }, [isAuth]);

  const handleAdminLogin = () => {
    if (adminPass === ADMIN_PASSWORD) { setIsAuth(true); setError(''); }
    else setError('Wrong admin password!');
  };

  const handleApproveRequest = async (req) => {
    const tempPassword = 'Street@' + Math.random().toString(36).slice(2, 8);
    setLoading(true);
    try {
      // Create Firebase account
      const result = await createUserWithEmailAndPassword(auth, req.email, tempPassword);
      await setDoc(doc(db, 'authorities', result.user.uid), {
        name: req.name,
        email: req.email,
        department: req.department,
        phone: req.phone,
        role: 'authority',
        approved: true,
        issuesResolved: 0,
        createdAt: new Date(),
      });

      // Update request status
      await updateDoc(doc(db, 'requests', req.id), {
        status: 'approved',
        tempPassword: tempPassword,
      });

      // Send email automatically!
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_name: req.name,
          to_email: req.email,
          password: tempPassword,
          department: req.department,
        },
        EMAILJS_PUBLIC_KEY
      );

      setSuccess(`✅ ${req.name} approved & email sent to ${req.email}! Password: ${tempPassword}`);
      setTimeout(() => setSuccess(''), 10000);
    } catch(e) {
      console.error(e);
      if (e.code === 'auth/email-already-in-use') setError('This email already has an account!');
      else setError('Failed to approve. Try again! Error: ' + e.message);
      setTimeout(() => setError(''), 5000);
    }
    setLoading(false);
  };

  const handleRejectRequest = async (req) => {
    if (window.confirm(`Reject ${req.name}'s request?`)) {
      await updateDoc(doc(db, 'requests', req.id), { status: 'rejected' });

      // Send rejection email
      try {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            to_name: req.name,
            to_email: req.email,
            password: 'N/A - Request Rejected',
            department: req.department,
          },
          EMAILJS_PUBLIC_KEY
        );
      } catch(e) { console.log('Email failed', e); }

      setSuccess(`❌ ${req.name}'s request rejected.`);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleCreateAuthority = async () => {
    if (!name || !email || !password || !department) {
      setError('Please fill all fields!'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters!'); return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'authorities', result.user.uid), {
        name, email, department,
        role: 'authority',
        approved: true,
        issuesResolved: 0,
        createdAt: new Date(),
      });

      // Send email with credentials
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_name: name,
          to_email: email,
          password: password,
          department: department,
        },
        EMAILJS_PUBLIC_KEY
      );

      setSuccess(`✅ Account created & email sent to ${email}!`);
      setName(''); setEmail(''); setPassword(''); setDepartment('');
      setTimeout(() => setSuccess(''), 4000);
    } catch (e) {
      if (e.code === 'auth/email-already-in-use') setError('Email already exists!');
      else setError('Failed to create account. Try again!');
    }
    setLoading(false);
  };

  const handleDelete = async (authority) => {
    if (window.confirm(`Delete ${authority.name}'s account?`)) {
      await deleteDoc(doc(db, 'authorities', authority.id));
      setSuccess(`🗑️ ${authority.name} removed!`);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');

  if (!isAuth) {
    return (
      <div className="page" style={{maxWidth: 400}}>
        <div className="card" style={{marginTop:'2rem', textAlign:'center'}}>
          <div style={{fontSize:'3rem'}}>👑</div>
          <h2 style={{color:'#0F6E56', margin:'0.5rem 0'}}>Admin Panel</h2>
          <p style={{color:'#718096', fontSize:'0.85rem', marginBottom:'1.5rem'}}>
            Only for StreetEye administrators
          </p>
          {error && (
            <div style={{background:'#FCEBEB', borderRadius:10, padding:'0.75rem', marginBottom:'1rem', color:'#A32D2D', fontSize:'0.85rem'}}>
              ⚠️ {error}
            </div>
          )}
          <div className="form-group">
            <input type="password" placeholder="Enter admin password"
              value={adminPass} onChange={e => setAdminPass(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdminLogin()} />
          </div>
          <button className="btn btn-primary" onClick={handleAdminLogin}>
            👑 Login as Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">

      {/* Header */}
      <div className="card" style={{background:'linear-gradient(135deg, #1a1a2e, #16213e)', color:'white', marginBottom:'1.5rem'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <div style={{fontSize:'1.5rem', fontWeight:700}}>👑 Admin Panel</div>
            <div style={{fontSize:'0.85rem', opacity:0.7, marginTop:'2px'}}>Manage authority accounts</div>
          </div>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:'1.8rem', fontWeight:700}}>{authorities.length}</div>
            <div style={{fontSize:'0.8rem', opacity:0.7}}>Total Authorities</div>
            <button onClick={() => setIsAuth(false)} style={{marginTop:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', borderRadius:8, padding:'0.3rem 0.8rem', color:'white', cursor:'pointer', fontSize:'0.8rem'}}>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:'flex', gap:'0.5rem', marginBottom:'1rem'}}>
        {['requests', 'create', 'authorities'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              flex:1, padding:'0.6rem', borderRadius:10, border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.85rem',
              background: activeTab === tab ? '#0F6E56' : '#f1f5f9',
              color: activeTab === tab ? 'white' : '#718096',
            }}>
            {tab === 'requests'
              ? `📩 Requests ${pendingRequests.length > 0 ? `(${pendingRequests.length})` : ''}`
              : tab === 'create' ? '➕ Create' : '🏛️ Authorities'}
          </button>
        ))}
      </div>

      {success && (
        <div style={{background:'#E1F5EE', borderRadius:10, padding:'0.75rem', marginBottom:'1rem', color:'#085041', fontSize:'0.85rem'}}>
          {success}
        </div>
      )}
      {error && (
        <div style={{background:'#FCEBEB', borderRadius:10, padding:'0.75rem', marginBottom:'1rem', color:'#A32D2D', fontSize:'0.85rem'}}>
          ⚠️ {error}
        </div>
      )}

      {/* REQUESTS TAB */}
      {activeTab === 'requests' && (
        <div className="card">
          <h3 style={{color:'#0F6E56', marginBottom:'1rem'}}>
            📩 Pending Requests ({pendingRequests.length})
          </h3>

          {pendingRequests.length === 0 && (
            <p style={{color:'#718096', textAlign:'center'}}>No pending requests! 🎉</p>
          )}

          {pendingRequests.map(req => (
            <div key={req.id} style={{border:'1.5px solid #e2e8f0', borderRadius:12, padding:'1rem', marginBottom:'1rem'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'0.5rem'}}>
                <div>
                  <div style={{fontWeight:700, fontSize:'1rem'}}>👤 {req.name}</div>
                  <div style={{fontSize:'0.82rem', color:'#718096', marginTop:'3px'}}>📧 {req.email}</div>
                  <div style={{fontSize:'0.82rem', color:'#718096'}}>🏛️ {req.department}</div>
                  <div style={{fontSize:'0.82rem', color:'#718096'}}>📞 {req.phone}</div>
                </div>
                <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
                  <button
                    onClick={() => handleApproveRequest(req)}
                    disabled={loading}
                    style={{background:'#E1F5EE', border:'none', borderRadius:8, padding:'0.5rem 1rem', color:'#085041', cursor:'pointer', fontWeight:700, fontSize:'0.85rem'}}>
                    {loading ? '⏳...' : '✅ Approve & Send Email'}
                  </button>
                  <button
                    onClick={() => handleRejectRequest(req)}
                    style={{background:'#FCEBEB', border:'none', borderRadius:8, padding:'0.5rem 1rem', color:'#A32D2D', cursor:'pointer', fontWeight:700, fontSize:'0.85rem'}}>
                    ❌ Reject
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Past requests */}
          {requests.filter(r => r.status !== 'pending').length > 0 && (
            <>
              <h4 style={{color:'#718096', margin:'1rem 0 0.5rem'}}>Past Requests</h4>
              {requests.filter(r => r.status !== 'pending').map(req => (
                <div key={req.id} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.6rem', background:'#f8fafc', borderRadius:8, marginBottom:'0.5rem'}}>
                  <div>
                    <span style={{fontWeight:600, fontSize:'0.9rem'}}>{req.name}</span>
                    <span style={{fontSize:'0.8rem', color:'#718096', marginLeft:'0.5rem'}}>{req.department}</span>
                  </div>
                  <span style={{
                    fontSize:'0.8rem', fontWeight:700, padding:'3px 10px', borderRadius:20,
                    background: req.status === 'approved' ? '#E1F5EE' : '#FCEBEB',
                    color: req.status === 'approved' ? '#085041' : '#A32D2D'
                  }}>
                    {req.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* CREATE TAB */}
      {activeTab === 'create' && (
        <div className="card">
          <h3 style={{color:'#0F6E56', marginBottom:'1rem'}}>➕ Create Authority Account</h3>
          <div className="form-group">
            <label>Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramesh Kumar" />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select value={department} onChange={e => setDepartment(e.target.value)}>
              <option value="">Select department</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Official Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="e.g. ramesh@municipality.gov.in" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" />
          </div>
          <button className="btn btn-primary" onClick={handleCreateAuthority} disabled={loading}>
            {loading ? '⏳ Creating...' : '✅ Create & Send Email'}
          </button>
        </div>
      )}

      {/* AUTHORITIES TAB */}
      {activeTab === 'authorities' && (
        <div className="card">
          <h3 style={{color:'#0F6E56', marginBottom:'1rem'}}>🏛️ All Authorities ({authorities.length})</h3>
          {authorities.length === 0 && (
            <p style={{color:'#718096', textAlign:'center'}}>No authorities created yet!</p>
          )}
          {authorities.map((a, i) => (
            <div key={a.id} className="leaderboard-row" style={{justifyContent:'space-between'}}>
              <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
                <div className="rank-badge" style={{background:'#0F6E56'}}>{i + 1}</div>
                <div>
                  <div style={{fontWeight:600, fontSize:'0.95rem'}}>{a.name}</div>
                  <div style={{fontSize:'0.8rem', color:'#718096'}}>{a.department}</div>
                  <div style={{fontSize:'0.78rem', color:'#718096'}}>{a.email}</div>
                </div>
              </div>
              <div style={{display:'flex', alignItems:'center', gap:'0.75rem'}}>
                <div style={{textAlign:'center'}}>
                  <div style={{fontWeight:700, color:'#1D9E75'}}>{a.issuesResolved || 0}</div>
                  <div style={{fontSize:'0.75rem', color:'#718096'}}>resolved</div>
                </div>
                <button onClick={() => handleDelete(a)}
                  style={{background:'#FCEBEB', border:'none', borderRadius:8, padding:'0.4rem 0.75rem', color:'#A32D2D', cursor:'pointer', fontSize:'0.82rem', fontWeight:600}}>
                  🗑️ Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPage;