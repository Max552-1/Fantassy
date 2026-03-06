/**
 * Sports Fantasy Dashboard — Application Logic
 * File: js/app.js
 *
 * Depends on: js/data.js  (footballPlayers, cricketPlayers, statsData)
 */

// ─────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────
let myTeam       = [];
let currentSport   = 'football';
let currentPlayers = footballPlayers;

/** Football match simulation state */
let footballMatch = {
  argentinaGoals: 0,
  portugalGoals:  0,
  time:           0,          // minutes elapsed
  yellowCards:    0,
  matchPhase:     'first_half', // first_half | half_time | second_half | finished
  status:         'live',
  winner:         null
};

/** Cricket match simulation state */
let cricketMatch = {
  indiaScore:     0,
  indiaWickets:   0,
  nepalScore:     0,
  nepalWickets:   0,
  overs:          0.0,
  target:         0,
  currentInnings: 1,          // 1 = India batting, 2 = Nepal batting
  status:         'live',
  winner:         null
};

// ─────────────────────────────────────────────
// DOM REFERENCES — Authentication
// ─────────────────────────────────────────────
const loginContainer  = document.getElementById('loginContainer');
const signupContainer = document.getElementById('signupContainer');
const openLoginBtn    = document.getElementById('openLogin');
const openSignupBtn   = document.getElementById('openSignup');
const closeLoginBtn   = document.getElementById('closeLogin');
const closeSignupBtn  = document.getElementById('closeSignup');
const showSignupBtn   = document.getElementById('showSignup');
const showLoginBtn    = document.getElementById('showLogin');
const loginForm       = document.getElementById('loginForm');
const signupForm      = document.getElementById('signupForm');
const authButtons     = document.getElementById('authButtons');
const userProfile     = document.getElementById('userProfile');
const userAvatar      = document.getElementById('userAvatar');
const userName        = document.getElementById('userName');
const logoutBtn       = document.getElementById('logoutBtn');

// ─────────────────────────────────────────────
// DOM REFERENCES — Main Content
// ─────────────────────────────────────────────
const mainContent       = document.getElementById('mainContent');
const navMenu           = document.getElementById('navMenu');
const menuToggle        = document.getElementById('menuToggle');
const sportButtons      = document.querySelectorAll('.sport-btn');
const footballContent   = document.getElementById('footballContent');
const cricketContent    = document.getElementById('cricketContent');
const statsGridEl       = document.getElementById('statsGrid');
const playersGridEl     = document.getElementById('playersGrid');
const teamGridEl        = document.getElementById('teamGrid');
const leaderboardBodyEl = document.getElementById('leaderboardBody');
const playerSearchEl    = document.getElementById('playerSearch');
const filterButtons     = document.querySelectorAll('.filter-btn');
const confettiContainer = document.getElementById('confettiContainer');

// ─────────────────────────────────────────────
// DOM REFERENCES — Football Match
// ─────────────────────────────────────────────
const argentinaScoreEl = document.getElementById('argentinaScore');
const portugalScoreEl  = document.getElementById('portugalScore');
const matchTimeEl      = document.getElementById('matchTime');
const totalGoalsEl     = document.getElementById('totalGoals');
const yellowCardsEl    = document.getElementById('yellowCards');
const timeProgressEl   = document.getElementById('timeProgress');
const timelineTextEl   = document.getElementById('timelineText');

// ─────────────────────────────────────────────
// DOM REFERENCES — Cricket Match
// ─────────────────────────────────────────────
const indiaScoreEl      = document.getElementById('indiaScore');
const nepalScoreEl      = document.getElementById('nepalScore');
const cricketOversEl    = document.getElementById('cricketOvers');
const cricketTargetEl   = document.getElementById('cricketTarget');
const runRateEl         = document.getElementById('runRate');
const requiredRREl      = document.getElementById('requiredRR');
const cricketProgressEl = document.getElementById('cricketProgress');
const cricketTimelineEl = document.getElementById('cricketTimeline');

// ─────────────────────────────────────────────
// DOM REFERENCES — Player Detail Modal
// ─────────────────────────────────────────────
const playerDetailModal   = document.getElementById('playerDetailModal');
const playerDetailContent = document.getElementById('playerDetailContent');
const closePlayerDetailBtn = document.getElementById('closePlayerDetail');

