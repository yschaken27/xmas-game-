// server.js – the heart of the Christmas Quiz.
// For now it only answers "the server is running!". In later steps this file
// will also handle the live connections with the phones (Socket.IO).

// 1. Load the Express library (downloaded by "npm install").
const express = require('express');

// 2. Create our web app.
const app = express();

// 3. Pick the "door number" (port) to listen on.
//    Render tells us which port to use via process.env.PORT.
//    On a normal computer that doesn't exist, so we fall back to 3000.
const PORT = process.env.PORT || 3000;

// 4. A "route": when someone visits the main page ("/"), send this back.
app.get('/', (request, response) => {
  response.send('<h1>🎄 Christmas Quiz – the server is running!</h1><p>🎅 Auto-deploy works: this line came straight from GitHub.</p>');
});

// 5. Start listening for visitors.
app.listen(PORT, () => {
  console.log(`Christmas Quiz server is running on port ${PORT}`);
});
