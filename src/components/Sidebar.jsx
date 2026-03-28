import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, File, Server } from 'lucide-react';
import './Sidebar.css';

const TreeNode = ({ node, level = 0, onSelectFile }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  if (node.kind === 'file') {
    return (
      <div 
        className="tree-item file-item" 
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={() => onSelectFile(node)}
      >
        <File size={16} className="item-icon" />
        <span className="item-name">{node.name}</span>
      </div>
    );
  }

  return (
    <div>
      <div 
        className="tree-item folder-item" 
        style={{ paddingLeft: `${level * 16}px` }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="icon-wrapper">
          {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </div>
        <Folder size={16} className="item-icon folder-color" />
        <span className="item-name">{node.name}</span>
      </div>
      {isOpen && node.children && (
        <div className="tree-children">
          {node.children.map((child, idx) => (
            <TreeNode 
              key={`${child.path}-${idx}`} 
              node={child} 
              level={level + 1} 
              onSelectFile={onSelectFile}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ fileSystemRoot, onSelectFile, statistics }) => {
  if (!fileSystemRoot) return null;

  return (
    <div className="sidebar-container glass-panel">
      <div className="sidebar-header">
        <Server size={18} className="header-icon" />
        <h2>Explorer</h2>
      </div>
      
      <div className="sidebar-stats">
        {statistics.files} Files • {statistics.folders} Folders
      </div>

      <div className="sidebar-tree custom-scrollbar">
        <TreeNode node={fileSystemRoot} onSelectFile={onSelectFile} />
      </div>
    </div>
  );
};

export default Sidebar;
