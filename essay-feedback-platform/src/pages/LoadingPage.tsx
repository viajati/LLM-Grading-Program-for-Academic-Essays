import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EssayData } from '../App';

interface LoadingPageProps {
  essayData: EssayData | null;
  onAnalysisComplete: (feedback: any) => void;
}

const LoadingPage: React.FC<LoadingPageProps> = ({ essayData, onAnalysisComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('Initializing analysis...');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [startTime] = useState(Date.now());
  const navigate = useNavigate();

  const steps = [
    'Initializing analysis...',
    'Extracting text from PDF...',
    'Analyzing grammar and style...',
    'Evaluating structure and flow...',
    'Generating comprehensive feedback...',
    'Finalizing results...'
  ];

  useEffect(() => {
    if (!essayData) {
      navigate('/');
      return;
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const mockFeedback = {
              grammar: [
                'Consider using more varied sentence structures.',
                'Check for subject-verb agreement in paragraph 3.',
                'Some comma usage could be improved.'
              ],
              style: [
                'The writing style is generally clear and academic.',
                'Consider using more transitional phrases.',
                'Some sentences could be more concise.'
              ],
              structure: [
                'The introduction effectively sets up the main argument.',
                'Consider adding more supporting evidence in section 2.',
                'The conclusion could be strengthened with a call to action.'
              ],
              overall: 'This is a well-structured essay with good potential. Focus on improving grammar consistency and adding more supporting evidence to strengthen your arguments.'
            };
            onAnalysisComplete(mockFeedback);
            navigate('/results');
          }, 1000);
          return 100;
        }
        
        const stepIndex = Math.floor((prev / 100) * steps.length);
        if (stepIndex < steps.length) {
          setCurrentStep(steps[stepIndex]);
        }
        
        // Calculate estimated time remaining
        const elapsedTime = (Date.now() - startTime) / 1000; // seconds
        const estimatedTotalTime = (elapsedTime / prev) * 100; // total estimated time
        const remainingTime = Math.max(0, estimatedTotalTime - elapsedTime);
        setTimeRemaining(remainingTime);
        
        return prev + Math.random() * 15 + 5; // Random progress increment
      });
    }, 800);

    return () => clearInterval(interval);
  }, [essayData, navigate, onAnalysisComplete, steps]);

  if (!essayData) {
    return null;
  }

  return (
    <div className="container">
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <div className="card" style={{ width: '100%', maxWidth: '600px' }}>
          <h1 style={{ 
            textAlign: 'center', 
            marginBottom: '40px', 
            fontSize: '2.5rem',
            fontWeight: '600'
          }}>
            Analyzing Your Essay
          </h1>
          
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div className="loading-spinner" style={{ marginBottom: '30px' }}></div>
            <h3 style={{ marginBottom: '20px' }}>{currentStep}</h3>
            <p style={{ opacity: 0.8 }}>
              Please wait while our AI analyzes your essay for grammar, style, and structure.
            </p>
          </div>

          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div style={{ 
            textAlign: 'center', 
            marginTop: '20px',
            fontSize: '1.2rem',
            fontWeight: '500'
          }}>
            {Math.round(progress)}%
          </div>
          
          <div style={{ 
            textAlign: 'center', 
            marginTop: '10px',
            fontSize: '1rem',
            opacity: 0.8
          }}>
            {timeRemaining > 0 ? (
              <span>
                Estimated time remaining: {Math.ceil(timeRemaining)} seconds
              </span>
            ) : (
              <span>Almost done...</span>
            )}
          </div>

          <div style={{ 
            marginTop: '40px', 
            padding: '20px', 
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 style={{ marginBottom: '15px' }}>What we're analyzing:</h4>
            <ul style={{ 
              listStyle: 'none', 
              padding: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px'
            }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>✓</span>
                Grammar & Punctuation
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>✓</span>
                Writing Style
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>✓</span>
                Structure & Flow
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>✓</span>
                Overall Assessment
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage; 