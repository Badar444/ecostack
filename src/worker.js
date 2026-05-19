// worker.js
const db = require('./database');

console.log("🧠 AI-Powered EcoStack Worker Node Initialized...");

// Run this loop every 10 seconds
setInterval(() => {
    try {
        // 1. Ask the database for the AI's closest upcoming prediction
        const forecastQuery = `
            SELECT predicted_intensity, forecast_time 
            FROM carbon_forecasts 
            WHERE forecast_time >= NOW() 
            ORDER BY forecast_time ASC 
            LIMIT 1
        `;

        db.query(forecastQuery, (err, forecastResults) => {
            if (err) {
                console.error("[Worker] Failed to read AI forecast:", err);
                return;
            }

            // If the AI hasn't run yet or data is empty
            if (forecastResults.length === 0) {
                console.log("[Worker] ⏳ Waiting for AI agent to populate predictions...");
                return;
            }

            const currentPrediction = forecastResults[0].predicted_intensity;
            const targetTime = new Date(forecastResults[0].forecast_time).toLocaleTimeString();

            console.log(`[Worker] 🤖 AI Prediction for ${targetTime}: ${currentPrediction} gCO2/kWh`);

            // 2. Find PENDING tasks where the limit is greater than or equal to the AI's predicted carbon
            const taskQuery = `SELECT * FROM tasks WHERE status = 'PENDING' AND carbon_intensity_limit >= ?`;
            
            db.query(taskQuery, [currentPrediction], (err, tasks) => {
                if (err) {
                    console.error("[Worker] Database Error:", err);
                    return;
                }
                
                if (tasks.length === 0) return; // No tasks can run right now

                // 3. Execute the valid tasks and mark them as COMPLETED
                tasks.forEach(task => {
                    console.log(`[Worker] 🚀 EXECUTING: ${task.task_name} (Limit: ${task.carbon_intensity_limit})`);
                    
                    const updateQuery = `UPDATE tasks SET status = 'COMPLETED' WHERE id = ?`;
                    db.query(updateQuery, [task.id], (updateErr) => {
                        if (updateErr) console.error(`[Worker] Failed to update task ${task.id}`);
                    });
                });
            });
        });

    } catch (error) {
        console.error("[Worker] Critical Error:", error.message);
    }
}, 10000);