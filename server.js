const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json({ limit: "20mb" }));

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

app.post("/receive", (req, res) => {
  const data = req.body;
  console.log("Received:", data.type, "at", new Date().toISOString());

  fs.appendFileSync(
    path.join(dataDir, "events.log"),
    JSON.stringify({
      ...data,
      receivedAt: new Date().toISOString()
    }) + "\n"
  );

  if (data.type === "snapshot" && data.image) {
    const base64 = data.image.replace(/^data:image\/jpeg;base64,/, "");
    const filename = `snapshot_${Date.now()}.jpg`;
    fs.writeFileSync(path.join(dataDir, filename), base64, "base64");
    console.log("Saved", filename);
  }

  res.json({ status: "ok" });
});

app.get("/events", (req, res) => {
  const logFile = path.join(dataDir, "events.log");
  if (!fs.existsSync(logFile)) {
    return res.json([]);
  }
  const lines = fs.readFileSync(logFile, "utf-8").trim().split("\n");
  const items = lines.map(line => {
    try {
      return JSON.parse(line);
    } catch (e) {
      return null;
    }
  }).filter(Boolean);
  res.json(items);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
