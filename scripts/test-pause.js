const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('[pageerror]', e.message));
    await page.goto('http://localhost:3000');
    await page.waitForTimeout(1500);

    const postLog = (ip, desc) => fetch('http://localhost:3000/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-soc-key': 'soc-collector-key-2026' },
        body: JSON.stringify({ type: 'WEB', level: 'crit', ip, desc, mitre: ['T1190'] })
    }).then(r => r.json());

    const readStream = () => page.$eval('#event-stream', el => el.textContent);
    const readKpi = () => page.$eval('#kpi-total', el => el.textContent);

    // Pause
    const toggleLabel = await page.$('.toggle');
    await toggleLabel.click();

    // Send event while paused
    await postLog('10.99.99.99', 'Event while paused');
    await page.waitForTimeout(1000);

    let stream = await readStream();
    let kpi = await readKpi();
    console.log('Paused - stream contains 10.99.99.99:', stream.includes('10.99.99.99'));
    console.log('Paused - KPI total:', kpi);

    // Resume
    await toggleLabel.click();
    await postLog('10.99.99.100', 'Event after resume');
    await page.waitForTimeout(1000);

    stream = await readStream();
    kpi = await readKpi();
    console.log('Resumed - stream contains 10.99.99.100:', stream.includes('10.99.99.100'));
    console.log('Resumed - KPI total:', kpi);
    console.log('Resumed - stream contains paused event (should be false):', stream.includes('10.99.99.99'));

    await browser.close();
})();
