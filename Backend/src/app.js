import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import routes from "./routes/routes.js";

const app = express();

app.use(bodyParser.json({ limit: "10mb" }));
app.use(cors());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.use(routes);

export default app;