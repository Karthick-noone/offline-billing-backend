const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Routes
const unitRoutes = require("./routes/items/unit.route");
const categoryRoutes = require("./routes/items/category.route");
const itemRoutes = require("./routes/items/item.route");
const billRoutes = require("./routes/bills/bill.route");
const billListRoutes = require("./routes/bills/bill_list.route");
const storeRoutes = require("./routes/store/store_details.route");
const customerRoutes = require("./routes/customers/customer.route");


app.use("/api/units", unitRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/bill-list", billListRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/customers", customerRoutes);


const PORT = 5000;
app.listen(PORT, () => console.log(` Backend running at http://localhost:${PORT}`));
