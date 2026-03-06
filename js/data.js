/**
 * Sports Fantasy Dashboard — Data Layer
 * File: js/data.js
 *
 * Contains all static data: football players, cricket players,
 * dashboard stats cards.
 */

// All the player data for our fantasy sports app
// We've got football and cricket players with their stats

// The awesome football players in our league
// Each one has their performance stats, market value (credits), and image
const footballPlayers = [
  {
    id: 101, name: "Lionel Messi",         team: "Argentina",   role: "Forward",
    points: 985, form: "95", credits: 12.5, matches: 15, goals: 18, assists: 12,
    shots: 78,  key_passes: 45,
    image: "assets/messi.jpeg"
  },
  {
    id: 102, name: "Cristiano Ronaldo",    team: "Portugal",    role: "Forward",
    points: 978, form: "94", credits: 12.5, matches: 15, goals: 22, assists: 8,
    shots: 85,  key_passes: 32,
    image: "assets/ronaldo.jpeg"
  },
  {
    id: 103, name: "Harry Kane",           team: "England",     role: "Forward",
    points: 925, form: "90", credits: 11.5, matches: 15, goals: 16, assists: 7,
    shots: 65,  key_passes: 28,
    image: "assets/kane.jpeg"
  },
  {
    id: 104, name: "Kylian Mbappé",        team: "France",      role: "Forward",
    points: 912, form: "92", credits: 12.0, matches: 15, goals: 19, assists: 6,
    shots: 72,  key_passes: 25,
    image: "assets/mbape.jpeg"
  },
  {
    id: 105, name: "Kevin De Bruyne",      team: "Belgium",     role: "Midfielder",
    points: 895, form: "88", credits: 11.0, matches: 15, goals: 8,  assists: 18,
    shots: 45,  key_passes: 62,
    image: "assets/de_bryune.jpeg"
  }
];

// Here are our cricket superstars
// These guys bring the heat on the field with batting and bowling stats
const cricketPlayers = [
  { id: 1,  name: "Virat Kohli",          team: "India", role: "Batsman",      points: 842, form: "87", credits: 10.5, matches: 14, runs: 675, avg: 56.25, sr: 142.1, wickets: 0,  econ: 0.0, catches: 8,  stumps: 0, image: "assets/virat.jpeg" },
  { id: 2,  name: "Rohit Sharma",         team: "India", role: "Batsman",      points: 798, form: "92", credits: 10.0, matches: 14, runs: 628, avg: 48.3,  sr: 138.9, wickets: 0,  econ: 0.0, catches: 7,  stumps: 0, image: "assets/sharma.jpeg" },
  { id: 3,  name: "Jasprit Bumrah",       team: "India", role: "Bowler",       points: 756, form: "85", credits: 9.5,  matches: 14, runs: 24,  avg: 8.0,   sr: 120.0, wickets: 27, econ: 7.2, catches: 3,  stumps: 0, image: "assets/Jaspirit_Bumrah.jpeg" },
  { id: 4,  name: "KL Rahul",             team: "India", role: "WK-Batsman",   points: 732, form: "78", credits: 9.0,  matches: 14, runs: 598, avg: 46.0,  sr: 132.4, wickets: 0,  econ: 0.0, catches: 12, stumps: 5, image: "assets/rahul.jpeg" },
  { id: 5,  name: "Ravindra Jadeja",      team: "India", role: "All-rounder",  points: 721, form: "88", credits: 9.0,  matches: 14, runs: 325, avg: 32.5,  sr: 140.1, wickets: 18, econ: 7.8, catches: 15, stumps: 0, image: "assets/jadeja.jpeg" }
];

// Dashboard stats cards showing quick overview info
const statsData = [
  { icon: "fa-trophy",    title: "League Position", value: "1st" },
  { icon: "fa-chart-line", title: "Total Points",   value: "2,487" },
  { icon: "fa-medal",     title: "Top Performed",   value: "Lionel Messi" },
  { icon: "fa-users",     title: "Active Teams",    value: "5.2M" }
];
