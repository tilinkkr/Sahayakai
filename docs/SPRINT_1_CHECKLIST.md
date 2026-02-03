# 🏥 Sprint 1 Checklist: The Heartbeat

**Objective**: Activate live AI execution by securely wiring Google Cloud credentials.
**Time Estimate**: 10 Minutes

## 🏗️ Step 1: Create Google Cloud Project
1.  Go to [Google Cloud Console](https://console.cloud.google.com/).
2.  Click the project dropdown (top left) → **New Project**.
3.  Name it: `sahayak-ai-live`.
4.  Click **Create**.
5.  **Select** the new project after creation.

## 🧠 Step 2: Enable Vertex AI API
1.  In the Search bar (top center), type `Vertex AI API`.
2.  Click on **Vertex AI API** (Marketplace).
3.  Click **Enable**.
    *   *Note: You may need to link a billing account (free tier is available).*

## 🔑 Step 3: Create Service Account Key
1.  Go to **IAM & Admin** > **Service Accounts**.
2.  Click **+ CREATE SERVICE ACCOUNT**.
3.  **Details**:
    *   Name: `sahayak-agent`
    *   Click **Create and Continue**.
4.  **Roles** (Critical):
    *   Select `Vertex AI User`.
    *   Select `Storage Object Viewer` (for future RAG).
    *   Click **Continue** → **Done**.
5.  **Generate Key**:
    *   Click on the newly created email (`sahayak-agent@...`).
    *   Go to **Keys** tab.
    *   Click **Add Key** → **Create new key**.
    *   Select **JSON** → **Create**.
    *   A file (e.g., `sahayak-ai-live-xxxx.json`) will download to your computer.

## 📂 Step 4: Place the Key
1.  Rename the downloaded file to: `service_account.json`.
2.  Move it to this exact folder in your project:
    `c:\Users\Tilin Bijoy\Desktop\sahayak_AI-main\sahayak_AI-main\Backend\agentic_ai\root_agent\`

## ✅ Step 5: Notify Me
Once the file is in place, simply click the button below or type "Key is ready" so I can restart the server.
