// Co-Authored-By: Claude Code <noreply@anthropic.com>
// 🤖 Generated with [Claude Code](https://claude.com/claude-code)

export const CONFIG = {
    UPDATE_INTERVAL: 2000,
    MAX_STREAM_ITEMS: 20,
    CHART_COLORS: {
        critical: '#ff4d4d',
        warn: '#ff9933',
        ok: '#06d6a0',
        info: '#4cc9f0'
    }
};

export const MOCK_SAMPLES = [
    {type:'WEB',    level:'warn', ip:'192.168.100.20', desc:"Exploit Attempt: %27%27 Pattern (Substatus 11)", mitre:['T1190'], target:'SRV-IIS-01'},
    {type:'4625',   level:'warn', ip:'192.168.100.20', desc:"Brute-Force: Failed Login (Type 3)", mitre:['T1110.001'], target:'SRV-IIS-01'},
    {type:'4624',   level:'crit', ip:'192.168.100.20', desc:"Post-Exploit: Success Login from Attacker", mitre:['T1078'], target:'SRV-IIS-01'},
    {type:'4732',   level:'crit', ip:'192.168.100.20', desc:"PrivEsc: Admin Group Membership Added", mitre:['T1068'], target:'SRV-IIS-01'},
    {type:'SYSMON', level:'crit', ip:'127.0.0.1',      desc:"Execution: suspicious cmd.exe spawned by w3wp.exe", mitre:['T1059.001'], target:'SRV-IIS-01'},
    {type:'WEB',    level:'ok',   ip:'10.0.0.5',       desc:"Normal Traffic: GET /index.html", mitre:[], target:'SRV-IIS-01'}
];