export function sessionProbe(ctx) {
  const runs=[];const restored=[];let started=false;const log=(...args)=>console.log('SHELFLAB',...args);
  ctx.inject(['subagents','agents'],scope=>{
    const svc=scope.subagents;
    svc.registerProvider({name:'shelf-once',capabilities:{agentOptions:false,agentPreset:false,outputSchema:false,depthLimit:false},inheritsParentContext:false,async start(){return {id:crypto.randomUUID(),result:Promise.resolve({output:[{type:'text',text:'ok'}],stopReason:'completed'}),async dispose(){}}}});
    scope.on('agent/created',({agent})=>{
      if(started){restored.push([agent.id,agent.model.current()?.model]);return;}started=true;log('ROOT');
      setTimeout(()=>exercise(agent).catch(e=>{globalThis.openLab();log('FAIL',String(e.message).slice(0,180),e.stack?.split('\n')[1])}),500);
    });
    async function exercise(root){
      const signal=AbortSignal.timeout(45000);const team=scope.get('agentTeams');
      const guard=(v,msg)=>{if(!v)throw Error(msg)};const provider='shelf-fixture';
      log('TEAM',!!team,'depth',svc.resolveMaxDepth(),'initial',root.model.current()?.model);
      if(team)await team.setEnabled(root,true,signal);
      const start=async(parent,name,kind='spawn')=>{
        const a=await svc.startActivation({parent,name,provider:kind,label:name,prompt:[{type:'text',text:'fixture only'}],delivery:kind==='spawn'?'caller':'parent',signal});
        runs.push(a.result);log(name,'started');return a.childId;
      };
      const choose=(id,model)=>svc.selectModelByUser({childSessionId:id,provider,model},signal);
      const parentModel=root.model.current()?.model; const first=await start(root,'alpha');const sibling=await start(root,'beta');
      const a=scope.agents.get(first), b=scope.agents.get(sibling);guard(a&&b,'missing live child');
      if(team){guard(team.isEnabled(a)&&team.isEnabled(b),'team mode not inherited');const task=await team.createTask(a,{subject:'shelf-probe',description:'temporary fixture'},signal);guard(team.listTasks(b).some(t=>t.id===task.id),'team task missing');log('SHARED_TASK');}
      const old=b.model.current().model;guard(old==='fixture-b','unexpected initial sibling');
      await choose(first,'fixture-a');guard(a.model.current().model==='fixture-a'&&b.model.current().model===old&&root.model.current().model===parentModel,'child leaked');log('ISOLATED');
      const once=await start(root,'single','shelf-once');let refused=false;try{await choose(once,'fixture-a')}catch{refused=true}guard(refused,'one-shot selection accepted');log('ONCE_REFUSED');
      const nested=await start(a,'inner');await choose(nested,'fixture-b');guard(scope.agents.get(nested).model.current().model==='fixture-b'&&a.model.current().model==='fixture-a'&&b.model.current().model===old&&root.model.current().model===parentModel,'nested leaked');log('NESTED');
      globalThis.openLab();const done=await Promise.all(runs);guard(done.every(x=>x.stopReason==='completed'),'model stream failed');
      guard(!scope.agents.get(first),'child not released');restored.length=0;
      const cold=await choose(first,'fixture-b');guard(cold.selected.model==='fixture-b','cold switch');
      await choose(first,'fixture-a');guard(restored.some(([id,m])=>id===first&&m==='fixture-b'),'cold route not persisted');
      guard(root.model.current().model===parentModel,'parent changed');log('COLD');log('DONE');
    }
  });
}
