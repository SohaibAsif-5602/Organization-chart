# File System Manager - Local Database

This application scans files and folders from your file system and stores them in a local IndexedDB database (client-side only, no backend required).

## Features

- 📁 **Scan directories** using the File System Access API
- 💾 **Store data locally** in IndexedDB (persists in browser)
- 🔍 **Search files and folders** by name
- 📊 **View statistics** including file counts, sizes, and types
- 🗂️ **Group files by extension** with size calculations
- ✅ **No backend required** - everything runs in the browser

## Installation

1. Make sure all dependencies are installed:
   ```bash
   cd client
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Usage

### Accessing the File Manager

Navigate to: `http://localhost:5173/files`

### How to Use

1. **Scan a Directory**
   - Click the "📁 Scan Directory" button
   - Your browser will prompt you to select a folder
   - Grant read permission to the folder
   - The app will scan all files and subfolders recursively
   - Data is automatically saved to IndexedDB

2. **View Files**
   - Click the "Files" tab to see all scanned files
   - View file name, path, type, size, and last modified date
   - Use the search bar to filter files by name

3. **View Folders**
   - Click the "Folders" tab to see all scanned folders
   - View folder name, path, item count, and parent path
   - Use the search bar to filter folders by name

4. **View Statistics**
   - Click the "Statistics" tab to see:
     - Total files count
     - Total folders count
     - Total size of all files
     - Files grouped by extension with counts and sizes

5. **Refresh Data**
   - Click "🔄 Refresh" to reload data from the database

6. **Clear Database**
   - Click "🗑️ Clear Database" to remove all stored data
   - You'll be asked to confirm before deletion

## Browser Compatibility

This application uses the **File System Access API**, which is supported in:
- ✅ Chrome 86+
- ✅ Edge 86+
- ✅ Opera 72+
- ❌ Firefox (not supported)
- ❌ Safari (not supported)

**Recommended:** Use Chrome or Edge for the best experience.

## Database Structure

### IndexedDB: `FileSystemDB`

#### Files Table
- `id` - Auto-incrementing unique ID
- `name` - File name
- `path` - Full file path
- `type` - MIME type
- `size` - File size in bytes
- `lastModified` - Timestamp
- `parentPath` - Parent folder path

#### Folders Table
- `id` - Auto-incrementing unique ID
- `name` - Folder name
- `path` - Full folder path
- `parentPath` - Parent folder path
- `itemCount` - Number of items in folder

## API Reference

### Database Service (`src/services/localDB.js`)

```javascript
import { fileDB, folderDB, getDBStats, clearDatabase } from './services/localDB';

// File operations
await fileDB.addFile(fileData);
await fileDB.getAllFiles();
await fileDB.searchFiles(query);
await fileDB.clearAllFiles();

// Folder operations
await folderDB.addFolder(folderData);
await folderDB.getAllFolders();
await folderDB.searchFolders(query);
await folderDB.clearAllFolders();

// Database operations
const stats = await getDBStats();
await clearDatabase();
```

### File Scanner (`src/utils/fileScanner.js`)

```javascript
import { scanFileSystem, formatFileSize, groupFilesByExtension } from './utils/fileScanner';

// Scan file system
const result = await scanFileSystem();

// Utility functions
const size = formatFileSize(bytes);
const groups = groupFilesByExtension(files);
```

## Security & Privacy

- ✅ **All data stays in your browser** - nothing is sent to any server
- ✅ **User permission required** - explicit consent needed to access folders
- ✅ **Read-only access** - the app cannot modify your files
- ✅ **Persistent storage** - data remains until you clear it or clear browser data

## Troubleshooting

### "File System Access API is not supported"
- Switch to Chrome, Edge, or another Chromium-based browser

### Database not persisting
- Check browser storage settings
- Ensure you're not in incognito/private mode
- Check if storage quota is exceeded

### Scan is slow for large directories
- This is normal - scanning thousands of files takes time
- The browser processes files sequentially for security
- Consider scanning smaller directories

## Additional Features You Can Add

- Export data to CSV/JSON
- File content preview
- Duplicate file detection
- Advanced filtering and sorting
- Directory tree visualization
- File comparison tools

## Routes

- `/` - Organization chart (main app)
- `/admin` - Admin panel
- `/files` - File System Manager (NEW)

## Technologies Used

- **React** - UI framework
- **Dexie.js** - IndexedDB wrapper
- **File System Access API** - Browser API for file system access
- **Vite** - Build tool

## License

This is part of the Organization Chart project.
