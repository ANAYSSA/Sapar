// Start the exported site with npm run preview, then run npm run qa:web.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');

async function verify() {
  const browser = await chromium.launch({channel: process.env.CHROME_CHANNEL || undefined});
  try {
    const context = await browser.newContext({viewport:{width:1920,height:1080},timezoneId:'Asia/Almaty',locale:'ru'});
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const failures = [];
    page.on('pageerror',e=>failures.push(e.message));
    const button = name => page.getByRole('button',{name,exact:true}).filter({visible:true}).last();
    const text = name => page.getByText(name,{exact:true}).filter({visible:true}).first();
    for(const path of ['/','/city','/walk','/route','/guide','/venues','/demo','/late-demo']){
      assert.equal((await page.goto(base+path)).status(),200,path);
      assert.equal((await page.reload()).status(),200,path);
      await button('English').waitFor();
    }
    await page.goto(base);
    await button('Построить маршрут').click();
    await text('55 мин').waitFor();await text('5 мин').waitFor();await text('10:55').waitFor();
    await page.goto(base+'/demo');await button('Сеанс и 95 минут').click();await text('11:35').waitFor();
    await page.goto(base+'/late-demo');await button('Задержаться в C на минуту').click();await text('10:41').waitFor();
    await button('Продолжить без билета').click();
    await button('Подтвердить отказ от билета').click();
    await page.getByText(/10:31–10:56/).first().waitFor();
    await page.goto(base+'/demo?section=experiment');await button('Запустить 36 расчётов').click();
    const downloading=page.waitForEvent('download');await button('CSV').click();
    const download=await downloading;let csv='';
    const stream=await download.createReadStream();for await (const chunk of stream)csv+=chunk.toString();
    assert.equal(csv.trim().split(/\r?\n/).length,37);
    await page.goto(base+'/city');await button('English').click();await text('Astana on foot').waitFor();
    await page.reload();await text('Astana on foot').waitFor();
    await button('Қазақша').click();await text('Астананы жаяу аралау').waitFor();
    await page.setViewportSize({width:320,height:640});
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth);
    await button('Русский').click();await text('Астана пешком').waitFor();
    await context.setOffline(true);await button('Приблизить карту').click();
    assert.deepEqual(failures,[]);
    console.log('Eight routes and reloads; 55/5; ticket and consent; 36 CSV rows; RU/KK/EN; 320 px; offline map — OK.');
  } finally {await browser.close();}
}
verify().catch(error=>{console.error(error);process.exitCode=1;});
