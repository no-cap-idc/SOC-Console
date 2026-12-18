// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

import { CONFIG } from './config.js';

export class SocCharts {
    constructor() {
        this.timeline = this.initTimeline();
        this.ipBar = this.initIpBar();
    }

    initTimeline() {
        const ctx = document.getElementById('timelineChart');
        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({length: 12}, (_, i) => `${i*5}m`),
                datasets: [
                    { label: 'Failed Logins', data: Array(12).fill(0), borderColor: CONFIG.CHART_COLORS.warn, tension: 0.3, fill: true, backgroundColor: 'rgba(255, 153, 51, 0.1)' },
                    { label: 'Critical Events', data: Array(12).fill(0), borderColor: CONFIG.CHART_COLORS.critical, tension: 0.3 }
                ]
            },
            options: { 
                responsive: true, 
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: '#8b949e', font: { size: 10 } } } },
                scales: { 
                    x: { grid: { color: '#30363d' }, ticks: { color: '#8b949e' } },
                    y: { grid: { color: '#30363d' }, ticks: { color: '#8b949e' } }
                }
            }
        });
    }

    initIpBar() {
        const ctx = document.getElementById('ipChart');
        return new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['192.168.100.20', '10.0.0.5', '127.0.0.1'],
                datasets: [{ 
                    label: 'Event Count by IP', // undefined 해결: 라벨 명시
                    data: [5, 2, 1], 
                    backgroundColor: [CONFIG.CHART_COLORS.critical, CONFIG.CHART_COLORS.info, CONFIG.CHART_COLORS.warn] 
                }]
            },
            options: { 
                indexAxis: 'y', 
                responsive: true, 
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }, // 바 차트는 범례 숨김이 깔끔함
                scales: { 
                    x: { grid: { display: false }, ticks: { color: '#8b949e' } },
                    y: { grid: { display: false }, ticks: { color: '#8b949e' } }
                }
            }
        });
    }

    updateData() {
        this.timeline.data.datasets.forEach(ds => {
            ds.data.push(Math.floor(Math.random() * 5));
            ds.data.shift();
        });
        this.timeline.update();
        
        // IP 차트도 랜덤하게 업데이트 시뮬레이션
        this.ipBar.data.datasets[0].data[0] += Math.random() > 0.7 ? 1 : 0;
        this.ipBar.update();
    }
}