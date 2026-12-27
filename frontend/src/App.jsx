
import { useEffect, useState } from "react";
import {
  Activity,
  Trophy,
  CalendarDays,
  RefreshCw,
  ChevronRight,
  ArrowLeft,
  Radio,
  Target,
  House,
  Shield,
  CalendarCheck,
  Search,
  MapPin,
  Clock,
  Menu,
  X,
} from "lucide-react";

import api from "./services/api";

// Competition catalogue
const competitions = [
  {
    id: "ipl",
    name: "Indian Premier League",
    short: "IPL",
    type: "T20 League",
    country: "India",
    teams: [
      "Chennai Super Kings",
      "Mumbai Indians",
      "Royal Challengers Bengaluru",
      "Kolkata Knight Riders",
      "Sunrisers Hyderabad",
      "Rajasthan Royals",
      "Delhi Capitals",
      "Punjab Kings",
      "Gujarat Titans",
      "Lucknow Super Giants",
    ],
  },
  {
    id: "worldcup",
    name: "ICC Cricket World Cup",
    short: "ICC",
    type: "ODI Tournament",
    country: "International",
    teams: [
      "India",
      "Australia",
      "England",
      "New Zealand",
      "South Africa",
      "Pakistan",
      "Sri Lanka",
      "Bangladesh",
      "Afghanistan",
    ],
  },
  {
    id: "bpl",
    name: "Bangladesh Premier League",
    short: "BPL",
    type: "T20 League",
    country: "Bangladesh",
    teams: [
      "Dhaka Capitals",
      "Chattogram Challengers",
      "Fortune Barishal",
      "Rangpur Riders",
      "Sylhet Strikers",
      "Khulna Tigers",
    ],
  },
  {
    id: "psl",
    name: "Pakistan Super League",
    short: "PSL",
    type: "T20 League",
    country: "Pakistan",
    teams: [
      "Lahore Qalandars",
      "Karachi Kings",
      "Islamabad United",
      "Peshawar Zalmi",
      "Quetta Gladiators",
      "Multan Sultans",
    ],
  },
  {
    id: "hundred",
    name: "The Hundred",
    short: "100",
    type: "100-ball Competition",
    country: "England",
    teams: [
      "London Spirit",
      "Oval Invincibles",
      "Manchester Originals",
      "Northern Superchargers",
      "Trent Rockets",
      "Welsh Fire",
      "Birmingham Phoenix",
      "Southern Brave",
    ],
  },
];

// International tour examples
const tourSeries = [
  {
    name: "India tour of Sri Lanka",
    category: "International",
    format: "ODI / T20I",
    teams: "India vs Sri Lanka",
  },
  {
    name: "Australia tour of New Zealand",
    category: "International",
    format: "Test / ODI / T20I",
    teams: "Australia vs New Zealand",
  },
  {
    name: "England tour of India",
    category: "International",
    format: "Test / ODI / T20I",
    teams: "England vs India",
  },
  {
    name: "South Africa tour of Australia",
    category: "International",
    format: "International cricket",
    teams: "South Africa vs Australia",
  },
];

const teamColors = [
  "#F47721",
  "#1769AA",
  "#E5B83B",
  "#7046A5",
  "#E84155",
  "#235B9D",
  "#C12A42",
  "#D7A62A",
  "#168C77",
  "#385B99",
];

