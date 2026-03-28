import React, { useState, useEffect, useCallback, useMemo } from 'react';
import HeroScreen from './components/HeroScreen';
import ExplorerLayout from './components/ExplorerLayout';
import './App.css';

function App() {
  const [theme, setTheme] = useState('light');
  const [fileSystemRoot, setFileSystemRoot] = useState(null);
  const [index, setIndex] = useState({});
  const [fileMap, setFileMap] = useState({});
  const [statistics, setStatistics] = useState({ files: 0, folders: 0 });
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [currentPath, setCurrentPath] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleSelectFolder = async () => {
    if (!window.showDirectoryPicker) {
      alert("Your browser does not support the File System Access API. Please use a modern Chromium browser.");
      return;
    }

    try {
      const dirHandle = await window.showDirectoryPicker();
      setCurrentPath('/' + dirHandle.name);
      
      const filesMap = {};
      const stats = { fileCount: 0, folderCount: 0 };
      
      // Attempt to find index.json
      let parsedIndex = {};
      try {
        const indexHandle = await dirHandle.getFileHandle('index.json');
        const indexFile = await indexHandle.getFile();
        const indexText = await indexFile.text();
        parsedIndex = JSON.parse(indexText);
        console.log("Loaded existing index.json");
      } catch (e) {
        console.log("No index.json found, will fallback to real-time search or name matching.", e);
      }

      // Recursively read directory to build tree and fileMap
      const rootNode = { name: dirHandle.name, kind: 'directory', children: [] };
      await traverseDirectory(dirHandle, '', filesMap, rootNode, stats);

      setIndex(parsedIndex);
      setFileMap(filesMap);
      setFileSystemRoot(rootNode);
      setStatistics({ files: stats.fileCount, folders: stats.folderCount });
    } catch (err) {
      console.error("Error accessing directory:", err);
    }
  };

  const traverseDirectory = async (handle, path, filesMap, parentNode, stats) => {
    for await (const entry of handle.values()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile();
        const fileNode = {
          name: file.name,
          kind: 'file',
          path: path + '/' + file.name,
          file: file
        };
        parentNode.children.push(fileNode);
        filesMap[file.name] = file;
        stats.fileCount++;
      } else if (entry.kind === 'directory') {
        const dirNode = {
          name: entry.name,
          kind: 'directory',
          children: []
        };
        parentNode.children.push(dirNode);
        stats.folderCount++;
        await traverseDirectory(entry, path + '/' + entry.name, filesMap, dirNode, stats);
      }
    }
    return parentNode;
  };

  const handleSelectFile = (node) => {
    setCurrentPath(node.path);
    // Optionally open the file specifically or filter
  };

  const handlePreviewFile = (fileObj) => {
    const fileUrl = URL.createObjectURL(fileObj);
    window.open(fileUrl, '_blank');
  };

  const handleSearchSelect = (searchQuery) => {
    setQuery(searchQuery);
  };

  // Debounced recent search save
  useEffect(() => {
    if (query && query.trim().length > 2) {
      const timeoutId = setTimeout(() => {
        setRecentSearches(prev => {
          const newSet = new Set([query, ...prev]);
          return Array.from(newSet).slice(0, 5); // Keep last 5
        });
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [query]);

  // Search Logic combining index.json and live file name matching
  const tokenize = (text) => text?.toLowerCase().match(/\b\w+\b/g) || [];

  const getResults = useCallback(() => {
    const allFiles = Object.values(fileMap);
    
    let filteredResults = [];

    // If no query, show all files across the filesystem
    if (!query.trim()) {
      filteredResults = allFiles.map(f => ({ file: f, score: 0 }));
    } else {
      const words = tokenize(query);
      if (!words.length) {
        filteredResults = allFiles.map(f => ({ file: f, score: 0 }));
      } else {
        const results = {};

        // 1. Check indexed words
        words.forEach(word => {
          // Partial word matches in index keys or exact
          Object.keys(index).forEach(indexKey => {
            if (indexKey.includes(word)) {
               Object.entries(index[indexKey]).forEach(([fileName, count]) => {
                 results[fileName] = (results[fileName] || 0) + count;
               });
            }
          });
        });

        // 2. Add filename & extension matches continuously to results Map
        allFiles.forEach(f => {
          let score = results[f.name] || 0;
          const lowerName = f.name.toLowerCase();
          
          // Enhance score if query part is in the file name heavily
          words.forEach(w => {
            if (lowerName.includes(w)) {
               score += 10; // Boost filename match priority over content match 
            }
          });

          if (score > 0) {
            results[f.name] = score;
          }
        });

        filteredResults = Object.entries(results)
          .map(([fileName, score]) => ({
            file: fileMap[fileName],
            score
          }))
          .filter(item => item.file); // Only known files
      }
    }

    // 3. Sort the filtered array
    return filteredResults.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'name') {
        comparison = a.file.name.localeCompare(b.file.name, undefined, { numeric: true, sensitivity: 'base' });
      } else if (sortBy === 'size') {
        const sizeA = a.file.size || 0;
        const sizeB = b.file.size || 0;
        comparison = sizeA - sizeB;
      } else if (sortBy === 'date') {
        const dateA = a.file.lastModified || 0;
        const dateB = b.file.lastModified || 0;
        comparison = dateA - dateB;
      }

      // If selected criteria is tied, or if they are both 0, sort by search score fallback
      if (comparison === 0) {
          comparison = (b.score || 0) - (a.score || 0);
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  }, [query, index, fileMap, sortBy, sortOrder]);

  if (!fileSystemRoot) {
    return <HeroScreen onFolderSelect={handleSelectFolder} />;
  }

  const displayedFiles = getResults();

  return (
    <ExplorerLayout 
      fileSystemRoot={fileSystemRoot}
      onSelectFile={handleSelectFile}
      statistics={statistics}
      files={displayedFiles}
      query={query}
      setQuery={setQuery}
      viewMode={viewMode}
      setViewMode={setViewMode}
      theme={theme}
      toggleTheme={toggleTheme}
      currentPath={currentPath}
      recentSearches={recentSearches}
      onSearchSelect={handleSearchSelect}
      onPreviewFile={handlePreviewFile}
      sortBy={sortBy}
      setSortBy={setSortBy}
      sortOrder={sortOrder}
      setSortOrder={setSortOrder}
    />
  );
}

export default App;
