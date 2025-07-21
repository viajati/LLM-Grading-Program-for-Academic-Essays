import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import LoadingPage from './pages/LoadingPage';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage'; // ✅ import your new history page

export interface EssayData {
  file: File;
  feedback?: {
    grammar: string[];
    style: string[];
    structure: string[];
    overall: string;
  };
}

function App() {
  const [essayData, setEssayData] = useState<EssayData | null>(null);

  return (
    <div className="App">
      <Routes>
        <Route 
          path="/" 
          element={
            <UploadPage 
              onFileUpload={(file) => setEssayData({ file })}
            />
          } 
        />
        <Route 
          path="/loading" 
          element={
            <LoadingPage 
              essayData={essayData}
              onAnalysisComplete={(feedback) => 
                setEssayData(prev => prev ? { ...prev, feedback } : null)
              }
            />
          } 
        />
        <Route 
          path="/results" 
          element={
            <ResultsPage 
              essayData={essayData}
            />
          } 
        />
        <Route 
          path="/history" 
          element={<HistoryPage />} // ✅ history route added here
        />
      </Routes>
    </div>
  );
}

export default App;
