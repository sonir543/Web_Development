const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());

// Track users in each room
const roomUsers = new Map();

io.on('connection', socket => {
  socket.on('join-room', roomID => {
    socket.join(roomID);
    
    // Track user count for this room
    if (!roomUsers.has(roomID)) {
      roomUsers.set(roomID, new Set());
    }
    roomUsers.get(roomID).add(socket.id);
    
    // Emit updated user count to all users in the room
    const userCount = roomUsers.get(roomID).size;
    io.to(roomID).emit('user-joined', userCount);
    
    console.log(`User joined room ${roomID}. Total users: ${userCount}`);
  });

  socket.on('code-change', ({ roomID, code }) => {
    socket.to(roomID).emit('code-update', code);
  });

  socket.on('disconnect', () => {
    // Remove user from all rooms they were in
    for (const [roomID, users] of roomUsers.entries()) {
      if (users.has(socket.id)) {
        users.delete(socket.id);
        const userCount = users.size;
        
        // If no users left in room, remove the room
        if (userCount === 0) {
          roomUsers.delete(roomID);
        } else {
          // Emit updated user count
          io.to(roomID).emit('user-left', userCount);
        }
        
        console.log(`User left room ${roomID}. Total users: ${userCount}`);
        break; // User can only be in one room at a time
      }
    }
  });
});

server.listen(4000, () => console.log('Server running on port 4000'));
