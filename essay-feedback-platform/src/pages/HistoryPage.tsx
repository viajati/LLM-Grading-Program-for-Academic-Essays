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
    // ✅ Load history from backend instead of localStorage
    const loadHistoryFromBackend = async () => {
      try {
        const response = await fetch('/api/debug_history');
        const data = await response.json();
        
        if (data.latest_entry) {
          // Convert backend format to frontend format
          const historyEntries: HistoryEntry[] = [{
            essayTitle: data.latest_entry.essay_id || "Unknown Essay",
            date: new Date().toISOString().slice(0, 10), // Use current date
            markdownFile: "overall_feedback"
          }];
          setHistoryData(historyEntries);
        } else {
          // Fallback to sample data if no backend history
          const sample: HistoryEntry[] = [
            {
              essayTitle: "The Role of Smart Wearables in Future Healthcare",
              date: "2024-06-01",
              markdownFile: "overall_feedback",
            },
          ];
          setHistoryData(sample);
        }
      } catch (error) {
        console.error('Failed to load history from backend:', error);
        // Fallback to sample data
        const sample: HistoryEntry[] = [
          {
            essayTitle: "The Role of Smart Wearables in Future Healthcare",
            date: "2024-06-01",
            markdownFile: "overall_feedback",
          },
        ];
        setHistoryData(sample);
      }
    };

    loadHistoryFromBackend();
  }, []);

  const goToFeedback = (entry: HistoryEntry) => {
    const filename =
      entry.markdownFile ||
      entry.essayTitle.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    navigate(`/feedback/${filename}`, {
      state: { title: entry.essayTitle, date: entry.date },
    });
  };

  const handleDelete = async (index: number) => {
    try {
      // ✅ Delete from backend
      const response = await fetch('/api/delete_history_entry', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ index })
      });
      
      if (response.ok) {
        // ✅ Update local state
        setHistoryData((prev) => {
          const arr = [...prev];
          arr.splice(index, 1);
          return arr;
        });
        showNotification("Entry deleted.", "success");
      } else {
        showNotification("Failed to delete entry.", "error");
      }
    } catch (error) {
      console.error('Delete failed:', error);
      showNotification("Failed to delete entry.", "error");
    }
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
            onClick={() => goToFeedback(entry)}
            style={{
              marginBottom: 32,
              padding: 20,
              background: "#ffffff10",
              borderRadius: 12,
              position: "relative",
              cursor: "pointer",
              transition: "all 0.3s ease",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#ffffff15";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#ffffff10";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
            }}
            title="Click anywhere to view full feedback"
          >
            <h2
              style={{ 
                color: "#ffd166",
                marginBottom: 8,
                fontSize: "1.4rem",
                fontWeight: "600"
              }}
            >
              {entry.essayTitle}
            </h2>
            <p style={{ margin: "8px 0", color: "#e0e0e0" }}>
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
              🔍 Click anywhere on this card to view full feedback summary.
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
                onClick={(e) => {
                  e.stopPropagation(); // Prevent card click
                  handleDownload(entry);
                }}
                style={{ fontSize: 14, padding: "6px 12px" }}
              >
                Download
              </button>
              <button
                className="btn"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent card click
                  handleDelete(index);
                }}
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
