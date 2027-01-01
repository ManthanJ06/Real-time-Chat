const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const dotenv = require("dotenv");
const rateLimit = require("express-rate-limit");
dotenv.config();
const User = require("./models/user");  // mongoose model for User
const getBotResponse = require("./chatbot.js");

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST"],
  }),
);

// Replace with your Atlas connection string
const uri = process.env.MONGO_URI;
// ✅ DB CONNECT (with error handling)
mongoose
  .connect(uri)
  .then(() => console.log("✅ MongoDB Atlas Connected"))
  .catch((err) => console.log("❌ Connection Error:", err));

//Implemented rate limiting (prevents brute force attakcs) 
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Maximum 5 requests
  message: {
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.get("/users", async(req,res)=>{
  try{
  const users = await User.find({}, 'username'); // Fetch only usernames
  res.status(200).json(users);
  }catch(err){
    res.status(500).send("Server error");
  }
})

app.get("/", (req, res) => {
  res.send("Backend is running...");
});

// REGISTER
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    const existing = await User.findOne({ username });
    if (existing) return res.status(400).send("User exists");

    const hashed = await bcrypt.hash(password, 10);
    await new User({ username, password: hashed }).save();

    res.status(201).send("Registered");
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// LOGIN
app.post("/login", loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log(req.body);
    const user = await User.findOne({ username });
    if (!user) return res.status(400).send("User not found");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).send("Wrong password");

    const token = jwt.sign({ username }, process.env.JWT_SECRET);

    res.status(200).send({ token, username });
  } catch (err) {
    res.status(500).send("Server error");
  }
});
app.post("/chatbot", (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({
      message: "Message is required",
    });
  }

  const reply = getBotResponse(message);

  res.json({ reply });
});

// SOCKET SERVER

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

let users = {}; // username -> Set of socket IDs

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // JOIN
  socket.on("join", (username) => {
    socket.username = username;

    if (!users[username]) {
      users[username] = new Set();
    }

    users[username].add(socket.id);

    console.log("User joined:", username, socket.id);

    io.emit("users", Object.keys(users));
  });

  // PRIVATE MESSAGE
  
socket.on("private message", ({ from, to, text }) => {
  console.log("MESSAGE:", from, "->", to, ":", text);

  const msg = { from, to, text };

  // Check whether the recipient is ChatApp Bot
  if (to === "ChatApp Bot") {
    // Generate bot response
    const reply = getBotResponse(text);

    // Send original message back to sender
    socket.emit("private message", msg);

    // Create bot response message
    const botMsg = {
      from: "ChatApp Bot",
      to: from,
      text: reply,
    };

    // Send bot response to sender
    socket.emit("private message", botMsg);

    return;
  }

  // Normal private messaging
  if (users[to]) {
    users[to].forEach((socketId) => {
      io.to(socketId).emit("private message", msg);
    });
  }

  // Send message back to sender
  socket.emit("private message", msg);
});

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.username);

    const username = socket.username;

    if (username && users[username]) {
      users[username].delete(socket.id);

      if (users[username].size === 0) {
        delete users[username];
      }
    }

    io.emit("users", Object.keys(users));
  });
});

const PORT = process.env.PORT || 5000;
// START SERVER
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
