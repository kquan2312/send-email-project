require("dotenv").config();

const express = require("express");
const mailRoutes = require("./routes/mail.routes");
const googleAuthRoutes = require("./routes/google-auth.routes");

const app = express();

app.use(express.json());

app.use("/", googleAuthRoutes);
app.use("/api", mailRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});