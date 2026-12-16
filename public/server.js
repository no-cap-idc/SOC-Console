const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// 1. 미들웨어 설정
app.use(express.json()); // JSON 형식의 로그를 받기 위함
app.use(express.static(path.join(__dirname, 'public'))); // public 폴더 서빙

// 2. Windows 10(컬렉터)으로부터 로그를 받는 API 엔드포인트
app.post('/api/logs', (req, res) => {
    const logData = req.body;
    console.log('Received Log:', logData);

    // 받은 로그를 실시간으로 모든 대시보드 클라이언트에 전송
    io.emit('new-event', logData);
    
    res.status(200).send({ status: 'success' });
});

// 3. 소켓 연결 확인
io.on('connection', (socket) => {
    console.log('Dashboard Connected:', socket.id);
});

server.listen(PORT, () => {
    console.log(`SOC Server running at http://localhost:${PORT}`);
});