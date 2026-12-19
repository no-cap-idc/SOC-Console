// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

export const UI = {
    bumpKpi(id) {
        const el = document.getElementById(id);
        if(el) {
            let val = parseInt(el.textContent) || 0;
            el.textContent = val + 1;
        }
    },

    pushStream(event) {
        const container = document.getElementById('event-stream');
        const div = document.createElement('div');
        div.className = `ev ${event.level}`;

        div.innerHTML = `
            <span class="severity-bar"></span>
            <span class="time">${new Date().toLocaleTimeString([], {hour12:false})}</span>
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

        container.prepend(div);
        if(container.children.length > 20) container.lastChild.remove();

        // 실시간 KPI 연동
        this.bumpKpi('kpi-total');
        if(event.level === 'crit' || event.level === 'critical') this.bumpKpi('kpi-crit');
        if(event.type === '4625' || event.type === 'AUTH') this.bumpKpi('kpi-4625');
        if(event.type === 'WEB' && event.level !== 'ok') this.bumpKpi('kpi-web');
    },

    initKillChain() {
        const container = document.getElementById('killchain-steps');
        const steps = ['RECON', 'ACCESS', 'PRIV-ESC', 'EXFIL'];
        container.innerHTML = steps.map((s, i) => `<div class="kc-step" id="kc-${i}">${s}</div>`).join('<span class="kc-arrow">→</span>');
    },

    updateKillChain(type) {
        if(type === 'WEB') document.getElementById('kc-0').className = 'kc-step done';
        if(type === '4625' || type === 'AUTH') document.getElementById('kc-1').className = 'kc-step active';
        if(type === '4624') document.getElementById('kc-1').className = 'kc-step done';
        if(type === '4732' || type === 'SYSMON') document.getElementById('kc-2').className = 'kc-step active';
    }
};
