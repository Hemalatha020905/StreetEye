import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, onSnapshot } from 'firebase/firestore';
import { useLang } from '../context/LanguageContext';

function DashboardPage() {
  const { t } = useLang();
  const [issues, setIssues] = useState([]);
  const [aiInsight, setAiInsight] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'issues'), snap => {
      setIssues(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const total = issues.length;
  const resolved = issues.filter(i => i.status === 'resolved').length;
  const open = issues.filter(i => i.status === 'open').length;
  const inProgress = issues.filter(i => i.status === 'progress').length;
  const rate = total ? Math.round((resolved / total) * 100) : 0;

  const catCount = {};
  issues.forEach(i => { catCount[i.category] = (catCount[i.category] || 0) + 1; });

  const getAiInsight = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `Based on this community data: Total issues: ${total}, Resolved: ${resolved}, Open: ${open}, In Progress: ${inProgress}, Categories: ${JSON.stringify(catCount)}. Give 3 predictive insights and recommendations to improve community infrastructure. Keep it concise and helpful.`
          }]
        })
      });
      const data = await res.json();
      setAiInsight(data.content[0].text);
    } catch(e) {
      setAiInsight('Unable to fetch AI insights right now. Please try again.');
    }
    setLoading(false);
  };

  const catEmoji = { road:'🚧', water:'💧', light:'💡', waste:'🗑️', tree:'🌳', other:'📌' };
  const catColors = { road:'#854F0B', water:'#185FA5', light:'#BA7517', waste:'#3B6D11', tree:'#2D6A4F', other:'#534AB7' };

  return (
    <div className="page">
      <h1 className="page-title">{t.dashTitle}</h1>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{total}</div>
          <div className="stat-label">{t.totalIssues}</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{color:'#3B6D11'}}>{resolved}</div>
          <div className="stat-label">✅ {t.resolved}</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{color:'#A32D2D'}}>{open}</div>
          <div className="stat-label">🔴 {t.open}</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{rate}%</div>
          <div className="stat-label">{t.resolutionRate}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card">
        <h3 style={{marginBottom:'1rem', color:'#0F6E56'}}>Overall Progress</h3>
        <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'6px'}}>
          <span>{t.resolutionRate}</span>
          <span style={{fontWeight:600}}>{rate}%</span>
        </div>
        <div style={{background:'#e2e8f0', borderRadius:8, height:12}}>
          <div style={{
            background: rate > 70 ? '#1D9E75' : rate > 40 ? '#EF9F27' : '#E24B4A',
            height:12, borderRadius:8, width:`${rate}%`, transition:'width 0.5s'
          }}></div>
        </div>
        <div style={{display:'flex', gap:'1rem', marginTop:'1rem', fontSize:'0.82rem', color:'#718096'}}>
          <span>🔴 {t.open}: {open}</span>
          <span>🟡 {t.inProgress}: {inProgress}</span>
          <span>🟢 {t.resolved}: {resolved}</span>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="card">
        <h3 style={{marginBottom:'1rem', color:'#0F6E56'}}>Issues by Category</h3>
        {Object.keys(catCount).length === 0 && (
          <p style={{color:'#718096', textAlign:'center'}}>No data yet!</p>
        )}
        {Object.entries(catCount).map(([cat, count]) => (
          <div key={cat} style={{marginBottom:'0.75rem'}}>
            <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.9rem', marginBottom:'4px'}}>
              <span>{catEmoji[cat] || '📌'} {cat}</span>
              <span style={{fontWeight:600, color: catColors[cat] || '#1D9E75'}}>{count} issues</span>
            </div>
            <div style={{background:'#e2e8f0', borderRadius:4, height:8}}>
              <div style={{
                background: catColors[cat] || '#1D9E75',
                height:8, borderRadius:4,
                width:`${(count/total)*100}%`, transition:'width 0.5s'
              }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insights */}
      <div className="card">
        <h3 style={{marginBottom:'0.5rem', color:'#0F6E56'}}>🤖 AI Predictive Insights</h3>
        <p style={{color:'#718096', fontSize:'0.85rem', marginBottom:'1rem'}}>
          Click below to get AI-powered insights based on current community data
        </p>
        <button className="btn btn-primary" onClick={getAiInsight} disabled={loading || total === 0}>
          {loading ? '⏳ Analyzing...' : total === 0 ? 'No data yet!' : t.generateInsights}
        </button>
        {aiInsight && (
          <div className="ai-box" style={{marginTop:'1rem', whiteSpace:'pre-line'}}>
            {aiInsight}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;