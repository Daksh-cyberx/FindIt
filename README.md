# FindIt — Campus Lost & Found (MERN Stack)

A full-stack campus portal where students post lost and found items, submit ownership claims, moderate fake listings (Security Staff Admin), and receive automatic **Possible Matches** suggestions.

## Tech Stack
- **Backend:** Express 5, Mongoose 9, MongoDB, dotenv, bcrypt, jsonwebtoken, cookie-parser, cors
- **Frontend:** React 19, React Router DOM 7, Fetch API, Context API, Vite

## Setup & Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (update `MONGO_URI` in `backend/.env` if using Atlas or another port).

### 2. Seed Demo Data (Optional)
```bash
cd backend
npm run seed
```
Demo accounts created by `seed.js`:
- **Student:** `aarav@campus.edu` / `password123`
- **Finder:** `priya@campus.edu` / `password123`
- **Security Staff (Admin):** `security@campus.edu` / `password123`

### 3. Run Backend (`http://localhost:5000`)
```bash
cd backend
npm run dev
```

### 4. Run Frontend (`http://localhost:5173`)
```bash
cd frontend
npm run dev
```

## Deploying the Capstone

The project is configured for a Render backend, a Vercel frontend, and MongoDB Atlas.

### 1. Push the source to GitHub

Push the project folder to a GitHub repository. Keep `backend/.env` out of Git; the backend `.gitignore` excludes it. Do not add production credentials to source files.

### 2. Prepare MongoDB Atlas

Create a production database user and database, then copy the Atlas application connection string. In Atlas Network Access, allow the deployed backend's outbound IP addresses. Avoid opening database access to every IP unless you understand and accept that exposure.

### 3. Deploy the API with Render

Create a Render Blueprint from the repository and select the included `render.yaml`. It defines the `findit-api` web service, health check, and required environment variables. Set `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, and `ADMIN_REGISTRATION_SECRET` in Render. Use fresh, unique secrets for production. `CLIENT_URL` must be the exact deployed Vercel site URL.

The API health check is available at `/api/health` on the Render service URL.

### 4. Deploy the frontend with Vercel

Import the same repository into Vercel and set the project root directory to `frontend`. Vercel detects Vite; the build command is `npm run build` and the output directory is `dist`. Add `VITE_API_URL` with the Render API URL (for example, `https://findit-api.onrender.com`, with no trailing slash), then deploy. The included `frontend/vercel.json` supports direct navigation to React Router pages.

### 5. Connect the deployed URLs

Copy the Vercel production URL into Render's `CLIENT_URL` environment variable and redeploy the API. The frontend uses `VITE_API_URL` for API requests, and production refresh cookies require HTTPS. After deployment, check registration, login, posting, claiming, urgent claim notifications, and the item match search. Add `www` or custom domains to CORS only if you configure the app to use them.
