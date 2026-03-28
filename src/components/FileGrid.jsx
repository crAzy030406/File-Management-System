import React, { useState, useEffect } from 'react';
import { FileText, Image, FileCode, Film, Music, Archive, FileBox } from 'lucide-react';
import './FileGrid.css';

const getFileCategory = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  
  if (['txt', 'md', 'csv', 'json'].includes(ext)) return 'text';
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return 'image';
  if (['mp3', 'wav', 'ogg'].includes(ext)) return 'audio';
  if (['mp4', 'webm', 'mov'].includes(ext)) return 'video';
  if (['py', 'js', 'jsx', 'ts', 'tsx', 'java', 'html', 'css', 'c', 'cpp'].includes(ext)) return 'code';
  if (['zip', 'rar', 'tar', 'gz', '7z'].includes(ext)) return 'archive';
  
  return 'unknown';
};

const formatSize = (bytes) => {
  if (!bytes) return '';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const formatDate = (timestamp) => {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const FileIcon = ({ category }) => {
  switch (category) {
    case 'text': return <FileText size={24} />;
    case 'image': return <Image size={24} />;
    case 'code': return <FileCode size={24} />;
    case 'video': return <Film size={24} />;
    case 'audio': return <Music size={24} />;
    case 'archive': return <Archive size={24} />;
    default: return <FileBox size={24} />;
  }
};

const Thumbnail = ({ fileObj }) => {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let objectUrl = null;
    try {
      if (fileObj instanceof File || fileObj instanceof Blob) {
        objectUrl = URL.createObjectURL(fileObj);
        setSrc(objectUrl);
      }
    } catch (e) {
      console.warn('Could not generate thumbnail');
    }
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileObj]);

  if (!src) return <Image size={24} />;
  return <img src={src} alt={fileObj?.name} className="image-thumbnail" />;
};

const FileGrid = ({ files, viewMode, onPreviewFile }) => {
  if (!files || files.length === 0) {
    return (
      <div className="empty-files">
        <div className="empty-icon-container">
          <FileBox size={48} className="empty-icon-main" />
        </div>
        <h3>No files found</h3>
        <p>Try clearing your search or selecting a different folder.</p>
      </div>
    );
  }

  return (
    <div className={`file-container ${viewMode === 'list' ? 'file-list-view' : 'file-grid-view'}`}>
      {files.map((fileData, idx) => {
        // Handle files from simple objects or actual FileHandle search results
        const fileObj = fileData.file || fileData; 
        const category = getFileCategory(fileObj.name || fileObj.name);
        const score = fileData.score;

        return (
          <div 
            key={`${fileObj.name}-${idx}`} 
            className="file-card glass-panel"
            onClick={() => onPreviewFile(fileObj)}
          >
            <div className="file-icon-area">
              <div className={category === 'image' ? 'icon-image-area' : 'icon-badge'}>
                {category === 'image' ? <Thumbnail fileObj={fileObj} /> : <FileIcon category={category} />}
              </div>
            </div>
            <div className="file-details">
              <div className="file-name" title={fileObj.name}>{fileObj.name}</div>
              <div className="file-meta">
                <span className="file-type-badge">{getFileCategory(fileObj.name)}</span>
                {score > 0 && (
                  <span className="score-badge" title="Relevance Score">★ {score}</span>
                )}
                {fileObj.size > 0 && (
                  <span className="meta-badge" title="File Size">{formatSize(fileObj.size)}</span>
                )}
                {fileObj.lastModified && (
                  <span className="meta-badge" title="Date Modified">{formatDate(fileObj.lastModified)}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FileGrid;
