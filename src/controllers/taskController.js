// controllers/taskController.js
const db = require('../database');

const taskController = {
    // 1. Render the UI
    getOrchestrator: (req, res) => {
        const query = 'SELECT * FROM tasks ORDER BY created_at DESC';
        db.query(query, (err, results) => {
            if (err) return res.status(500).send("Database Error");
            res.render('orchestrator', { tasks: results });
        });
    },

    // 2. Handle the HTML Form Submission
    submitTask: (req, res) => {
        const { task_name, carbon_intensity_limit } = req.body;
        
        // Failsafe in case the form submission was blank
        if (!task_name || !carbon_intensity_limit) {
            return res.status(400).send("Task name and carbon limit are required.");
        }

        const query = 'INSERT INTO tasks (task_name, status, carbon_intensity_limit) VALUES (?, "PENDING", ?)';
        
        db.query(query, [task_name, carbon_intensity_limit], (err, results) => {
            if (err) {
                console.error('Error inserting data:', err);
                return res.status(500).json({ error: 'Failed to create task' });
            }
            // Instantly refresh the page to show the new task
            res.redirect('/orchestrator');
        });
    },

    // 3. Raw API endpoints (for your charts and external access)
    getAllTasksAPI: (req, res) => {
        const query = 'SELECT * FROM tasks';
        db.query(query, (err, results) => {
            if (err) return res.status(500).json({ error: 'Failed to fetch tasks' });
            res.status(200).json(results);
        });
    },

    getMetrics: (req, res) => {
        const query = `
            SELECT status, carbon_intensity_limit, COUNT(id) as task_count 
            FROM tasks 
            GROUP BY status, carbon_intensity_limit
            ORDER BY carbon_intensity_limit ASC
        `;
        db.query(query, (err, results) => {
            if (err) return res.status(500).json({ error: 'Database query failed' });
            res.json(results);
        });
    }
};

module.exports = taskController;