import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import LoadingPage from './pages/LoadingPage';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage'; // ✅ import your new history page
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import FeedbackPage from "./pages/FeedbackPage";


export interface EssayData {
  file: File;
  policy?: Record<string, number>; // ✅ add this line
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
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/login"
          element={<LoginPage />}
        />
        <Route
          path="/profile"
          element={<ProfilePage />}
        />
        <Route
          path="/"
          element={
            <UploadPage
              onFileUpload={(file, policy) => setEssayData({ file, policy })}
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
        <Route path="/feedback/:filename" element={<FeedbackPage />} />
        <Route path="/history" element={<HistoryPage />} />
      </Routes>
    </div>
  );
}

export default App;
