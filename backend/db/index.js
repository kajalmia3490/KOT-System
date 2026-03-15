const sql = require("mssql");
require("dotenv").config();

const pool = new sql.ConnectionPool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  options: {
    encrypt: false, // disable encryption
    trustServerCertificate: true, // self-signed
  },
});

const connectDB = async () => {
  try {
    await pool.connect();
    console.log("MSSQL Connected");
  } catch (err) {
    console.error("DB Connection Error:", err);
  }
};

module.exports = { sql, pool, connectDB };
