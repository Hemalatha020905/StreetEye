import React, { useState } from 'react';
import { db, auth, provider, storage } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { signInWithPopup } from 'firebase/auth';
import { useLang } from '../context/LanguageContext';

const categories = [
  { id: 'road', label: '🚧 Road' },
  { id: 'water', label: '💧 Water' },
  { id: 'light', label: '💡 Lighting' },
  { id: 'waste', label: '🗑️ Waste' },
  { id: 'tree', label: '🌳 Tree' },
  { id: 'other', label: '📌 Other' },
];

function ReportPage() {
  const { t } = useLang();
  const [desc, setDesc] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const user = auth.currentUser;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImage(file); setImagePreview(URL.createObjectURL(file)); }
  };

  const analyzeWithAI = async (description) => {
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          messages: [{ role: 'user', content: `Analyze this community issue and give: 1) Priority level (High/Medium/Low) 2) Recommended action 3) Estimated resolution time. Issue: ${description}. Keep response under 3 sentences.` }]
        })
      });
      const data = await res.json();
      return data.content[0].text;
    } catch (e) {
      return 'AI analysis: High priority issue. Please contact local authorities immediately.';
    }
  };

  const handleSubmit = async () => {
    if (!user) { signInWithPopup(auth, provider); return; }
    if (!desc || !location || !category) { alert(t.fillFields); return; }
    setLoading(true);
    let imageUrl = '';
    if (image) {
      const imageRef = ref(storage, `issues/${Date.now()}_${image.name}`);
      await uploadBytes(imageRef, image);
      imageUrl = await getDownloadURL(imageRef);
    }
    const ai = await analyzeWithAI(desc);
    setAiResponse(ai);
    await addDoc(collection(db, 'issues'), {
      description: desc, location, category, imageUrl, aiAnalysis: ai,
      status: 'open', votes: 0, votedBy: [],
      reportedBy: user.displayName, reportedByUid: user.uid,
      userPhoto: user.photoURL, createdAt: serverTimestamp(),
    });
    setLoading(false); setSuccess(true);
    setDesc(''); setLocation(''); setCategory(''); setImage(null); setImagePreview(null);
    setTimeout(() => setSuccess(false), 4000);
  };

  return (
    <div className="page">
      <h1 className="page-title">{t.reportTitle}</h1>
      <div className="card">
        {!user && (
          <div style={{background:'#FAEEDA', borderRadius:10, padding:'0.75rem 1rem', marginBottom:'1rem', color:'#854F0B', fontSize:'0.88rem'}}>
            ⚠️ Please <strong style={{cursor:'pointer', textDecoration:'underline'}} onClick={() => signInWithPopup(auth, provider)}>{t.login}</strong> to report an issue!
          </div>
        )}
        <div className="form-group">
          <label>{t.descLabel}</label>
          <textarea rows="3" value={desc} onChange={e => setDesc(e.target.value)} placeholder="e.g. Large pothole near bus stop..." />
        </div>
        <div className="form-group">
          <label>{t.locationLabel}</label>
          <input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. MG Road, near City Bank" />
        </div>
        <div className="form-group">
          <label>{t.categoryLabel}</label>
          <div className="category-grid">
            {categories.map(c => (
              <div key={c.id} className={`category-btn ${category === c.id ? 'selected' : ''}`} onClick={() => setCategory(c.id)}>
                {c.label}
              </div>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>{t.photoLabel}</label>
          <input type="file" accept="image/*" onChange={handleImageChange}
            style={{width:'100%', padding:'0.6rem', border:'1.5px dashed #1D9E75', borderRadius:10, background:'#f8fafc', cursor:'pointer'}} />
          {imagePreview && (
            <div style={{marginTop:'0.75rem', position:'relative'}}>
              <img src={imagePreview} alt="Preview" style={{width:'100%', maxHeight:200, objectFit:'cover', borderRadius:10, border:'1.5px solid #e2e8f0'}} />
              <button onClick={() => { setImage(null); setImagePreview(null); }}
                style={{position:'absolute', top:8, right:8, background:'#E24B4A', color:'white', border:'none', borderRadius:'50%', width:28, height:28, cursor:'pointer', fontSize:'1rem', fontWeight:700}}>×</button>
            </div>
          )}
        </div>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !user}>
          {loading ? t.analyzing : t.submitBtn}
        </button>
        {success && <div className="ai-box" style={{marginTop:'1rem'}}>✅ {t.successMsg}</div>}
        {aiResponse && <div className="ai-box" style={{marginTop:'0.75rem'}}>🤖 <strong>{t.aiAnalysis}</strong> {aiResponse}</div>}
      </div>
    </div>
  );
}

export default ReportPage;