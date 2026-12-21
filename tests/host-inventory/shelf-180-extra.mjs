import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  const page=await browser.newPage({viewport:{width:740,height:752}}); page.setDefaultTimeout(4500);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('../artifacts/harness.html',import.meta.url).href);
  await page.evaluate(()=>{
    window.dispose(); const container=document.createElement('div');document.body.append(container);const ui=ReactDOM.createRoot(container);
    const addresses={child:'continuable',nested:'continuable',team:'continuable',once:'once',unknown:'unknown'};
    ctx.sessions.subagentAddress=id=>addresses[id]?{parentId:id==='nested'?'child':'main',mode:addresses[id]}:undefined;
    const groups2=Array.from({length:10},(_,i)=>({id:'p'+i,name:'Route '+i,models:Array.from({length:6},(_,j)=>({id:'model-'+j,name:'Short '+j}))}));
    ctx.modelDirectories={constructor:{inject:['remote.subagents']},directoryFor(id){return {store:constant({...state,groups:groups2,current:{provider:'p8',model:'model-5'}}),load(){},resetConnected(){},async select(s){selected.push([id,s]);return {ok:true}}}}};
    ctx.slots.register=(opts,Component)=>{window.paint=(id,access=true)=>ReactDOM.flushSync(()=>ui.render(React.createElement(Component,{...opts.inject(id),useAccess:()=>access})));return ()=>ui.unmount()};
    plugin.apply(ctx);paint('main');
  });
  const trigger=page.locator('.dmo-trigger'), box=page.getByRole('searchbox'); await trigger.click();
  await page.getByText('全部折叠',{exact:true}).click(); await box.press('Enter');
  const group=page.locator('.dmo-group[data-provider-id=p8]'); await group.locator('.dmo-group-heading').click();
  await page.waitForFunction(()=>document.querySelector('.dmo-list').scrollTop>0);
  const rows=await group.evaluate(g=>{const b=g.parentElement.getBoundingClientRect();return [...g.querySelectorAll('.dmo-row')].filter(e=>e.getBoundingClientRect().top>=b.top-1&&e.getBoundingClientRect().bottom<=b.bottom+1).length});assert.ok(rows>=5);
  await box.fill('model-3');await box.evaluate(e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,isComposing:true})));
  assert.deepEqual(await page.evaluate(()=>selected),[]);await page.keyboard.press('Escape');
  for(const id of ['once','unknown']){await page.evaluate(id=>paint(id),id);assert.equal(await trigger.count(),0)}
  for(const id of ['child','nested','team']){
    await page.evaluate(id=>paint(id),id);await trigger.click();await box.fill('model-2');
    await page.evaluate(id=>paint(id,false),id);assert.equal(await page.locator('.dmo-panel').count(),0);assert.equal(await trigger.getAttribute('aria-disabled'),'true');
    await page.evaluate(id=>paint(id),id);await trigger.click();await box.fill('model-2');await box.press('Enter');await page.locator('.dmo-panel').waitFor({state:'hidden'});
  }
  assert.deepEqual(await page.evaluate(()=>selected.map(([id])=>id)),['child','nested','team']);assert.deepEqual(errors,[]);
  console.log('PASS synthetic directories: exact child/nested/team targets, denied, once, unknown, IME, hidden current, scroll rows='+rows);
}finally{await browser.close()}
