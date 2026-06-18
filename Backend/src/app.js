import express from "express";
import bodyParser from "body-parser";
import cors from "cors";

import recordsRouter from "./routes/records.routes.js";
import askRouter from "./routes/ask.routes.js";

import uploadRouter from "./routes/upload.routes.js";

const app = express();

app.use(bodyParser.json({ limit: "10mb" }));
app.use(cors());

// Mount Specific Route Domains
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});


app.use("/upload", uploadRouter);
app.use("/records", recordsRouter);
app.use("/ask", askRouter);

// Health check


export default app;