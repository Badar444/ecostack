// require('dotenv').config();
// const express = require('express');
// const mysql = require('mysql2');

// const app = express();
// // This allows Express to understand JSON data
// app.use(express.json());
// app.use(express.static('public'));
// const PORT = 3000;
// // Tell Express to use EJS
// app.set('view engine', 'ejs');

// // KEEP your API routes (app.post('/tasks') and app.get('/tasks')) exactly as they are!

// // CHANGE your home route to render the new dashboard view
// app.get('/', (req, res) => {
//     res.render('dashboard'); // This automatically looks for views/dashboard.ejs
// });

// // Create a placeholder route for the Orchestrator page we will build next
// app.get('/orchestrator', (req, res) => {
//     const query = 'SELECT * FROM tasks';

//     db.query(query, (err, results) => {
//         if (err) {
//             console.error('Error fetching tasks:', err);
//             return res.status(500).send('Database error');
//         }

//         res.render('orchestrator', { tasks: results }); // ✅ FIX
//     });
// });

// // --- VIEW ROUTES ---
// app.get('/analytics', (req, res) => {
//     res.render('analytics'); // Ensure you have analytics.ejs in your /views folder
// });

// app.get('/grid', (req, res) => {
//     res.render('grid');      // Ensure you have grid.ejs in your /views folder
// });

// // --- API ROUTE FOR ANALYTICS ---
// // This grabs tasks grouped by their carbon limit and status to prove your system's efficiency
// app.get('/api/metrics', (req, res) => {
//     const query = `
//         SELECT status, carbon_intensity_limit, COUNT(id) as task_count 
//         FROM tasks 
//         GROUP BY status, carbon_intensity_limit
//         ORDER BY carbon_intensity_limit ASC
//     `;
    
//     db.query(query, (err, results) => {
//         if (err) {
//             console.error("Database error:", err);
//             return res.status(500).json({ error: 'Database query failed' });
//         }
//         res.json(results);
//     });
// });


// // 1. Create the Database Connection Pool
// const db = mysql.createPool({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME
// });

// // Test the connection
// db.getConnection((err, connection) => {
//     if (err) {
//         console.error('Database connection failed: ' + err.stack);
//         return;
//     }
//     console.log('Connected to MySQL Database successfully!');
//     connection.release();
// });

// // 2. The Route to CREATE a new task (POST)
// app.post('/tasks', (req, res) => {
//     const { task_name, carbon_intensity_limit } = req.body;
    
//     const query = 'INSERT INTO tasks (task_name, carbon_intensity_limit) VALUES (?, ?)';
    
//     db.query(query, [task_name, carbon_intensity_limit], (err, results) => {
//         if (err) {
//             console.error('Error inserting data:', err);
//             return res.status(500).json({ error: 'Failed to create task' });
//         }
//         res.status(201).json({ 
//             message: 'Task created successfully!', 
//             taskId: results.insertId 
//         });
//     });
// });

// // 3. The Route to READ all tasks (GET)
// app.get('/tasks', (req, res) => {
//     const query = 'SELECT * FROM tasks';
    
//     db.query(query, (err, results) => {
//         if (err) {
//             console.error('Error fetching data:', err);
//             return res.status(500).json({ error: 'Failed to fetch tasks' });
//         }
//         res.status(200).json(results);
//     });
// });

// // Start the server
// app.listen(PORT, () => {
//     console.log(`Server is running on http://localhost:${PORT}`);
// });



// // // server.js
// // require('dotenv').config();
// // const express = require('express');
// // const taskController = require('./controllers/taskController');
// // require('./database'); // This initializes the DB connection
// // // require('./worker'); // Uncomment this later when you want the AI worker running!

// // const app = express();
// // const PORT = process.env.PORT || 3000;

// // // ==========================================
// // // 1. MIDDLEWARE (The Translators)
// // // ==========================================
// // app.set('view engine', 'ejs');
// // app.use(express.static('public'));
// // app.use(express.json()); // Translates JSON payloads
// // app.use(express.urlencoded({ extended: true })); // 👈 CRITICAL: Translates HTML Forms

