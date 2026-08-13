import { Page } from '@playwright/test';

export async function showStep(page: Page, step: number, desc: string) {
  await page.evaluate(({ s, d }) => {
    const el = document.getElementById('qa-overlay');
    if (el) el.remove();
    const div = document.createElement('div');
    div.id = 'qa-overlay';
    div.style.cssText = 'position:fixed;top:10px;left:10px;z-index:99999;background:rgba(0,0,0,0.9);color:#00ff88;padding:14px 22px;border-radius:8px;font:bold 15px monospace;border:2px solid #00ff88;box-shadow:0 4px 20px rgba(0,255,136,0.3);max-width:90%';
    div.textContent = `Step ${s}: ${d}`;
    document.body.appendChild(div);
  }, { s: step, d: desc });
  await page.waitForTimeout(2000);
}

export async function showDefect(page: Page, id: string, desc: string, severity: string) {
  await page.evaluate(({ i, d, sev }) => {
    const el = document.getElementById('qa-defect');
    if (el) el.remove();
    const div = document.createElement('div');
    div.id = 'qa-defect';
    const color = sev === 'CRITICAL' ? '#ff0000' : sev === 'HIGH' ? '#ff6600' : '#ffaa00';
    div.style.cssText = `position:fixed;top:60px;left:10px;z-index:99999;background:rgba(80,0,0,0.95);color:white;padding:12px 20px;border-radius:8px;font:bold 13px monospace;border:2px solid ${color};max-width:85%`;
    div.innerHTML = `<span style="color:${color}">[${i}] ${sev}</span><br>${d}`;
    document.body.appendChild(div);
  }, { i: id, d: desc, sev: severity });
  await page.waitForTimeout(2500);
}

export async function showClean(page: Page, message: string) {
  await page.evaluate((m) => {
    const el = document.getElementById('qa-defect');
    if (el) el.remove();
    const div = document.createElement('div');
    div.id = 'qa-defect';
    div.style.cssText = 'position:fixed;top:60px;left:10px;z-index:99999;background:rgba(0,80,0,0.95);color:#00ff00;padding:12px 20px;border-radius:8px;font:bold 13px monospace;border:2px solid #00ff00';
    div.textContent = `CLEAN: ${m}`;
    document.body.appendChild(div);
  }, message);
  await page.waitForTimeout(1500);
}
