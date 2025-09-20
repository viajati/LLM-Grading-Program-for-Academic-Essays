import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useNotification } from '../components/NotificationContext';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../components/AuthContext';

interface UploadPageProps {
  onFileUpload: (file: File, policy: Record<string, number>) => void;
}

type PolicyKeys = 'grammar' | 'sw' | 'ieee' | 'structureCritical' | 'structureWarning';

const SUGGESTIONS: Record<PolicyKeys, number> = {
  grammar: 1.2,
  sw: 1.2,
  ieee: 2.0,
  structureCritical: 3.0,
  structureWarning: 1.5
};

const LABELS: Record<PolicyKeys, string> = {
  grammar: 'Grammar Deduction',
  sw: 'Strunk & White Deduction',
  ieee: 'IEEE Deduction',
  structureCritical: 'Structure Critical Deduction',
  structureWarning: 'Structure Warning Deduction'
};

const REQUIRED_KEYS: PolicyKeys[] = [
  'grammar',
  'sw',
  'ieee',
  'structureCritical',
  'structureWarning'
];

const UploadPage: React.FC<UploadPageProps> = ({ onFileUpload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  // store as strings so blank is allowed; convert to numbers on submit
  const [customPolicy, setCustomPolicy] = useState<Record<PolicyKeys, string>>({
    grammar: '',
    sw: '',
    ieee: '',
    structureCritical: '',
    structureWarning: ''
  });

  const [touched, setTouched] = useState<Record<PolicyKeys, boolean>>({
    grammar: false,
    sw: false,
    ieee: false,
    structureCritical: false,
    structureWarning: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  useEffect(() => {
    if (user && !localStorage.getItem('essay-feedback-welcomed')) {
      setShowWelcome(true);
      localStorage.setItem('essay-feedback-welcomed', '1');
    }
  }, [user]);

  // Accept PDFs by MIME or extension (some browsers leave type blank)
  const handleFileSelect = (file: File) => {
    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    if (isPdf) {
      setSelectedFile(file);
    } else {
      showNotification('Please select a PDF file.', 'error');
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
    if (files.length > 0) handleFileSelect(files[0]);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) handleFileSelect(files[0]);
  };

  const handleUpload = async () => {
    if (selectedFile) {
      setShowPolicyModal(true);
    } else {
      showNotification('Please select a PDF file before uploading.', 'error');
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const markTouched = (key: PolicyKeys) =>
    setTouched(prev => ({ ...prev, [key]: true }));

  const onPolicyChange = (key: PolicyKeys, value: string) => {
    setCustomPolicy(prev => ({ ...prev, [key]: value }));
  };

  const isNumericNonNegative = (s: string) => {
    if (s.trim() === '') return false;
    const n = Number(s);
    return Number.isFinite(n) && n >= 0;
  };

  const fieldError = (key: PolicyKeys): string | null => {
    const value = customPolicy[key];
    if (!touched[key]) return null;
    if (value.trim() === '') return 'Required';
    const n = Number(value);
    if (!Number.isFinite(n)) return 'Must be a number';
    if (n < 0) return 'Must be ≥ 0';
    return null;
  };

  const isPolicyValid =
    REQUIRED_KEYS.every(k => isNumericNonNegative(customPolicy[k])) && selectedFile != null;

  const buildPolicyPayload = (): Record<string, number> => {
    const payload: Record<string, number> = {};
    REQUIRED_KEYS.forEach(k => {
      payload[k] = Number(customPolicy[k]);
    });
    return payload;
  };

  // === NEW: Upload the selected PDF to backend storage (LLM/pdf) ===
  const uploadPdfToBackend = async (f: File) => {
    const form = new FormData();
    form.append('file', f);

    const res = await fetch('/api/upload/pdf', {
      method: 'POST',
      body: form,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`PDF upload failed (${res.status}): ${detail}`);
    }
    return res.json() as Promise<{ id: string; relative_path: string; size_bytes: number }>;
  };

  return (
    <div className="container">
      <Sidebar />
      {/* Main content */}
      <div style={{ marginLeft: 80, transition: 'margin 0.3s' }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'padding-left 0.3s ease' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '2.5rem', fontWeight: 600 }}>
              Essay Feedback Platform
            </h1>

            {showWelcome && (
              <div className="welcome-message">
                Welcome to Essay Feedback Platform! Upload your first essay to get started.
              </div>
            )}

            <div
              className={`upload-area ${isDragOver ? 'dragover' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={openFileDialog}
              role="button"
              aria-label="Upload your PDF"
              tabIndex={0}
            >
              <div style={{ fontSize: '4rem', marginBottom: 20 }}>📄</div>
              <h3 style={{ marginBottom: 10 }}>Upload Your Essay</h3>
              <p style={{ opacity: 0.8, marginBottom: 20 }}>Drag and drop your PDF file here, or click to browse</p>
              <p style={{ fontSize: '0.9rem', opacity: 0.6 }}>Supported format: PDF only</p>
            </div>

            <Input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />

            {selectedFile && (
              <div style={{ marginTop: 20, padding: 16, background: 'rgba(255, 255, 255, 0.1)', borderRadius: 8, border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <p style={{ marginBottom: 10 }}>
                  <strong>Selected file:</strong> {selectedFile.name}
                </p>
                <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                  Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <Button onClick={handleUpload} style={{ width: '100%', marginTop: 20, fontSize: 18, padding: 12 }}>
                  Analyze Essay
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Policy Modal */}
        {showPolicyModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-modal-title"
          >
            <div
              style={{
                width: 480,
                background: 'linear-gradient(to bottom, #2e2e4e, #1c1b29)',
                padding: '30px 40px',
                borderRadius: 12,
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              <h2 id="policy-modal-title" style={{ marginBottom: 25, color: '#ffd166' }}>
                Customize Scoring Policy
              </h2>

              {REQUIRED_KEYS.map((key) => {
                const err = fieldError(key);
                return (
                  <div key={key} style={{ marginBottom: 18 }}>
                    <label style={{ display: 'block', marginBottom: 6, color: '#e0e0e0' }}>
                      {LABELS[key]}{' '}
                      <span style={{ opacity: 0.7 }}>
                        (suggestion: {SUGGESTIONS[key]})
                      </span>
                    </label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      value={customPolicy[key]}
                      onBlur={() => markTouched(key)}
                      onChange={(e) => onPolicyChange(key, e.target.value)}
                      placeholder={String(SUGGESTIONS[key])}
                      step="0.1"
                      min="0"
                      aria-invalid={!!err}
                      aria-describedby={`${key}-error`}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: err ? '1px solid #ff6b6b' : '1px solid rgba(255,255,255,0.2)',
                        backgroundColor: '#2c2c40',
                        color: '#fff',
                        fontSize: 14
                      }}
                    />
                    {err && (
                      <div id={`${key}-error`} style={{ color: '#ff9ea8', fontSize: 12, marginTop: 6 }}>
                        {err}
                      </div>
                    )}
                  </div>
                );
              })}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={() => {
                    const filled: Record<PolicyKeys, string> = {
                      grammar: String(SUGGESTIONS.grammar),
                      sw: String(SUGGESTIONS.sw),
                      ieee: String(SUGGESTIONS.ieee),
                      structureCritical: String(SUGGESTIONS.structureCritical),
                      structureWarning: String(SUGGESTIONS.structureWarning)
                    };
                    setCustomPolicy(filled);
                    setTouched({
                      grammar: true, sw: true, ieee: true, structureCritical: true, structureWarning: true
                    });
                  }}
                  style={{
                    background: 'transparent',
                    color: '#ffd166',
                    border: '1px dashed #ffd166',
                    padding: '6px 10px',
                    borderRadius: 8,
                    fontSize: 12
                  }}
                >
                  Use all suggestions
                </button>
                <div />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <Button
                  onClick={() => setShowPolicyModal(false)}
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: '#fff' }}
                >
                  Cancel
                </Button>
                <Button
                  disabled={!isPolicyValid || isLoading}
                  onClick={async () => {
                    // Mark all touched if user tries to submit
                    const allTouched: Record<PolicyKeys, boolean> = {
                      grammar: true, sw: true, ieee: true, structureCritical: true, structureWarning: true
                    };
                    setTouched(allTouched);

                    if (!selectedFile) {
                      showNotification('Please select a PDF file before uploading.', 'error');
                      return;
                    }
                    if (!isPolicyValid) {
                      showNotification('Please fill all policy fields with non-negative numbers.', 'error');
                      return;
                    }

                    try {
                      setIsLoading(true);

                      // 1) Store the PDF in LLM/pdf via backend (decoupled from grading)
                      try {
                        const stored = await uploadPdfToBackend(selectedFile);
                        showNotification(`PDF stored: ${stored.id}`, 'success');
                        // Optional: persist for later usage
                        // localStorage.setItem('lastUploadedPdfId', stored.id);
                      } catch (e: any) {
                        // Continue to analysis to keep current flow unchanged
                        showNotification(`PDF storage failed; continuing analysis. ${e?.message || ''}`, 'info');

                      }

                      // 2) Proceed with the existing analysis flow unchanged
                      const numericPolicy = buildPolicyPayload(); // strings → numbers
                      localStorage.setItem('essay-feedback-policy', JSON.stringify(numericPolicy));
                      onFileUpload(selectedFile, numericPolicy);
                      showNotification('Essay uploaded! Analysis started.', 'success');
                      navigate('/loading');
                    } catch (e) {
                      showNotification('Upload failed.', 'error');
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  style={{
                    background: isPolicyValid ? '#5A4FCF' : 'rgba(90,79,207,0.5)',
                    color: 'white',
                    cursor: isPolicyValid ? 'pointer' : 'not-allowed'
                  }}
                >
                  Confirm & Analyze
                </Button>
              </div>
            </div>
          </div>
        )}
        {isLoading && <div className="loading-spinner" />}
      </div>
    </div>
  );
};

export default UploadPage;
