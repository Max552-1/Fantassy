# Sports Fantasy Dashboard

A responsive, single-page fantasy sports dashboard with live match
simulations for Football and Cricket.

## Project Structure

```
sports-fantasy/
│
├── index.html              ← Main HTML (structure + markup only)
│
├── css/
│   └── styles.css          ← All styling, variables, animations, responsive rules
│
├── js/
│   ├── data.js             ← Static data: player rosters, dashboard stats
│   └── app.js              ← All application logic (auth, rendering, simulations)
│
├── assets/
│   └── (place local images here if needed, e.g. default-avatar.jpg)
│
├── requirements.txt        ← External CDN dependencies listed
└── README.md               ← This file
```

## Quick Start

1. Open `index.html` in any modern browser — no build step needed.
2. For local dev without mixed-content issues, run a static server:
   ```
   python -m http.server 8080
   ```
   then visit http://localhost:8080

## Features

- Login / Sign-up modal with form validation and password strength meter
- Sport toggle: Football (Argentina vs Portugal) | Cricket (India vs Nepal)
- Live match simulation with score, timeline, and progress bar
- Player cards with search and role-based filtering
- Player detail modal with per-sport stat breakdown
- "Add to team" / "Remove from team" with captain & vice-captain badges
- Leaderboard table (top 10 by points)
- Confetti celebration on match result
- Fully responsive: mobile → tablet → desktop → large desktop

## External Dependencies

See `requirements.txt` for full details. Summary:
- **Font Awesome 6.5.0** (CDN) — icons throughout the UI
- **randomuser.me** — placeholder player/user avatar images

## Notes

- Authentication is simulated; user data is stored in `localStorage`.
- Match scores are randomly simulated in the browser — refresh resets them.
- Player images fall back to an initial-letter placeholder if the CDN image fails.
