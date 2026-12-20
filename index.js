require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const helmet = require("helmet");
const { initialize_db } = require("./db/db.connect");
const HttpError = require("./utils/http_error");
const examRoutes = require("./routes/exam_routes.js");
const questionRoutes = require("./routes/question_route.js");
const subjectRoute = require("./routes/subject_routes.js");
const authRoutes = require("./routes/auth_routes.js");
const userRoutes = require("./routes/user_routes.js");

initialize_db();

// Ensure separate JWT secrets.
if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
  console.error("Access and refresh secrets must be different");
  process.exit(1);
}

// Validate session expiration configuration.
const refreshDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);

if (!Number.isInteger(refreshDays) || refreshDays < 1 || refreshDays > 365) {
  console.error("REFRESH_TOKEN_TTL_DAYS must be between 1 and 365");
  process.exit(1);
}

if (process.env.JWT_REFRESH_EXPIRES_IN !== `${refreshDays}d`) {
  console.error("JWT_REFRESH_EXPIRES_IN must match REFRESH_TOKEN_TTL_DAYS");
  process.exit(1);
}

app.use(cors());
app.use(express.json());
app.use(helmet());

const needed = [
  "MONGO_URI",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "JWT_ACCESS_EXPIRES_IN",
  "JWT_REFRESH_EXPIRES_IN",
  // "TWOFACTOR_API_KEY",
  // "TWOFACTOR_TEMPLATE",
];
for (const name of needed) {
  if (!process.env[name]) {
    console.log(`Please add ${name} in .env`);
    process.exit(1);
  }
}

app.use("/api/exam", examRoutes);
app.use("/api/question", questionRoutes);
app.use("/api/subject", subjectRoute);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

app.use((req, res, next) => {
  const error = new HttpError("Route not found.", 404);
  next(error);
});

app.use((error, req, res, next) => {
  if (res.headerSent) {
    return next(error);
  }

  res.status(error.statusCode || 500).json({
    message: error.message || "Something went wrong.",
  });
});

const PORT = process.env.PORT || 80;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
