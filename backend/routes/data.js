const express = require("express");
const router = express.Router();
const { pool, sql } = require("../db");

// GET ALL USERS
router.get("/kotUsers", async (req, res) => {
  try {
    const result = await pool.request().query("SELECT * FROM dbo.kotUsers");
    res.json(result.recordset);
  } catch (err) {
    console.error("Query Error:", err);
    res.status(500).send(err.message);
  }
});

// CREATE USER
router.post("/kotUsers", async (req, res) => {
  const { username, password, role, canEdit, canCancel } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    // check duplicate username
    const checkUser = await pool
      .request()
      .input("username", username)
      .query("SELECT * FROM dbo.kotUsers WHERE username = @username");

    if (checkUser.recordset.length > 0) {
      return res.status(400).json({ message: "Username already exists" });
    }

    await pool
      .request()
      .input("username", username)
      .input("password", password)
      .input("role", role)
      .input("canEdit", canEdit ?? true)
      .input("canCancel", canCancel ?? true).query(`
        INSERT INTO dbo.kotUsers (username, password, role, canEdit, canCancel)
        VALUES (@username, @password, @role, @canEdit, @canCancel)
      `);

    res.json({ message: "User created successfully" });
  } catch (err) {
    console.error("Insert Error:", err);
    res.status(500).send(err.message);
  }
});

// UPDATE USER (Role + Permissions)
router.put("/kotUsers/:id", async (req, res) => {
  const { id } = req.params;
  const { role, canEdit, canCancel } = req.body;

  try {
    await pool
      .request()
      .input("id", id)
      .input("role", role)
      .input("canEdit", canEdit)
      .input("canCancel", canCancel).query(`
        UPDATE dbo.kotUsers
        SET role = @role,
            canEdit = @canEdit,
            canCancel = @canCancel
        WHERE id = @id
      `);

    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).send(err.message);
  }
});

// MENU
router.get("/menu", async (req, res) => {
  try {
    const result = await pool.request().query("SELECT * FROM dbo.Menu");
    res.json(result.recordset);
  } catch (err) {
    console.error("Query Error:", err);
    res.status(500).send(err.message);
  }
});

