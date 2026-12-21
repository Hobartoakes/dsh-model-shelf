import {probe} from './live-extension.mjs';
import {sessionProbe} from './live-sessions.mjs';
import { readFile, writeFile, mkdir, access, mkdtemp } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { assertShelfGeometry, assertFlatFavoritesUnchanged } from '../host-layout-checks.mjs';
import { selectCarrier, createIsolation, browserEnvironment, normalizeArchive, assertRuntimeVersion, parseStartupURL, redact, withFingerprintGuard, createProcessOwner, assertListenerClosed } from '../clean-profile-support.mjs';

// Opt-in Windows integration against the official built frontend; never the daily GUI.
const root = fileURLToPath(new URL('../../', import.meta.url));
const carrier = selectCarrier(process.env);
const iconNetworkTest = process.env.DSH_TEST_ICON_NETWORK === '1';
const fixtureProviderId = iconNetworkTest ? 'huggingface' : 'shelf-fixture';
const iconURL = 'https://unpkg.com/@lobehub/icons-static-png@1.97.0/light/huggingface-color.png';
const packageVersion = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')).version;
const archive = normalizeArchive(process.argv[2] ?? join(root, 'dist-draft', `dsh-model-shelf-${packageVersion}.tgz`), root);
const expectedVersion = process.env.DSH_TEST_EXPECTED_VERSION;
const protectedOrigins = ['http://127.0.0.1:59983', 'http://127.0.0.1:19387', process.env.DSH_TEST_ACTIVE_ORIGIN, process.env.DSH_WEB_URL].filter(Boolean).map(value => new URL(value).origin);
const runId = `${expectedVersion ?? 'desktop'}-${Date.now()}-${randomUUID().slice(0, 8)}`;
const evidenceDir = join(root, 'tests', 'artifacts', `supplement-${runId}`);
await mkdir(evidenceDir, { recursive: true });
// Keep Windows profile operation paths short and within an explicitly chosen test root.
const runRoot = await mkdtemp(join(process.env.DSH_TEST_RUN_ROOT ?? tmpdir(), 'model-shelf-clean-'));
const fixture = await createIsolation(runRoot, carrier.command, process.env);
if (carrier.electron) fixture.env.ELECTRON_RUN_AS_NODE = '1';
const owner = createProcessOwner(fixture);
const profileName = 'shelf-validation';
const profileDir = join(fixture.env.DSH_HOME, 'profiles', profileName);
const patch = join(profileDir, 'cordis.patch.yml');
const desktopFiles = ['package.json', 'cordis.patch.yml', 'pnpm-lock.yaml', 'node_modules/dsh-model-shelf/package.json', 'node_modules/dsh-model-shelf/lib/client.js'].map(name => join(homedir(), '.dsh', 'profiles', 'desktop', name));
const secrets = [];
const safe = text => redact(text, secrets).replaceAll(homedir(), '[user-home]');
const sha = data => createHash('sha256').update(data).digest('hex');
const checks = [], phases = [];
const result = { success: false, packageVersion, checks, phases, protectedOrigins, runRoot, evidenceDir, environmentNames: Object.keys(fixture.env).sort(), credentialCopies: false, realModelCalls: false, installScripts: false, carrier: carrier.electron ? 'Windows Desktop' : 'explicit Node + official runCli wrapper' };
let browser, server, serverURL;
const pass = name => { checks.push(name); console.log(`PASS ${name}`); };
const runCLI = (args, timeout) => owner.run(carrier.command, [...carrier.args, ...args], timeout);
async function stopServer() {
  if (!server) return;
  await owner.stop(server);
  if (serverURL) await assertListenerClosed(serverURL);
  server = null; serverURL = null;
}
async function startServer() {
  assert.ok(!server, 'Previous server must be stopped');
  server = owner.launch(carrier.command, [...carrier.args, '--profile', profileName, '--host', '127.0.0.1', '--port', '0', '--no-open']);
  const current = server;
  return new Promise((resolveReady, reject) => {
    const timer = setTimeout(() => finish(Error('Clean server startup timed out: ' + safe(current.output).slice(-12000))), 120000);
    const finish = (error, url) => { clearTimeout(timer); current.child.stdout.off('data', inspect); current.child.stderr.off('data', inspect); error ? reject(error) : resolveReady(url); };
    const inspect = () => {
      try {
        const url = parseStartupURL(current.output, protectedOrigins);
        if (url) { serverURL = url; secrets.push(url.href, url.searchParams.get('token')); finish(null, url); }
      } catch (error) { finish(error); }
    };
    current.child.stdout.on('data', inspect); current.child.stderr.on('data', inspect);
    current.done.then(() => finish(Error(`Clean server exited ${current.receipt.code}: ${safe(current.output).slice(-12000)}`)));
  });
}
const providerFile = join(runRoot, 'fixture-provider.mjs');
const providerStats = join(runRoot, 'fixture-provider-stats.json');
const catalogFile = join(runRoot, 'fixture-catalog.json');
async function prepareProvider() {
  // A credential-free profile has no models (observed rc2 pilot). Substitute only
  // the external provider adapter, never the native catalog/directory/RPC/slots.
  const req = !carrier.electron && createRequire(createRequire(resolve(carrier.args[0])).resolve('@deepseek-ai/dsh/package.json'));
  const llmFile = req ? req.resolve('@deepseek-ai/dsh-llm') : join(dirname(carrier.args[1]), '../../dsh-llm/lib/index.js');
  await writeFile(providerStats, JSON.stringify({ listModels: 0, resolveModel: 0, streams: 0 }));
  await writeFile(catalogFile, JSON.stringify(['fixture-a', 'fixture-b']));
  await writeFile(providerFile, `// TEST ONLY: local scripted model without upstream access.\nimport { LlmAdapter } from ${JSON.stringify(pathToFileURL(llmFile).href)};\nimport { readFileSync, writeFileSync, watchFile, unwatchFile } from 'node:fs';\nconst statsFile = ${JSON.stringify(providerStats)};\nconst catalogFile = ${JSON.stringify(catalogFile)};\nconst count = key => { const stats = JSON.parse(readFileSync(statsFile)); stats[key]++; writeFileSync(statsFile, JSON.stringify(stats)); };\nclass FixtureAdapter extends LlmAdapter {\n  providerInfo(provider) { return { id: provider, name: 'Model Shelf TEST ONLY' }; }\n  async listModels(provider) { count('listModels'); return JSON.parse(readFileSync(catalogFile)).map(id => ({ provider, id, name: 'TEST ONLY ' + id })); }\n  async resolveModel(provider, model) { count('resolveModel'); return { provider, id: model, name: 'TEST ONLY ' + model, context: { contextWindow: 10000 }, reasoning: { defaultEffort: 'low', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } }; }\n  async *stream() {count('streams');await Promise.race([globalThis.labReady,new Promise(r=>setTimeout(r,20000))]);yield {type:'block-start',index:0,blockType:'text'}; yield {type:'text-delta',index:0,text:'ok'};yield {type:'block-end',index:0,block:{type:'text',text:'ok'}};yield {type:'finish',reason:{kind:'stop'}};}\n}\nexport const inject = ['llm'];\nexport function apply(ctx) {\n  globalThis.labReady=new Promise(r=>globalThis.openLab=r);(${sessionProbe.toString()})(ctx);ctx.llm.registerAdapter([${JSON.stringify(fixtureProviderId)}], new FixtureAdapter());\n  const changed = () => ctx.emit('llm/adapters-updated');\n  watchFile(catalogFile, { interval: 200 }, changed);\n  ctx.effect(() => () => unwatchFile(catalogFile, changed));\n}\n`);
  result.providerFixture = 'TEST ONLY scripted local adapter and registration probes';
}
const onboardingPatch = [
  {id:'subagent',config:{maxDepth:3}},
  { id: 'ui-settings-models', config: { credentialOnboarding: false } },
  { id: 'workspace-controller', config: { documentsDirectory: join(runRoot, 'documents'), documentsLookupTimeoutMs: 10000 } },
  { id: 'agent-default-model', config: { provider: fixtureProviderId, model: 'fixture-b' } },
  { insert: [{ id: 'shelf-test-provider', name: providerFile }] },
];
async function writePatch(disabled) {
  const rows = disabled === undefined ? onboardingPatch : [...onboardingPatch, { id: 'model-shelf', disabled }];
  await writeFile(patch, JSON.stringify(rows, null, 2) + '\n');
}
async function runtimeIdentity(actual) {
  const manifests = {};
  if (!carrier.electron) {
    const req = createRequire(resolve(carrier.args[0]));
    const cliPath = req.resolve('@deepseek-ai/dsh/package.json');
    const cli = createRequire(cliPath);
    const webPath = cli.resolve('@deepseek-ai/dsh-web-app/package.json');
    const web = createRequire(webPath);
    for (const [name, path] of Object.entries({ cli: cliPath, appBoot: cli.resolve('@deepseek-ai/dsh-app-boot/package.json'), webApp: webPath, frontend: web.resolve('@deepseek-ai/dsh-web-frontend/package.json') })) {
      const pkg = JSON.parse(await readFile(path, 'utf8')); assert.equal(pkg.version, actual, `${name} actual version`); manifests[name] = { path, version: pkg.version };
    }
    const frontend = await readFile(join(dirname(manifests.frontend.path), 'dist', 'index.html'));
    assert.ok(frontend.length > 0); manifests.frontend.entrySHA256 = sha(frontend);
  }
  return { actual, manifests };
}
async function checkBoot(label, expected) {
  const url = await startServer();
  console.log(`Isolated ${label}: ${url.origin}`);
  const context = await browser.newContext({ locale: 'zh-CN', viewport: { width: 1280, height: 1000 } });
  const phase = { label, origin: url.origin, expectedPlugin: expected, pageErrors: [], consoleErrors: [], blockedExternalRequests: [] }; phases.push(phase);
  await context.route('**/*', async route => {
    const requestURL = new URL(route.request().url());
    if(requestURL.origin===url.origin && (route.request().resourceType()==='script'||requestURL.pathname.includes('combo')||requestURL.pathname.endsWith('.js'))){
      const res=await route.fetch();const body=await res.body();const mark='return { apply, inject, makeModelPicker };';
      if(body.includes(mark)){console.log('LAB client probe mounted');const mount='ctx.plugin({inject:["slots"],apply(c){('+probe.toString()+')(c,h,'+JSON.stringify(process.env.SHELF_LAB_FAULT==='1')+');}});';const hook='return { inject, makeModelPicker, apply(ctx){ '+(process.env.SHELF_LAB_FIRST==='1'?mount+'apply(ctx);':'apply(ctx);'+mount)+' } };';return route.fulfill({response:res,body:body.toString().replace(mark,hook)});}
      return route.fulfill({response:res,body});
    }
    if (requestURL.origin === url.origin) return route.continue();
    if (iconNetworkTest && requestURL.href === iconURL) { phase.iconRequests = (phase.iconRequests ?? 0) + 1; return route.continue(); }
    phase.blockedExternalRequests.push(requestURL.origin); return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => phase.pageErrors.push(safe(error.message)));
  page.on('console', message => { if (['error', 'warning'].includes(message.type())) phase.consoleErrors.push(safe(message.text())); });
  try {
    await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.equal(new URL(page.url()).search, '');
    await page.waitForFunction(() => Array.isArray(window.__DSH_BOOT__?.entries), { timeout: 30000 });
    const previewContinue = page.getByRole('button', { name: '继续', exact: true });
    await previewContinue.waitFor({ state: 'visible', timeout: 20000 });
    await previewContinue.click(); await previewContinue.waitFor({ state: 'hidden' });
    const graph = await page.evaluate(() => window.__DSH_BOOT__.entries.map(({ id, url }) => ({ id, url })));
    const entry = graph.find(row => row.id === 'dsh-model-shelf');
    assert.equal(Boolean(entry), expected);
    assert.ok(graph.some(row => row.id === '@deepseek-ai/dsh-client-ui-model-selection'));
    phase.clientIds = graph.map(row => row.id);
    const create = page.getByRole('button', { name: /新会话|新对话|New conversation|New chat/ }).first();
    if (await create.count()) await create.click();
    if (expected) {
      const response = await context.request.get(new URL(entry.url, url.origin + '/').href);
      assert.equal(response.status(), 200);
      const served = await response.text();
      phase.servedClientSHA256 = sha(served);
      await writeFile(join(evidenceDir, `${label}-served-client.js`), served);
      // The official host strips local debug trailers and emits combo source maps.
      // Assert the complete executable body, not byte equality of its transport.
      const built = (await readFile(join(root, 'lib/client.js'), 'utf8')).replace(/(?:\r?\n)?\/\/# sourceURL=[^\r\n]*(?:\r?\n)?$/, '').replace(/(?:\r?\n)?\/\/# sourceMappingURL=[^\r\n]*(?:\r?\n)?$/, '');
      assert.ok(served.includes(built), 'Official combo contains the exact built plugin executable body');
      await page.locator('style[data-plugin="dsh-model-shelf"]').waitFor({ state: 'attached', timeout: 30000 });
      const trigger = page.locator('.dmo-trigger');
      await trigger.waitFor({ state: 'visible', timeout: 30000 }); await trigger.click();
      await page.locator('.dmo-panel').waitFor({ state: 'visible', timeout: 10000 });
      if (label === 'installed' && expectedVersion === '0.3.0-rc.4') {
        await page.locator('.dmo-settings summary').click();
        await page.getByRole('button', { name:'使用原生菜单', exact:true }).click();
        await trigger.waitFor({state:'detached',timeout:5000});
        const native = page.getByRole('button', { name:/^选择模型，当前|^请选择模型$|^Select model/ }).first();
        await native.click({timeout:5000}); await page.locator('[data-model-menu]').waitFor({timeout:5000});
if(process.env.SHELF_LAB_FAULT==='1'){await page.getByText('Fail test extension',{exact:true}).click({timeout:3000});await page.waitForFunction(()=>window.__probeCrash===true);await page.keyboard.press('Escape');console.log('PASS fault triggered');}else{
      const option=page.locator('[data-lab=options]'), pane=page.locator('[data-lab=pane]');
      await option.waitFor({timeout:4000});assert.equal(await option.count(),1);assert.ok(await page.locator('[data-lab=label]').count()>0);
      await option.click();await pane.waitFor({timeout:3000});assert.ok(await pane.evaluate(e=>e===document.activeElement));
      await page.keyboard.press('Escape');await option.waitFor({timeout:3500});assert.ok(await option.evaluate(e=>e===document.activeElement));
      await option.click();await pane.click();await page.locator('[data-model-menu]').waitFor({state:'detached'});assert.ok(await native.evaluate(e=>e===document.activeElement));console.log('PASS real label options pane focus return and dismiss');
      }
        await page.getByRole('button',{name:'恢复模型书架',exact:true}).click();
        await trigger.click({timeout:5000}); await page.locator('.dmo-panel').waitFor();
        assert.equal(await page.locator('.dmo-restore').count(),0); phase.reversibleNative = true;
      }
      await page.keyboard.press('Escape');
      await page.locator('button[id^=dsh-session-panel-toggle-]').first().click({timeout:3000});await page.waitForTimeout(400);await page.getByText('alpha',{exact:true}).first().click({timeout:3000});await page.waitForTimeout(500);      const picker=page.locator('.dmo-trigger');const current=async m=>{await picker.filter({hasText:'fixture-'+m}).waitFor({timeout:4500});assert.equal(await picker.count(),1);};
      const change=async (from,to)=>{await current(from);await picker.click();assert.equal(await page.locator('.dmo-provider-options').count(),0);await page.locator('.dmo-row').filter({hasText:'fixture-'+to}).locator('.dmo-select').click({timeout:3500});await page.locator('.dmo-panel').waitFor({state:'detached',timeout:4500});await current(to);};
      const member=async name=>{await page.getByText('未命名',{exact:true}).first().click({timeout:3500});await current('b');await page.locator('button[id^=dsh-session-panel-toggle-]').first().click({timeout:3500});const item=page.getByText(name,{exact:true}).first();await item.click({timeout:3500});if(name!=='single')await page.getByRole('button',{name:new RegExp('切换子智能体.*'+name)}).waitFor({timeout:3500});};
      await change('a','b');console.log('PASS alpha shelf');await member('beta');await change('b','a');console.log('PASS beta shelf');await member('inner');await change('b','a');console.log('PASS nested shelf');await member('alpha');await current('b');await member('single');await page.waitForTimeout(400);assert.equal(await page.getByText('single',{exact:true}).first().evaluate(e=>!!e.closest('button:not(:disabled),[role=button]:not([aria-disabled=true])')),false);await current('b');console.log('PASS one-shot noninteractive');
      for(let i=0;i<120&&!/SHELFLAB (FAIL|DONE)/.test(server.output);i++)await new Promise(r=>setTimeout(r,150));
      assert.match(server.output.match(/SHELFLAB [^\n]*/g)?.join(' ')??'none',/SHELFLAB DONE/);
      assert.deepEqual(phase.pageErrors,[]);console.log('PASS team nested once cold');phase.success=true;phase.probe={first:process.env.SHELF_LAB_FIRST==='1',fault:process.env.SHELF_LAB_FAULT==='1',events:server.output.match(/SHELFLAB [^\n]*/g)};return;
    }
    phase.success = true; pass(`${label}: real client graph, directory and browser UI`);
    if(server)console.log('Lab results',server.output.match(/SHELFLAB [^\n]*/g)??[]);
  } catch (error) {
    await page.screenshot({ path: join(evidenceDir, `${label}-failure.png`) }).catch(() => {});
    const visible = await page.locator('body').innerText().catch(() => '');
    throw Error(safe(error.stack ?? error).slice(0,500)+' '+phase.consoleErrors.slice(-2).join(' ').slice(0,200));
  } finally { try { await context.close(); } finally { await stopServer(); } }
}

try {
  await withFingerprintGuard(desktopFiles, async () => {
    try {
      assert.equal(process.platform, 'win32', 'This opt-in fixture supports Windows only'); await access(carrier.command);
      if (/^https:\/\//.test(archive)) {
        result.archive = archive;
      } else { await access(archive); result.archive = resolve(archive); result.archiveSHA256 = sha(await readFile(archive)); }
      result.clientSHA256 = sha(await readFile(join(root, 'lib/client.js')));
      const actual = assertRuntimeVersion(await runCLI(['--version']), expectedVersion);
      result.runtime = await runtimeIdentity(actual); pass(`actual runtime identity ${actual}`);
      await runCLI(['--profile', profileName, '--from-default-profile', 'web', '--dump-config']);
      await runCLI(['plugin', '--profile', profileName, 'add', archive, '--ignore-scripts'], 180000);
      let manifest = JSON.parse(await readFile(join(profileDir, 'package.json'), 'utf8'));
      assert.deepEqual(Object.keys(manifest.dependencies ?? {}), ['dsh-model-shelf']);
      assert.deepEqual(manifest.dsh.profile.bundles, ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', 'dsh-model-shelf']);
      const installed = JSON.parse(await readFile(join(profileDir, 'node_modules/dsh-model-shelf/package.json'), 'utf8'));
      assert.equal(installed.version, packageVersion); result.installedVersion = installed.version;
      assert.equal(sha(await readFile(join(profileDir, 'node_modules/dsh-model-shelf/lib/client.js'))), result.clientSHA256);
      pass('official CLI installs the exact current archive into only the clean profile');
      await prepareProvider();
      await writePatch(undefined);
      const browserProfile = join(runRoot, 'edge-user-data');
      const privateContext = await chromium.launchPersistentContext(browserProfile, { ...(process.env.DSH_TEST_BROWSER_EXECUTABLE ? { executablePath: process.env.DSH_TEST_BROWSER_EXECUTABLE } : { channel: 'msedge' }), headless: true, env: browserEnvironment(fixture.env, process.env), args: ['--enable-automation'], timeout: 30000 });
      browser = privateContext.browser();
      const cdp = await browser.newBrowserCDPSession();
      const commandLine = await cdp.send('Browser.getBrowserCommandLine');
      assert.equal(commandLine.arguments.find(arg => arg.startsWith('--user-data-dir=')), `--user-data-dir=${browserProfile}`);
      result.browserProfile = browserProfile; result.browserIdentityException = 'USERPROFILE only';
      await cdp.detach();
      await checkBoot('installed', true);
      pass('supplemental isolated session and extension interactions');
    } finally {
      const failures = [];
      try { await browser?.close(); result.browserClosed = true; } catch (error) { failures.push(error.message); }
      try { await stopServer(); } catch (error) { failures.push(error.message); }
      try { await owner.closeAll(); } catch (error) { failures.push(error.message); }
      result.processes = owner.receipts; result.activeProcesses = owner.activeCount;
      try { result.providerStats = JSON.parse(await readFile(providerStats, 'utf8')); assert.ok(result.providerStats.streams>0,'fixture streams expected'); }
      catch (error) { if (error.code !== 'ENOENT') failures.push(error.message); }
      if (failures.length) throw Error(failures.join('\n'));
    }
  }, proof => { result.protectedFiles = proof; });
  pass('protected desktop manifest and patch fingerprints unchanged, all owned processes closed');
  result.success = true;
} catch (error) { result.failure = safe(error.stack ?? error); console.error(result.failure); process.exitCode = 1; }
finally {
  await writeFile(join(evidenceDir, 'result.json'), safe(JSON.stringify(result, null, 2)) + '\n');
  console.log(`Evidence: tests/artifacts/supplement-${runId}/result.json; success=${result.success}`);
}
