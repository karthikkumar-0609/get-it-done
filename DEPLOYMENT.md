# Deployment guide

The repository is ready for a Vercel frontend and a Render FastAPI service.

1. Create a MongoDB Atlas database and add its connection string as `MONGODB_URI` in Render. Allow Render's network access in Atlas.
2. In Firebase Authentication, enable Google sign-in. Add your Vercel domain and `http://localhost:5173` to Firebase's authorized domains.
3. Generate a Firebase Admin service-account JSON key. In Render, set `FIREBASE_CREDENTIALS_JSON` to the complete JSON value, and set `ALLOWED_ORIGINS` to the exact Vercel URL (for example, `https://your-app.vercel.app`).
4. Create the Render service from `render.yaml`. Its health check is `/health`.
5. Import the `frontend` directory into Vercel. Set its root directory to `frontend`, then configure every `VITE_FIREBASE_*` value and `VITE_API_URL` to the deployed Render URL. `vercel.json` handles browser-router refreshes.

Never commit actual `.env` files or Firebase service-account keys. Copy the supplied `.env.example` files locally instead.
