import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, onSnapshot } from 'firebase/firestore';
import { useLang } from '../context/LanguageContext';

function LeaderboardPage() {
  const { t } = useLang();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'issues'), snap => {
      const issues = snap.docs.map(d => d.data());
      const userMap = {};
      issues.forEach(issue => {
        const uid = issue.reportedByUid;
        const name = issue.reportedBy;
        const photo = issue.userPhoto;
        if (!uid) return;
        if (!userMap[uid]) {
          userMap[uid] = { uid, name, photo, reports: 0, votes: 0, points: 0 };
        }
        userMap[uid].reports += 1;
        userMap[uid].votes += issue.votes || 0;
        userMap[uid].points += 10 + (issue.votes || 0) * 5;
      });
      const sorted = Object.values(userMap).sort((a, b) => b.points - a.points);
      setUsers(sorted);
    });
    return () => unsub();
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  const getBadge = (points) => {
    if (points >= 100) return { label: '🌟 Legend', color: '#854F0B', bg: '#FAEEDA' };
    if (points >= 50) return { label: '🔥 Hero', color: '#A32D2D', bg: '#FCEBEB' };
    if (points >= 20) return { label: '⭐ Active', color: '#185FA5', bg: '#E6F1FB' };
    return { label: '🌱 Newcomer', color: '#3B6D11', bg: '#EAF3DE' };
  };

  return (
    <div className="page">
      <h1 className="page-title">{t.leaderTitle}</h1>

      {/* Header banner */}
      <div className="card" style={{
        background:'linear-gradient(135deg, #0F6E56, #1D9E75)',
        color:'white', textAlign:'center', marginBottom:'1.5rem'
      }}>
        <div style={{fontSize:'2rem', marginBottom:'0.5rem'}}>{t.topContributors}</div>
        <div style={{opacity:0.85, fontSize:'0.9rem'}}>
          Earn <strong>10 pts</strong> per {t.reports} + <strong>5 pts</strong> per {t.votes} received
        </div>
        <div style={{display:'flex', justifyContent:'center', gap:'1.5rem', marginTop:'1rem', fontSize:'0.82rem', opacity:0.9}}>
          <span>🌱 Newcomer: 0pts</span>
          <span>⭐ Active: 20pts</span>
          <span>🔥 Hero: 50pts</span>
          <span>🌟 Legend: 100pts</span>
        </div>
      </div>

      {users.length === 0 && (
        <div className="card" style={{textAlign:'center', color:'#718096'}}>
          {t.noIssues}
        </div>
      )}

      {/* Top 3 podium */}
      {users.length >= 3 && (
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'0.75rem', marginBottom:'1rem'}}>
          {[users[1], users[0], users[2]].map((user, i) => {
            const pos = i === 0 ? 1 : i === 1 ? 0 : 2;
            const badge = getBadge(user.points);
            return (
              <div key={user.uid} className="card" style={{
                textAlign:'center', padding:'1rem',
                border: pos === 0 ? '2px solid #F6C90E' : '1px solid #e2e8f0',
                transform: pos === 0 ? 'scale(1.05)' : 'scale(1)',
              }}>
                <div style={{fontSize:'2rem'}}>{medals[pos]}</div>
                {user.photo && (
                  <img src={user.photo} alt="" style={{width:45, height:45, borderRadius:'50%', margin:'0.5rem auto', display:'block', border:'2px solid #e2e8f0'}} />
                )}
                <div style={{fontWeight:700, fontSize:'0.85rem'}}>{user.name?.split(' ')[0]}</div>
                <div style={{fontSize:'1.2rem', fontWeight:700, color:'#0F6E56'}}>{user.points}pts</div>
                <div style={{display:'inline-block', background:badge.bg, color:badge.color, fontSize:'0.72rem', padding:'2px 8px', borderRadius:20, marginTop:'4px'}}>
                  {badge.label}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      {users.map((user, index) => {
        const badge = getBadge(user.points);
        return (
          <div key={user.uid} className="leaderboard-row" style={{
            background: index === 0 ? '#FFFBEA' : index === 1 ? '#F8F8F8' : index === 2 ? '#FFF5F0' : '#f8fafc',
            border: index < 3 ? '1.5px solid #e2e8f0' : 'none',
            padding:'1rem'
          }}>
            <div className="rank-badge" style={{
              background: index === 0 ? '#F6C90E' : index === 1 ? '#A8A8A8' : index === 2 ? '#CD7F32' : '#1D9E75',
              fontSize: index < 3 ? '1.1rem' : '0.85rem'
            }}>
              {index < 3 ? medals[index] : index + 1}
            </div>

            {user.photo && (
              <img src={user.photo} alt="" style={{width:38, height:38, borderRadius:'50%', border:'2px solid #e2e8f0'}} />
            )}

            <div style={{flex:1}}>
              <div style={{fontWeight:700, fontSize:'0.95rem'}}>{user.name}</div>
              <div style={{fontSize:'0.8rem', color:'#718096'}}>
                📋 {user.reports} {t.reports} &nbsp;|&nbsp; 👍 {user.votes} {t.votes}
              </div>
              <div style={{marginTop:'3px'}}>
                <span style={{background:badge.bg, color:badge.color, fontSize:'0.75rem', padding:'2px 8px', borderRadius:20}}>
                  {badge.label}
                </span>
              </div>
            </div>

            <div style={{textAlign:'center'}}>
              <div style={{fontSize:'1.4rem', fontWeight:700, color:'#0F6E56'}}>{user.points}</div>
              <div style={{fontSize:'0.75rem', color:'#718096'}}>points</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default LeaderboardPage;