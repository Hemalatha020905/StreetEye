import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase/config';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useLang } from '../context/LanguageContext';

function FeedPage() {
  const { t } = useLang();
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState('all');
  const user = auth.currentUser;

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'issues'), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setIssues(data.sort((a, b) => b.votes - a.votes));
    });
    return () => unsub();
  }, []);

  const handleVote = async (issue) => {
    if (!user) { alert(t.loginToVote); return; }
    const ref = doc(db, 'issues', issue.id);
    const alreadyVoted = issue.votedBy?.includes(user.uid);
    await updateDoc(ref, {
      votes: alreadyVoted ? issue.votes - 1 : issue.votes + 1,
      votedBy: alreadyVoted ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });
  };

  const handleDelete = async (issue) => {
    if (!user || user.uid !== issue.reportedByUid) { alert('You can only delete your own issues!'); return; }
    if (window.confirm('Are you sure you want to delete this issue?')) {
      await deleteDoc(doc(db, 'issues', issue.id));
    }
  };

  const handleStatusChange = async (issue, newStatus) => {
    await updateDoc(doc(db, 'issues', issue.id), { status: newStatus });
  };

  const filtered = filter === 'all' ? issues : issues.filter(i => i.status === filter);
  const catEmoji = { road:'🚧', water:'💧', light:'💡', waste:'🗑️', tree:'🌳', other:'📌' };

  return (
    <div className="page">
      <h1 className="page-title">{t.feedTitle}</h1>

      <div className="filter-bar">
        {['all','open','progress','resolved'].map(f => (
          <div key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? t.all : f === 'open' ? t.open : f === 'progress' ? t.inProgress : t.resolved}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card" style={{textAlign:'center', color:'#718096'}}>{t.noIssues}</div>
      )}

      {filtered.map(issue => (
        <div key={issue.id} className="issue-card" style={{borderLeft:`4px solid ${issue.status==='open'?'#E24B4A':issue.status==='progress'?'#EF9F27':'#1D9E75'}`}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'0.5rem'}}>
            <div style={{flex:1}}>
              <span style={{fontSize:'1.2rem'}}>{catEmoji[issue.category] || '📌'}</span>
              <strong style={{marginLeft:'0.5rem', fontSize:'1rem'}}>{issue.description}</strong>
            </div>
            <div style={{display:'flex', gap:'0.5rem', alignItems:'center', flexShrink:0}}>
              <span className={`status-badge status-${issue.status==='open'?'open':issue.status==='progress'?'progress':'resolved'}`}>
                {issue.status==='open' ? t.open : issue.status==='progress' ? t.inProgress : t.resolved}
              </span>
              {user && user.uid === issue.reportedByUid && (
                <button onClick={() => handleDelete(issue)}
                  style={{background:'#FCEBEB', border:'none', borderRadius:8, padding:'0.3rem 0.6rem', cursor:'pointer', color:'#A32D2D', fontSize:'0.8rem'}}>
                  🗑️
                </button>
              )}
            </div>
          </div>

          <div style={{color:'#718096', fontSize:'0.85rem', margin:'0.5rem 0'}}>
            📍 {issue.location} &nbsp;|&nbsp; 👤 {issue.reportedBy}
          </div>

          {user && user.uid === issue.reportedByUid && (
            <div style={{marginBottom:'0.5rem'}}>
              <select value={issue.status} onChange={e => handleStatusChange(issue, e.target.value)}
                style={{padding:'0.3rem 0.6rem', borderRadius:8, border:'1.5px solid #e2e8f0', fontSize:'0.82rem', cursor:'pointer'}}>
                <option value="open">{t.open}</option>
                <option value="progress">{t.inProgress}</option>
                <option value="resolved">{t.resolved}</option>
              </select>
            </div>
          )}

          {issue.imageUrl && (
            <img src={issue.imageUrl} alt="Issue"
              style={{width:'100%', maxHeight:200, objectFit:'cover', borderRadius:10, marginBottom:'0.5rem', border:'1.5px solid #e2e8f0'}} />
          )}

          {issue.aiAnalysis && (
            <div className="ai-box" style={{fontSize:'0.82rem'}}>🤖 {issue.aiAnalysis}</div>
          )}

          {issue.resolvedBy && (
            <div style={{fontSize:'0.8rem', color:'#3B6D11', marginTop:'0.5rem'}}>
              ✅ {t.resolved} by {issue.resolvedBy} ({issue.resolvedByDept})
            </div>
          )}

          <button className="upvote-btn" onClick={() => handleVote(issue)}>
            {issue.votedBy?.includes(user?.uid) ? '👍' : '👆'} {issue.votes} {t.votes}
          </button>
        </div>
      ))}
    </div>
  );
}

export default FeedPage;