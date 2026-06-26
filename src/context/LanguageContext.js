import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    report: 'Report', issues: 'Issues', map: 'Map', dashboard: 'Dashboard',
    leaders: 'Leaders', authority: 'Authority', login: 'Login with Google',
    logout: 'Logout', reportTitle: '🚨 Report an Issue', descLabel: '📝 Describe the issue',
    locationLabel: '📍 Location', categoryLabel: '🏷️ Category', photoLabel: '📷 Add Photo (optional)',
    submitBtn: '🚀 Submit Issue', analyzing: '⏳ Uploading & Analyzing with AI...',
    successMsg: '✅ Issue reported successfully!', aiAnalysis: '🤖 AI Analysis:',
    feedTitle: '📋 Community Issues', all: 'All', open: '🔴 Open',
    inProgress: '🟡 In Progress', resolved: '🟢 Resolved', noIssues: 'No issues found. Be the first to report! 🙌',
    votes: 'votes', dashTitle: '📊 Impact Dashboard', totalIssues: 'Total Issues',
    resolutionRate: 'Resolution Rate', generateInsights: '✨ Generate AI Insights',
    leaderTitle: '🏆 Leaderboard', topContributors: '👑 Top Contributors',
    reports: 'reports', loginToVote: 'Please login to vote!',
    fillFields: 'Please fill all fields!',
  },
  hi: {
    report: 'रिपोर्ट', issues: 'समस्याएं', map: 'नक्शा', dashboard: 'डैशबोर्ड',
    leaders: 'लीडर', authority: 'प्राधिकरण', login: 'Google से लॉगिन करें',
    logout: 'लॉगआउट', reportTitle: '🚨 समस्या रिपोर्ट करें', descLabel: '📝 समस्या का वर्णन करें',
    locationLabel: '📍 स्थान', categoryLabel: '🏷️ श्रेणी', photoLabel: '📷 फोटो जोड़ें (वैकल्पिक)',
    submitBtn: '🚀 समस्या जमा करें', analyzing: '⏳ AI से विश्लेषण हो रहा है...',
    successMsg: '✅ समस्या सफलतापूर्वक रिपोर्ट की गई!', aiAnalysis: '🤖 AI विश्लेषण:',
    feedTitle: '📋 सामुदायिक समस्याएं', all: 'सभी', open: '🔴 खुली',
    inProgress: '🟡 प्रगति में', resolved: '🟢 हल हो गई', noIssues: 'कोई समस्या नहीं। पहले रिपोर्ट करें! 🙌',
    votes: 'वोट', dashTitle: '📊 प्रभाव डैशबोर्ड', totalIssues: 'कुल समस्याएं',
    resolutionRate: 'समाधान दर', generateInsights: '✨ AI अंतर्दृष्टि',
    leaderTitle: '🏆 लीडरबोर्ड', topContributors: '👑 शीर्ष योगदानकर्ता',
    reports: 'रिपोर्ट', loginToVote: 'वोट करने के लिए लॉगिन करें!',
    fillFields: 'कृपया सभी फ़ील्ड भरें!',
  },
  te: {
    report: 'నివేదిక', issues: 'సమస్యలు', map: 'మ్యాప్', dashboard: 'డాష్‌బోర్డ్',
    leaders: 'నాయకులు', authority: 'అధికారం', login: 'Google తో లాగిన్',
    logout: 'లాగ్అవుట్', reportTitle: '🚨 సమస్య నివేదించండి', descLabel: '📝 సమస్యను వివరించండి',
    locationLabel: '📍 స్థానం', categoryLabel: '🏷️ వర్గం', photoLabel: '📷 ఫోటో జోడించండి (ఐచ్ఛికం)',
    submitBtn: '🚀 సమస్య సమర్పించండి', analyzing: '⏳ AI తో విశ్లేషిస్తోంది...',
    successMsg: '✅ సమస్య విజయవంతంగా నివేదించబడింది!', aiAnalysis: '🤖 AI విశ్లేషణ:',
    feedTitle: '📋 సమాజ సమస్యలు', all: 'అన్నీ', open: '🔴 తెరిచి',
    inProgress: '🟡 పురోగతిలో', resolved: '🟢 పరిష్కరించబడింది', noIssues: 'సమస్యలు లేవు. మొదట నివేదించండి! 🙌',
    votes: 'ఓట్లు', dashTitle: '📊 ప్రభావ డాష్‌బోర్డ్', totalIssues: 'మొత్తం సమస్యలు',
    resolutionRate: 'పరిష్కార రేటు', generateInsights: '✨ AI అంతర్దృష్టులు',
    leaderTitle: '🏆 లీడర్‌బోర్డ్', topContributors: '👑 అగ్ర సహచరులు',
    reports: 'నివేదికలు', loginToVote: 'ఓట్ వేయడానికి లాగిన్ అవ్వండి!',
    fillFields: 'దయచేసి అన్ని ఫీల్డ్‌లు పూరించండి!',
  },
  ta: {
    report: 'அறிக்கை', issues: 'சிக்கல்கள்', map: 'வரைபடம்', dashboard: 'டாஷ்போர்டு',
    leaders: 'தலைவர்கள்', authority: 'அதிகாரம்', login: 'Google உடன் உள்நுழைக',
    logout: 'வெளியேறு', reportTitle: '🚨 சிக்கலை புகாரளிக்கவும்', descLabel: '📝 சிக்கலை விவரிக்கவும்',
    locationLabel: '📍 இடம்', categoryLabel: '🏷️ வகை', photoLabel: '📷 புகைப்படம் சேர்க்கவும் (விருப்பம்)',
    submitBtn: '🚀 சிக்கலை சமர்ப்பிக்கவும்', analyzing: '⏳ AI பகுப்பாய்வு செய்கிறது...',
    successMsg: '✅ சிக்கல் வெற்றிகரமாக புகாரளிக்கப்பட்டது!', aiAnalysis: '🤖 AI பகுப்பாய்வு:',
    feedTitle: '📋 சமுதாய சிக்கல்கள்', all: 'அனைத்தும்', open: '🔴 திறந்த',
    inProgress: '🟡 முன்னேற்றத்தில்', resolved: '🟢 தீர்க்கப்பட்டது', noIssues: 'சிக்கல்கள் இல்லை. முதலில் புகாரளிக்கவும்! 🙌',
    votes: 'வாக்குகள்', dashTitle: '📊 தாக்க டாஷ்போர்டு', totalIssues: 'மொத்த சிக்கல்கள்',
    resolutionRate: 'தீர்வு விகிதம்', generateInsights: '✨ AI நுண்ணறிவு',
    leaderTitle: '🏆 லீடர்போர்டு', topContributors: '👑 சிறந்த பங்களிப்பாளர்கள்',
    reports: 'அறிக்கைகள்', loginToVote: 'வாக்களிக்க உள்நுழைக!',
    fillFields: 'அனைத்து புலங்களையும் நிரப்பவும்!',
  },
  kn: {
    report: 'ವರದಿ', issues: 'ಸಮಸ್ಯೆಗಳು', map: 'ನಕ್ಷೆ', dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    leaders: 'ನಾಯಕರು', authority: 'ಪ್ರಾಧಿಕಾರ', login: 'Google ನಿಂದ ಲಾಗಿನ್',
    logout: 'ಲಾಗ್‌ಔಟ್', reportTitle: '🚨 ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ', descLabel: '📝 ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ',
    locationLabel: '📍 ಸ್ಥಳ', categoryLabel: '🏷️ ವರ್ಗ', photoLabel: '📷 ಫೋಟೋ ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)',
    submitBtn: '🚀 ಸಮಸ್ಯೆ ಸಲ್ಲಿಸಿ', analyzing: '⏳ AI ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...',
    successMsg: '✅ ಸಮಸ್ಯೆ ಯಶಸ್ವಿಯಾಗಿ ವರದಿಯಾಗಿದೆ!', aiAnalysis: '🤖 AI ವಿಶ್ಲೇಷಣೆ:',
    feedTitle: '📋 ಸಮುದಾಯ ಸಮಸ್ಯೆಗಳು', all: 'ಎಲ್ಲಾ', open: '🔴 ತೆರೆದಿದೆ',
    inProgress: '🟡 ಪ್ರಗತಿಯಲ್ಲಿದೆ', resolved: '🟢 ಪರಿಹರಿಸಲಾಗಿದೆ', noIssues: 'ಸಮಸ್ಯೆಗಳಿಲ್ಲ. ಮೊದಲು ವರದಿ ಮಾಡಿ! 🙌',
    votes: 'ಮತಗಳು', dashTitle: '📊 ಪ್ರಭಾವ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', totalIssues: 'ಒಟ್ಟು ಸಮಸ್ಯೆಗಳು',
    resolutionRate: 'ಪರಿಹಾರ ದರ', generateInsights: '✨ AI ಒಳನೋಟಗಳು',
    leaderTitle: '🏆 ಲೀಡರ್‌ಬೋರ್ಡ್', topContributors: '👑 ಅಗ್ರ ಕೊಡುಗೆದಾರರು',
    reports: 'ವರದಿಗಳು', loginToVote: 'ಮತ ಹಾಕಲು ಲಾಗಿನ್ ಆಗಿ!',
    fillFields: 'ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಕ್ಷೇತ್ರಗಳನ್ನು ತುಂಬಿರಿ!',
  },
  mr: {
    report: 'तक्रार', issues: 'समस्या', map: 'नकाशा', dashboard: 'डॅशबोर्ड',
    leaders: 'नेते', authority: 'प्राधिकरण', login: 'Google ने लॉगिन करा',
    logout: 'लॉगआउट', reportTitle: '🚨 समस्या नोंदवा', descLabel: '📝 समस्या सांगा',
    locationLabel: '📍 ठिकाण', categoryLabel: '🏷️ प्रकार', photoLabel: '📷 फोटो जोडा (पर्यायी)',
    submitBtn: '🚀 समस्या सादर करा', analyzing: '⏳ AI विश्लेषण करत आहे...',
    successMsg: '✅ समस्या यशस्वीरित्या नोंदवली!', aiAnalysis: '🤖 AI विश्लेषण:',
    feedTitle: '📋 सामुदायिक समस्या', all: 'सर्व', open: '🔴 उघडी',
    inProgress: '🟡 प्रगतीत', resolved: '🟢 सोडवली', noIssues: 'कोणतीही समस्या नाही. प्रथम नोंदवा! 🙌',
    votes: 'मते', dashTitle: '📊 प्रभाव डॅशबोर्ड', totalIssues: 'एकूण समस्या',
    resolutionRate: 'निराकरण दर', generateInsights: '✨ AI अंतर्दृष्टी',
    leaderTitle: '🏆 लीडरबोर्ड', topContributors: '👑 शीर्ष योगदानकर्ते',
    reports: 'तक्रारी', loginToVote: 'मत देण्यासाठी लॉगिन करा!',
    fillFields: 'कृपया सर्व फील्ड भरा!',
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const t = translations[lang];
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}