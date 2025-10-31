// Import Firebase modules (make sure <script type="module"> is used in HTML)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.2.0/firebase-app.js";
import { getDatabase, ref, get, set, onValue } from "https://www.gstatic.com/firebasejs/10.2.0/firebase-database.js";

// --- Firebase Config ---
const firebaseConfig = {
  apiKey: "AIzaSyAsXYLa_4VoZU_4PJBqoZZ1-7eJWLScqts",
  authDomain: "phym-3e951.firebaseapp.com",
  databaseURL: "https://phym-3e951-default-rtdb.firebaseio.com",
  projectId: "phym-3e951",
  storageBucket: "phym-3e951.firebasestorage.app",
  messagingSenderId: "203057908977",
  appId: "1:203057908977:web:06aa8e5339383ae0312d50",
  measurementId: "G-XV772NZNNB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Poll options
const pollData = {
  1: ["Sarah Discaya", "Henry Alcantara", "Brice Hernandez", "Zaldy Co"],
  2: ["Education", "Health", "Infrastructure", "Others"]
};

// --- VOTE FUNCTION ---
function vote(pollId, choice) {
  const voteKey = `poll${pollId}-voted`;
  if (localStorage.getItem(voteKey)) {
    showMessage("You’ve already voted in this poll.");
    return;
  }

  showLoading();

  const pollRef = ref(db, `polls/poll${pollId}/${choice}`);
  get(pollRef).then(snapshot => {
    const current = snapshot.val() || 0;
    set(pollRef, current + 1).then(() => {
      localStorage.setItem(voteKey, "true");
      hideLoading();
      showResults(pollId);
    });
  });
}

// --- SHOW RESULTS (Sequential bar animation) ---
function showResults(pollId) {
  const container = document.getElementById("results-container");
  container.innerHTML = "";
  document.getElementById("results").style.display = "block";

  const pollRef = ref(db, `polls/poll${pollId}`);
  onValue(pollRef, snapshot => {
    const data = snapshot.val() || {};
    const totalVotes = Object.values(data).reduce((a, b) => a + b, 0);

    container.innerHTML = "";
    let delay = 0;

    for (const option of pollData[pollId]) {
      const votes = data[option] || 0;
      const percent = totalVotes ? Math.round((votes / totalVotes) * 100) : 0;

      const label = document.createElement("div");
      label.className = "bar-label";
      label.innerHTML = `<span>${option}</span><span>${percent}%</span>`;

      const bar = document.createElement("div");
      bar.className = "bar";

      const fill = document.createElement("div");
      fill.className = "bar-fill";
      fill.style.width = "0";

      bar.appendChild(fill);
      container.appendChild(label);
      container.appendChild(bar);

      setTimeout(() => fill.style.width = percent + "%", delay);
      delay += 200;
    }
  }, { onlyOnce: true });
}

// --- SHOW INLINE MESSAGES ---
function showMessage(text) {
  const msg = document.createElement("div");
  msg.className = "vote-message";
  msg.textContent = text;
  document.body.appendChild(msg);
  setTimeout(() => msg.classList.add("fade-out"), 100);
  setTimeout(() => msg.remove(), 1600);
}

// --- LOADING ANIMATION ---
function showLoading() {
  if (!document.getElementById("loading-overlay")) {
    const overlay = document.createElement("div");
    overlay.id = "loading-overlay";
    overlay.innerHTML = `<div class="loader"></div>`;
    document.body.appendChild(overlay);
  }
}

function hideLoading() {
  const overlay = document.getElementById("loading-overlay");
  if (overlay) overlay.remove();
}

// --- SINGLE PAGE NAVIGATION ---
const pollsSection = document.getElementById("polls-section");
const aboutSection = document.getElementById("about-section");
const donateSection = document.getElementById("donate-section");

document.getElementById("home-link").addEventListener("click", e => { e.preventDefault(); showSection("home"); });
document.getElementById("about-link").addEventListener("click", e => { e.preventDefault(); showSection("about"); });
document.getElementById("donate-link").addEventListener("click", e => { e.preventDefault(); showSection("donate"); });

function showSection(section) {
  pollsSection.style.display = "none";
  aboutSection.style.display = "none";
  donateSection.style.display = "none";

  let activeSection;
  if (section === "home") activeSection = pollsSection;
  if (section === "about") activeSection = aboutSection;
  if (section === "donate") activeSection = donateSection;

  activeSection.style.display = "block";
  activeSection.classList.add("fade-in");
  setTimeout(() => activeSection.classList.remove("fade-in"), 400);
}

// --- INITIALIZE RESULTS ON PAGE LOAD ---
for (let pollId in pollData) {
  showResults(Number(pollId));
}