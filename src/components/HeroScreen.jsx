import React from 'react';
import { FolderOpen } from 'lucide-react';
import './HeroScreen.css'; // specific styles for hero screen or can use App.css

const HeroScreen = ({ onFolderSelect }) => {
  return (
    <div className="hero-container glass-panel">
      <div className="hero-content">
        <h1 className="hero-title">File Management System</h1>
        <p className="hero-subtitle">Search files by name & extension</p>
        
        <button className="btn-primary" onClick={onFolderSelect}>
          <FolderOpen size={20} />
          Select Folder
        </button>
      </div>
    </div>
  );
};

export default HeroScreen;
