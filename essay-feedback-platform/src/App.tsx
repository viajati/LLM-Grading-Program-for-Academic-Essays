import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import UploadPage from './pages/UploadPage';
import LoadingPage from './pages/LoadingPage';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import FeedbackPage from "./pages/FeedbackPage";

export interface EssayData {
  file: File;
  policy?: Record<string, number>;
  feedback?: {
    grammar: string[];
    style: string[];
    structure: string[];
    overall: string;
  };
}

function RequireEssayData({
  essayData,
  children
}: {
  essayData: EssayData | null;
  children: React.ReactNode;
}) {
  const location = useLocation();
  if (!essayData?.file) {
    // prevent hitting /loading or /results directly without upload
    return <Navigate to="/" replace state={{ from: location }} />;
    }
  return <>{children}</>;
}

function App() {
  const [essayData, setEssayData] = useState<EssayData | null>(null);

  return (
    <div className="App">
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        <Route
          path="/"
          element={
            <UploadPage
              // UploadPage will navigate('/loading') after this callback
              onFileUpload={(file, policy) => setEssayData({ file, policy })}
            />
          }
        />

        <Route
          path="/loading"
          element={
            <RequireEssayData essayData={essayData}>
              <LoadingPage
                essayData={essayData}
                onAnalysisComplete={(feedback) =>
                  setEssayData(prev => (prev ? { ...prev, feedback } : null))
                }
              />
            </RequireEssayData>
          }
        />

        <Route
          path="/results"
          element={
            <RequireEssayData essayData={essayData}>
              <ResultsPage essayData={essayData} />
            </RequireEssayData>
          }
        />

        <Route path="/history" element={<HistoryPage />} />
        <Route path="/feedback/:filename" element={<FeedbackPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
