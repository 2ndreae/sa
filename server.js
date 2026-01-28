const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

let rooms = ["라운지", "게임룸"];

// 정적 파일 제공 (index.html, character.glb 등)
app.use(express.static(path.join(__dirname)));
app.use('/models', express.static(path.join(__dirname, 'models')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', socket => {
  socket.on('getRooms', () => {
    socket.emit('roomList', rooms);
  });

  socket.on('joinRoom', room => {
    if (rooms.includes(room)) {
      socket.join(room);
      socket.emit('joinedRoom', room);
    }
  });

  socket.on('chatMessage', ({room, nickname, message}) => {
    io.to(room).emit('chatMessage', {nickname, message});
  });
});
io.on('connection', socket => {
  socket.on('updatePosition', ({room, nickname, position}) => {
    // 같은 방의 다른 사용자들에게 위치 전달
    socket.to(room).emit('updatePosition', {nickname, position});
  });
});
function move(direction) {
  if (!player || !currentRoom) return;
  if(direction === 'up') player.position.z -= 0.2;
  if(direction === 'down') player.position.z += 0.2;
  if(direction === 'left') player.position.x -= 0.2;
  if(direction === 'right') player.position.x += 0.2;

  socket.emit('updatePosition', {
    room: currentRoom,
    nickname,
    position: {
      x: player.position.x,
      y: player.position.y,
      z: player.position.z
    }
  });
}


http.listen(3000, () => {
  console.log('서버 실행 중: http://localhost:3000');
});
