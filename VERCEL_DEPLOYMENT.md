# 🚀 Deploy to Vercel (Without Node.js Installed)

You can deploy your app to Vercel without having Node.js installed locally! Vercel will handle everything in the cloud.

## Method 1: Deploy via GitHub (Recommended)

### Step 1: Push Your Code to GitHub

1. Go to [github.com](https://github.com) and create a new repository
2. In your project folder, open PowerShell or Command Prompt and run:

```bash
git init
git add .
git commit -m "Initial commit - Lindsay Precast Pipe Guide"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git push -u origin master
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up/login (you can use your GitHub account)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Vercel will auto-detect the settings
5. **Important**: Add your environment variable:
   - Click **"Environment Variables"**
   - Add variable:
     - Name: `MONGODB_URI`
     - Value: `mongodb+srv://ojvwebdesign_db_user:Daniel2025@cluster0.vnumbjh.mongodb.net/lindsay-precast?retryWrites=true&w=majority&appName=Cluster0`
6. Click **"Deploy"**

Done! Vercel will give you a live URL like: `https://your-app.vercel.app`

## Method 2: Deploy via Vercel CLI

If you install Vercel CLI later:

```bash
npm install -g vercel
vercel login
vercel
```

## Method 3: Deploy via Drag & Drop

1. Go to [vercel.com](https://vercel.com)
2. Drag and drop your entire project folder onto the Vercel dashboard
3. Add the `MONGODB_URI` environment variable (same as above)
4. Deploy!

## After Deployment

### First Time Setup:
1. Open your Vercel app URL
2. Click the **"📤 Export to MongoDB"** button
3. This will upload all your pipe data to MongoDB Atlas
4. Done! Your app is live with cloud database! ☁️

### Features on Vercel:
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Auto-scaling
- ✅ Free hosting for this size of app
- ✅ Automatic deployments on every git push
- ✅ No server management needed

## Important Files for Vercel

These files are already configured:
- ✅ `vercel.json` - Vercel configuration
- ✅ `package.json` - Dependencies
- ✅ `api/` folder - Serverless functions
- ✅ `index.html` - Frontend

## Environment Variables

You need to set this in Vercel dashboard:

```
MONGODB_URI=mongodb+srv://ojvwebdesign_db_user:Daniel2025@cluster0.vnumbjh.mongodb.net/lindsay-precast?retryWrites=true&w=majority&appName=Cluster0
```

**Security Note**: After deployment, consider rotating your MongoDB password for security.

## Troubleshooting

### If deployment fails:
1. Check that `MONGODB_URI` environment variable is set correctly
2. Make sure all files are committed to git
3. Check the deployment logs in Vercel dashboard

### If app loads but shows "offline mode":
1. Check environment variables in Vercel
2. Verify MongoDB Atlas allows connections from anywhere (IP: 0.0.0.0/0)
3. Check deployment logs for errors

## Current vs Deployed

- **Locally**: Uses `http://localhost:3000/api/pipes`
- **Vercel**: Uses `/api/pipes` (automatic detection)

The app automatically detects where it's running and uses the correct API URL!

---

**Need Help?** Check the Vercel docs at [vercel.com/docs](https://vercel.com/docs)

