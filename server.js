require("dotenv").config();
const app = require("./index");
const PORT = process.env.PORT || 3000;
const connectDB = require("./db/db");

connectDB();

app.listen(PORT, () => console.log(`server is running on port ${PORT}`));
