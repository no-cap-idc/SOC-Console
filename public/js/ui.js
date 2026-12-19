// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

export const UI = {
    eventsCache: [],
    currentFilter: 'all',

    bumpKpi(id) {
        const el = document.getElementById(id);
        if(el) {
            let val = parseInt(el.textContent) || 0;
            el.textContent = val + 1;
        }
    },

    renderStream() {
        const container = document.getElementById('event-stream');
        container.innerHTML = '';

        const filtered = this.eventsCache.filter(ev => {
            if (this.currentFilter === 'all') return true;
            if (this.currentFilter === 'AUTH' && (ev.type === 'AUTH' || ev.type === '4625' || ev.type === '4624')) return true;
            if (this.currentFilter === 'PRIV-ESC' && (ev.type === 'PRIV-ESC' || ev.type === '4732')) return true;
            return ev.type === this.currentFilter;
        });

        filtered.forEach(event => {
            const div = document.createElement('div');
            div.className = `ev ${event.level}`;

            div.innerHTML = `
                <span class="severity-bar"></span>
                <span class="time">${new Date(event.timestamp || Date.now()).toLocaleTimeString([], {hour12:false})}</span>
                <span class="tag">${event.type}</span>
                <span class="ip">${event.ip}</span>
                <span class="desc">${event.desc}</span>
                <span class="mitre">${event.mitre && event.mitre[0] ? event.mitre[0] : ''}</span>
            `;

            div.onclick = () => {
                document.querySelectorAll('.ev').forEach(e => e.classList.remove('selected'));
                div.classList.add('selected');
                document.getElementById('detail-view').textContent = JSON.stringify(event, null, 4);
            };

            container.appendChild(div);
        });
    },

    pushStream(event) {
        this.eventsCache.unshift(event);
        if(this.eventsCache.length > 50) this.eventsCache.pop();

        this.renderStream();

        // 실시간 KPI 연동
        this.bumpKpi('kpi-total');
        if(event.level === 'crit' || event.level === 'critical') this.bumpKpi('kpi-crit');
        if(event.type === '4625' || event.type === 'AUTH') this.bumpKpi('kpi-4625');
        if(event.type === 'WEB' && event.level !== 'ok') this.bumpKpi('kpi-web');
    },

    setFilter(filterType) {
        this.currentFilter = filterType;
        this.renderStream();
    },

    initKillChain() {
        const container = document.getElementById('killchain-steps');
        const steps = ['RECON', 'ACCESS', 'PRIV-ESC', 'EXFIL'];
        container.innerHTML = steps.map((s, i) => `<div class="kc-step" id="kc-${i}">${s}</div>`).join('<span class="kc-arrow">→</span>');
    },

    updateKillChain(type) {
        if(type === 'WEB') {
            const el = document.getElementById('kc-0');
            if(el) el.className = 'kc-step done';
        }
        if(type === '4625' || type === 'AUTH') {
            const el = document.getElementById('kc-1');
            if(el) el.className = 'kc-step active';
        }
        if(type === '4624') {
            const el = document.getElementById('kc-1');
            if(el) el.className = 'kc-step done';
        }
        if(type === '4732' || type === 'SYSMON') {
            const el = document.getElementById('kc-2');
            if(el) el.className = 'kc-step active';
        }
    }
};
