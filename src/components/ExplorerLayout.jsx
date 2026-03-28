import React, { useState } from 'react';
import Sidebar from './Sidebar';
import SearchBar from './SearchBar';
import FileGrid from './FileGrid';
import './ExplorerLayout.css';

const ExplorerLayout = ({
  fileSystemRoot,
  onSelectFile,
  statistics,
  files,
  query,
  setQuery,
  viewMode,
  setViewMode,
  theme,
  toggleTheme,
  currentPath,
  recentSearches,
  onSearchSelect,
  onPreviewFile,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="explorer-container">
      {/* Mobile Overlay */}
      <div 
        className={`sidebar-overlay ${isSidebarOpen ? 'active' : ''}`} 
        onClick={() => setIsSidebarOpen(false)}
      />
      
      <div className={`sidebar-wrapper ${isSidebarOpen ? 'open' : ''}`}>
        <Sidebar 
          fileSystemRoot={fileSystemRoot} 
          onSelectFile={(node) => {
            onSelectFile(node);
            setIsSidebarOpen(false); // Auto-close on mobile after picking
          }}
          statistics={statistics}
        />
      </div>

      <div className="main-content">
        <SearchBar 
          query={query}
          setQuery={setQuery}
          viewMode={viewMode}
          setViewMode={setViewMode}
          theme={theme}
          toggleTheme={toggleTheme}
          currentPath={currentPath}
          recentSearches={recentSearches}
          onSearchSelect={onSearchSelect}
          onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
        />
        <div className="content-scroll">
          <FileGrid 
            files={files} 
            viewMode={viewMode}
            onPreviewFile={onPreviewFile}
          />
        </div>
      </div>
    </div>
  );
};

export default ExplorerLayout;