// // // ==========================================
// // // 2. VIEW ROUTES (Frontend Pages)
// // // ==========================================
// // app.get('/', (req, res) => res.render('dashboard'));
// // app.get('/analytics', (req, res) => res.render('analytics'));
// // app.get('/grid', (req, res) => res.render('grid'));
// // app.get('/orchestrator', taskController.getOrchestrator);

// // // ==========================================
// // // 3. API ROUTES (Form Submissions & Data)
// // // ==========================================
// // // The form on orchestrator.ejs posts here
// // app.post('/tasks', taskController.submitTask);

// // // JSON endpoints
// // app.get('/api/tasks', taskController.getAllTasksAPI);
// // app.get('/api/metrics', taskController.getMetrics);

// // // ==========================================
// // // 4. START SERVER
// // // ==========================================
// // app.listen(PORT, () => {
// //     console.log(`🚀 EcoStack architecture running on http://localhost:${PORT}`);
// // });


require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');

const app = express();
const PORT = 3000;

// ==========================================
// 1. DATABASE CONNECTION (Must be at the top!)
// ==========================================
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Test the connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL Database successfully!');
    connection.release();
});

// ==========================================
// 2. MIDDLEWARE
// ==========================================
// This allows Express to understand JSON data
app.use(express.json()); // <--- Must be up here!
app.use(express.urlencoded({ extended: true })); 
// ... then your routes go down here

// Add this line right here! 👇
// This allows Express to understand data sent from standard HTML forms
app.use(express.urlencoded({ extended: true }));

// Serves static files...
app.use(express.static('public'));
// Tell Express to use EJS
app.set('view engine', 'ejs');

// ==========================================
// 3. VIEW ROUTES (Frontend Pages)
// ==========================================
// Dashboard Route
app.get('/', (req, res) => {
    res.render('dashboard'); // Automatically looks for views/dashboard.ejs
});

// Analytics Route
app.get('/analytics', (req, res) => {
    res.render('analytics'); 
});

// Grid Route
app.get('/grid', (req, res) => {
    res.render('grid');      
});

// Orchestrator Route
app.get('/orchestrator', (req, res) => {
    const query = 'SELECT * FROM tasks';

    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching tasks:', err);
            return res.status(500).send('Database error');
        }
        res.render('orchestrator', { tasks: results }); 
    });
});

// ==========================================
// 4. API ROUTES (Data Endpoints)
// ==========================================
// API Route for Analytics Metrics
app.get('/api/metrics', (req, res) => {
    const query = `
        SELECT status, carbon_intensity_limit, COUNT(id) as task_count 
        FROM tasks 
        GROUP BY status, carbon_intensity_limit
        ORDER BY carbon_intensity_limit ASC
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: 'Database query failed' });
        }
        res.json(results);
    });
});

// Route to CREATE a new task (POST)
// Route to CREATE a new task (POST)
// Route to CREATE a new task (POST)
app.post('/tasks', (req, res) => {
    const { task_name, carbon_intensity_limit } = req.body;
    
    // 👇 FIX: We explicitly set the status to 'PENDING' for all new tasks
    const query = "INSERT INTO tasks (task_name, carbon_intensity_limit, status) VALUES (?, ?, 'PENDING')";
    
    db.query(query, [task_name, carbon_intensity_limit], (err, results) => {
        if (err) {
            console.error('Error inserting data:', err);
            return res.status(500).send('Failed to create task');
        }
        
        // Redirect back to refresh the table
        res.redirect('/orchestrator');
    });
});

// Route to READ all tasks (GET API)
app.get('/tasks', (req, res) => {
    const query = 'SELECT * FROM tasks';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching data:', err);
            return res.status(500).json({ error: 'Failed to fetch tasks' });
        }
        res.status(200).json(results);
    });
});


// --- NEW AI CHAT ROUTE ---
app.post('/api/chat', async (req, res) => {
    try {
        const userQuestion = req.body.question;
        
        // Node.js knocks on the Python API's door
        const aiResponse = await fetch('http://127.0.0.1:8000/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: userQuestion })
        });
        
        // Grab the JSON answer from Python
        const data = await aiResponse.json();
        
        // Send it back to the frontend UI
        res.json({ answer: data.answer });
    } catch (error) {
        console.error("AI Communication Error:", error);
        res.status(500).json({ answer: "Sorry, the AI connection is down right now." });
    }
});

// ==========================================
// 5. START SERVER
// ==========================================
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});