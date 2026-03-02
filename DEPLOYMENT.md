# 🚀 Deployment Guide for IdeaNest

## Architecture
- **Frontend**: Vercel (React SPA)
- **Backend**: Railway/Render/Fly.io (Node.js + Express + MongoDB)

---

## 📦 Backend Deployment (Choose One Platform)

### Option 1: Railway (Recommended)

1. **Install Railway CLI**:
   ```bash
   npm i -g @railway/cli
   railway login
   ```

2. **Initialize & Deploy**:
   ```bash
   cd server
   railway init
   railway up
   ```

3. **Add Environment Variables** in Railway Dashboard:
   ```
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret_min_32_chars
   JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars
   PORT=5000
   NODE_ENV=production
   CLIENT_URL=https://your-app.vercel.app
   ```

4. **Get your backend URL**: `https://ideanest-production.up.railway.app`

---

### Option 2: Render

1. **Create New Web Service** on render.com
2. **Connect GitHub repo** (server folder)
3. **Configure**:
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Environment Variables: Same as above

---

### Option 3: Fly.io

1. **Install Flyctl**:
   ```bash
   powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
   ```

2. **Create fly.toml**:
   ```toml
   app = "ideanest-api"
   
   [build]
     builder = "heroku/buildpacks:20"
   
   [env]
     PORT = "8080"
   
   [[services]]
     internal_port = 8080
     protocol = "tcp"
   
     [[services.ports]]
       port = 80
       handlers = ["http"]
   
     [[services.ports]]
       port = 443
       handlers = ["tls", "http"]
   ```

3. **Deploy**:
   ```bash
   cd server
   fly launch
   fly secrets set MONGO_URI="..." JWT_SECRET="..." JWT_REFRESH_SECRET="..."
   fly deploy
   ```

---

## 🌐 Frontend Deployment (Vercel)

### Method 1: Vercel CLI

```bash
cd client
npm i -g vercel
vercel login
vercel
```

### Method 2: Vercel Dashboard (Easier)

1. Go to [vercel.com/new](https://vercel.com/new)
2. **Import Git Repository**: Connect your GitHub `ideanest` repo
3. **Configure Project**:
   - Framework Preset: `Create React App`
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `build`
4. **Add Environment Variable**:
   - Key: `REACT_APP_API_URL`
   - Value: `https://your-backend.railway.app` (from step 1)
5. **Deploy**

---

## ✅ Post-Deployment Checklist

### Backend
- [ ] MongoDB Atlas connection working
- [ ] Environment variables set correctly
- [ ] CORS configured with frontend URL
- [ ] Test API endpoint: `https://your-backend.com/api/health`

### Frontend
- [ ] `vercel.json` includes SPA rewrites
- [ ] `REACT_APP_API_URL` environment variable set
- [ ] Build succeeds without errors
- [ ] Test routes: `/`, `/ideas`, `/login`, `/register`
- [ ] Refresh pages (should NOT show 404)

---

## 🔧 Update Backend CORS

After deploying frontend, update server CORS:

```javascript
// server/server.js
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'https://your-app.vercel.app', // Add your Vercel URL
    'https://your-custom-domain.com' // If using custom domain
  ],
  credentials: true,
};
app.use(cors(corsOptions));
```

---

## 🌍 Custom Domain (Optional)

### Vercel
1. Settings → Domains → Add Domain
2. Update DNS records as instructed
3. SSL auto-configured

### Backend (Railway/Render)
- Add custom domain in platform settings
- Update `CLIENT_URL` and CORS accordingly
