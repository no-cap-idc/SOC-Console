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

    // 실시간으로 들어오는 이벤트를 화면에 반영 (수집 토글 ON일 때만)
    let realtimeOn = true;

    socket.on('new-event', (data) => {
        // 첫 이벤트 수신 시 스켈레톤 숨기기
        if (skeleton) skeleton.classList.remove('active');

        if (!realtimeOn) {
            // 일시정지 상태에서는 KPI와 화면에는 추가하지 않고, 서버 최신 이벤트만 콘솔에 남김
            console.log('[PAUSED] 실시간 수집 일시정지:', data.type);
            return;
        }

        UI.pushStream(data);
        UI.updateKillChain(data.type);
        charts.updateData(data.ip);
    });

    // 신규 이벤트를 나중에 반영되도록 초기 버퍼 데이터 로드 (재연결 시)
    socket.on('initial-events', (events) => {
        events.forEach(ev => {
            UI.pushStream(ev);
        });
        if (skeleton) skeleton.classList.remove('active');
    });

    // 실시간 수집 토글
    const toggle = document.getElementById('toggle-realtime');
    if (toggle) {
        toggle.addEventListener('change', (e) => {
            realtimeOn = e.target.checked;
            const statusText = document.getElementById('status-text');
            const statusDot = document.getElementById('status-dot');
            if (realtimeOn) {
                console.log('실시간 수집: ON');
                if (statusText) statusText.textContent = '수집기 정상';
                if (statusDot) statusDot.className = 'status-dot status-ok';
            } else {
                console.log('실시간 수집: OFF');
                if (statusText) statusText.textContent = '실시간 일시정지';
                if (statusDot) statusDot.className = 'status-dot status-critical';
            }
        });
    }

    // 세그먼트 컨트롤 (오늘/이번주/이번달)
    document.querySelectorAll('.seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // 유형 필터
    const filterSelect = document.getElementById('filter-type');
    if (filterSelect) {
        filterSelect.addEventListener('change', (e) => {
            UI.setFilter(e.target.value);
        });
    }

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
