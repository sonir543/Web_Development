import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { v4 as uuidv4 } from 'uuid';
import './App.css';
import CodeMirror from '@uiw/react-codemirror';

const socket = io("http://localhost:4000");

function App() {
  const [code, setCode] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [activeUsers, setActiveUsers] = useState(1);
  const roomID = useRef(window.location.pathname.slice(1) || uuidv4());
  const [runResult, setRunResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [showShareMsg, setShowShareMsg] = useState(false);

  useEffect(() => {
    socket.emit('join-room', roomID.current);
    setIsConnected(true);

    socket.on('code-update', newCode => {
      setCode(newCode);
    });

    socket.on('user-joined', (count) => {
      setActiveUsers(count);
    });

    socket.on('user-left', (count) => {
      setActiveUsers(count);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCodeChange = (val) => {
    setCode(val);
    socket.emit('code-change', { roomID: roomID.current, code: val });
  };

  const copyRoomLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/${roomID.current}`);
  };

  const handleRun = () => {
    try {
      // eslint-disable-next-line no-eval
      const result = eval(code);
      setRunResult(String(result));
    } catch (err) {
      setRunResult('Error: ' + err.message);
    }
    setShowResult(true);
  };

  const handleSave = () => {
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/${roomID.current}`);
    setShowShareMsg(true);
    setTimeout(() => setShowShareMsg(false), 1500);
  };

  return (
    <div className="App">
      {/* Animated Background */}
      <div className="cyber-background">
        <div className="grid-overlay"></div>
        <div className="floating-particles">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="particle" style={{
              '--delay': `${Math.random() * 5}s`,
              '--duration': `${3 + Math.random() * 4}s`,
              '--x': `${Math.random() * 100}%`,
              '--y': `${Math.random() * 100}%`
            }}></div>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="cyber-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="cyber-logo">
              <span className="logo-text">⚡</span>
              <span className="logo-glow"></span>
            </div>
            <h1 className="app-title">NeonCode</h1>
          </div>
          
          <div className="room-info">
            <div className="room-badge">
              <span className="room-label">ROOM</span>
              <span className="room-id">{roomID.current}</span>
              <button className="copy-btn" onClick={copyRoomLink}>
                <span className="copy-icon">📋</span>
              </button>
            </div>
            
            <div className="connection-status">
              <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                <div className="status-dot"></div>
                <span className="status-text">{isConnected ? 'LIVE' : 'OFFLINE'}</span>
              </div>
              
              <div className="users-counter">
                <span className="users-icon">👥</span>
                <span className="users-count">{activeUsers}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Editor */}
      <main className="editor-container">
        <div className="editor-wrapper">
          <div className="editor-header">
            <div className="file-tabs">
              <div className="tab active">
                <span className="tab-icon">📄</span>
                <span className="tab-name">main.js</span>
                <div className="tab-glow"></div>
              </div>
            </div>
            
            <div className="editor-controls">
              <button className="control-btn">
                <span>⚙️</span>
              </button>
              <button className="control-btn">
                <span>🎨</span>
              </button>
              <button className="control-btn">
                <span>📊</span>
              </button>
            </div>
          </div>
          
          <div className="code-editor">
            <CodeMirror 
              value={code} 
              onChange={handleCodeChange} 
              height="70vh"
              theme="dark"
              options={{
                mode: 'javascript',
                lineNumbers: true,
                foldGutter: true,
                gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
                lineWrapping: true,
                matchBrackets: true,
                autoCloseBrackets: true,
                styleActiveLine: true,
                theme: 'monokai'
              }}
            />
          </div>
        </div>
      </main>

      {/* Floating Action Panel */}
      <div className="floating-panel">
        <div className="panel-item" onClick={handleRun} title="Run code">
          <span className="panel-icon">🚀</span>
          <span className="panel-text">Run</span>
        </div>
        <div className="panel-item" onClick={handleSave} title="Save code">
          <span className="panel-icon">💾</span>
          <span className="panel-text">Save</span>
        </div>
        <div className="panel-item" onClick={handleShare} title="Share room link">
          <span className="panel-icon">🔗</span>
          <span className="panel-text">Share</span>
        </div>
      </div>
      {/* Run Result Modal */}
      {showResult && (
        <div className="modal-overlay" onClick={() => setShowResult(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Run Result</h3>
            <pre style={{ color: runResult.startsWith('Error') ? '#ff00ff' : '#00ff41' }}>{runResult}</pre>
            <button onClick={() => setShowResult(false)} className="close-modal">Close</button>
          </div>
        </div>
      )}
      {/* Share Confirmation */}
      {showShareMsg && (
        <div className="share-toast">Room link copied!</div>
      )}

      {/* Bottom Status Bar */}
      <footer className="status-bar">
        <div className="status-left">
          <span className="status-item">Ready</span>
          <span className="status-separator">|</span>
          <span className="status-item">JavaScript</span>
        </div>
        <div className="status-right">
          <span className="status-item">Ln 1, Col 1</span>
          <span className="status-separator">|</span>
          <span className="status-item">UTF-8</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
