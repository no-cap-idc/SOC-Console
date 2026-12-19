// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

import { UI } from './ui.js';
import { SocCharts } from './charts.js';

document.addEventListener('DOMContentLoaded', () => {
    const charts = new SocCharts();
    UI.initKillChain();

    // 스켈레톤 로더 표시 (초기 로딩 시뮬레이션)
    const skeleton = document.getElementById('skeleton-loader');
    if (skeleton) skeleton.classList.add('active');

    // 소켓 연결
    const socket = io();

    // 서버로부터 실제 로그('new-event')를 받았을 때 실행
    socket.on('new-event', (data) => {
        // 스켈레톤 숨기기 (첫 이벤트 수신 시)
        if (skeleton) skeleton.classList.remove('active');

        UI.pushStream(data);
        UI.updateKillChain(data.type);
        charts.updateData(data.ip);   // 차트 업데이트 (이벤트 IP 전달)
    });

    // 실시간 수집 토글
    const toggle = document.getElementById('toggle-realtime');
    if (toggle) {
        toggle.addEventListener('change', (e) => {
            console.log('실시간 수집:', e.target.checked ? 'ON' : 'OFF');
        });
    }

    // 세그먼트 컨트롤
    document.querySelectorAll('.seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // 마그네틱 버튼 (내보내기)
    const exportBtn = document.getElementById('btn-export');
    if (exportBtn) {
        exportBtn.addEventListener('mousemove', (e) => {
            const rect = exportBtn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            exportBtn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        exportBtn.addEventListener('mouseleave', () => {
            exportBtn.style.transform = 'translate(0, 0)';
        });
    }

    console.log("SOC Real-time Mode: Active (Waiting for logs...)");
});