// ─────────────────────────────────────────────
// BOOTSTRAP
// ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  checkLoginStatus();
  setupAuthListeners();
  setupSportListeners();
  setupMainContentListeners();

  if (localStorage.getItem('fantasyUser')) {
    renderInitialContent();
    startFootballMatch();
    startCricketMatch();
  }
});

// ─────────────────────────────────────────────
// AUTHENTICATION
// ─────────────────────────────────────────────
function checkLoginStatus() {
  const user = localStorage.getItem('fantasyUser');
  if (user) {
    const userData = JSON.parse(user);
    authButtons.style.display = 'none';
    userProfile.style.display = 'flex';
    userAvatar.innerHTML = `<img src="${userData.avatar || 'https://randomuser.me/api/portraits/men/32.jpg'}" alt="${userData.name}">`;
    userName.textContent = userData.name;
    mainContent.classList.add('active');
  }
}

function setupAuthListeners() {
  openLoginBtn.addEventListener('click',  () => openModal(loginContainer));
  openSignupBtn.addEventListener('click', () => openModal(signupContainer));
  closeLoginBtn.addEventListener('click',  () => { closeModal(loginContainer);  resetFormErrors(loginForm); });
  closeSignupBtn.addEventListener('click', () => { closeModal(signupContainer); resetFormErrors(signupForm); });

  showSignupBtn.addEventListener('click', () => {
    closeModal(loginContainer);
    openModal(signupContainer);
    resetFormErrors(loginForm);
  });
  showLoginBtn.addEventListener('click', () => {
    closeModal(signupContainer);
    openModal(loginContainer);
    resetFormErrors(signupForm);
  });

  loginForm.addEventListener('submit',  handleLogin);
  signupForm.addEventListener('submit', handleSignup);

  // Password strength meter
  const signupPasswordEl = document.getElementById('signupPassword');
  if (signupPasswordEl) {
    signupPasswordEl.addEventListener('input', updatePasswordStrength);
  }

  logoutBtn.addEventListener('click', handleLogout);
}

function openModal(container) {
  container.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(container) {
  container.classList.remove('active');
  document.body.style.overflow = 'auto';
}

function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  let valid = true;

  if (!validateEmail(email)) {
    showError('loginEmailError');
    valid = false;
  } else {
    hideError('loginEmailError');
  }

  if (password.length < 6) {
    showError('loginPasswordError');
    valid = false;
  } else {
    hideError('loginPasswordError');
  }

  if (!valid) return;

  const userData = {
    name:   email.split('@')[0],
    email,
    avatar: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 50) + 1}.jpg`
  };

  localStorage.setItem('fantasyUser', JSON.stringify(userData));
  closeModal(loginContainer);
  document.body.style.overflow = 'auto';
  authButtons.style.display = 'none';
  userProfile.style.display = 'flex';
  userAvatar.innerHTML = `<img src="${userData.avatar}" alt="${userData.name}">`;
  userName.textContent = userData.name;
  mainContent.classList.add('active');
  renderInitialContent();
  startFootballMatch();
  startCricketMatch();
}

function handleSignup(e) {
  e.preventDefault();
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const username = document.getElementById('signupUsername').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirm  = document.getElementById('confirmPassword').value;
  const terms    = document.getElementById('termsAgree').checked;
  let valid = true;

  if (name.length < 2) { showError('signupNameError'); valid = false; } else { hideError('signupNameError'); }
  if (!validateEmail(email)) { showError('signupEmailError'); valid = false; } else { hideError('signupEmailError'); }
  if (username.length < 4)   { showError('signupUsernameError'); valid = false; } else { hideError('signupUsernameError'); }
  if (password.length < 6)   { showError('signupPasswordError'); valid = false; } else { hideError('signupPasswordError'); }
  if (password !== confirm)  { showError('confirmPasswordError'); valid = false; } else { hideError('confirmPasswordError'); }

  if (!valid || !terms) return;

  const userData = {
    name,
    email,
    username,
    avatar: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 50) + 1}.jpg`
  };

  localStorage.setItem('fantasyUser', JSON.stringify(userData));
  closeModal(signupContainer);
  document.body.style.overflow = 'auto';
  authButtons.style.display = 'none';
  userProfile.style.display = 'flex';
  userAvatar.innerHTML = `<img src="${userData.avatar}" alt="${userData.name}">`;
  userName.textContent = userData.name;
  mainContent.classList.add('active');
  renderInitialContent();
  startFootballMatch();
  startCricketMatch();
}

