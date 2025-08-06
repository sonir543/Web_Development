# Multi-language Video Chat App

This app enables multi-user video calling and real-time text chat with translation support.

## Features
- Video Calling (WebRTC)
- Text Chat with real-time translation (LibreTranslate)
- Multi-user support (rooms)
- Built with React, Node.js, Socket.IO, simple-peer

## Setup Instructions

### 1. Install Dependencies

#### Frontend
```
npm install
```

#### Backend
```
cd server
npm install
```

### 2. Start the Signaling Server
```
cd server
node index.js
```
The server will run on http://localhost:5000

### 3. Start the React App
```
cd ..
npm start
```
The app will run on http://localhost:3000

## Usage
- Open the app in multiple browser tabs or devices to test multi-user video chat.
- Use the chat box to send messages and see them translated in real time.
- Select your target language from the dropdown.

## Technologies Used
- React.js
- simple-peer (WebRTC)
- Socket.IO (client & server)
- Node.js + Express
- LibreTranslate API
- axios
- uuid

---

For further enhancements, see the code comments and suggestions in the source files.
