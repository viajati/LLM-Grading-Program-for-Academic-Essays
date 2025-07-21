import React from 'react';

const HistoryPage: React.FC = () => {
  const historyData = [
    {
      essayTitle: "The Role of Smart Wearables in Future Healthcare",
      date: "2025-07-18",
      markdownSummary: `## Mistake Summary\n- Grammar: "Smart wearable devices has" → should be "have"\n- Style: Avoid passive voice in "data was collected"\n- IEEE: Reference [1] not cited in text\n...`
    }
    // Additional mock entries can be added here
  ];

  return (
    <div style={{ padding: '40px' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '24px' }}>Feedback History</h1>
      {historyData.map((entry, index) => (
        <div key={index} style={{ marginBottom: '32px', padding: '20px', background: '#ffffff10', borderRadius: '12px' }}>
          <h2>{entry.essayTitle}</h2>
          <p><strong>Date:</strong> {entry.date}</p>
          <div style={{ marginTop: '12px', whiteSpace: 'pre-wrap', background: '#ffffff08', padding: '16px', borderRadius: '8px' }}>
            <code>{entry.markdownSummary}</code>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HistoryPage;
