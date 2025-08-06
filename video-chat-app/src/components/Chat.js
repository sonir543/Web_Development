import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const TRANSLATE_API = "https://corsproxy.io/?https://translate.argosopentech.com/translate";

const LANGUAGES = [
  { code: "hi", label: "Hindi", flag: "🇮🇳" },
  { code: "fr", label: "French", flag: "🇫🇷" },
  { code: "es", label: "Spanish", flag: "🇪🇸" },
  { code: "de", label: "German", flag: "🇩🇪" },
];

function getTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("hi");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    let translated = "";
    let translationFailed = false;
    try {
      const response = await axios.post(TRANSLATE_API, {
        q: input,
        source: "en",
        target: lang,
        format: "text",
      });
      translated = response.data.translatedText;
    } catch (err) {
      translationFailed = true;
      setError("Translation service unavailable. Showing original message only.");
    }
    setMessages([
      ...messages,
      {
        original: input,
        translated: translated,
        lang,
        time: getTime(),
        translationFailed,
      },
    ]);
    setInput("");
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) sendMessage();
  };

  // Animated background for the chat card
  const AnimatedBackground = () => (
    <svg style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',zIndex:0}}>
      <defs>
        <radialGradient id="g1" cx="30%" cy="20%" r="80%">
          <stop offset="0%" stopColor="#a18cd1" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#fbc2eb" stopOpacity="0.2"/>
        </radialGradient>
        <radialGradient id="g2" cx="80%" cy="80%" r="80%">
          <stop offset="0%" stopColor="#fad0c4" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="#ffd1ff" stopOpacity="0.1"/>
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="60" rx="120" ry="60" fill="url(#g1)">
        <animate attributeName="cx" values="120;300;120" dur="8s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse cx="320" cy="220" rx="100" ry="40" fill="url(#g2)">
        <animate attributeName="cy" values="220;80;220" dur="10s" repeatCount="indefinite"/>
      </ellipse>
    </svg>
  );

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 420, minHeight: 480, borderRadius: 28, boxShadow: '0 8px 32px rgba(31,38,135,0.18)', margin: '0 auto', overflow: 'hidden', background: 'rgba(255,255,255,0.25)', backdropFilter: 'blur(16px)', border: '1.5px solid rgba(255,255,255,0.25)' }}>
      <AnimatedBackground />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '1.2rem 1.5rem 1rem 1.5rem', borderBottom: '1px solid #eee', background: 'rgba(255,255,255,0.7)', borderTopLeftRadius: 28, borderTopRightRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 'bold', fontSize: 22, color: '#7f53ac', letterSpacing: 1 }}>💬 Unique Chat
          <select
            onChange={(e) => setLang(e.target.value)}
            value={lang}
            style={{ border: 'none', background: 'transparent', fontSize: 18, outline: 'none', cursor: 'pointer', fontWeight: 600 }}
          >
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
          </select>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1.2rem 1rem 1.2rem', display: 'flex', flexDirection: 'column', gap: 18, background: 'transparent' }}>
          {messages.length === 0 && <div style={{ color: '#aaa', textAlign: 'center', marginTop: 40, fontSize: 18 }}>No messages yet. Start the conversation!</div>}
          {messages.map((msg, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: msg.translationFailed ? 'row-reverse' : (idx % 2 === 0 ? 'row' : 'row-reverse'), alignItems: 'flex-end', gap: 12, animation: 'popIn 0.5s cubic-bezier(.68,-0.55,.27,1.55)' }}>
              {/* Avatar */}
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: msg.translationFailed ? '#ffb3b3' : '#a18cd1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, color: '#fff', fontWeight: 700, boxShadow: '0 2px 8px rgba(31,38,135,0.10)' }}>
                {LANGUAGES.find(l => l.code === msg.lang)?.flag || '🌐'}
              </div>
              {/* Message bubble */}
              <div style={{
                background: msg.translationFailed ? 'rgba(255,179,179,0.85)' : 'linear-gradient(120deg,#fbc2eb 0%,#a6c1ee 100%)',
                color: '#333',
                borderRadius: msg.translationFailed ? '1.5rem 1.5rem 0.5rem 1.5rem' : '1.5rem 1.5rem 1.5rem 0.5rem',
                padding: '0.9rem 1.3rem',
                minWidth: 80,
                maxWidth: 260,
                fontSize: 17,
                fontWeight: 500,
                boxShadow: '0 4px 16px rgba(31,38,135,0.10)',
                position: 'relative',
                border: msg.translationFailed ? '1.5px solid #ffb3b3' : 'none',
                transition: 'background 0.3s',
              }}>
                <div style={{ marginBottom: 4, color: '#7f53ac', fontWeight: 700 }}>{msg.original}</div>
                {msg.translated && !msg.translationFailed && (
                  <div style={{ color: '#333', fontSize: 15, marginTop: 2 }}>{msg.translated}</div>
                )}
                {msg.translationFailed && (
                  <div style={{ color: '#b00', fontSize: 13, fontStyle: 'italic', marginTop: 2 }}>Translation unavailable</div>
                )}
                <div style={{ fontSize: 11, color: '#888', textAlign: 'right', marginTop: 8 }}>{msg.time}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        {/* Input bar */}
        <div style={{ padding: '1.1rem 1.5rem', background: 'rgba(255,255,255,0.85)', borderBottomLeftRadius: 28, borderBottomRightRadius: 28, position: 'relative', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 -2px 12px rgba(31,38,135,0.04)' }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            style={{ flex: 1, border: 'none', borderRadius: 18, padding: '0.9rem 1.2rem', fontSize: 18, background: 'rgba(255,255,255,0.7)', boxShadow: '0 2px 8px rgba(31,38,135,0.06)', outline: 'none', fontWeight: 500 }}
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            style={{ background: 'linear-gradient(120deg,#a18cd1 0%,#fbc2eb 100%)', color: '#fff', border: 'none', borderRadius: '50%', width: 52, height: 52, fontWeight: 'bold', fontSize: 22, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px #a18cd1, 0 2px 8px rgba(31,38,135,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'box-shadow 0.2s', position: 'relative', outline: 'none', borderBottom: loading ? '2px solid #fbc2eb' : 'none', animation: loading ? 'pulse 1s infinite' : 'none' }}
          >
            {loading ? <span style={{fontSize: 18}}>...</span> : <span style={{fontSize: 26, marginTop: 2}}>➤</span>}
          </button>
        </div>
        {error && <div style={{ color: '#b00', textAlign: 'center', padding: 8, position: 'absolute', bottom: 80, left: 0, right: 0, fontWeight: 500, zIndex: 3 }}>{error}</div>}
      </div>
      {/* Keyframes for popIn and pulse animations */}
      <style>{`
        @keyframes popIn {
          0% { transform: scale(0.7) translateY(30px); opacity: 0; }
          80% { transform: scale(1.05) translateY(-4px); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 #fbc2eb; }
          70% { box-shadow: 0 0 0 10px rgba(251,194,235,0); }
          100% { box-shadow: 0 0 0 0 #fbc2eb; }
        }
      `}</style>
    </div>
  );
};

export default Chat;