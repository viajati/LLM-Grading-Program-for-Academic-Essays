import React, { useEffect, useState } from "react";
import { useNotification } from "../components/NotificationContext";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
// import { useAuth } from '../components/AuthContext';
// import { useNavigate } from 'react-router-dom';

interface HistoryEntry {
  essayTitle: string;
  date: string;
  markdownFile?: string; // backend filename without .md
}

const HistoryPage: React.FC = () => {
  const [historyData, setHistoryData] = useState<HistoryEntry[]>([]);
  const { showNotification } = useNotification();
  const navigate = useNavigate();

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
    const sample: HistoryEntry[] = [
      {
        essayTitle: "The Role of Smart Wearables in Future Healthcare",
        date: "2024-06-01",
        markdownFile: "overall_feedback",
      },
    ];
    const stored = localStorage.getItem("essay-feedback-history-debug");
    setHistoryData(stored ? JSON.parse(stored) : sample);
  }, []);

  const goToFeedback = (entry: HistoryEntry) => {
    const filename =
      entry.markdownFile ||
      entry.essayTitle.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    navigate(`/feedback/${filename}`, {
      state: { title: entry.essayTitle, date: entry.date },
    });
  };

  const handleDelete = (index: number) => {
    setHistoryData((prev) => {
      const arr = [...prev];
      arr.splice(index, 1);
      localStorage.setItem("essay-feedback-history-debug", JSON.stringify(arr));
      return arr;
    });
    showNotification("Entry deleted.", "success");
  };

  const handleDownload = async (entry: HistoryEntry) => {
    const filename =
      entry.markdownFile ||
      entry.essayTitle.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    try {
      const res = await fetch(`http://localhost:8000/api/markdown/${filename}`);
      if (!res.ok) throw new Error("File not found");
      const text = await res.text();
      const blob = new Blob(
        [`Essay Title: ${entry.essayTitle}\nDate: ${entry.date}\n\n${text}`],
        { type: "text/plain" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}_feedback.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showNotification("Entry downloaded.", "success");
    } catch {
      showNotification("❌ Failed to download.", "error");
    }
  };

  return (
    <div className="container">
      <Sidebar />
      <div style={{ marginLeft: 80, transition: "margin 0.3s", padding: 40 }}>
        <h1 style={{ fontSize: "2rem", marginBottom: 24 }}>Feedback History</h1>

        {historyData.length === 0 && <div>No feedback history yet.</div>}

        {historyData.map((entry, index) => (
          <div
            key={index}
            style={{
              marginBottom: 32,
              padding: 20,
              background: "#ffffff10",
              borderRadius: 12,
              position: "relative",
            }}
          >
            <h2
              onClick={() => goToFeedback(entry)}
              style={{ cursor: "pointer", color: "#ffd166" }}
              title="Open full feedback"
            >
              {entry.essayTitle}
            </h2>
            <p>
              <strong>Date:</strong> {entry.date}
            </p>
            <div
              style={{
                marginTop: 12,
                background: "#ffffff08",
                padding: 16,
                borderRadius: 8,
                whiteSpace: "pre-wrap",
                fontSize: 14,
                color: "#ccc",
              }}
            >
              🔍 Click the title to view full markdown summary on a new page.
            </div>

            <div
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                display: "flex",
                gap: 10,
              }}
            >
              <button
                className="btn"
                onClick={() => handleDownload(entry)}
                style={{ fontSize: 14, padding: "6px 12px" }}
              >
                Download
              </button>
              <button
                className="btn"
                onClick={() => handleDelete(index)}
                style={{
                  fontSize: 14,
                  padding: "6px 12px",
                  background: "#ff6b6b",
                  borderColor: "#ff6b6b",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryPage;
