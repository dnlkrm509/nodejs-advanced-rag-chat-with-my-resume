const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());

// Serve your frontend files
app.use(express.static(path.join(__dirname, "dist")));

// ----------------------------------
// CHAT API
// ----------------------------------

app.post("/api/chat", async (req, res) => {
    try {
        const { message, thread_id } = req.body;

        const response = await fetch(
            "http://127.0.0.1:8000/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message,
                    thread_id
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        res.json(data);

    } catch (error) {
        console.error("Python API error:", error);

        res.status(500).json({
            error: "AI service unavailable"
        });
    }
});

// ----------------------------------
// CLEAR CHAT
// ----------------------------------

app.post("/api/clear-chat", async (req, res) => {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/clear-chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Unable to clear chat"
        });
    }
});

// ----------------------------------
// START SERVER
// ----------------------------------

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Node server running at http://localhost:${PORT}`);
});
