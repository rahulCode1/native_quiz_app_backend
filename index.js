require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { initialize_db } = require("./db/db.connect");
const HttpError = require("./utils/http_error");

const examRoutes = require("./routes/exam_routes");
const questionRoutes = require("./routes/question_route");
const subjectRoute = require("./routes/subject_routes");
const authRoutes = require("./routes/auth_routes");
const userRoutes = require("./routes/user_routes");

// Check environment variables
const needed = ["MONGO_URI", "JWT_SECRET", "GOOGLE_WEB_CLIENT_ID"];

for (const name of needed) {
  if (!process.env[name]) {
    console.error(`Missing environment variable: ${name}`);
    process.exit(1);
  }
}

const app = express();

// Security and request middleware
app.use(helmet());

app.use(cors());

app.use(express.json({ limit: "10kb" }));

// API routes
app.use("/api/exam", examRoutes);
app.use("/api/question", questionRoutes);
app.use("/api/subject", subjectRoute);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

// Not found route
app.use((req, res, next) => {
  next(new HttpError("Route not found.", 404));
});

// Global error handling
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  res.status(error.statusCode || 500).json({
    message: error.message || "Something went wrong.",
    ...(error.errors && { error: error.errors }),
  });
});

// Start server after database connection
const PORT = process.env.PORT || 80;

const startServer = async () => {
  try {
    await initialize_db();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
