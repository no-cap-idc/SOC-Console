const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('[pageerror]', e.message));
    await page.goto('http://localhost:3000');
    await page.waitForTimeout(1500);

    // 1. Search bar removed
    const searchInput = await page.$('#search-input');
    console.log('1. Search bar exists:', searchInput !== null);

    // 2. Toggle via label click
    const toggleLabel = await page.$('.toggle');
    await toggleLabel.click();
    console.log('2. Toggle after label click checked:', await page.$eval('#toggle-realtime', el => el.checked));
    console.log('   Status text after off:', await page.$eval('#status-text', el => el.textContent));
    await toggleLabel.click();
    console.log('   Status text after on:', await page.$eval('#status-text', el => el.textContent));

    // 3. Segment control
    const weekBtn = await page.$('button[data-range="week"]');
    await weekBtn.click();
    console.log('3. Segment week active:', await weekBtn.evaluate(el => el.classList.contains('active')));
    const todayBtn = await page.$('button[data-range="today"]');
    console.log('   Segment today active after week click:', await todayBtn.evaluate(el => el.classList.contains('active')));

    // 4. POST log test
    const resp = await fetch('http://localhost:3000/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-soc-key': 'soc-collector-key-2026' },
        body: JSON.stringify({ type: 'WEB', level: 'crit', ip: '192.168.56.100', desc: 'Test Attack Event', mitre: ['T1190'] })
    });
    console.log('4. POST log status:', resp.status);

    await page.waitForTimeout(1000);
    const stream = await page.$eval('#event-stream', el => el.textContent);
    console.log('5. Stream contains test IP:', stream.includes('192.168.56.100'));
    console.log('   KPI total:', await page.$eval('#kpi-total', el => el.textContent));
    console.log('   KPI crit:', await page.$eval('#kpi-crit', el => el.textContent));

    await browser.close();
})();
