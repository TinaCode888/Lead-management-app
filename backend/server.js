const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const leadRoutes = require('./routes/leadRoutes');
const tagRoutes = require("./routes/tagRoutes");

dotenv.config();
const app = express();

// Configure CORS
const corsOptions = {
  origin: process.env.FRONTEND_URL, // Allow all origins
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',  // Allow all methods
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],  // Allow all headers
};
app.use(cors(corsOptions));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leads', leadRoutes);
app.use("/api/tags", tagRoutes);

// DB Connect + Server Start
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log('Server is running on port', process.env.PORT);
    });
  })
  .catch(err => console.log(err));
