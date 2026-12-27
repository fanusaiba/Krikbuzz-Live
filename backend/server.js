
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Krikbuzz Live API",
    status: "Running",
    version: "2.1"
  });
});

// ==========================================
// DATABASE HEALTH CHECK
// ==========================================

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      status: "success",
      message: "Krikbuzz API is running",
      database: "connected",
      time: result.rows[0].now
    });
  } catch (error) {
    console.error("Health API error:", error.message);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET ALL SERIES
// ==========================================

app.get("/api/series", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id,
        s.name,
        s.format,
        s.season,
        s.start_date,
        s.end_date,
        COUNT(DISTINCT m.id)::int AS total_matches
      FROM cricket_series s
      LEFT JOIN matches m ON s.id = m.series_id
      GROUP BY s.id
      ORDER BY s.id ASC
    `);

    res.json({
      status: "success",
      count: result.rows.length,
      series: result.rows
    });
  } catch (error) {
    console.error("Series API error:", error);
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET TEAMS BY SERIES
// ==========================================

app.get("/api/series/:id/teams", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT DISTINCT
        t.id,
        t.name,
        t.short_name,
        t.country
      FROM teams t
      JOIN matches m
        ON t.id = m.team1_id OR t.id = m.team2_id
      WHERE m.series_id = $1
      ORDER BY t.name ASC
    `, [id]);

    res.json({
      status: "success",
      count: result.rows.length,
      teams: result.rows
    });
  } catch (error) {
    console.error("Series teams API error:", error);
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET MATCHES BY SERIES
// ==========================================

app.get("/api/series/:id/matches", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid series ID"
      });
    }

    const result = await pool.query(`
      SELECT
        m.id,
        m.match_type,
        m.match_status,
        m.venue,
        m.city,
        m.start_time,
        t1.name AS team1_name,
        t2.name AS team2_name
      FROM matches m
      JOIN teams t1 ON m.team1_id = t1.id
      JOIN teams t2 ON m.team2_id = t2.id
      WHERE m.series_id = $1
      ORDER BY m.start_time ASC NULLS LAST, m.id ASC
    `, [id]);

    res.json({
      status: "success",
      series_id: id,
      count: result.rows.length,
      matches: result.rows
    });
  } catch (error) {
    console.error("Series matches API error:", error);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET ALL MATCHES
// Supports date and series filtering
// ==========================================

app.get("/api/matches", async (req, res) => {
  try {
    const { date, series_id } = req.query;

    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        status: "error",
        message: "Date must use YYYY-MM-DD format"
      });
    }

    if (
      series_id &&
      (!Number.isInteger(Number(series_id)) ||
        Number(series_id) <= 0)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid series ID"
      });
    }

    const result = await pool.query(`
      SELECT
        m.id,
        m.team1_id,
        m.team2_id,
        m.match_type,
        m.match_status,
        m.venue,
        m.city,
        m.start_time,
        m.series_id,
        t1.name AS team1_name,
        t1.short_name AS team1_short_name,
        t2.name AS team2_name,
        t2.short_name AS team2_short_name,
        s.name AS series_name
      FROM matches m
      JOIN teams t1 ON m.team1_id = t1.id
      JOIN teams t2 ON m.team2_id = t2.id
      LEFT JOIN cricket_series s ON m.series_id = s.id
      WHERE
        ($1::date IS NULL OR m.start_time::date = $1::date)
        AND
        ($2::integer IS NULL OR m.series_id = $2)
      ORDER BY m.start_time ASC NULLS LAST, m.id ASC
    `, [
      date || null,
      series_id ? Number(series_id) : null
    ]);

    res.json({
      status: "success",
      count: result.rows.length,
      matches: result.rows
    });
  } catch (error) {
    console.error("Matches API error:", error);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET INDIVIDUAL MATCH DETAILS
// ==========================================

app.get("/api/matches/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid match ID"
      });
    }

    const result = await pool.query(`
      SELECT
        m.id AS match_id,
        m.match_type,
        m.match_status,
        m.venue,
        m.city,
        m.start_time,
        m.series_id,
        t1.name AS team1,
        t2.name AS team2,
        s.name AS series_name
      FROM matches m
      JOIN teams t1 ON m.team1_id = t1.id
      JOIN teams t2 ON m.team2_id = t2.id
      LEFT JOIN cricket_series s ON m.series_id = s.id
      WHERE m.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Match not found"
      });
    }

    res.json({
      status: "success",
      match: result.rows[0]
    });
  } catch (error) {
    console.error("Match details API error:", error);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET LIVE SCORE BY MATCH ID
// ==========================================

app.get("/api/matches/:id/score", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid match ID"
      });
    }

    const result = await pool.query(`
      SELECT
        i.id AS innings_id,
        t.name AS batting_team,
        i.runs,
        i.wickets,
        i.overs
      FROM innings i
      JOIN teams t ON i.batting_team_id = t.id
      WHERE i.match_id = $1
      ORDER BY i.id ASC
    `, [id]);

    res.json({
      status: "success",
      count: result.rows.length,
      scores: result.rows
    });
  } catch (error) {
    console.error("Score API error:", error);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// GET BALL-BY-BALL COMMENTARY
// ==========================================

app.get("/api/matches/:id/balls", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid match ID"
      });
    }

    const result = await pool.query(`
      SELECT
        b.over_number,
        b.ball_number,
        p1.name AS batter,
        p2.name AS bowler,
        b.runs_scored,
        b.extras,
        b.is_wicket
      FROM ball_by_ball b
      LEFT JOIN players p1 ON b.batter_id = p1.id
      LEFT JOIN players p2 ON b.bowler_id = p2.id
      JOIN innings i ON b.innings_id = i.id
      WHERE i.match_id = $1
      ORDER BY b.over_number ASC, b.ball_number ASC
    `, [id]);

    res.json({
      status: "success",
      count: result.rows.length,
      balls: result.rows
    });
  } catch (error) {
    console.error("Ball commentary API error:", error);

    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ==========================================
// START SERVER - KEEP THIS AT THE BOTTOM
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("Krikbuzz Live API is running!");
  console.log(`Server: http://localhost:${PORT}`);
  console.log("----------------------------------");
});
