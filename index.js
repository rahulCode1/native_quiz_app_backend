require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const { initialize_db } = require("./db/db.connect");
const HttpError = require("./utils/http_error");
const examRoutes = require("./routes/exam_routes.js");
const questionRoutes = require("./routes/question_route.js");
const subjectRoute = require("./routes/subject_routes.js");
const userRoutes = require("./routes/user_routes.js");

initialize_db();

app.use(express.json());
app.use(cors());

app.use("/api/exam", examRoutes);
app.use("/api/question", questionRoutes);
app.use("/api/subject", subjectRoute);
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
