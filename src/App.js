import { useState } from 'react';
import FileUpload from './components/FileUpload';
import FeedbackDisplay from './components/FeedbackDisplay';
import './App.css';

export default function App() {
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = (file) => {
    setIsLoading(true);
    console.log("Selected file:", file.name);
    
    // Simulate API processing
    setTimeout(() => {
      setFeedback(`
        ✅ Strong points:
        - Clear problem statement
        - Good literature review
        
        ❌ Needs improvement:
        - Add more recent references (2023-2024)
        - Explain methodology in more detail
      `);
      setIsLoading(false);
    }, 3000);
  };

  return (
    <div className="app-container">
      <h1>IEEE Paper Feedback System</h1>
      <FileUpload onFileSelect={handleFileSelect} />
      <FeedbackDisplay feedback={feedback} isLoading={isLoading} />
    </div>
  );
}