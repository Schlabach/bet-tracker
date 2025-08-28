// Utilities for localStorage persistence
function getBets() {
  return JSON.parse(localStorage.getItem("bets") || "[]");
}
function saveBets(bets) {
  localStorage.setItem("bets", JSON.stringify(bets));
}
function getPrize() {
  return localStorage.getItem("prize") || "";
}
function savePrize() {
  const prize = document.getElementById("winner-prize").value;
  localStorage.setItem("prize", prize);
  renderPrize();
}

// Populate filter by unique people (including both b.person and b.against)
function populatePeopleFilter(bets) {
  const sel = document.getElementById("filter");
  // Get all unique people from both .person and .against fields
  const people = Array.from(
    new Set(bets.flatMap((b) => [b.person, b.against]).filter(Boolean))
  ).sort();
  const current = sel.value;
  sel.innerHTML =
    `<option value="all">All</option>` +
    people.map((p) => `<option value="${p}">${p}</option>`).join("");
  sel.value = current || "all";
}

function renderPrize() {
  document.getElementById("prize-display").textContent = getPrize()
    ? `🏆 ${getPrize()}`
    : "";
}

function renderBets() {
  const bets = getBets();
  const filter = document.getElementById("filter").value;
  const betsList = document.getElementById("bets-list");
  populatePeopleFilter(bets);

  // Filter but keep original indexes
  let filtered = bets
    .map((b, idx) => ({ ...b, idx }))
    .filter(
      (b) => filter === "all" || b.person === filter || b.against === filter
    );

  if (filtered.length === 0) {
    betsList.innerHTML = "<li>No bets yet!</li>";
    return;
  }

  betsList.innerHTML = filtered
    .map(
      (b) => `
    <li>
      <span class="bet-person">${b.target}</span><br>
      <span class="bet-against">${b.person}</span> vs  
      <span class="bet-against">${b.against}</span><br>
      <span class="bet-desc">${b.description}</span><br>
      <span class="bet-progress">Current: ${b.current}</span>
      <button onclick="editBet(${b.idx})">Edit</button>
      <button onclick="deleteBet(${b.idx})">Delete</button>
    </li>
  `
    )
    .join("");
}

// Add a bet
document.getElementById("bet-form").onsubmit = function (e) {
  e.preventDefault();
  const person = document.getElementById("person").value.trim();
  const against = document.getElementById("against").value.trim();
  const description = document.getElementById("description").value.trim();
  const target = document.getElementById("target").value.trim();
  const current = document.getElementById("current").value.trim();
  if (!person || !against || !description || !target || !current) return;

  const bets = getBets();
  bets.push({ person, against, description, target, current });
  saveBets(bets);
  this.reset();
  renderBets();
};

// Edit bet (simple inline prompt for now)
window.editBet = function (index) {
  const bets = getBets();
  const bet = bets[index];
  const newCurrent = prompt(
    "Update current progress for this bet:",
    bet.current
  );
  if (newCurrent !== null && newCurrent.trim() !== "") {
    bet.current = newCurrent.trim();
    saveBets(bets);
    renderBets();
  }
};

// Delete bet
window.deleteBet = function (index) {
  const bets = getBets();
  bets.splice(index, 1);
  saveBets(bets);
  renderBets();
};

window.savePrize = savePrize;

// On page load
window.onload = () => {
  renderBets();
};