function handleLogout() {
  localStorage.removeItem('fantasyUser');
  authButtons.style.display = 'flex';
  userProfile.style.display = 'none';
  mainContent.classList.remove('active');
}

function updatePasswordStrength() {
  const password  = this.value;
  const container = this.closest('.form-group').querySelector('.password-strength');
  const bar       = container.querySelector('.password-strength-bar');

  container.classList.remove('weak', 'medium', 'strong');

  if (password.length === 0) {
    bar.style.width = '0%';
  } else if (password.length < 6) {
    container.classList.add('weak');
    bar.style.width = '25%';
  } else if (password.length < 10) {
    container.classList.add('medium');
  } else {
    container.classList.add('strong');
  }
}

// ─────────────────────────────────────────────
// SPORT SELECTOR
// ─────────────────────────────────────────────
function setupSportListeners() {
  sportButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sportButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentSport = btn.dataset.sport;

      footballContent.classList.toggle('active', currentSport === 'football');
      cricketContent.classList.toggle('active',  currentSport === 'cricket');

      currentPlayers = currentSport === 'football' ? footballPlayers : cricketPlayers;

      if (mainContent.classList.contains('active')) {
        renderPlayers(currentPlayers);
        renderTeam();
        renderLeaderboard(currentPlayers);
        updateFilterButtons();
      }
    });
  });
}

function updateFilterButtons() {
  const filterGroup = document.querySelector('.filter-group');
  if (!filterGroup) return;

  if (currentSport === 'football') {
    filterGroup.innerHTML = `
      <button class="filter-btn active" data-role="all">All</button>
      <button class="filter-btn" data-role="forward">Forwards</button>
      <button class="filter-btn" data-role="midfielder">Midfielders</button>
      <button class="filter-btn" data-role="defender">Defenders</button>
      <button class="filter-btn" data-role="goalkeeper">Goalkeepers</button>`;
  } else {
    filterGroup.innerHTML = `
      <button class="filter-btn active" data-role="all">All</button>
      <button class="filter-btn" data-role="batsman">Batsmen</button>
      <button class="filter-btn" data-role="bowler">Bowlers</button>
      <button class="filter-btn" data-role="all-rounder">All-rounders</button>
      <button class="filter-btn" data-role="wk-batsman">Wicket-keepers</button>`;
  }

  filterGroup.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filterGroup.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterPlayers(btn.dataset.role);
    });
  });
}

// ─────────────────────────────────────────────
// MAIN CONTENT LISTENERS
// ─────────────────────────────────────────────
function setupMainContentListeners() {
  // Mobile menu toggle
  menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });

  // Close menu when a nav item is clicked
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      navMenu.classList.remove('active');
    });
  });

  // Player search
  playerSearchEl.addEventListener('input', () => {
    const query = playerSearchEl.value.toLowerCase();
    const filtered = currentPlayers.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.team.toLowerCase().includes(query)
    );
    renderPlayers(filtered);
  });

  // Close player detail modal
  closePlayerDetailBtn.addEventListener('click', () => {
    playerDetailModal.classList.remove('active');
    document.body.style.overflow = 'auto';
  });

  playerDetailModal.addEventListener('click', (e) => {
    if (e.target === playerDetailModal) {
      playerDetailModal.classList.remove('active');
      document.body.style.overflow = 'auto';
    }
  });
}

function filterPlayers(role) {
  const filtered = role === 'all'
    ? currentPlayers
    : currentPlayers.filter(p => p.role.toLowerCase() === role.toLowerCase());
  renderPlayers(filtered);
}

// ─────────────────────────────────────────────
// RENDER FUNCTIONS
// ─────────────────────────────────────────────
function renderInitialContent() {
  renderStats();
  renderPlayers(footballPlayers);
  renderTeam();
  renderLeaderboard(footballPlayers);
}

