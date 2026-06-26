import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { db } from '../firebase/config';
import { collection, onSnapshot } from 'firebase/firestore';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapPage() {
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'issues'), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setIssues(data);
    });
    return () => unsub();
  }, []);

  const center = [17.3850, 78.4867];
  const catEmoji = { road:'🚧', water:'💧', light:'💡', waste:'🗑️', tree:'🌳', other:'📌' };
  const statusColor = { open:'🔴', progress:'🟡', resolved:'🟢' };

  return (
    <div className="page">
      <h1 className="page-title">🗺️ Issues Map</h1>

      <div className="card" style={{padding:0, overflow:'hidden', borderRadius:16, marginBottom:'1rem'}}>
        <MapContainer center={center} zoom={13} style={{height:'500px', width:'100%'}}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {issues.map(issue => (
            issue.lat && issue.lng ? (
              <Marker key={issue.id} position={[issue.lat, issue.lng]}>
                <Popup>
                  <div style={{minWidth:200}}>
                    <strong>{catEmoji[issue.category]} {issue.category?.toUpperCase()}</strong>
                    <p style={{margin:'0.5rem 0'}}>{issue.description}</p>
                    <p>📍 {issue.location}</p>
                    <p>{statusColor[issue.status]} {issue.status}</p>
                    <p>👍 {issue.votes} votes</p>
                    {issue.imageUrl && (
                      <img src={issue.imageUrl} alt="" style={{width:'100%', borderRadius:8, marginTop:'0.5rem'}} />
                    )}
                  </div>
                </Popup>
              </Marker>
            ) : null
          ))}
        </MapContainer>
      </div>

      <div className="card">
        <h3 style={{marginBottom:'1rem', color:'#0F6E56'}}>📋 All Reported Issues</h3>
        {issues.length === 0 && (
          <p style={{color:'#718096', textAlign:'center'}}>No issues reported yet!</p>
        )}
        {issues.map(issue => (
          <div key={issue.id} className="leaderboard-row">
            <span style={{fontSize:'1.3rem'}}>{catEmoji[issue.category] || '📌'}</span>
            <div style={{flex:1}}>
              <div style={{fontWeight:600, fontSize:'0.9rem'}}>{issue.description}</div>
              <div style={{fontSize:'0.8rem', color:'#718096'}}>📍 {issue.location}</div>
            </div>
            <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'4px'}}>
              <span className={`status-badge status-${issue.status==='open'?'open':issue.status==='progress'?'progress':'resolved'}`}>
                {issue.status==='open'?'Open':issue.status==='progress'?'In Progress':'Resolved'}
              </span>
              <span style={{fontSize:'0.78rem', color:'#718096'}}>👍 {issue.votes} votes</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MapPage;