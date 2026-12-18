/**
 * SOC Console — Nemesis IIS Security Monitoring Backend
 * Co-Authored-By: Claude Code <noreply@anthropic.com>
 * 🤖 Generated with [Claude Code](https://claude.com/claude-code)
 *
 * Express + Socket.io backend.
 * - Receives logs from Windows 10 collector via POST /api/logs
 * - Runs multi-layer correlation (web -> host -> privilege escalation)
 * - Persists events to logs/events.jsonl
 * - Broadcasts correlated events to dashboard clients in real time
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const LOG_DIR = path.join(__dirname, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'events.jsonl');

// Correlation time window: 10 minutes (per project spec)
const CORRELATION_WINDOW_MS = 10 * 60 * 1000;

// In-memory event buffer (recent events only)
let eventBuffer = [];

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

// 1. Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 2. Simple API key auth for collector (portfolio security element)
const COLLECTOR_API_KEY = process.env.SOC_COLLECTOR_KEY || 'soc-collector-key-2026';

function authenticateCollector(req, res, next) {
    const key = req.headers['x-soc-key'];
    if (!key || key !== COLLECTOR_API_KEY) {
        return res.status(401).json({ status: 'error', error: 'Unauthorized collector' });
    }
    next();
}

// 3. Persist event to JSONL file
function persistEvent(event) {
    try {
        const line = JSON.stringify(event) + '\n';
        fs.appendFileSync(LOG_FILE, line);
    } catch (err) {
        console.error('Failed to persist event:', err.message);
    }
}

// 4. Multi-layer correlation engine
// Layer 1: Web (IIS %27%27 encoding, substatus 11) -> T1190
// Layer 2: Host (4625 brute force -> 4624 success) -> T1110.001 / T1078
// Layer 3: Privilege Escalation (4732 admin group membership) -> T1068
// Layer 4: Execution (w3wp.exe -> cmd.exe via Sysmon) -> T1059.001
function correlate(event) {
    const now = Date.now();
    const windowStart = now - CORRELATION_WINDOW_MS;

    // Add to buffer and prune old events
    eventBuffer.push(event);
    eventBuffer = eventBuffer.filter(e => (e.timestamp || now) >= windowStart);

    const recent = eventBuffer;

    // Helper: check if any recent event matches type/level
    const has = (type, level) => recent.some(e => e.type === type && (!level || e.level === level));
    const hasWebEncoding = recent.some(e =>
        e.type === 'WEB' && e.desc && e.desc.includes('%27%27')
    );
    const hasBruteForce = recent.filter(e => e.type === '4625').length >= 3;
    const hasSuccessAfterFail = recent.some(e => e.type === '4624' && e.level === 'crit');
    const hasPrivEsc = recent.some(e => e.type === '4732');
    const hasExecution = recent.some(e => e.type === 'SYSMON' && e.desc && e.desc.includes('w3wp.exe'));

    let correlated = false;
    let severity = event.level || 'info';
    let mitre = [];
    let description = event.desc || '';
    let attackChain = [];

    // Layer 1: Reconnaissance — Nemesis IIS encoding pattern
    if (hasWebEncoding) {
        correlated = true;
        severity = 'warn';
        mitre.push('T1190');
        attackChain.push('RECON');
        description += ' [Correlated: Nemesis IIS encoding pattern detected]';
    }

    // Layer 2: Credential Access — brute force followed by success
    if (hasBruteForce && hasSuccessAfterFail) {
        correlated = true;
        severity = 'crit';
        mitre.push('T1110.001', 'T1078');
        attackChain.push('ACCESS');
        description += ' [Correlated: Brute-force followed by successful logon]';
    }

    // Layer 3: Privilege Escalation — admin group membership change
    if (hasPrivEsc) {
        correlated = true;
        severity = 'crit';
        mitre.push('T1068');
        attackChain.push('PRIV-ESC');
        description += ' [Correlated: Privilege escalation via admin group membership]';
    }

    // Layer 4: Execution — w3wp.exe spawning cmd.exe
    if (hasExecution) {
        correlated = true;
        severity = 'crit';
        mitre.push('T1059.001');
        attackChain.push('EXFIL');
        description += ' [Correlated: Suspicious shell execution from w3wp.exe]';
    }

    // Full kill chain correlation (all layers present)
    if (hasWebEncoding && hasBruteForce && hasSuccessAfterFail && hasPrivEsc) {
        severity = 'crit';
        if (!attackChain.includes('FULL-CHAIN')) attackChain.push('FULL-CHAIN');
        description += ' [CRITICAL: Full Nemesis IIS attack chain correlated]';
    }

    return {
        correlated,
        severity,
        mitre: [...new Set(mitre)],
        attackChain: [...new Set(attackChain)],
        description,
        eventCount: recent.length
    };
}

// 2. Log ingestion endpoint with correlation
app.post('/api/logs', authenticateCollector, (req, res) => {
    const logData = req.body;
    const now = new Date();

    const event = {
        id: logData.id || `${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`,
        type: logData.type || 'UNKNOWN',
        level: logData.level || 'info',
        ip: logData.ip || '0.0.0.0',
        desc: logData.desc || '',
        target: logData.target || 'SRV-IIS-01',
        timestamp: logData.timestamp || now.toISOString(),
        mitre: logData.mitre || [],
        receivedAt: now.toISOString()
    };

    // Run correlation engine
    const correlation = correlate(event);

    const enrichedEvent = {
        ...event,
        level: correlation.severity,
        desc: correlation.description,
        mitre: [...new Set([...event.mitre, ...correlation.mitre])],
        correlated: correlation.correlated,
        attackChain: correlation.attackChain,
        severity: correlation.severity
    };

    // Persist to disk
    persistEvent(enrichedEvent);

    // Broadcast to all dashboard clients
    io.emit('new-event', enrichedEvent);

    console.log(`[${enrichedEvent.severity.toUpperCase()}] ${enrichedEvent.type} | ${enrichedEvent.ip} | ${enrichedEvent.desc}`);

    res.status(200).json({
        status: 'success',
        correlated: enrichedEvent.correlated,
        severity: enrichedEvent.severity,
        mitre: enrichedEvent.mitre,
        attackChain: enrichedEvent.attackChain
    });
});

// 3. Socket.io connection handling
io.on('connection', (socket) => {
    console.log('Dashboard Connected:', socket.id);

    // Send recent buffered events to newly connected dashboard
    socket.emit('initial-events', eventBuffer.slice(-50));

    socket.on('disconnect', () => {
        console.log('Dashboard Disconnected:', socket.id);
    });
});

// 4. API: Get recent events (for dashboard refresh / history)
app.get('/api/events', (req, res) => {
    const limit = parseInt(req.query.limit) || 100;
    res.json(eventBuffer.slice(-limit));
});

// 5. API: Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), events: eventBuffer.length });
});

server.listen(PORT, () => {
    console.log(`SOC Server running at http://localhost:${PORT}`);
    console.log(`Log persistence: ${LOG_FILE}`);
    console.log(`Correlation window: ${CORRELATION_WINDOW_MS / 1000 / 60} minutes`);
});

module.exports = { app, server, io };