// PLACE KOT ORDER
// PLACE KOT ORDER
router.post("/kotOrder", async (req, res) => {
  const { table, items, waiter } = req.body;

  if (!table || !items || items.length === 0) {
    return res.status(400).json({ message: "Table and items are required" });
  }

  try {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const datePrefix = `${yyyy}${mm}${dd}`;

    // Last KotNo
    const lastKotResult = await pool.request().query(
      `SELECT TOP 1 kotno FROM dbo.sales WHERE kotno LIKE '${datePrefix}%' ORDER BY kotno DESC`
    );

    let lastDailyNumber = 0;
    if (lastKotResult.recordset.length > 0) {
      lastDailyNumber =
        parseInt(lastKotResult.recordset[0].kotno.slice(8)) || 0;
    }

    const newKotNo = `${datePrefix}${String(lastDailyNumber + 1).padStart(4, "0")}`;

    // Last KotMain for table
    const lastMainResult = await pool
      .request()
      .input("tableno", sql.VarChar(50), table)
      .query(
        `SELECT TOP 1 KotMain FROM dbo.sales WHERE tableno=@tableno ORDER BY KotMain DESC`
      );

    let lastMainNumber = 0;
    if (lastMainResult.recordset.length > 0) {
      const parts = lastMainResult.recordset[0].KotMain.split("-");
      lastMainNumber = parseInt(parts[1]) || 0;
    }

    const nowStr = today.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });

    for (const item of items) {

      // 🔐 SAFE NUMERIC CONVERSION
      const qty = parseFloat(item.qty);
      const price = parseFloat(item.price);
      const roomNo = parseInt(item.roomNo);
      const person = parseInt(item.person);

      if (!Number.isFinite(qty)) throw new Error("Invalid quantity");
      if (!Number.isFinite(price)) throw new Error("Invalid price");

      const newMainNo = `${newKotNo}-${String(
        lastMainNumber + 1
      ).padStart(3, "0")}`;

      lastMainNumber++;

      await pool
        .request()
        .input("itemcode", sql.VarChar(50), String(item.id))
        .input("kotno", sql.NVarChar(30), newKotNo)
        .input("itemname", sql.VarChar(50), String(item.name))
        .input("quentity", sql.Float, qty)
        .input("unitprice", sql.Float, price)
        .input("totalprice", sql.Float, qty * price)
        .input("date", sql.DateTime, new Date())
        .input("tableno", sql.VarChar(50), String(table))
        .input("roomno", sql.Int, Number.isFinite(roomNo) ? roomNo : 0)
        .input("waiterno", sql.VarChar(50), waiter || "Waiter")
        .input("time", sql.VarChar(50), nowStr)
        .input("cancel", sql.Char(1), "N")
        .input("paid", sql.Char(1), "N")
        .input("Closer", sql.Char(1), "N")
        .input("staffno", sql.Int, 3)
        .input("billprint", sql.Char(1), "N")
        .input("entrytime", sql.VarChar(50), nowStr)
        .input("itementryuser", sql.VarChar(50), waiter || "")
        .input("printuser", sql.VarChar(50), waiter || "KOT User")
        .input("KotMain", sql.NVarChar(50), newMainNo)
        .input("person", sql.Int, Number.isFinite(person) ? person : 1)
        .input("foodtype", sql.VarChar(50), item.foodtype || "")
        .input("kitchen", sql.VarChar(50), item.kitchen || "")
        .input("discount", sql.Decimal(18, 2), 0)
        .input("disAmt", sql.Decimal(18, 2), 0)
        .input("Flug", sql.SmallInt, 0)
        .input("Course", sql.VarChar(50), "")
        .input("Fire", sql.SmallInt, 0)
        .input("Remarks", sql.Text, item.remarks || "")
        .input("outlet", sql.NVarChar(50), item.pos || "")
        .input("paymode", sql.VarChar(50), "Cash")
        .input("Service", sql.Float, 0)
        .input("VAT", sql.Float, 0)
        .input("SD", sql.Float, 0)
        .input("SerP", sql.Float, 0)
        .input("SdP", sql.Float, 0)
        .input("VatP", sql.Float, 0)
        .input("TimeOrder", sql.Time, null)
        .input("TimeKotPrint", sql.Time, null)
        .input("TimeEdit", sql.Time, null)
        .input("TimeBillPrint", sql.Time, null)
        .input("TimeServed", sql.Time, null)
        .input("TimeSettle", sql.Time, null)
        .input("Served", sql.Char(1), "N")
        .input("ServedBy", sql.VarChar(50), waiter || "")
        .input("CancelBy", sql.VarChar(50), "")
        .query(`
          INSERT INTO sales (
            itemcode, kotno, itemname, quentity, unitprice, totalprice, date, tableno,
            roomno, waiterno, time, cancel, paid, Closer, staffno, billprint, entrytime,
            itementryuser, printuser, KotMain, person, foodtype, kitchen, discount, disAmt,
            Flug, Course, Fire, Remarks, outlet, paymode, Service, VAT, SD, SerP, SdP, VatP,
            TimeOrder, TimeKotPrint, TimeEdit, TimeBillPrint, TimeServed, TimeSettle, Served,
            ServedBy, CancelBy
          )
          VALUES (
            @itemcode, @kotno, @itemname, @quentity, @unitprice, @totalprice, @date, @tableno,
            @roomno, @waiterno, @time, @cancel, @paid, @Closer, @staffno, @billprint, @entrytime,
            @itementryuser, @printuser, @KotMain, @person, @foodtype, @kitchen, @discount, @disAmt,
            @Flug, @Course, @Fire, @Remarks, @outlet, @paymode, @Service, @VAT, @SD, @SerP, @SdP, @VatP,
            @TimeOrder, @TimeKotPrint, @TimeEdit, @TimeBillPrint, @TimeServed, @TimeSettle, @Served,
            @ServedBy, @CancelBy
          )
        `);

      // Insert discount row
      await pool
        .request()
        .input("kotno", sql.Decimal(18, 2), newMainNo)
        .input("food", sql.Decimal(18, 2), 0)
        .input("beverage", sql.Decimal(18, 2), 0)
        .input("tips", sql.Decimal(18, 2), 0)
        .input("promotion", sql.Decimal(18, 2), 0).query(`
          INSERT INTO dbo.AllResDiscount (kotno, Food, Beverage, Tips, Promotion)
          VALUES (@kotno, @food, @beverage, @tips, @promotion)
        `);
    }

    res.json({ message: "KOT Order placed successfully" });

  } catch (err) {
    console.error("KOT Insert Error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
