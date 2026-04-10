const express = require("express");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.get("/api/classify", async (req, res) => {
  const { name } = req.query;

  if (name === undefined || name === "") {
    return res.status(400).json({
      status: "error",
      message: "Missing or empty 'name' query parameter",
    });
  }

  if (typeof name !== "string") {
    return res.status(422).json({
      status: "error",
      message: "The 'name' parameter must be a string",
    });
  }

  let genderizeData;
  try {
    const response = await fetch(
      `https://api.genderize.io/?name=${encodeURIComponent(name.trim())}`
    );

    if (!response.ok) {
      return res.status(502).json({
        status: "error",
        message: "Failed to reach the upstream Genderize API",
      });
    }

    genderizeData = await response.json();
  } catch (err) {
    return res.status(500).json({
      status: "error",
      message: "Internal server error while calling upstream API",
    });
  }

  if (!genderizeData.gender || genderizeData.count === 0) {
    return res.status(200).json({
      status: "error",
      message: "No prediction available for the provided name",
    });
  }

  // Extract and process fields
  const gender = genderizeData.gender;
  const probability = genderizeData.probability;
  const sample_size = genderizeData.count; 

  const is_confident = probability >= 0.7 && sample_size >= 100;

  const processed_at = new Date().toISOString();

  return res.status(200).json({
    status: "success",
    data: {
      name: genderizeData.name,
      gender,
      probability,
      sample_size,
      is_confident,
      processed_at,
    },
  });
});

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "HNG Stage 0 API is running" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});