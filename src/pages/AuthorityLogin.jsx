import React, { useState } from 'react';
import { auth, db } from '../firebase/config';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

function AuthorityLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Request form states
  const [showRequest, setShowRequest] = useState(false);
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqDept, setReqDept] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqLoading, setReqLoading] = useState(false);
  const [reqSuccess, setReqSuccess] = useState(false);

  const navigate = useNavigate();

  const departments = [
    '🚧 Roads & Infrastructure',
    '💧 Water & Sewage',
    '💡 Electricity & Lighting',
    '🗑️ Waste Management',
    '🌳 Parks & Environment',
    '🏛️ General Administration',
  ];

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill all fields!'); return; }
    setLoading(true);
    setError('');
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, 'authorities', result.user.uid));
      if (snap.exists() && snap.data().role === 'authority' && snap.data().approved) {
        navigate('/authority');
      } else {
        setError('You are not an approved authority!');
        auth.signOut();
      }
    } catch (e) {
      setError('Invalid email or password!');
    }
    setLoading(false);
  };

  const handleRequest = async () => {
    if (!reqName || !reqEmail || !reqDept || !reqPhone) {
      alert('Please fill all fields!'); return;
    }
    setReqLoading(true);
    try {
      await addDoc(collection(db, 'requests'), {
        name: reqName,
        email: reqEmail,
        department: reqDept,
        phone: reqPhone,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setReqSuccess(true);
      setReqName(''); setReqEmail(''); setReqDept(''); setReqPhone('');
    } catch(e) {
      alert('Failed to submit request. Try again!');
    }
    setReqLoading(false);
  };

  return (
    <div className="page" style={{maxWidth: 440}}>

      {/* Login Card */}
      <div className="card" style={{marginTop:'2rem'}}>
        <div style={{textAlign:'center', marginBottom:'1.5rem'}}>
          <div style={{fontSize:'3rem'}}>🏛️</div>
          <h2 style={{color:'#0F6E56', marginTop:'0.5rem'}}>Authority Login</h2>
          <p style={{color:'#718096', fontSize:'0.85rem', marginTop:'0.25rem'}}>
            Login with credentials provided by StreetEye admin
          </p>
        </div>

        {error && (
          <div style={{background:'#FCEBEB', borderRadius:10, padding:'0.75rem', marginBottom:'1rem', color:'#A32D2D', fontSize:'0.85rem'}}>
            ⚠️ {error}
          </div>
        )}

        <div className="form-group">
          <label>Official Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your official email" />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
            onKeyDown={e => e.key === 'Enter' && handleLogin()} />
        </div>

        <button className="btn btn-primary" onClick={handleLogin} disabled={loading}>
          {loading ? '⏳ Logging in...' : '🔐 Login'}
        </button>

        <div style={{textAlign:'center', marginTop:'1.5rem'}}>
          <p style={{color:'#718096', fontSize:'0.85rem'}}>Don't have credentials yet?</p>
          <button
            onClick={() => { setShowRequest(!showRequest); setReqSuccess(false); }}
            style={{background:'none', border:'1.5px solid #0F6E56', color:'#0F6E56', borderRadius:20, padding:'0.4rem 1.2rem', cursor:'pointer', fontWeight:600, marginTop:'0.5rem'}}>
            {showRequest ? '✖ Close' : '📩 Request Access'}
          </button>
        </div>
      </div>

      {/* Request Access Form */}
      {showRequest && (
        <div className="card" style={{marginTop:'1rem'}}>
          <h3 style={{color:'#0F6E56', marginBottom:'0.25rem'}}>📩 Request Authority Access</h3>
          <p style={{color:'#718096', fontSize:'0.82rem', marginBottom:'1rem'}}>
            Fill this form. The StreetEye admin will review and approve your request.
          </p>

          {reqSuccess ? (
            <div style={{background:'#E1F5EE', borderRadius:10, padding:'1rem', textAlign:'center', color:'#085041'}}>
              <div style={{fontSize:'2rem'}}>✅</div>
              <div style={{fontWeight:700, marginTop:'0.5rem'}}>Request Submitted!</div>
              <div style={{fontSize:'0.85rem', marginTop:'0.25rem'}}>
                The admin will review your request and contact you soon.
              </div>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input value={reqName} onChange={e => setReqName(e.target.value)} placeholder="e.g. Ramesh Kumar" />
              </div>

              <div className="form-group">
                <label>Official Email</label>
                <input type="email" value={reqEmail} onChange={e => setReqEmail(e.target.value)} placeholder="e.g. ramesh@municipality.gov.in" />
              </div>

              <div className="form-group">
                <label>Department</label>
                <select value={reqDept} onChange={e => setReqDept(e.target.value)}>
                  <option value="">Select department</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input value={reqPhone} onChange={e => setReqPhone(e.target.value)} placeholder="e.g. 9876543210" />
              </div>

              <button className="btn btn-primary" onClick={handleRequest} disabled={reqLoading}>
                {reqLoading ? '⏳ Submitting...' : '📨 Submit Request'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default AuthorityLogin;