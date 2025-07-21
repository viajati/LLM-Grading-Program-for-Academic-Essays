import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface UploadPageProps {
  onFileUpload: (file: File, policy: Record<string, number>) => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onFileUpload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [customPolicy, setCustomPolicy] = useState({
    grammar: 1.0,
    sw: 1.2,
    ieee: 2.0,
    structureCritical: 3.0,
    structureWarning: 1.5
  });
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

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
      setShowPolicyModal(true); // show the policy modal first
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const labelMap: Record<string, string> = {
    grammar: "Grammar",
    sw: "Strunk and White",
    ieee: "IEEE",
    structureCritical: "Structure Critical",
    structureWarning: "Structure Warning"
  };

  return (
    <div className="container">
      {/* Hover-expandable sidebar */}
      <div
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: isSidebarExpanded ? '200px' : '80px',
          background: 'linear-gradient(to bottom, #5A4FCF, #9274E4)',
          color: 'white',
          transition: 'width 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 10,
          padding: '20px 0'
        }}
      >
        <div style={{ height: '60px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: isSidebarExpanded ? 'flex-start' : 'center', paddingLeft: isSidebarExpanded ? '16px' : '0px', paddingRight: isSidebarExpanded ? '16px' : '0px', transition: 'all 0.3s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.3s ease' }}>
            <img src="/logo-placeholder.png" alt="Logo" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'white', transition: 'all 0.3s ease' }} />
            <span style={{ fontWeight: 'bold', fontSize: '1.2rem', opacity: isSidebarExpanded ? 1 : 0, transform: isSidebarExpanded ? 'translateX(0)' : 'translateX(-10px)', transition: 'all 0.3s ease' }}>
              EssayApp
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: isSidebarExpanded ? 'flex-start' : 'center', padding: '30px 0', gap: '30px', transition: 'all 0.3s ease' }}>
          <div onClick={() => navigate('/history')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: isSidebarExpanded ? '0 16px' : '0', gap: '10px', transition: 'all 0.3s ease' }}>
            <span style={{ fontSize: '1.2rem' }}>📜</span>
            <span style={{ fontSize: '1rem', opacity: isSidebarExpanded ? 1 : 0, transform: isSidebarExpanded ? 'translateX(0)' : 'translateX(-10px)', transition: 'all 0.3s ease', whiteSpace: 'nowrap' }}>
              History
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarExpanded ? 'flex-start' : 'center', padding: '0 16px', gap: '10px', transition: 'all 0.3s ease' }}>
          <img src="/profile-placeholder.png" alt="Profile" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'white', transition: 'all 0.3s ease' }} />
          <div style={{ opacity: isSidebarExpanded ? 1 : 0, transform: isSidebarExpanded ? 'translateX(0)' : 'translateX(-10px)', transition: 'all 0.3s ease', whiteSpace: 'nowrap' }}>
            <div style={{ fontSize: '0.9rem' }}>Janelle K.</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>@guest</div>
          </div>
        </div>
      </div>

      {/* Upload UI */}
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'padding-left 0.3s ease' }}>
        <div className="card" style={{ width: '100%', maxWidth: '600px' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '2.5rem', fontWeight: '600' }}>
            Essay Feedback Platform
          </h1>

          <div className={`upload-area ${isDragOver ? 'dragover' : ''}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={openFileDialog}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📄</div>
            <h3 style={{ marginBottom: '10px' }}>Upload Your Essay</h3>
            <p style={{ opacity: 0.8, marginBottom: '20px' }}>Drag and drop your PDF file here, or click to browse</p>
            <p style={{ fontSize: '0.9rem', opacity: 0.6 }}>Supported format: PDF only</p>
          </div>

          <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileInputChange} style={{ display: 'none' }} />

          {selectedFile && (
            <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
              <p style={{ marginBottom: '10px' }}><strong>Selected file:</strong> {selectedFile.name}</p>
              <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              <button className="btn" onClick={handleUpload} style={{ width: '100%', marginTop: '20px', fontSize: '18px', padding: '12px' }}>Analyze Essay</button>
            </div>
          )}
        </div>
      </div>

      {/* Policy Modal */}
      {showPolicyModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            width: '480px',
            background: 'linear-gradient(to bottom, #2e2e4e, #1c1b29)',
            padding: '30px 40px',
            borderRadius: '12px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h2 style={{ marginBottom: '25px', color: '#ffd166' }}>Customize Scoring Policy</h2>

            {Object.entries(customPolicy).map(([key, value]) => (
              <div key={key} style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '6px', color: '#e0e0e0' }}>
                  {labelMap[key]} Deduction
                </label>
                <input
                  type="number"
                  value={value}
                  onChange={(e) =>
                    setCustomPolicy(prev => ({
                      ...prev,
                      [key]: parseFloat(e.target.value)
                    }))
                  }
                  step="0.1"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    backgroundColor: '#2c2c40',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                />
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setShowPolicyModal(false)}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onFileUpload(selectedFile!, customPolicy);
                  navigate('/loading');
                }}
                style={{
                  background: '#5A4FCF',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  color: 'white',
                  fontWeight: 'bold',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Confirm & Analyze
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
