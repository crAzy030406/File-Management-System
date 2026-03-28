import React, { useState } from 'react';
import { Search, X, LayoutGrid, List, Moon, Sun, Clock, Menu, ArrowUp, ArrowDown } from 'lucide-react';
import './SearchBar.css';

const SearchBar = ({ 
  query, 
  setQuery, 
  viewMode, 
  setViewMode, 
  theme, 
  toggleTheme,
  currentPath,
  recentSearches,
  onSearchSelect,
  onMenuToggle,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder
}) => {
  const [showRecent, setShowRecent] = useState(false);

  return (
    <div className="top-bar glass-panel">
      <button className="control-btn mobile-menu-btn" onClick={onMenuToggle} aria-label="Toggle Menu">
        <Menu size={20} />
      </button>

      <div className="path-indicator">
        <span className="path-text">{currentPath}</span>
      </div>

      <div className="search-container relative">
        <Search size={20} className="search-icon-input" />
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search by name, extension, or index..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowRecent(true)}
          onBlur={() => setTimeout(() => setShowRecent(false), 200)}
        />
        {query && (
          <button className="clear-btn" onClick={() => setQuery('')}>
            <X size={16} />
          </button>
        )}

        {showRecent && recentSearches.length > 0 && !query && (
          <div className="recent-dropdown glass-panel drop-anim">
            <div className="dropdown-header">Recent Searches</div>
            {recentSearches.map((s, idx) => (
              <div 
                key={idx} 
                className="recent-item" 
                onClick={() => onSearchSelect(s)}
              >
                <Clock size={16} className="recent-icon" />
                <span>{s}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="sort-controls">
        <select 
          className="sort-select glass-panel pop-anim" 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort By"
          title="Sort By"
        >
          <option value="name">Name</option>
          <option value="size">Size</option>
          <option value="date">Date Modified</option>
        </select>
        <button 
          className="control-btn sort-order-btn pop-anim" 
          onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
          aria-label="Toggle Sort Order"
          title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
        >
          {sortOrder === 'asc' ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
        </button>
      </div>

      <div className="top-controls">
        <button 
          className={`control-btn ${viewMode === 'grid' ? 'active-btn' : ''}`}
          onClick={() => setViewMode('grid')}
          aria-label="Grid View"
        >
          <LayoutGrid size={20} />
        </button>
        <button 
          className={`control-btn ${viewMode === 'list' ? 'active-btn' : ''}`}
          onClick={() => setViewMode('list')}
          aria-label="List View"
        >
          <List size={20} />
        </button>
        <div className="divider"></div>
        <button className="control-btn" onClick={toggleTheme} aria-label="Toggle Theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
