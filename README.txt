PAWMART REACT PROJECT DEPLOYMENT INSTRUCTIONS
=============================================

This document provides step-by-step instructions for setting up and running the PawMart React application on a new system or cloud environment.

--------------------------------------------------------------------------------
1. PREREQUISITES
--------------------------------------------------------------------------------
Ensure the following software is installed on the target machine:
- Node.js (v14 or higher) - Includes npm
- A Code Editor (VS Code recommended)
- MongoDB Community Server (Ensure it is running at mongodb://127.0.0.1:27017)

To verify installation, run these commands in a terminal/command prompt:
  node -v
  npm -v
  mongo --version (or mongosh --version)

... (Project Setup and Installation remain similar but for TWO folders)

--------------------------------------------------------------------------------
5. RUNNING THE APPLICATION
--------------------------------------------------------------------------------
The application requires THREE components to be running simultaneously:
1. The MongoDB Database Service
2. The Backend (Node/Express Server)
3. The Frontend (React App)

Step 5.1: Start MongoDB
Ensure your MongoDB service is running locally.

Step 5.2: Start the Backend Server (Terminal 1)
Open a terminal, navigate to the backend folder: `node-express-mongo-app`
Run:
  npm install (first time only)
  node index.js (or npm start if nodemon is installed)

*This server should run on port 8080.*

Step 5.3: Start the Frontend Application (Terminal 2)
Open a NEW terminal window/tab, navigate to the frontend folder: `reactapp`
Run:
  npm start

*This will start the React development server on http://localhost:3000.*
*The browser should automatically open the application.*

--------------------------------------------------------------------------------
6. DEPLOYMENT BUILD (For Production/Cloud Static Hosting)
--------------------------------------------------------------------------------
If you are deploying the frontend to a static hosting service (like Netlify, Vercel, or AWS S3):

1. Build the production-ready files:
   Run command:
   
   npm run build

2. This creates a `build` folder in the project root.
3. Upload the contents of this `build` folder to your web server's public directory.

--------------------------------------------------------------------------------
7. IMPORTANT NOTES & TROUBLESHOOTING
--------------------------------------------------------------------------------
- **Database Persistence**: `db.json` is a local file-based database. In a cloud environment (like Heroku or Vercel static), changes to `db.json` might not persist if the file system is ephemeral. For a real production app, migrate `db.json` data to a real database (MongoDB, PostgreSQL) or use a persistent storage volume.
- **Port Conflicts**: If port 3000 or 8080 is already in use, you may need to specify a different port.
  - For React: Update `package.json` start script: `"start": "PORT=3001 react-scripts start"` (Linux/Mac) or `set PORT=3001 && react-scripts start` (Windows).
  - For JSON Server: Update `server.js` or the command to use a different port (e.g., `--port 8081`).
- **Images**: Ensure the `public/images` folder is correctly copied, as the app relies on specific image paths (e.g., `/images/golden.jpg`).

--------------------------------------------------------------------------------
END OF INSTRUCTIONS