function renderStats() {
  statsGridEl.innerHTML = statsData.map((s, i) => `
    <div class="stat-card" style="animation-delay:${(i + 1) * 0.1}s">
      <div class="stat-icon"><i class="fas ${s.icon}"></i></div>
      <div class="stat-title">${s.title}</div>
      <div class="stat-number">${s.value}</div>
    </div>`
  ).join('');
}

function renderPlayers(players) {
  playersGridEl.innerHTML = players.map((p, i) => `
    <div class="player-card" style="animation-delay:${(i % 8) * 0.1}s" onclick="openPlayerDetail(${p.id})">
      <div class="player-header">
        <div class="player-avatar">
          <img src="${p.image}" alt="${p.name}" onerror="this.parentElement.textContent='${p.name[0]}'">
        </div>
        <div class="player-info">
          <h3>${p.name}</h3>
          <p>${p.team} · ${p.role}</p>
        </div>
      </div>
      <div class="player-stats">
        <div class="player-stat">
          <div class="label">Points</div>
          <div class="value">${p.points}</div>
        </div>
        <div class="player-stat">
          <div class="label">Form</div>
          <div class="value">${p.form}</div>
        </div>
        <div class="player-stat">
          <div class="label">Credits</div>
          <div class="value">${p.credits}</div>
        </div>
        <div class="player-stat">
          <div class="label">Matches</div>
          <div class="value">${p.matches}</div>
        </div>
      </div>
    </div>`
  ).join('');
}

