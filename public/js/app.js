import { CONFIG, MOCK_SAMPLES } from './config.js';
import { SocCharts } from './charts.js';
import { UI } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
    const charts = new SocCharts();
    UI.initKillChain();

    // 1초마다 클럭 업데이트
    setInterval(UI.updateClock, 1000);

    // 2초마다 시뮬레이션 데이터 유입
    setInterval(() => {
        const sample = MOCK_SAMPLES[Math.floor(Math.random() * MOCK_SAMPLES.length)];
        UI.pushStream(sample);
        charts.updateData();
    }, CONFIG.UPDATE_INTERVAL);
});