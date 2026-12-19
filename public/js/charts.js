// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

import { CONFIG } from './config.js';

export class SocCharts {
    constructor() {
        this.timeline = this.initTimeline();
        this.ipBar = this.initIpBar();
        this.ipCounts = {};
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
                labels: [],
                datasets: [{
                    label: 'Event Count by IP',
                    data: [],
                    backgroundColor: CONFIG.CHART_COLORS.critical
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#8b949e' } },
                    y: { grid: { display: false }, ticks: { color: '#8b949e' } }
                }
            }
        });
    }

    updateData(eventIp) {
        this.timeline.data.datasets.forEach(ds => {
            ds.data.push(Math.floor(Math.random() * 5));
            ds.data.shift();
        });
        this.timeline.update();

        if (eventIp) {
            this.ipCounts[eventIp] = (this.ipCounts[eventIp] || 0) + 1;
            const sortedIps = Object.entries(this.ipCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

            this.ipBar.data.labels = sortedIps.map(([ip]) => ip);
            this.ipBar.data.datasets[0].data = sortedIps.map(([, count]) => count);
            this.ipBar.update();
        }
    }
}