# GoodDeeds+ — Vercel-Ready Full-Stack Project

“A Smarter Way to Help and Be Helped.”

This repository is pre-configured to deploy **both the React frontend and Express/MongoDB backend to a single Vercel project** (`vercel.json` + `api/index.ts`), and still runs effortlessly on localhost.

## Deploy Directly to Vercel (5 Minutes)

### Step 1: Create a free MongoDB Atlas database
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free **M0** cluster.
2. Under **Database Access**, create a database user + password.
3. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere (`0.0.0.0/0`)**.
4. Copy your **connection string** (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/gooddeeds?retryWrites=true&w=majority`).

### Step 2: Push this folder to GitHub
```bash
git init
git add .
git commit -m "GoodDeeds+ Vercel-ready release"
# push to a new GitHub repository
```

### Step 3: Import into Vercel
1. Go to [Vercel](https://vercel.com/new) and import your GitHub repo.
2. Leave **Root Directory** as `.` (Vercel automatically reads `vercel.json`).
3. Add these **Environment Variables** in Vercel:
   - `MONGODB_URI` = your MongoDB Atlas connection string *(required)*
   - `JWT_SECRET` = any long random secret string *(required)*
   - `GEMINI_API_KEY` = your Gemini API key *(optional — enables live AI vision screening)*
4. Click **Deploy**!

On the first request, GoodDeeds+ automatically connects to Atlas, seeds the demo users/deeds/groups/rewards, and stores uploaded deed photos directly as persistent data URIs in MongoDB (no read-only filesystem errors, no external storage setup required).

## Demo Credentials (Auto-Seeded)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `arjun@srmist.edu.in` | `Student@123` |
| **Student** | `meera@srmist.edu.in` | `Student@123` |
| **Admin** | `admin@gooddeeds.edu` | `Admin@123` |

## Local Development
```bash
# Terminal 1 (Backend on :5000 with auto MongoMemoryServer)
cd backend && npm install && npm run dev

# Terminal 2 (Frontend on :5173)
cd frontend && npm install && npm run dev
```
