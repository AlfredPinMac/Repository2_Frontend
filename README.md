# Security Frontend — API Key Authentication Anti-Pattern (Client)

This repository contains the independent frontend client application for the **API Key Authentication Anti-Pattern Exercise**. It interacts with the FastAPI backend by sending HTTP requests and managing the `x-api-key` header.

---

## 📌 Architecture Overview

```
                   Browser (User)
                         │
                         ▼
               Frontend Application (Repository 2)
              ┌───────────────────────────────────┐
              │  index.html / styles.css / app.js │
              └───────────────────────────────────┘
                         │
               fetch() with 'x-api-key'
                         │
                         ▼
               Backend API (Repository 1)
              ┌───────────────────────────────────┐
              │          FastAPI (Python)         │
              └───────────────────────────────────┘
                /            │             \
               /             │              \
          GET /health    GET /api/data   POST /api/data
             (Public)     (Protected)     (Protected)
```

---

## ⚠️ Security Anti-Pattern Explanation

This project demonstrates the **API Key Client-Side Anti-Pattern**:

1. **Secret Exposure**: Secrets stored in browser client code (HTML/JavaScript) or transmitted in client headers are completely visible to users via Browser DevTools (`F12` -> Network tab, Console, Sources).
2. **Impersonation**: Anyone can copy the `x-api-key` and execute requests as if they were the legitimate application.
3. **No User Context**: Static API keys authenticate the application/device, not individual human users.
4. **Recommended Production Patterns**:
   - **Backend-for-Frontend (BFF)**: A server-side frontend proxies requests to backend APIs, keeping the API keys securely on the server.
   - **OAuth2 / OpenID Connect (OIDC)**: User-centric tokens (JWTs) with short expiration, refresh tokens, and PKCE (Proof Key for Code Exchange).
   - **HttpOnly Session Cookies**: Prevents client-side scripts from reading session secrets.

---

## 📂 Repository Structure

```
security-frontend/
├── index.html     # Semantic HTML interface with action controls & response viewer
├── styles.css     # Modern, clean CSS stylesheet
├── app.js         # Fetch API client sending x-api-key headers & handling responses
└── README.md      # Instructions & testing documentation
```

---

## 🚀 How to Run the Frontend

### Prerequisites
Make sure the **Backend API** is running on `http://localhost:8000`.

To start the backend (from the backend repository):
```bash
cd ../security-api
python main.py
```

### Option 1: Python Built-in HTTP Server (Recommended)
From this directory (`security-frontend`):

```bash
# Start a local static file server on port 3000
python -m http.server 3000
```
Open your browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

### Option 2: Node.js (npx serve or http-server)
```bash
npx serve . -p 3000
```

### Option 3: Direct File Opening
You can directly open `index.html` in any modern web browser (Google Chrome, Firefox, Edge, Safari).

---

## 🧪 Verification & Test Cases

| Test # | Action / Endpoint | API Key | Expected HTTP Status | Expected Output |
| :---: | :--- | :---: | :---: | :--- |
| **Test 1** | Click **Check Health** (`GET /health`) | *None* | `200 OK` | `{"status": "ok"}` |
| **Test 2** | Click **GET without API Key** (`GET /api/data`) | *None* | `401 Unauthorized` | `{"detail": "Missing required header: x-api-key"}` |
| **Test 3** | Click **GET with Invalid Key** (`GET /api/data`) | `wrong-key` | `401 Unauthorized` | `{"detail": "Invalid API key provided"}` |
| **Test 4** | Click **Get Protected Data** (`GET /api/data`) | `security-exercise-secret-key-2026` | `200 OK` | `{"message": "Protected data", "course": "Security Exercise", "status": "success"}` |
| **Test 5** | Click **POST without API Key** (`POST /api/data`) | *None* | `401 Unauthorized` | `{"detail": "Missing required header: x-api-key"}` |
| **Test 6** | Click **Send POST Request** (`POST /api/data`) | `security-exercise-secret-key-2026` | `200 OK` | `{"message": "POST received"}` |
| **Test 7** | Frontend UI Verification | — | — | All responses and status codes are rendered live on the webpage. |

---

## 🔍 How `app.js` Sends the Header

```javascript
// Calling the protected GET endpoint
const response = await fetch("http://localhost:8000/api/data", {
  method: "GET",
  headers: {
    "x-api-key": "security-exercise-secret-key-2026"
  }
});
const data = await response.json();
console.log(data);
```
