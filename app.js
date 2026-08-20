/**
 * Security API Exercise — Frontend Client Application
 * Demonstrates consuming public and protected endpoints with 'x-api-key' header.
 */

// DOM Elements
const apiUrlInput = document.getElementById("apiUrl");
const apiKeyInput = document.getElementById("apiKey");
const statusBadge = document.getElementById("statusBadge");
const metaInfo = document.getElementById("metaInfo");
const reqMethodEl = document.getElementById("reqMethod");
const reqUrlEl = document.getElementById("reqUrl");
const reqHeaderEl = document.getElementById("reqHeader");
const resStatusEl = document.getElementById("resStatus");
const responseOutput = document.getElementById("responseOutput");

// Action Buttons
const btnGetHealth = document.getElementById("btnGetHealth");
const btnGetData = document.getElementById("btnGetData");
const btnPostData = document.getElementById("btnPostData");

// Anti-Pattern Test Buttons
const btnGetNoKey = document.getElementById("btnGetNoKey");
const btnGetWrongKey = document.getElementById("btnGetWrongKey");
const btnPostNoKey = document.getElementById("btnPostNoKey");

/**
 * Sends an HTTP request to the backend API using fetch()
 *
 * @param {string} method - HTTP method ('GET' or 'POST')
 * @param {string} endpoint - API path (e.g. '/health' or '/api/data')
 * @param {string|null} apiKey - Value for 'x-api-key' header, or null to omit
 * @param {object|null} body - Request body for POST requests
 */
async function makeApiRequest(method, endpoint, apiKey = null, body = null) {
  const baseUrl = apiUrlInput.value.trim().replace(/\/+$/, "");
  const fullUrl = `${baseUrl}${endpoint}`;

  // Build headers
  const headers = {};
  if (apiKey !== null) {
    headers["x-api-key"] = apiKey;
  }
  if (body !== null) {
    headers["Content-Type"] = "application/json";
  }

  // Update UI to Loading State
  setStatus("loading", "Requesting...");
  showMeta(method, endpoint, apiKey !== null ? `x-api-key: "${apiKey}"` : "None");
  responseOutput.textContent = "Sending request to backend...";

  try {
    const fetchOptions = {
      method: method,
      headers: headers,
    };

    if (body !== null && method !== "GET") {
      fetchOptions.body = JSON.stringify(body);
    }

    const startTime = performance.now();
    const response = await fetch(fullUrl, fetchOptions);
    const duration = Math.round(performance.now() - startTime);

    const statusCode = response.status;
    const statusText = response.statusText || (statusCode === 200 ? "OK" : statusCode === 401 ? "Unauthorized" : "");

    // Update Status Metadata
    resStatusEl.textContent = `${statusCode} ${statusText} (${duration}ms)`;

    // Parse response body as JSON (or fallback to plain text)
    let responseData;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    // Update UI badge & response output
    if (response.ok) {
      setStatus("success", `${statusCode} ${statusText}`);
    } else {
      setStatus("error", `${statusCode} ${statusText}`);
    }

    responseOutput.textContent = typeof responseData === "object"
      ? JSON.stringify(responseData, null, 2)
      : responseData;

  } catch (error) {
    // Handle Network / Connection Errors
    setStatus("error", "Connection Error");
    resStatusEl.textContent = "Failed to connect";
    responseOutput.textContent = JSON.stringify(
      {
        error: "Network / Connection Error",
        message: `Could not connect to ${fullUrl}. Is the FastAPI backend running?`,
        details: error.message,
      },
      null,
      2
    );
  }
}

/**
 * Updates the status badge state and text
 */
function setStatus(state, text) {
  statusBadge.className = `status-badge status-${state}`;
  statusBadge.textContent = text;
}

/**
 * Displays the request metadata panel
 */
function showMeta(method, endpoint, headerInfo) {
  metaInfo.style.display = "flex";
  reqMethodEl.textContent = method;
  reqUrlEl.textContent = endpoint;
  reqHeaderEl.textContent = headerInfo;
  resStatusEl.textContent = "Waiting...";
}

// =============================================================================
// Event Listeners for Required Endpoints
// =============================================================================

// 1. GET /health (Public — No API Key)
btnGetHealth.addEventListener("click", () => {
  makeApiRequest("GET", "/health", null);
});

// 2. GET /api/data (Protected — With x-api-key header)
btnGetData.addEventListener("click", () => {
  const currentKey = apiKeyInput.value.trim();
  makeApiRequest("GET", "/api/data", currentKey);
});

// 3. POST /api/data (Protected — With x-api-key header)
btnPostData.addEventListener("click", () => {
  const currentKey = apiKeyInput.value.trim();
  makeApiRequest("POST", "/api/data", currentKey, { sample: "payload" });
});

// =============================================================================
// Event Listeners for Security Anti-Pattern Demonstration
// =============================================================================

// GET /api/data without header -> triggers 401 Unauthorized
btnGetNoKey.addEventListener("click", () => {
  makeApiRequest("GET", "/api/data", null);
});

// GET /api/data with wrong key -> triggers 401 Unauthorized
btnGetWrongKey.addEventListener("click", () => {
  makeApiRequest("GET", "/api/data", "wrong-key-12345");
});

// POST /api/data without header -> triggers 401 Unauthorized
btnPostNoKey.addEventListener("click", () => {
  makeApiRequest("POST", "/api/data", null, {});
});
