const API_BASE_URL = "http://localhost:5000/api";

// Register
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const message = document.getElementById("registerMessage");

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        message.style.color = "green";
        message.textContent = data.message || "Registration successful";
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1000);
      } else {
        message.style.color = "red";
        message.textContent = data.message || "Registration failed";
      }
    } catch (error) {
      message.style.color = "red";
      message.textContent = "Server error";
    }
  });
}

// Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    const message = document.getElementById("loginMessage");

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("userName", data.user.name);
        message.style.color = "green";
        message.textContent = "Login successful";
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1000);
      } else {
        message.style.color = "red";
        message.textContent = data.message || "Invalid credentials";
      }
    } catch (error) {
      message.style.color = "red";
      message.textContent = "Server error";
    }
  });
}

// Dashboard form submit
const footprintForm = document.getElementById("footprintForm");
if (footprintForm) {
  footprintForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userId = localStorage.getItem("userId");
    const travel = parseFloat(document.getElementById("travel").value);
    const electricity = parseFloat(document.getElementById("electricity").value);
    const food = parseFloat(document.getElementById("food").value);
    const message = document.getElementById("footprintMessage");

    try {
      const response = await fetch(`${API_BASE_URL}/footprint`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userId, travel, electricity, food })
      });

      const data = await response.json();

      if (response.ok) {
        message.style.color = "green";
        message.textContent = "Data saved successfully";
        footprintForm.reset();
        loadHistory();
        loadSummary();
      } else {
        message.style.color = "red";
        message.textContent = data.message || "Failed to save data";
      }
    } catch (error) {
      message.style.color = "red";
      message.textContent = "Server error";
    }
  });
}

// Load previous history
async function loadHistory() {
  const historyTableBody = document.getElementById("historyTableBody");
  if (!historyTableBody) return;

  const userId = localStorage.getItem("userId");

  try {
    const response = await fetch(`${API_BASE_URL}/history/${userId}`);
    const records = await response.json();

    if (!Array.isArray(records) || records.length === 0) {
      historyTableBody.innerHTML = `<tr><td colspan="6">No records found</td></tr>`;
      return;
    }

    historyTableBody.innerHTML = records.map(record => `
      <tr>
        <td>${record.id}</td>
        <td>${record.travel}</td>
        <td>${record.electricity}</td>
        <td>${record.food}</td>
        <td>${record.total_emission}</td>
        <td>${new Date(record.created_at).toLocaleDateString()}</td>
      </tr>
    `).join("");
  } catch (error) {
    historyTableBody.innerHTML = `<tr><td colspan="6">Error loading data</td></tr>`;
  }
}

// Load summary results
async function loadSummary() {
  const userId = localStorage.getItem("userId");
  if (!userId) return;

  try {
    const response = await fetch(`${API_BASE_URL}/summary/${userId}`);
    const data = await response.json();

    document.getElementById("totalEmission").textContent = `${data.totalEmission || 0} kg CO₂`;
    document.getElementById("travelEmission").textContent = `${data.travelEmission || 0} kg CO₂`;
    document.getElementById("electricityEmission").textContent = `${data.electricityEmission || 0} kg CO₂`;
    document.getElementById("foodEmission").textContent = `${data.foodEmission || 0} kg CO₂`;
  } catch (error) {
    console.log("Summary load failed");
  }
}

// Logout
function logout() {
  localStorage.removeItem("userId");
  localStorage.removeItem("userName");
  window.location.href = "login.html";
}

// Auto-load dashboard data
if (window.location.pathname.includes("dashboard.html")) {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    window.location.href = "login.html";
  } else {
    loadHistory();
    loadSummary();
  }
}