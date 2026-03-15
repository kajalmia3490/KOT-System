const express = require("express");
const cors = require("cors");
const { connectDB } = require("./db");
const dataRoutes = require("./routes/data");

require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MSSQL
connectDB();

// Routes
app.use("/api", dataRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
