// script.js

// =============================================
// APPLICATION STATE & CONFIGURATION
// =============================================

// State object to manage all application data
const state = {
    leagues: [],
    matches: [],
    filteredMatches: [],
    currentView: 'matches',
    selectedMatch: null,
    darkMode: false,
    useLiveData: false // Tracks if we're using API or sample data
};

// API Configuration for API-Football on RapidAPI
const API_CONFIG = {
    baseURL: 'https://github.com/azharimm/football-standings-api',// this is a public API tus no key is needed

    endpoints: {
        leagues: '/leagues',
        standings: '/standings'
    }
};

// Cache DOM elements for better performance
const elements = {
    leaguesContainer: document.getElementById('leagues-container'),
    matchesContainer: document.getElementById('matches-container'),
    standingsContainer: document.getElementById('standings-container'),
    matchDetailsContainer: document.getElementById('match-details-container'),
    matchDetailsSection: document.getElementById('match-details-section'),
    themeToggle: document.getElementById('theme-toggle'),
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('search-btn'),
    backBtn: document.getElementById('back-btn'),
    fetchLiveBtn: document.getElementById('fetch-live'),
    loadStandingsBtn: document.getElementById('load-standings'),
    statusMessage: document.getElementById('status-message'),
    lastUpdated: document.getElementById('last-updated')
};

// =============================================
// APPLICATION INITIALIZATION
// =============================================

// Initialize app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initApp);

/**
 * Main initialization function
 */
function initApp() {
    loadSampleData(); // Start with sample data
    setupEventListeners();
    checkDarkModePreference();
    updateStatus('Ready with sample data. Click "Fetch Live Data" to try the API.', 'success');
}

// =============================================
// EVENT LISTENERS (3 DISTINCT TYPES)
// =============================================

/**
 * Sets up all event listeners for user interactions
 */