function App() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("home");
  const [selectedCompetition, setSelectedCompetition] = useState("ipl");
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [scores, setScores] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [scoreError, setScoreError] = useState("");

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/matches");
      setMatches(response.data.matches || []);
    } catch (err) {
      console.error("Match API error:", err);
      setError("Unable to load matches. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const navigate = (page) => {
    setActivePage(page);
    setSelectedMatch(null);
    setMatchDetails(null);
    setMobileMenu(false);
    setSearchTerm("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openMatch = async (matchId) => {
    setSelectedMatch(matchId);
    setMatchDetails(null);
    setScores([]);
    setDetailsError("");
    setScoreError("");
    setDetailsLoading(true);

    setActivePage("match-details");

    try {
      const response = await api.get(`/matches/${matchId}`);
      setMatchDetails(response.data.match);
    } catch (err) {
      console.error("Match details error:", err);
      setDetailsError("Unable to load match details.");
    } finally {
      setDetailsLoading(false);
    }

    try {
      const response = await api.get(`/matches/${matchId}/score`);
      setScores(response.data.scores || []);
    } catch (err) {
      console.error("Score API error:", err);
      setScoreError("Score information is not available yet.");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToMatches = () => {
    setSelectedMatch(null);
    setMatchDetails(null);
    setScores([]);
    setDetailsError("");
    setScoreError("");
    setActivePage("matches");
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const filteredMatches = matches.filter((match) => {
    const search = searchTerm.toLowerCase();

    return (
      (match.team1_name || "").toLowerCase().includes(search) ||
      (match.team2_name || "").toLowerCase().includes(search) ||
      String(match.id).includes(search)
    );
  });

  const selectedCompetitionData = competitions.find(
    (competition) => competition.id === selectedCompetition
  );

  const isLive = (match) =>
    (match.match_status || "").toLowerCase().includes("live");

  const MatchCard = ({ match }) => (
    <article
      className="match-card redesigned-match-card"
      key={match.id}
      onClick={() => openMatch(match.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMatch(match.id);
        }
      }}
    >
      <div className="match-card-top">
        <span>MATCH #{match.id}</span>
        <span className={isLive(match) ? "live-tag" : "match-status"}>
          {isLive(match) && <span className="live-dot" />}
          {match.match_status || "Scheduled"}
        </span>
      </div>

      <div className="fixture-team">
        <span className="team-avatar">
          {(match.team1_name || "T").slice(0, 2).toUpperCase()}
        </span>
        <strong>{match.team1_name}</strong>
      </div>

      <div className="fixture-team">
        <span className="team-avatar">
          {(match.team2_name || "T").slice(0, 2).toUpperCase()}
        </span>
        <strong>{match.team2_name}</strong>
      </div>

      <div className="fixture-meta">
        <span><CalendarDays size={14} /> Schedule TBC</span>
        <span>View details <ChevronRight size={15} /></span>
      </div>
    </article>
  );

  return (
    <div className="app redesigned-app">

      {/* NAVIGATION */}
      <header className="navbar redesigned-navbar">
        <button className="brand" onClick={() => navigate("home")}>
          <span className="brand-icon">K</span>
          <span>Krikbuzz <b>Live</b></span>
        </button>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <nav className={mobileMenu ? "nav-links mobile-open" : "nav-links"}>
          {[
            { id: "home", label: "Home", icon: House },
            { id: "matches", label: "Matches", icon: CalendarDays },
            { id: "series", label: "Series", icon: Trophy },
            { id: "teams", label: "Teams", icon: Shield },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={activePage === item.id ? "nav-link active" : "nav-link"}
                onClick={() => navigate(item.id)}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button className="live-button" onClick={fetchMatches}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <main className="container redesigned-container">

        {/* HOME PAGE */}
        {activePage === "home" && (
          <>
            <section className="hero redesigned-hero">
              <div className="hero-content">
                <p className="eyebrow">THE HOME OF CRICKET</p>
                <h2>
                  Every ball.
                  <br />
                  Every moment.
                </h2>
                <p className="hero-text">
                  Experience cricket like never before.
                  Live scores, fixtures, teams and tournaments.
                </p>

                <button
                  className="primary-button"
                  onClick={() => navigate("matches")}
                >
                  Explore Matches <ChevronRight size={18} />
                </button>
              </div>

              <div className="hero-icon">
                <Trophy size={105} strokeWidth={1} />
              </div>
            </section>

            <section className="welcome-strip">
              <div>
                <p className="eyebrow">YOUR CRICKET DESTINATION</p>
                <h2>Everything cricket. One destination.</h2>
              </div>
              <Activity size={30} />
            </section>

            <section className="section-heading">
              <div>
                <p className="eyebrow">LIVE & UPCOMING</p>
                <h2>Featured Matches</h2>
              </div>

              <button
                className="text-link"
                onClick={() => navigate("matches")}
              >
                View all matches <ChevronRight size={17} />
              </button>
            </section>

            {loading ? (
              <div className="empty-card">Loading matches...</div>
            ) : error ? (
              <div className="empty-card">
                {error}
                <button className="primary-button" onClick={fetchMatches}>
                  Try Again
                </button>
              </div>
            ) : matches.length > 0 ? (
              <div className="match-grid">
                {matches.slice(0, 4).map((match) => (
                  <MatchCard match={match} key={match.id} />
                ))}
              </div>
            ) : (
              <div className="empty-card">No matches available.</div>
            )}

            <section className="section-heading">
              <div>
                <p className="eyebrow">EXPLORE CRICKET</p>
                <h2>Popular Competitions</h2>
              </div>
            </section>

            <div className="competition-grid">
              {competitions.slice(0, 4).map((competition, index) => (
                <button
                  className="competition-card"
                  key={competition.id}
                  onClick={() => {
                    setSelectedCompetition(competition.id);
                    navigate("teams");
                  }}
                >
                  <span
                    className="competition-symbol"
                    style={{ background: teamColors[index] }}
                  >
                    {competition.short}
                  </span>
                  <span>
                    <strong>{competition.name}</strong>
                    <small>{competition.type}</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>

            <div className="api-note">
              <Activity size={16} />
              Connected to your Krikbuzz Live API
            </div>
          </>
        )}

        {/* MATCHES PAGE */}
        {activePage === "matches" && (
          <>
            <section className="page-banner">
              <p className="eyebrow">CRICKET FIXTURES</p>
              <h1>Match Schedule</h1>
              <p>Explore live and upcoming cricket matches.</p>
            </section>

            <div className="section-heading">
              <div>
                <p className="eyebrow">ALL FIXTURES</p>
                <h2>Match Timetable</h2>
              </div>
              <CalendarCheck size={28} />
            </div>

            <div className="search-box">
              <Search size={19} />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search teams or match number..."
              />
            </div>

            {loading ? (
              <div className="empty-card">Loading fixtures...</div>
            ) : error ? (
              <div className="empty-card">
                {error}
                <button className="primary-button" onClick={fetchMatches}>
                  Retry
                </button>
              </div>
            ) : filteredMatches.length > 0 ? (
              <>
                <div className="schedule-heading">
                  <span>FIXTURE LIST</span>
                  <span>{filteredMatches.length} matches</span>
                </div>

                <div className="match-grid">
                  {filteredMatches.map((match) => (
                    <MatchCard match={match} key={match.id} />
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-card">No matching fixtures found.</div>
            )}
          </>
        )}

        {/* SERIES PAGE */}
        {activePage === "series" && (
          <>
            <section className="page-banner">
              <p className="eyebrow">CRICKET TOURNAMENTS</p>
              <h1>Explore Series</h1>
              <p>Discover domestic leagues and international cricket tours.</p>
            </section>

            <div className="section-heading">
              <div>
                <p className="eyebrow">GLOBAL COMPETITIONS</p>
                <h2>Popular Tournaments</h2>
              </div>
              <Trophy size={28} />
            </div>

            <div className="competition-grid">
              {competitions.map((competition, index) => (
                <button
                  className="competition-card"
                  key={competition.id}
                  onClick={() => {
                    setSelectedCompetition(competition.id);
                    navigate("teams");
                  }}
                >
                  <span
                    className="competition-symbol"
                    style={{ background: teamColors[index] }}
                  >
                    {competition.short}
                  </span>

                  <span>
                    <strong>{competition.name}</strong>
                    <small>{competition.type} · {competition.country}</small>
                  </span>

                  <ChevronRight />
                </button>
              ))}
            </div>

            <div className="section-heading">
              <div>
                <p className="eyebrow">INTERNATIONAL CRICKET</p>
                <h2>International Tours</h2>
              </div>
              <Activity size={26} />
            </div>

            <div className="tour-grid">
              {tourSeries.map((series) => (
                <article className="tour-card" key={series.name}>
                  <span className="tour-label">INTERNATIONAL SERIES</span>
                  <h3>{series.name}</h3>
                  <p>{series.teams}</p>
                  <div className="tour-footer">
                    <span>{series.format}</span>
                    <span>Example series</span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* TEAMS PAGE */}
        {activePage === "teams" && (
          <>
            <section className="page-banner">
              <p className="eyebrow">MEET THE SQUADS</p>
              <h1>Cricket Teams</h1>
              <p>Select a competition to explore its participating teams.</p>
            </section>

            <div className="section-heading">
              <div>
                <p className="eyebrow">CHOOSE YOUR COMPETITION</p>
                <h2>Team Directory</h2>
              </div>
              <Shield size={28} />
            </div>

            <div className="competition-tabs">
              {competitions.map((competition) => (
                <button
                  key={competition.id}
                  className={
                    selectedCompetition === competition.id
                      ? "competition-tab selected"
                      : "competition-tab"
                  }
                  onClick={() => setSelectedCompetition(competition.id)}
                >
                  {competition.short}
                </button>
              ))}
            </div>

            {selectedCompetitionData && (
              <>
                <div className="selected-competition-heading">
                  <div>
                    <p className="eyebrow">{selectedCompetitionData.short}</p>
                    <h2>{selectedCompetitionData.name}</h2>
                    <p>{selectedCompetitionData.type}</p>
                  </div>
                  <Trophy size={36} />
                </div>

                <div className="team-grid">
                  {selectedCompetitionData.teams.map((team, index) => (
                    <article className="team-card" key={team}>
                      <span
                        className="team-logo"
                        style={{
                          background: teamColors[index % teamColors.length],
                        }}
                      >
                        {team
                          .split(" ")
                          .map((word) => word[0])
                          .join("")
                          .slice(0, 3)}
                      </span>
                      <div>
                        <strong>{team}</strong>
                        <small>{selectedCompetitionData.short} team</small>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* INDIVIDUAL MATCH DETAILS */}
        {activePage === "match-details" && (
          <section className="match-details-page">
            <button className="back-button" onClick={backToMatches}>
              <ArrowLeft size={17} /> Back to Matches
            </button>

            {detailsLoading && (
              <div className="empty-card">Loading match details...</div>
            )}

            {detailsError && (
              <div className="empty-card">
                {detailsError}
                <button
                  className="primary-button"
                  onClick={() => openMatch(selectedMatch)}
                >
                  Try Again
                </button>
              </div>
            )}

            {matchDetails && (
              <>
                <section className="page-banner">
                  <p className="eyebrow">
                    MATCH PERFORMANCE / MATCH #{matchDetails.match_id}
                  </p>
                  <h1>Match Centre</h1>
                  <p>Live match information and scorecard.</p>
                </section>

                <div className="match-detail-card">
                  <div className="match-card-top">
                    <span>Match #{matchDetails.match_id}</span>
                    <span className="match-status">
                      {matchDetails.match_status || "Scheduled"}
                    </span>
                  </div>

                  <div className="match-teams">
                    <h2>{matchDetails.team1}</h2>
                    <div className="versus">VS</div>
                    <h2>{matchDetails.team2}</h2>
                  </div>

                  <p className="match-status-text">
                    Match status: {matchDetails.match_status}
                  </p>
                </div>

                <div className="section-heading">
                  <div>
                    <p className="eyebrow">MATCH PERFORMANCE</p>
                    <h2>Scorecard</h2>
                  </div>
                  <Target size={25} />
                </div>

                {scoreError && (
                  <div className="empty-card">{scoreError}</div>
                )}

                {!scoreError && scores.length === 0 && (
                  <div className="empty-card">
                    <Radio size={30} />
                    <h3>No innings recorded yet</h3>
                    <p>
                      Score information will appear here when innings
                      data is available.
                    </p>
                  </div>
                )}

                {scores.map((score) => (
                  <div className="score-card" key={score.innings_id}>
                    <p className="eyebrow">INNINGS SCORE</p>
                    <h3>{score.batting_team}</h3>
                    <div className="score-numbers">
                      {score.runs}/{score.wickets}
                    </div>
                    <p>Overs: {score.overs}</p>
                  </div>
                ))}
              </>
            )}
          </section>
        )}

        <footer className="site-footer">
          <div className="footer-brand">Krikbuzz <span>Live</span></div>
          <p>Every ball. Every moment. Your cricket destination.</p>
          <p>© 2026 Krikbuzz Live</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
