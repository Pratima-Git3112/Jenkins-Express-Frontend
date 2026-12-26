const express = require("express");

const app = express();
const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Express Frontend is Running!");
});

app.get("/health", (req, res) => {
    res.json({
        service: "Express Frontend",
        status: "healthy"
    });
});

app.get("/api/backend-status", async (req, res) => {
    try {
        const response = await fetch("http://localhost:5000/health");
        const data = await response.json();

        res.json({
            frontend: "Running",
            backend: data
        });
    } catch (error) {
        res.status(500).json({
            frontend: "Running",
            backend: "Connection Failed"
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on port ${PORT}`);
});
