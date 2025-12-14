# Deployment Guide - DocuChat AI

This guide explains how to deploy the DocuChat AI application to **Render**, a cloud platform that supports Python and is easy to set up for portfolio projects.

## Prerequisites
- A GitHub account.
- A [Render](https://render.com/) account.
- Your OpenAI API Key.

## Step 1: Push to GitHub
1. Initialize a git repository if you haven't already:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
2. Create a new repository on GitHub.
3. Push your code:
   ```bash
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

## Step 2: Configure Render
1. Log in to your Render dashboard.
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Configure the service:
   - **Name**: `docuchat-ai` (or similar)
   - **Region**: Closest to you.
   - **Branch**: `main`
   - **Root Directory**: `.` (leave empty or dot)
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`

## Step 3: Environment Variables
1. Scroll down to the **Environment Variables** section.
2. Add the following key:
   - Key: `OPENAI_API_KEY`
   - Value: `sk-...` (your actual OpenAI API key)
3. (Optional) If you want to use a real PostgreSQL database instead of SQLite (recommended for production):
   - Create a PostgreSQL database on Render.
   - Add `DATABASE_URL` to environment variables.
   - *Note: You would need to update `backend/database.py` to read this env var.*

## Step 4: Deploy
1. Click **Create Web Service**.
2. Render will start building your app. Watch the logs for any errors.
3. Once deployed, you will get a URL (e.g., `https://docuchat-ai.onrender.com`).

## Important Notes
- **SQLite Limitations**: On Render's free tier, the filesystem is ephemeral. This means if the service restarts, your `chat_history.db` (SQLite) file will be reset. For a permanent database, use Render's PostgreSQL service.
- **Frontend**: Since the backend serves the frontend static files (via `app.mount`), you don't need a separate frontend deployment. The app will be available at the root URL.
