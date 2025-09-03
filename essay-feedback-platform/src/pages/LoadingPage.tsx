import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EssayData } from '../App';
import Sidebar from '../components/Sidebar';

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
  const hasAnalyzed = useRef(false); // ✅ prevents duplicate API calls

  const steps = [
    'Initializing analysis...',
    'Extracting text from PDF...',
    'Analyzing grammar and style...',
    'Evaluating structure and flow...',
    'Generating comprehensive feedback...',
    'Finalizing results...'
  ];

  // Progress bar simulation
  useEffect(() => {
    if (!essayData) {
      navigate('/');
      return;
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        const nextProgress = prev + Math.random() * 15 + 5;

        const stepIndex = Math.floor((nextProgress / 100) * steps.length);
        if (stepIndex < steps.length) {
          setCurrentStep(steps[stepIndex]);
        }

        const elapsedTime = (Date.now() - startTime) / 1000;
        const estimatedTotalTime = (elapsedTime / (prev || 1)) * 100;
        const remainingTime = Math.max(0, estimatedTotalTime - elapsedTime);
        setTimeRemaining(remainingTime);

        return nextProgress >= 100 ? 100 : nextProgress;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [essayData]);

  // API call after progress hits 100%
  useEffect(() => {
    if (progress < 100 || !essayData || hasAnalyzed.current) return;

    hasAnalyzed.current = true;

    const sendPolicy = async () => {
      try {
        const cleanedPolicy = Object.fromEntries(
          Object.entries(essayData.policy || {}).map(([key, val]) => [
            key,
            isNaN(Number(val)) ? 0 : Number(val)
          ])
        );

        console.log("📤 Sending policy to backend:", cleanedPolicy);

        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: 'dummy text', // optional if not used
            policy: cleanedPolicy
          })
        });

        const result = await response.json();
        onAnalysisComplete(result);
        navigate('/results');
      } catch (error) {
        console.error('❌ Error during analysis:', error);
        alert('Failed to analyze essay.');
      }
    };

    sendPolicy();
  }, [progress, essayData, onAnalysisComplete, navigate]);

  if (!essayData) return null;

  return (
    <div className="container">
      <Sidebar />
      <div style={{ marginLeft: 80, transition: 'margin 0.3s' }}>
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
    </div>
  );
};

export default LoadingPage;
