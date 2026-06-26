import React from 'react';
import { Link } from 'react-router-dom';
import { auth, provider } from '../firebase/config';
import { signInWithPopup, signOut } from 'firebase/auth';
import { useLang } from '../context/LanguageContext';

function Navbar() {
  const [user, setUser] = React.useState(null);
  const { lang, setLang, t } = useLang();

  React.useEffect(() => {
    auth.onAuthStateChanged(u => setUser(u));
  }, []);

  const login = () => signInWithPopup(auth, provider);
  const logout = () => signOut(auth);

  return (
    <nav className="navbar" style={{flexWrap:'wrap', gap:'0.5rem'}}>
      <Link to="/" className="navbar-brand">👁️ StreetEye</Link>

      {/* Language dropdown */}
      <select
        value={lang}
        onChange={e => setLang(e.target.value)}
        style={{
          background: 'rgba(255,255,255,0.15)',
          border: '1.5px solid rgba(255,255,255,0.4)',
          borderRadius: 20,
          padding: '0.3rem 0.8rem',
          color: 'white',
          fontSize: '0.85rem',
          cursor: 'pointer',
          outline: 'none',
        }}
      >
        <option value="en" style={{color:'#000'}}>🇮🇳 English</option>
        <option value="hi" style={{color:'#000'}}>🇮🇳 हिंदी</option>
        <option value="te" style={{color:'#000'}}>🇮🇳 తెలుగు</option>
        <option value="ta" style={{color:'#000'}}>🇮🇳 தமிழ்</option>
        <option value="kn" style={{color:'#000'}}>🇮🇳 ಕನ್ನಡ</option>
        <option value="mr" style={{color:'#000'}}>🇮🇳 मराठी</option>
      </select>

      <div className="navbar-links">
        <Link to="/">{t.report}</Link>
        <Link to="/feed">{t.issues}</Link>
        <Link to="/map">{t.map}</Link>
        <Link to="/dashboard">{t.dashboard}</Link>
        <Link to="/leaderboard"> {t.leaders}</Link>
        <Link to="/authority-login"> {t.authority}</Link>
        {user ? (
          <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
            <img src={user.photoURL} alt="" style={{width:30, height:30, borderRadius:'50%', border:'2px solid white'}} />
            <button onClick={logout} style={{border:'none', cursor:'pointer', padding:'0.4rem 1rem', borderRadius:20, background:'white', color:'#0F6E56', fontWeight:600}}>
              {t.logout}
            </button>
          </div>
        ) : (
          <button onClick={login} style={{border:'none', cursor:'pointer', padding:'0.4rem 1.2rem', borderRadius:20, background:'white', color:'#0F6E56', fontWeight:600}}>
            {t.login}
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;