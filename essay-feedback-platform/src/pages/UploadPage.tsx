import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface UploadPageProps {
  onFileUpload: (file: File) => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onFileUpload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileSelect = (file: File) => {
    if (file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      alert('Please select a PDF file.');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      onFileUpload(selectedFile);
      navigate('/loading');
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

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
            Essay Feedback Platform
          </h1>
          
          <div
            className={`upload-area ${isDragOver ? 'dragover' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={openFileDialog}
          >
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📄</div>
            <h3 style={{ marginBottom: '10px' }}>Upload Your Essay</h3>
            <p style={{ opacity: 0.8, marginBottom: '20px' }}>
              Drag and drop your PDF file here, or click to browse
            </p>
            <p style={{ fontSize: '0.9rem', opacity: 0.6 }}>
              Supported format: PDF only
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />

          {selectedFile && (
            <div style={{ 
              marginTop: '20px', 
              padding: '16px', 
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <p style={{ marginBottom: '10px' }}>
                <strong>Selected file:</strong> {selectedFile.name}
              </p>
              <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}

          <button
            className="btn"
            onClick={handleUpload}
            disabled={!selectedFile}
            style={{ 
              width: '100%', 
              marginTop: '30px',
              fontSize: '18px',
              padding: '16px'
            }}
          >
            Analyze Essay
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadPage; 