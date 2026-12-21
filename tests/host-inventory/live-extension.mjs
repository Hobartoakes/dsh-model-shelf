export function probe(ctx,h,fault) {
  ctx.inject(['slots'],scope=>{
    const slot=(part,options,render)=>{const name='conversation.input.model.'+part;scope.slots.inject(name,()=>scope.slots.register({name,...options},render));};
    if(fault)slot('options',{id:'probe-failure'},function Broken(){const [fail,set]=React.useState(false);if(fail){window.__probeCrash=true;throw Error('LAB_EXPECTED_FAULT')}return h('button',{role:'menuitem',onClick:()=>set(true)},'Fail test extension')});
    slot('label',{},({model})=>h('span',{'data-lab':'label'},'LAB '+model.name));
    slot('options',{id:'shelf-probe'},({openPane,locked})=>h('button',{type:'button',role:'menuitem',disabled:locked,'data-model-menu-pane':'shelf-probe','data-lab':'options',onClick:()=>openPane({key:'shelf-probe',title:'Probe pane'})},'Extension test'));
    slot('pane',{key:'shelf-probe'},({dismiss,locked})=>h('button',{type:'button',autoFocus:true,'data-lab':'pane',disabled:locked,onClick:dismiss},'Close probe'));
  });
}
