import { useState } from 'react';
import './FileUpload.css';

export default function FileUpload({ onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`upload-box ${isDragging ? 'dragging' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => document.getElementById('file-input').click()}
    >
      <input
        id="file-input"
        type="file"
        accept=".pdf,.docx"
        onChange={(e) => e.target.files[0] && onFileSelect(e.target.files[0])}
        hidden
      />
      <p>📁 Drag & drop your paper here</p>
      <p>or click to browse</p>
    </div>
  );
}