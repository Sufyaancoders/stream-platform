const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const mongoose = require('./config/db_connection');
mongoose.connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// cookie parser middleware
const cookieParser = require('cookie-parser');
app.use(cookieParser());

// Routes
app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/user", require("./routes/user"));
app.use("/api/chat", require("./routes/chat")); // Assuming you have a chat route
// Start server
app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});