function setupEventListeners() {
    // 1. CLICK EVENT: Theme toggle
    elements.themeToggle.addEventListener('click', toggleDarkMode);
    
    // 2. INPUT EVENT: Real-time search
    elements.searchInput.addEventListener('input', handleSearch);
    
    // 3. CLICK EVENT: Search button
    elements.searchBtn.addEventListener('click', handleSearch);
    
    // 4. CLICK EVENT: Back button
    elements.backBtn.addEventListener('click', showMainView);
    
    // 5. CLICK EVENT: Fetch live data
    elements.fetchLiveBtn.addEventListener('click', fetchLiveData);
    
    // 6. CLICK EVENT: Load standings
    elements.loadStandingsBtn.addEventListener('click', loadStandings);
    
    // 7. KEYDOWN EVENT: Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

// =============================================
// CORE MVP FUNCTIONS
// =============================================

/**
 * Fetches live data from API-Football API
 */
async function fetchLiveData() {
    updateStatus('fetching live data');


    try{
        const response = await fetch('[GET] https://api-football-standings.azharimm.site/leagues');

        if(!response.ok) throw new Error (`fetching data error:${response.status}`);

        const data = await response.json();


    }catch (error) {
        console.error('Error:', error);
        updateStatus(`could not fetch live data: ${error.message}. using sample data.`)
    }
}

/**
 * Loads standings for selected league
 */
async function loadStandings() {
    const leagueId = document.getElementById('standings-league-select').value;
    const season = document.getElementById('standings-season-select').value;
    
    updateStatus('Loading standings...', 'loading');
    
    // Use sample standings if no API key or if preferred
    if (API_CONFIG.key === 'YOUR_API_KEY_HERE' || !state.useLiveData) {
        renderStandings(getSampleStandings());
        updateStatus('Displaying sample standings. Add your API key for live data.', 'success');
        return;
    }
    
    try {
        const response = await fetch(
            `https://api-football-standings.azharimm.site/leagues/eng.1/standings?season=2020&sort=asc`,
    
        );
        
        if (!response.ok) throw new Error(`Standings API error: ${response.status}`);
        
        const data = await response.json();
        renderStandings(data.response[0]);
        updateStatus('Standings loaded successfully!', 'success');
        
    } catch (error) {
        console.error('Standings Error:', error);
        renderStandings(getSampleStandings());
        updateStatus('Using sample standings. API unavailable.', 'error');
    }
}

/**
 * Processes API data into app-friendly format
 */
function processAPIData(apiMatches) {
    // Use array map method to transform API data
    return apiMatches.map(match => ({
        id: match.fixture.id,
        leagueId: match.league.id,
        leagueName: match.league.name,
        homeTeam: match.teams.home.name,
        awayTeam: match.teams.away.name,
        homeScore: match.goals.home,
        awayScore: match.goals.away,
        status: match.fixture.status.short,
        minute: match.fixture.status.elapsed,
        date: match.fixture.date.split('T')[0],
        time: match.fixture.date.split('T')[1].substring(0, 5),
        events: match.events || []
    }));
}

// =============================================
// SAMPLE DATA (FALLBACK)
// =============================================

/**
 * Loads sample data when API is unavailable
 */
function loadSampleData() {
    state.leagues = [
        { id: 39, name: 'Premier League', country: 'England', logo: '🏴' },
        { id: 140, name: 'La Liga', country: 'Spain', logo: '🇪🇸' },
        { id: 78, name: 'Bundesliga', country: 'Germany', logo: '🇩🇪' },
        { id: 135, name: 'Serie A', country: 'Italy', logo: '🇮🇹' },
        { id: 61, name: 'Ligue 1', country: 'France', logo: '🇫🇷' }
    ];
    
    state.matches = [
        {
            id: 1,
            leagueId: 39,
            leagueName: 'Premier League',
            homeTeam: 'Arsenal',
            awayTeam: 'Chelsea',
            homeScore: 2,
            awayScore: 1,
            status: 'FT',
            date: '2024-09-25',
            time: '15:00',
            events: [
                { minute: 23, type: 'goal', team: 'home', player: 'Saka' },
                { minute: 45, type: 'goal', team: 'away', player: 'Sterling' },
                { minute: 67, type: 'goal', team: 'home', player: 'Odegaard' }
            ]
        },
        {
            id: 2,
            leagueId: 39,
            leagueName: 'Premier League',
            homeTeam: 'Manchester United',
            awayTeam: 'Liverpool',
            homeScore: 0,
            awayScore: 0,
            status: 'LIVE',
            minute: 65,
            events: [
                { minute: 34, type: 'yellow-card', team: 'home', player: 'McTominay' }
            ]
        }
    ];
    
    state.filteredMatches = [...state.matches];
    renderLeagues();
    renderMatches();
}

/**
 * Generates sample standings data
 */
function getSampleStandings() {
    return {
        league: { name: 'Premier League' },
        standings: [[
            { rank: 1, team: { name: 'Arsenal' }, points: 68, all: { played: 28, win: 21, draw: 5, lose: 2, goals: { for: 67, against: 19 } } },
            { rank: 2, team: { name: 'Manchester City' }, points: 64, all: { played: 28, win: 20, draw: 4, lose: 4, goals: { for: 70, against: 24 } } },
            { rank: 3, team: { name: 'Liverpool' }, points: 61, all: { played: 28, win: 19, draw: 4, lose: 5, goals: { for: 65, against: 28 } } }
        ]]
    };
}

// =============================================
// RENDERING FUNCTIONS
// =============================================

/**
 * Renders leagues to the UI
 */
function renderLeagues() {
    elements.leaguesContainer.innerHTML = '';
    
    // Use array forEach method to iterate through leagues
    state.leagues.forEach(league => {
        const leagueCard = document.createElement('div');
        leagueCard.className = 'card';
        leagueCard.innerHTML = `
            <h3>${league.logo} ${league.name}</h3>
            <p>Country: ${league.country}</p>
        `;
        elements.leaguesContainer.appendChild(leagueCard);
    });
}

/**
 * Renders matches to the UI
 */
function renderMatches() {
    elements.matchesContainer.innerHTML = '';
    
    if (state.filteredMatches.length === 0) {
        elements.matchesContainer.innerHTML = '<div class="card"><p>No matches found</p></div>';
        return;
    }
    
    // Use array forEach method to iterate through matches
    state.filteredMatches.forEach(match => {
        const matchCard = document.createElement('div');
        matchCard.className = 'card';
        
        const scoreDisplay = match.status === 'NS' ? 'VS' : `${match.homeScore || 0} - ${match.awayScore || 0}`;
        const statusDisplay = match.status === 'LIVE' ? 
            `<span class="match-status live">LIVE ${match.minute}'</span>` : 
            `<span class="match-status">${match.status}</span>`;
        
        matchCard.innerHTML = `
            <h3>${match.leagueName}</h3>
            <div class="match-info">
                <div class="team">
                    <div class="team-logo">⚽</div>
                    <span>${match.homeTeam}</span>
                </div>
                <div class="score">${scoreDisplay}</div>
                <div class="team">
                    <div class="team-logo">⚽</div>
                    <span>${match.awayTeam}</span>
                </div>
            </div>
            ${statusDisplay}
            <button class="btn" onclick="showMatchDetails(${match.id})">View Details</button>
        `;
        
        elements.matchesContainer.appendChild(matchCard);
    });
}

/**
 * Renders standings table
 */
function renderStandings(standingsData) {
    if (!standingsData) {
        elements.standingsContainer.innerHTML = '<div class="card"><p>No standings data available</p></div>';
        return;
    }
    
    const league = standingsData.league;
    const standing = standingsData.standings[0];
    
    let html = `
        <div class="standings-table">
            <div class="standings-row standings-header">
                <div>#</div>
                <div>Team</div>
                <div>MP</div>
                <div>W</div>
                <div>D</div>
                <div>L</div>
                <div>GF</div>
                <div>GA</div>
                <div>Pts</div>
            </div>
    `;
    
    standing.forEach(team => {
        html += `
            <div class="standings-row">
                <div>${team.rank}</div>
                <div>${team.team.name}</div>
                <div>${team.all.played}</div>
                <div>${team.all.win}</div>
                <div>${team.all.draw}</div>
                <div>${team.all.lose}</div>
                <div>${team.all.goals.for}</div>
                <div>${team.all.goals.against}</div>
                <div><strong>${team.points}</strong></div>
            </div>
        `;
    });
    
    html += '</div>';
    elements.standingsContainer.innerHTML = html;
}

// =============================================
// UI HELPER FUNCTIONS
// =============================================

function showMatchDetails(matchId) {
    const match = state.matches.find(m => m.id === matchId);
    if (!match) return;
    
    state.selectedMatch = match;
    state.currentView = 'details';
    
    let detailsHTML = `
        <div class="card">
            <h2>${match.homeTeam} vs ${match.awayTeam}</h2>
            <div class="match-info">
                <div class="team">
                    <h3>${match.homeTeam}</h3>
                </div>
                <div class="score">${match.homeScore} - ${match.awayScore}</div>
                <div class="team">
                    <h3>${match.awayTeam}</h3>
                </div>
            </div>
            <p>Status: ${match.status} ${match.minute || ''}</p>
            <p>Date: ${match.date} ${match.time}</p>
    `;
    
    if (match.events.length > 0) {
        detailsHTML += `<h3>Match Events</h3>`;
        match.events.forEach(event => {
            detailsHTML += `<p>${event.minute}: ${event.player} (${event.type})</p>`;
        });
    }
    
    detailsHTML += `</div>`;
    elements.matchDetailsContainer.innerHTML = detailsHTML;
    
    // Show details view
    document.querySelectorAll('main > section').forEach(section => {
        section.classList.add('hidden');
    });
    elements.matchDetailsSection.classList.remove('hidden');
}

function showMainView() {
    document.querySelectorAll('main > section').forEach(section => {
        section.classList.remove('hidden');
    });
    elements.matchDetailsSection.classList.add('hidden');
    state.currentView = 'matches';
}

function handleSearch() {
    const term = elements.searchInput.value.toLowerCase();
    state.filteredMatches = state.matches.filter(match => 
        match.homeTeam.toLowerCase().includes(term) || 
        match.awayTeam.toLowerCase().includes(term) ||
        match.leagueName.toLowerCase().includes(term)
    );
    renderMatches();
}

function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    document.body.classList.toggle('dark-mode', state.darkMode);
    localStorage.setItem('darkMode', state.darkMode);
}

function checkDarkModePreference() {
    const saved = localStorage.getItem('darkMode') === 'true';
    state.darkMode = saved;
    document.body.classList.toggle('dark-mode', saved);
}

function updateStatus(message, type) {
    elements.statusMessage.textContent = message;
    elements.statusMessage.className = type;
}

function handleKeyboardShortcuts(e) {
    if (e.key === 'Escape' && state.currentView === 'details') {
        showMainView();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        elements.searchInput.focus();
    }
}

// Make functions globally available for HTML onclick attributes
window.showMatchDetails = showMatchDetails;