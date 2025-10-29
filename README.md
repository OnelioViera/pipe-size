# Lindsay Precast - Pipe and Hole Size Guide

A full-stack web application for managing pipe sizes and hole sizing for precast sanitary and storm structures, with MongoDB Atlas integration.

## Features

- 📊 Comprehensive pipe database (RCP, PVC, C900/C905, Copper, ADS/HDPE, CI/DI, Contech)
- ☁️ Cloud database storage with MongoDB Atlas
- ➕ Add custom pipe sizes
- 🗑️ Delete pipes with confirmation
- 🔍 Search and filter functionality
- 📱 Responsive design
- 🎨 Beautiful toast notifications
- 💾 Offline support with localStorage fallback

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (free tier works)
- npm or yarn package manager

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   
   The `.env.local` file has already been created with your MongoDB connection string:
   ```
   MONGODB_URI=mongodb+srv://ojvwebdesign_db_user:Daniel2025@cluster0.vnumbjh.mongodb.net/lindsay-precast?retryWrites=true&w=majority&appName=Cluster0
   PORT=3000
   ```

3. **Start the Server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Open the Application**
   
   Navigate to: http://localhost:3000

## First Time Setup - Exporting Data to MongoDB

When you first run the application:

1. The app will try to load data from MongoDB
2. If the database is empty, it will fall back to the default pipe data
3. Click the **"📤 Export to MongoDB"** button in the toolbar to export all pipe data to your MongoDB Atlas database
4. You'll see a success toast notification confirming the export
5. From now on, all data will be synced with MongoDB!

## Usage

### Adding a Pipe
1. Click the **"+ Add Pipe"** button
2. Fill in all the pipe details (type, nominal size, ID, OD, wall thickness, hole size, notes)
3. Click **"Add Pipe"**
4. The pipe is automatically saved to MongoDB

### Deleting a Pipe
1. Click the **"Delete"** button on any pipe row
2. Review the pipe details in the confirmation modal
3. Click **"Delete Pipe"** to confirm
4. The pipe is removed from MongoDB

### Searching and Filtering
- Use the search box to find pipes by size (e.g., "30")
- Use the dropdown filter to show only specific pipe types
- Combine both for precise results

### Export Data
- Click **"📤 Export to MongoDB"** to sync all current data to the database
- Useful when migrating from localStorage or resetting the database

## Database Schema

Each pipe document in MongoDB contains:

```javascript
{
  type: String,          // e.g., "RCP B WALL"
  nominalSize: Number,   // e.g., 12
  id: Number,            // Inside diameter
  od: Number,            // Outside diameter
  wallThickness: Number, // Wall thickness
  holeSize: Number,      // Recommended hole size
  notes: String,         // Additional notes
  createdAt: Date,       // Auto-generated
  updatedAt: Date        // Auto-updated
}
```

## API Endpoints

- `GET /api/pipes` - Get all pipes
- `GET /api/pipes/:id` - Get single pipe
- `POST /api/pipes` - Create new pipe
- `PUT /api/pipes/:id` - Update pipe
- `DELETE /api/pipes/:id` - Delete pipe
- `POST /api/seed` - Seed database with initial data

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas (Cloud)
- **ODM**: Mongoose
- **Additional**: CORS, dotenv

## Offline Mode

If the server is unavailable, the app automatically:
- Falls back to localStorage
- Shows an error toast notification
- Allows continued use with local data
- Syncs to MongoDB when server reconnects

## Security Notes

⚠️ **Important**: Your MongoDB connection string is currently stored in `.env.local`. 

For production:
- Never commit `.env.local` to git (already in .gitignore)
- Rotate your MongoDB password regularly
- Use environment variables on your hosting platform
- Consider adding authentication to the API endpoints

## Support

For issues or questions, contact Lindsay Precast IT support.

---

**Built for Lindsay Precast** | Version 1.0.0

