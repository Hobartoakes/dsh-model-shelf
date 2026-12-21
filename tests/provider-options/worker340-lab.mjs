import assert from 'node:assert/strict';
import { createRequire, registerHooks, isBuiltin } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const route = 'openai-codex';
export const activeModel = 'gpt-5.4', plainModel = 'shelf-fixture-no-reasoning';
export const fastOnly = 'shelf-fixture-fast', ultraOnly = 'shelf-fixture-ultrafast', unknownTier = 'gpt-5.5-fixture';
export const catalogRows = [
  { slug: activeModel, service_tiers: [{ id: 'priority' }, { id: 'ultrafast' }], default_verbosity: 'high', default_reasoning_level: 'medium', supported_reasoning_levels: ['low','medium','high'].map(effort => ({ effort })) },
  { slug: plainModel, default_verbosity: 'low', supported_reasoning_levels: [] },
  { slug: fastOnly, additional_speed_tiers: ['fast'] },
  { slug: ultraOnly, additional_speed_tiers: ['ultrafast'] },
  // Would match the owner's model-name fallback without account metadata.
  { slug: unknownTier, service_tiers: [{ id: 'turbo' }] },
].map(row => ({ ...row, visibility: 'list', support_verbosity: true, context_window: 120000, display_name: row.slug }));

function syntheticCredentials() {
  const records = new Map();
  const b64 = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const access = b64({ alg: 'none' }) + '.' + b64({ 'https://api.openai.com/auth': { chatgpt_account_id: 'fixture-account' } }) + '.fixture';
  const values = new Map([['OPENAI_CODEX_SUBSCRIPTION_OAUTH', JSON.stringify({ type: 'oauth', access, refresh: 'fixture-only', accountId: 'fixture-account', expires: Date.now() + 86400000 })]]);
  return { resolve: key => values.has(key) ? { value: values.get(key), source: 'fixture' } : undefined,
    set: (key, v) => values.set(key, v), unset: key => values.delete(key),
    readRecord: key => records.get(key), async modifyRecord(key, fn) { const value = await fn(records.get(key)); records.set(key, value); return value; } };
}

import { dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
// Fail closed if this internal worker is launched by hand under a daily profile.
const modules = resolve(process.argv[2] ?? '');
assert.equal(dirname(modules), fileURLToPath(new URL('../artifacts', import.meta.url)));
assert.match(basename(modules), /^codex-profile-[a-zA-Z0-9]+$/);
for (const [key, dir] of Object.entries({ DSH_HOME:'dsh-home', DSH_AGENTS_HOME:'agents-home', HOME:'user', USERPROFILE:'user', TEMP:'tmp' })) {
  assert.equal(process.env[key], join(modules,dir), 'isolated worker required: ' + key);
}
assert.equal(process.cwd(), join(modules,'cwd'));
import { isolateNetwork } from './local-transport.mjs';
import { hash } from 'node:crypto';
const net=isolateNetwork();
const real=process.argv[4];
assert.equal(hash('sha256',await readFile(real)),'dce6be76bf6ef3975f546cfdfbc179dde93943c0bbe115b98bde75794af3fc53');
async function bootHost(root){
  const require=createRequire(join(dirname(process.execPath),'resources/app.asar/dsh/package.json'));
  const audit=registerHooks({resolve(id,context,next){
    if(context.parentURL===pathToFileURL(real).href && !isBuiltin(id)){try{return next(id,context)}catch{return next(id,{...context,parentURL:pathToFileURL(join(dirname(process.execPath),'resources/app.asar/dsh/main.mjs')).href})}}
    return next(id,context);
  }});
  const fromPin = name=>import(pathToFileURL(name==='dsh-codex-subscription'?real:require.resolve(name)));

  const [{ Context }, { Loader }, { SettingsForms }, connection, codex] = await Promise.all([
    '@deepseek-ai/cordis','@deepseek-ai/cordis-plugin-loader','@deepseek-ai/dsh-settings','@deepseek-ai/dsh-client-connection','dsh-codex-subscription'
  ].map(fromPin));
  const ctx = new Context(), routes = new Map(), writes = [];
  const provide = (key, svc) => ctx.reflect.provide(key, svc);
  const mount = async (plugin, config) => { const f = ctx.plugin(plugin, config); await f.await(); assert.equal(f.state, 2 /* FiberState.ACTIVE */, 'host plugin ' + (plugin.name ?? 'anonymous')); };
  const noop = () => () => {};
  provide('credentials', syntheticCredentials());
  provide('webServer', { host: '127.0.0.1', protocol: 'http:', register(r) { assert.ok(!routes.has(r.path)); routes.set(r.path, r); return () => routes.delete(r.path); } });
  let adapter;
  provide('llm', { registerAdapter(ids, a) { assert.deepEqual(ids, [route]); adapter = a; return noop(); }, emitAdaptersUpdated() {} });
  provide('attachments', { imageLimits: { maxMessageImageBytes: 1024 } });
  provide('web', { searchProviders: new Map(), fetchProviders: new Map(), registerSearchProvider: noop, registerFetchProvider: noop });
  provide('tools', { register: noop });
  const profile = process.env.DSH_HOME, configPath = join(profile, 'fixture-config.json');
  await writeFile(configPath, '{}', { flag: 'wx' });
  const readConfig = async () => JSON.parse(await readFile(configPath));
  provide('profileContext', { home: profile, name: 'offline-fixture' });
  await mount(Loader, { baseUrl: pathToFileURL(join(root, 'fixture.cjs')).href });
  const loader = ctx.get('loader'), id = 'fixture-codex';
  loader.builtins['dsh-codex-subscription'] = codex;
  provide('configEditor', {
    entries: () => [...loader.entries()], configuration: () => [...loader.entries()].map(entry => ({ entry, inherited: {}, override: entry.options.config ?? {} })),
    async edit(entry, transform) {
      assert.equal(entry.options.id, id);
      const before = await readConfig(), next = await transform(before, {});
      const changed = [...new Set([...Object.keys(before), ...Object.keys(next)])].filter(k => JSON.stringify(before[k]) !== JSON.stringify(next[k]));
      assert.equal(changed.length, 1); assert.ok(['outputVerbosity', 'reasoningSummary', 'speedMode'].includes(changed[0])); writes.push(changed[0]);
      await writeFile(configPath, JSON.stringify(next)); await loader.update(id, { config: await readConfig() });
    }
  });
  await mount(SettingsForms); provide('connection',{fetch:{register(r){routes.set(r.path,r);return noop()}}});
  await loader.root.update([{ id, name: 'cordis:dsh-codex-subscription', config: {} }]); await loader.await();
  const entry = loader.resolve(id); await entry.fiber?.await();
  assert.equal(entry.fiber?.state,2,'connector entry must be ACTIVE');
  assert.ok(adapter, 'Codex must register the real PiAiAdapter');
  const models = await adapter.listModels(route);
  const selected = await Promise.all(catalogRows.map(async ({ slug: id }) => {
    assert.ok(models.some(model => model.id === id), 'synthetic catalog must reach the real adapter: ' + id);
    const { name, reasoning } = await adapter.resolveModel(route, id);
    return { id, name, reasoning };
  }));
  return { routes, connection: ctx.get('connection'), models: selected, writes, readConfig, dispose: async () => { try { await ctx.fiber.dispose(); } finally { audit.deregister(); } },
    async request(model, effort) {
      for await (const chunk of adapter.stream({ provider: route, model, ...(effort ? { reasoningEffort: effort } : {}), messages: [{ role: 'user', content: [{ type: 'text', text: 'fixture' }] }], signal: AbortSignal.timeout(10000) })) { /* consume the actual builder/serializer */ }
    }
  };
}
const host=await bootHost(modules);
const rpc={async call(path,method,payload,signal){
  const route=host.routes.get(path+'/'+method); assert.ok(route);
  const req=new Request('http://localhost'+route.path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'client-request',method,rpcId:'lab',payload}),signal});
  const r=await route.fetch(req);assert.equal(r.status,200);return (await r.json()).result;
}};
import {createCodexOptions} from '../../src/codex-options.js';
import {openProviderDrafts} from '../../src/provider-option-panel.js';
const open=async(model,effort)=>{let state;const drafts=openProviderDrafts(createCodexOptions(rpc),{sessionId:'lab',provider:route,model,epoch:1,reasoningActive:!!effort},()=>true,next=>state=next);await drafts.load();return {drafts,row:id=>state.rows.find(r=>r.option.id===id)};};
try {
  const send=(model=activeModel,effort='high')=>net.next(host,model,effort);
  const initial=await send();assert.equal(initial.reasoning.effort,'high');
  for(const [field,value,expected] of [['outputVerbosity','low','low'],['outputVerbosity','default','high'],['reasoningSummary','concise','concise'],['reasoningSummary','detailed','detailed'],['reasoningSummary','none',undefined],['reasoningSummary','auto',initial.reasoning.summary],['speedMode','fast','priority'],['speedMode','ultrafast','ultrafast'],['speedMode','standard',undefined]]){
    const ui=await open(activeModel,'high');assert.ok(ui.row(field),'missing '+field);
    const before=host.writes.length;ui.drafts.edit(field,{set:value});await ui.drafts.save(field);assert.equal(ui.row(field).result,'applied',field);ui.drafts.close();
    assert.equal(host.writes.length,before+1);const reopened=await open(activeModel,'high');assert.equal(reopened.row(field).value,value);reopened.drafts.close();
    const wire=await send();const got=field==='speedMode'?wire.service_tier:field==='outputVerbosity'?wire.text.verbosity:wire.reasoning.summary;assert.equal(got,expected,field+' '+value);console.log('PASS',field,value,got??'omitted');
  }
  for(const level of ['low','medium','high'])assert.equal((await send(activeModel,level)).reasoning.effort,level);
  assert.equal((await net.next(host,plainModel)).reasoning,undefined);assert.equal(net.forbidden,0);console.log('PASS 3.4.0',host.writes.length,'saves',net.requests,'serialized',net.forbidden,'forbidden');
} finally {await host.dispose();net.dispose()}
