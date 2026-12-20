const mongoose = require("mongoose");

const URI = process.env.MONGO_URI;

const initialize_db = async () => {
  await mongoose
    .connect(URI)
    .then(() => {
      console.log("Successfully connected to db.");
    })
    .catch((error) => {
      console.log(error);
    });
};

module.exports = { initialize_db };
