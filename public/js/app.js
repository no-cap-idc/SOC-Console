// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

import { UI } from './ui.js';
import { SocCharts } from './charts.js';

document.addEventListener('DOMContentLoaded', () => {
    const charts = new SocCharts();
    UI.initKillChain();
    
    // 소켓 연결
    const socket = io();

    // 서버로부터 실제 로그('new-event')를 받았을 때 실행
    socket.on('new-event', (data) => {
        UI.pushStream(data);       // 화면 스트림에 추가
        UI.updateKillChain(data.type); // 킬체인 업데이트
        charts.updateData(data.ip);   // 차트 업데이트 (이벤트 IP 전달)
    });

    setInterval(UI.updateClock, 1000);
    console.log("SOC Real-time Mode: Active (Waiting for logs...)");
});