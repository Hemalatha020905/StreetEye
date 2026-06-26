import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase/config';
import { collection, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function AuthorityPage() {
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState('open');
  const [authority, setAuthority] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const user = auth.currentUser;
      if (!user) { navigate('/authority-login'); return; }
      const snap = await getDoc(doc(db, 'authorities', user.uid));
      if (!snap.exists()) { navigate('/authority-login'); return; }
      setAuthority(snap.data());
      setLoading(false);
    };
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    if (!authority) return;
    const unsub = onSnapshot(collection(db, 'issues'), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setIssues(data.sort((a, b) => b.votes - a.votes));
    });
    return () => unsub();
  }, [authority]);

  const handleStatusChange = async (issue, newStatus) => {
    await updateDoc(doc(db, 'issues', issue.id), {
      status: newStatus,
      resolvedBy: authority?.name,
      resolvedByDept: authority?.department,
      resolvedAt: new Date(),
    });
    if (newStatus === 'resolved') {
      const user = auth.currentUser;
      const authRef = doc(db, 'authorities', user.uid);
      const authSnap = await getDoc(authRef);
      await updateDoc(authRef, {
        issuesResolved: (authSnap.data().issuesResolved || 0) + 1
      });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/authority-login');
  };

  const filtered = filter === 'all' ? issues : issues.filter(i => i.status === filter);
  const catEmoji = { road:'🚧', water:'💧', light:'💡', waste:'🗑️', tree:'🌳', other:'📌' };
  const open = issues.filter(i => i.status === 'open').length;
  const inProgress = issues.filter(i => i.status === 'progress').length;
  const resolved = issues.filter(i => i.status === 'resolved').length;

  if (loading) return (
    <div className="page" style={{textAlign:'center', marginTop:'3rem'}}>
      ⏳ Loading...
    </div>
  );

  return (
    <div className="page">

      {/* Authority Header */}
      <div className="card" style={{background:'linear-gradient(135deg, #0F6E56, #1D9E75)', color:'white', marginBottom:'1.5rem'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <div style={{fontSize:'0.8rem', opacity:0.8}}>Logged in as</div>
            <div style={{fontSize:'1.2rem', fontWeight:700}}>🏛️ {authority?.name}</div>
            <div style={{fontSize:'0.85rem', opacity:0.85}}>{authority?.department}</div>
          </div>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:'1.8rem', fontWeight:700}}>{authority?.issuesResolved || 0}</div>
            <div style={{fontSize:'0.8rem', opacity:0.8}}>Issues Resolved</div>
            <button onClick={handleLogout} style={{marginTop:'0.5rem', background:'rgba(255,255,255,0.2)', border:'none', borderRadius:8, padding:'0.3rem 0.8rem', color:'white', cursor:'pointer', fontSize:'0.8rem'}}>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
        <div className="stat-card">
          <div className="stat-number" style={{color:'#A32D2D'}}>{open}</div>
          <div className="stat-label">🔴 Open</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{color:'#854F0B'}}>{inProgress}</div>
          <div className="stat-label">🟡 In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{color:'#3B6D11'}}>{resolved}</div>
          <div className="stat-label">🟢 Resolved</div>
        </div>
      </div>

      <h2 style={{color:'#0F6E56', margin:'1rem 0 0.75rem'}}>Reported Issues</h2>

      {/* Filter */}
      <div className="filter-bar">
        {['all','open','progress','resolved'].map(f => (
          <div key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'open' ? '🔴 Open' : f === 'progress' ? '🟡 In Progress' : '🟢 Resolved'}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card" style={{textAlign:'center', color:'#718096'}}>
          No issues here! 🎉
        </div>
      )}

      {filtered.map(issue => (
        <div key={issue.id} className="issue-card" style={{borderLeft:`4px solid ${issue.status==='open'?'#E24B4A':issue.status==='progress'?'#EF9F27':'#1D9E75'}`}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.5rem', flexWrap:'wrap'}}>
            <div style={{flex:1}}>
              <span style={{fontSize:'1.2rem'}}>{catEmoji[issue.category]||'📌'}</span>
              <strong style={{marginLeft:'0.5rem'}}>{issue.description}</strong>
            </div>
            <select
              value={issue.status}
              onChange={e => handleStatusChange(issue, e.target.value)}
              style={{padding:'0.4rem 0.8rem', borderRadius:8, border:'1.5px solid #e2e8f0', fontSize:'0.85rem', cursor:'pointer', fontWeight:600,
                background: issue.status==='open'?'#FCEBEB':issue.status==='progress'?'#FAEEDA':'#EAF3DE',
                color: issue.status==='open'?'#A32D2D':issue.status==='progress'?'#854F0B':'#3B6D11'
              }}>
              <option value="open">🔴 Open</option>
              <option value="progress">🟡 In Progress</option>
              <option value="resolved">🟢 Resolved</option>
            </select>
          </div>

          <div style={{color:'#718096', fontSize:'0.85rem', margin:'0.5rem 0'}}>
            📍 {issue.location} &nbsp;|&nbsp; 👤 {issue.reportedBy} &nbsp;|&nbsp; 👍 {issue.votes} votes
          </div>

          {issue.imageUrl && (
            <img src={issue.imageUrl} alt="Issue" style={{width:'100%', maxHeight:180, objectFit:'cover', borderRadius:10, marginBottom:'0.5rem', border:'1.5px solid #e2e8f0'}} />
          )}

          {issue.aiAnalysis && (
            <div className="ai-box" style={{fontSize:'0.82rem'}}>🤖 {issue.aiAnalysis}</div>
          )}

          {issue.resolvedBy && (
            <div style={{fontSize:'0.8rem', color:'#3B6D11', marginTop:'0.5rem'}}>
              ✅ Resolved by {issue.resolvedBy} ({issue.resolvedByDept})
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default AuthorityPage;