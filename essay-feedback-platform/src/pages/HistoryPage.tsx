import React, { useEffect, useState } from 'react';
import { useNotification } from '../components/NotificationContext';
import Sidebar from '../components/Sidebar';
import ReactMarkdown from 'react-markdown';
// import { useAuth } from '../components/AuthContext';
// import { useNavigate } from 'react-router-dom';

interface HistoryEntry {
  essayTitle: string;
  date: string;
  markdownFile?: string; // backend filename without .md
}

const HISTORY_KEY = 'essay-feedback-history';

const HistoryPage: React.FC = () => {
  // const { user } = useAuth();
  // const navigate = useNavigate();
  const [historyData, setHistoryData] = useState<HistoryEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);
  const [markdownContent, setMarkdownContent] = useState<string>('');
  const { showNotification } = useNotification();

  useEffect(() => {
    /*
    // 🔒 Login-protected version (for future)
    if (!user) {
      navigate('/login');
      return;
    }
    const allHistory = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
    setHistoryData(allHistory[user.email] || []);
    */

    // 🧪 For design/debug (uses sample data or local storage)
    const sample: HistoryEntry[] = [
      {
        essayTitle: 'The Role of Smart Wearables in Future Healthcare',
        date: '2024-06-01',
        markdownFile: 'overall_feedback'
      }
    ];
    const stored = localStorage.getItem('essay-feedback-history-debug');
    if (stored) {
      setHistoryData(JSON.parse(stored));
    } else {
      setHistoryData(sample);
    }
  }, []);

  const fetchMarkdownFromBackend = async (entry: HistoryEntry) => {
    const filename = entry.markdownFile || entry.essayTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    try {
      const res = await fetch(`http://localhost:8000/api/markdown/${filename}`);
      if (!res.ok) throw new Error('File not found');
      const text = await res.text();
      setMarkdownContent(text);
      setSelectedEntry(entry);
    } catch (err) {
      showNotification('❌ Failed to load markdown summary.', 'error');
    }
  };

  const handleDelete = (index: number) => {
    setHistoryData(prev => {
      const arr = [...prev];
      arr.splice(index, 1);
      localStorage.setItem('essay-feedback-history-debug', JSON.stringify(arr));
      return arr;
    });
    showNotification('Entry deleted.', 'success');
  };

  const handleDownload = (entry: HistoryEntry) => {
    const blob = new Blob([
      `Essay Title: ${entry.essayTitle}\nDate: ${entry.date}\n\n${markdownContent}`
    ], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entry.essayTitle.replace(/[^a-z0-9]/gi, '_')}_feedback.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Entry downloaded.', 'success');
  };

  return (
    <div className="container">
      <Sidebar />
      <div style={{ marginLeft: 80, transition: 'margin 0.3s', padding: 40 }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '24px' }}>Feedback History</h1>
        {historyData.length === 0 && <div>No feedback history yet.</div>}
        {historyData.map((entry, index) => (
          <div key={index} style={{
            marginBottom: '32px',
            padding: '20px',
            background: '#ffffff10',
            borderRadius: '12px',
            position: 'relative'
          }}>
            <h2
              onClick={() => fetchMarkdownFromBackend(entry)}
              style={{ cursor: 'pointer', color: '#ffd166' }}
            >
              {entry.essayTitle}
            </h2>
            <p><strong>Date:</strong> {entry.date}</p>
            <div style={{
              marginTop: '12px',
              background: '#ffffff08',
              padding: '16px',
              borderRadius: '8px',
              whiteSpace: 'pre-wrap',
              fontSize: '14px',
              color: '#ccc'
            }}>
              🔍 Click the title to view full markdown summary.
            </div>
            <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', gap: 10 }}>
              <button className="btn" onClick={() => handleDownload(entry)} style={{ fontSize: 14, padding: '6px 12px' }}>
                Download
              </button>
              <button className="btn" onClick={() => handleDelete(index)} style={{
                fontSize: 14, padding: '6px 12px', background: '#ff6b6b', borderColor: '#ff6b6b'
              }}>
                Delete
              </button>
            </div>
          </div>
        ))}

        {/* ✅ Modal with click-outside-to-close and enlarged content */}
        {selectedEntry && (
          <div
            className="modal"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000
            }}
            onClick={() => setSelectedEntry(null)}
          >
            <div
              style={{
                background: '#222',
                color: '#fff',
                padding: 40,
                borderRadius: 16,
                width: '80%',
                maxWidth: '960px',
                maxHeight: '85vh',
                overflowY: 'auto',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                lineHeight: '1.7',
                fontSize: '1.05rem'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{selectedEntry.essayTitle}</h2>
              <p><strong>Date:</strong> {selectedEntry.date}</p>
              <div style={{ marginTop: 24 }}>
                <ReactMarkdown>{markdownContent}</ReactMarkdown>
              </div>
              <div style={{ marginTop: 32, textAlign: 'right' }}>
                <button
                  className="btn"
                  onClick={() => setSelectedEntry(null)}
                  style={{ fontSize: 16, padding: '10px 20px' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