function renderTeam() {
  if (myTeam.length === 0) {
    teamGridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-gray);padding:40px;">
      No players selected yet. Browse the Players section to add players to your team.
    </div>`;
    return;
  }

  teamGridEl.innerHTML = myTeam.map((p, i) => `
    <div class="team-member" style="animation-delay:${i * 0.1}s">
      ${i === 0 ? '<div class="captain-badge">C</div>' : ''}
      ${i === 1 ? '<div class="vice-captain-badge">VC</div>' : ''}
      <div class="remove-player" onclick="removeFromTeam(${p.id})">✕</div>
      <div class="member-avatar">
        <img src="${p.image}" alt="${p.name}" onerror="this.parentElement.textContent='${p.name[0]}'">
      </div>
      <div class="member-name">${p.name.split(' ')[0]}</div>
      <div class="member-role">${p.role}</div>
      <div class="member-points">${p.points} pts</div>
    </div>`
  ).join('');
}

function renderLeaderboard(players) {
  const sorted = [...players].sort((a, b) => b.points - a.points).slice(0, 10);
  leaderboardBodyEl.innerHTML = sorted.map((p, i) => `
    <tr>
      <td class="rank">${getRankEmoji(i + 1)}</td>
      <td>
        <div class="player-cell">
          <div class="player-icon">
            <img src="${p.image}" alt="${p.name[0]}"
              style="width:100%;height:100%;border-radius:50%;object-fit:cover;"
              onerror="this.parentElement.textContent='${p.name[0]}'">
          </div>
          ${p.name}
        </div>
      </td>
      <td>${p.team}</td>
      <td>${p.role}</td>
      <td><strong>${p.points}</strong></td>
      <td>${getFormBadge(p.form)}</td>
    </tr>`
  ).join('');
}

function getRankEmoji(rank) {
  if (rank === 1) return '🥇 1';
  if (rank === 2) return '🥈 2';
  if (rank === 3) return '🥉 3';
  return rank;
}

function getFormBadge(form) {
  const val = parseInt(form);
  const colour = val >= 90 ? 'var(--success)' : val >= 80 ? 'var(--warning)' : 'var(--danger)';
  return `<span style="background:${colour};color:white;padding:4px 12px;border-radius:20px;font-weight:700;">${form}</span>`;
}

// ─────────────────────────────────────────────
// PLAYER DETAIL MODAL
// ─────────────────────────────────────────────
function openPlayerDetail(playerId) {
  const player = currentPlayers.find(p => p.id === playerId);
  if (!player) return;

  const stats = currentSport === 'football'
    ? buildFootballStats(player)
    : buildCricketStats(player);

  playerDetailContent.innerHTML = `
    <div class="player-detail-header">
      <div class="player-image-container">
        <img class="player-image" src="${player.image}" alt="${player.name}"
          onerror="this.parentElement.innerHTML='<span style=font-size:3rem;font-weight:700;color:var(--primary)>${player.name[0]}</span>'">
      </div>
      <div class="player-main-info">
        <div class="player-name">${player.name}</div>
        <div class="player-team-role">
          <div class="player-team-flag"></div>
          ${player.team} · ${player.role}
        </div>
        <div class="player-points">${player.points} pts</div>
      </div>
    </div>
    <div class="player-stats-detail">${stats}</div>
    <div class="player-actions">
      <button class="add-to-team-btn" onclick="addToTeam(${player.id})">
        + Add to My Team
      </button>
    </div>`;

  playerDetailModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function buildFootballStats(p) {
  const cards = [
    ['Matches',  p.matches],
    ['Goals',    p.goals    ?? '-'],
    ['Assists',  p.assists  ?? '-'],
    ['Credits',  p.credits],
    ['Form',     p.form],
  ];
  if (p.shots)        cards.push(['Shots',        p.shots]);
  if (p.key_passes)   cards.push(['Key Passes',   p.key_passes]);
  if (p.clean_sheets) cards.push(['Clean Sheets', p.clean_sheets]);
  if (p.saves)        cards.push(['Saves',        p.saves]);
  if (p.tackles)      cards.push(['Tackles',      p.tackles]);
  if (p.clearances)   cards.push(['Clearances',   p.clearances]);

  return cards.map(([label, value]) => `
    <div class="stat-detail-card">
      <div class="stat-detail-label">${label}</div>
      <div class="stat-detail-value">${value}</div>
    </div>`
  ).join('');
}

function buildCricketStats(p) {
  const cards = [
    ['Matches', p.matches],
    ['Runs',    p.runs    ?? '-'],
    ['Average', p.avg     ?? '-'],
    ['SR',      p.sr      ?? '-'],
    ['Wickets', p.wickets ?? '-'],
    ['Economy', p.econ    ?? '-'],
    ['Catches', p.catches ?? '-'],
    ['Credits', p.credits],
  ];
  if (p.stumps) cards.push(['Stumpings', p.stumps]);

  return cards.map(([label, value]) => `
    <div class="stat-detail-card">
      <div class="stat-detail-label">${label}</div>
      <div class="stat-detail-value">${value}</div>
    </div>`
  ).join('');
}

// ─────────────────────────────────────────────
// TEAM MANAGEMENT
// ─────────────────────────────────────────────
function addToTeam(playerId) {
  const player = currentPlayers.find(p => p.id === playerId);
  if (!player) return;

  if (myTeam.find(p => p.id === playerId)) {
    alert(`${player.name} is already in your team!`);
    return;
  }

  if (myTeam.length >= 11) {
    alert('Your team already has 11 players!');
    return;
  }

  myTeam.push(player);
  renderTeam();

  playerDetailModal.classList.remove('active');
  document.body.style.overflow = 'auto';

  // Scroll to team section
  document.getElementById('my-team')
    .scrollIntoView({ behavior: 'smooth' });
}

function removeFromTeam(playerId) {
  myTeam = myTeam.filter(p => p.id !== playerId);
  renderTeam();
}

// ─────────────────────────────────────────────
// FOOTBALL MATCH SIMULATION
// ─────────────────────────────────────────────
function startFootballMatch() {
  const interval = setInterval(() => {
    if (footballMatch.status === 'finished') {
      clearInterval(interval);
      return;
    }

    footballMatch.time++;
    const mins = footballMatch.time;

    // Phase transitions
    if (mins === 45) {
      footballMatch.matchPhase = 'half_time';
      timelineTextEl.textContent = 'Half Time';
      return;
    }
    if (mins === 46) {
      footballMatch.matchPhase = 'second_half';
    }
    if (mins >= 90) {
      footballMatch.matchPhase = 'finished';
      footballMatch.status     = 'finished';
      endFootballMatch();
      clearInterval(interval);
      return;
    }

    // Random events
    const rand = Math.random();
    if (rand < 0.03) {
      if (Math.random() < 0.5) footballMatch.argentinaGoals++;
      else                     footballMatch.portugalGoals++;
    }
    if (rand > 0.97) footballMatch.yellowCards++;

    updateFootballUI(mins);
  }, 400); // 400 ms per "minute" for a fast demo
}

function updateFootballUI(mins) {
  const displayMins = Math.min(mins, 90);
  const secs        = Math.floor(Math.random() * 60).toString().padStart(2, '0');

  argentinaScoreEl.textContent = footballMatch.argentinaGoals;
  portugalScoreEl.textContent  = footballMatch.portugalGoals;
  matchTimeEl.textContent      = `${displayMins}:${secs}`;
  totalGoalsEl.textContent     = footballMatch.argentinaGoals + footballMatch.portugalGoals;
  yellowCardsEl.textContent    = footballMatch.yellowCards;

  const progress = (displayMins / 90) * 100;
  timeProgressEl.style.width  = `${progress}%`;
  const half = displayMins <= 45 ? 'First Half' : 'Second Half';
  timelineTextEl.textContent  = `${half} - ${displayMins}:${secs}`;
}

function endFootballMatch() {
  const argGoals = footballMatch.argentinaGoals;
  const porGoals = footballMatch.portugalGoals;

  let winner, result;
  if (argGoals > porGoals) {
    winner = 'Argentina';
    result = `Argentina wins ${argGoals}–${porGoals}!`;
  } else if (porGoals > argGoals) {
    winner = 'Portugal';
    result = `Portugal wins ${porGoals}–${argGoals}!`;
  } else {
    winner = 'Draw';
    result = `Match ends ${argGoals}–${porGoals} (Draw)`;
  }

  footballMatch.winner = winner;
  updateFootballFinalUI(winner, result);
  launchConfetti();
}

function updateFootballFinalUI(winner, result) {
  const liveEl = footballContent.querySelector('.live-badge');
  if (liveEl) {
    liveEl.className  = 'final-badge';
    liveEl.textContent = 'FT';
  }
  footballContent.classList.add('finished');
  timelineTextEl.textContent = `Full Time · ${result}`;
  timeProgressEl.style.width = '100%';

  if (winner !== 'Draw') {
    const argDiv = footballContent.querySelector('.teams-container .team:first-child');
    const porDiv = footballContent.querySelector('.teams-container .team:last-child');
    if (winner === 'Argentina' && argDiv) argDiv.classList.add('winner-team');
    if (winner === 'Portugal'  && porDiv) porDiv.classList.add('winner-team');
  }
}

// ─────────────────────────────────────────────
// CRICKET MATCH SIMULATION
// ─────────────────────────────────────────────
function startCricketMatch() {
  let ball = 0; // total balls bowled

  const interval = setInterval(() => {
    if (cricketMatch.status === 'finished') {
      clearInterval(interval);
      return;
    }

    ball++;
    const currentOver = Math.floor(ball / 6);
    const currentBall = ball % 6;
    const oversDisplay = `${currentOver}.${currentBall}`;

    if (cricketMatch.currentInnings === 1) {
      // India batting
      simulateBall(cricketMatch, 'india');
      const overs = ball / 6;

      indiaScoreEl.textContent    = `${cricketMatch.indiaScore}/${cricketMatch.indiaWickets}`;
      cricketOversEl.textContent  = oversDisplay;
      cricketTargetEl.textContent = '-';
      runRateEl.textContent       = overs > 0 ? (cricketMatch.indiaScore / overs).toFixed(2) : '0.00';
      requiredRREl.textContent    = '-';

      const progress = (ball / 120) * 50; // 20 overs = 120 balls = 50% of bar
      cricketProgressEl.style.width = `${progress}%`;
      cricketTimelineEl.textContent = `Innings 1 — India ${cricketMatch.indiaScore}/${cricketMatch.indiaWickets} (${oversDisplay})`;

      if (ball >= 120 || cricketMatch.indiaWickets >= 10) {
        cricketMatch.currentInnings = 2;
        cricketMatch.target = cricketMatch.indiaScore + 1;
        cricketTargetEl.textContent = cricketMatch.target;
        ball = 0;
      }
    } else {
      // Nepal batting
      simulateBall(cricketMatch, 'nepal');
      const overs = ball / 6;

      nepalScoreEl.textContent    = `${cricketMatch.nepalScore}/${cricketMatch.nepalWickets}`;
      cricketOversEl.textContent  = oversDisplay;
      cricketTargetEl.textContent = cricketMatch.target;

      const nepalRR   = overs > 0 ? cricketMatch.nepalScore / overs : 0;
      const ballsLeft = 120 - ball;
      const oversLeft = ballsLeft / 6;
      const needed    = cricketMatch.target - cricketMatch.nepalScore;
      const reqRR     = oversLeft > 0 && needed > 0 ? (needed / oversLeft).toFixed(2) : '0.00';

      runRateEl.textContent    = nepalRR.toFixed(2);
      requiredRREl.textContent = reqRR;

      const progress = 50 + (ball / 120) * 50;
      cricketProgressEl.style.width = `${progress}%`;
      cricketTimelineEl.textContent = `Innings 2 — Nepal ${cricketMatch.nepalScore}/${cricketMatch.nepalWickets} (${oversDisplay})`;

      const nepalWon   = cricketMatch.nepalScore >= cricketMatch.target;
      const oversGone  = ball >= 120;
      const allOut     = cricketMatch.nepalWickets >= 10;

      if (nepalWon || oversGone || allOut) {
        cricketMatch.status = 'finished';
        cricketMatch.winner = nepalWon ? 'Nepal' : 'India';
        endCricketMatch();
        clearInterval(interval);
      }
    }
  }, 300);
}

function simulateBall(match, batting) {
  const rand = Math.random();
  if (rand < 0.3) {
    const runs = [1, 2, 3, 4, 6][Math.floor(Math.random() * 5)];
    if (batting === 'india') match.indiaScore += runs;
    else                     match.nepalScore += runs;
  } else if (rand < 0.4) {
    if (batting === 'india') match.indiaWickets = Math.min(match.indiaWickets + 1, 10);
    else                     match.nepalWickets = Math.min(match.nepalWickets + 1, 10);
  }
}

function endCricketMatch() {
  const winner = cricketMatch.winner;
  let result;

  if (winner === 'Nepal') {
    const wicketsLeft = 10 - cricketMatch.nepalWickets;
    result = `Nepal wins by ${wicketsLeft} wickets!`;
  } else {
    const runs = cricketMatch.target - cricketMatch.nepalScore - 1;
    result = `India wins by ${runs} runs!`;
  }

  const liveEl = cricketContent.querySelector('.live-badge');
  if (liveEl) {
    liveEl.className   = 'final-badge';
    liveEl.textContent = 'FT';
  }
  cricketContent.classList.add('finished');
  cricketTimelineEl.textContent = `Match Over · ${result}`;
  cricketProgressEl.style.width = '100%';

  const indiaDiv = cricketContent.querySelector('.teams-container .team:first-child');
  const nepalDiv = cricketContent.querySelector('.teams-container .team:last-child');
  if (winner === 'India' && indiaDiv) indiaDiv.classList.add('winner-team');
  if (winner === 'Nepal' && nepalDiv) nepalDiv.classList.add('winner-team');

  launchConfetti();
}

// ─────────────────────────────────────────────
// CONFETTI
// ─────────────────────────────────────────────
function launchConfetti() {
  const colours = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6'];
  for (let i = 0; i < 60; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti';
      el.style.left        = `${Math.random() * 100}vw`;
      el.style.top         = '-10px';
      el.style.background  = colours[Math.floor(Math.random() * colours.length)];
      el.style.width       = `${Math.random() * 10 + 5}px`;
      el.style.height      = el.style.width;
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      el.style.animationDuration = `${Math.random() * 2 + 2}s`;
      confettiContainer.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }, i * 50);
  }
}

// ─────────────────────────────────────────────
// FORM HELPERS
// ─────────────────────────────────────────────
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'block';
}

function hideError(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function resetFormErrors(form) {
  form.querySelectorAll('.error-message').forEach(el => {
    el.style.display = 'none';
  });
  form.querySelectorAll('.form-input').forEach(el => {
    el.classList.remove('error');
  });
}
