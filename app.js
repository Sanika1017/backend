// app.js
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection (logs on server start)
pool.getConnection()
  .then(() => console.log("MySQL connected successfully"))
  .catch(err => console.error("MySQL connection error:", err));

// Test route
app.get('/', (req, res) => {
  res.send('Server is running...');
});

// Create a new project
app.post('/api/projects', async (req, res) => {
  const { name, colorTheme, pages, componentsByPage, designsByPage } = req.body;

  try {
    const [result] = await pool.query(
      `INSERT INTO projects (name, color_theme, pages, components_by_page, designs_by_page)
       VALUES (?, ?, ?, ?, ?)`,
      [
        name || "Untitled Project",
        JSON.stringify(colorTheme || {}),
        JSON.stringify(pages || []),
        JSON.stringify(componentsByPage || {}),
        JSON.stringify(designsByPage || {})
      ]
    );

    res.status(201).json({ id: result.insertId, message: "Project created successfully" });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: "Failed to create project" });
  }
});

// Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, created_at, updated_at 
       FROM projects 
       ORDER BY updated_at DESC`
    );

    const projects = rows.map(row => ({
      ...row,
      colorTheme: JSON.parse(row.color_theme || '{}'),
      pages: JSON.parse(row.pages || '[]'),
      componentsByPage: JSON.parse(row.components_by_page || '{}'),
      designsByPage: JSON.parse(row.designs_by_page || '{}')
    }));

    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// Get single project by id
app.get('/api/projects/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM projects WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = {
      ...rows[0],
      colorTheme: JSON.parse(rows[0].color_theme || '{}'),
      pages: JSON.parse(rows[0].pages || '[]'),
      componentsByPage: JSON.parse(rows[0].components_by_page || '{}'),
      designsByPage: JSON.parse(rows[0].designs_by_page || '{}')
    };

    res.json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    res.status(500).json({ error: "Failed to fetch project" });
  }
});

// Update existing project
app.put('/api/projects/:id', async (req, res) => {
  const { name, colorTheme, pages, componentsByPage, designsByPage } = req.body;

  try {
    await pool.query(
      `UPDATE projects 
       SET name = ?, color_theme = ?, pages = ?, components_by_page = ?, designs_by_page = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        name || "Untitled Project",
        JSON.stringify(colorTheme || {}),
        JSON.stringify(pages || []),
        JSON.stringify(componentsByPage || {}),
        JSON.stringify(designsByPage || {}),
        req.params.id
      ]
    );

    res.json({ message: "Project updated successfully" });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Failed to update project" });
  }
});

// Export the app so server.js can use it
module.exports = app;