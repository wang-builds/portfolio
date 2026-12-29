// Times are simulated local event times, same date and time zone.
// WA = warehouse confirms stop, PICK = carrier acceptance scan.
const tickets=[
  {id:'T-81',name:'原单核对',pieces:[{id:'P1',wh:'WA',whTime:'10:06',scan:''}]},
  {id:'T-82',name:'物流先行',pieces:[{id:'P2',wh:'OUT',whTime:'10:01',scan:'10:02'}]},
  {id:'T-83',name:'两件拆包',pieces:[{id:'P3',wh:'WA',whTime:'10:06',scan:''},{id:'P4',wh:'OUT',whTime:'10:05',scan:'10:09'}]},
  {id:'T-84',name:'回执冲突',pieces:[{id:'P5',wh:'WA',whTime:'10:06',scan:'10:09'}]},
  {id:'T-85',name:'回执缺失',pieces:[{id:'P6',wh:'',whTime:'',scan:''}]}
];
const supportState=()=>({index:0,steps:tickets.map(()=>({warehouse:false,carrier:false}))});
let support=supportState();
const diagnoses={
  wait:['待核实','先查缺失的记录，不能仅凭面单认定已经交接。','还在核对交接情况，暂时不能确认能否停发。'],
  held:['仓库确认停发','仓库保留停发回执，客服核对前台物流状态是否更新。','仓库已确认停发，目前没有查到揽收记录。'],
  sent:['承运商已揽收','物流专员申请拦截并索取处理编号，未获回执前不承诺成功。','查到了揽收记录，需要联系承运商核实能否拦截。'],
  clash:['记录冲突','请仓库和物流主管核对实物、单号及扫描记录，先同步申请拦截。升级给系统支持核实事件顺序。','仓库显示停发，但物流有揽收记录，需双方核实，暂不能确认拦截结果。'],
  missing:['回执不足','仓库值班员查交接清单，物流专员核对扫描延迟。请系统支持核查回传。','暂时没有查到有效交接回执，无法确认包裹是否离仓。']
};
function determine(part,checked){
  if(!checked.warehouse||!checked.carrier)return 'wait';
  if(part.scan)return part.wh==='WA'?'clash':'sent';
  return part.wh==='WA'?'held':'missing';
}
function inspectTicket(ticket,checked){
  const events=[
    ['09:58','商家后台','已生成面单，页面显示“已发货”'],
    ['10:03','支付记录','全额退款成功'],
    ['10:04','订单系统','发出停发请求，等待仓库确认']
  ];
  const result=ticket.pieces.map(p=>{
    if(checked.warehouse)events.push([p.whTime||'10:12','仓库 · '+p.id,
      p.wh==='WA'?'确认已停发':p.wh==='OUT'?'仓库登记已出库':'查询时没有回执']);
    if(checked.carrier)events.push([p.scan||'10:12','物流 · '+p.id,
      p.scan?'承运商揽收扫描':'查询时未见揽收扫描']);
    const key=determine(p,checked);
    const [state,action,response]=diagnoses[key];
    const timing=p.scan&&checked.carrier?
      (p.scan<'10:03'?'揽收早于退款。':p.scan>'10:04'?'揽收晚于停发请求，请查仓内交接时差。':'需核对秒级时间。'):'';
    return {id:p.id,key,state,action,response,timing};
  });
  events.sort((a,b)=>a[0].localeCompare(b[0]));
  const done=checked.carrier&&checked.warehouse;
  const need=[!checked.warehouse?'仓库回执':'',!checked.carrier?'物流扫描':''].filter(Boolean).join('、');
  const status=done?(result.length>1?'分包处理':result[0].state):'待查'+need;
  const reply='您好，这笔订单的退款已成功。'+result.map(p=>(result.length>1?'包裹 '+p.id+' ':'')+p.response).join('')+'我会在 10:30 前反馈核查进展。';
  const internal=done?result.map(p=>p.id+' · '+p.state+'。'+p.timing+p.action).join('\n'):'待查 '+need+'。请仓库优先核实并暂停仍可控制的包裹，已交接的同步询问承运商。';
  const evidence=events.map(([at,src,description])=>at+'  '+src+'  '+description).join('\n');
  const escalate=result.some(p=>['clash','missing'].includes(p.key));
  const handoff=escalate?
    '升级排查 · 按工单号与包裹号比对停发请求、仓库回传和揽收扫描。核实重试、乱序和缺失，不能直接判定软件故障。':
    '复核要点 · 对照同店正常包裹，记录面单生成、停发确认和物流扫描的先后。';
  const body=[
    '工单 '+ticket.id+' · 10:12 快照 · '+status,
    '来电 · 已经退款了，为什么页面还写着已发货？',
    '',evidence,'','给客户的答复草稿',reply,'','内部跟进',internal,
    handoff,'复现 · 在测试店创建同样数量的包裹，打印面单后退款，按上方时间顺序回放事件，逐包核对状态。未查到的记录保留为空。',
    '预期 · 区分打单、仓库确认与实际揽收。实见 · 商家后台显示已发货，支付侧已退款。',
    '负责人 · 售后值班员 10:30 前回访。待取得每个包裹的最终去向、核对页面状态并告知客户后结单。当前未结单。'
  ].join('\n');
  return {events,result,reply,internal,status,body,done};
}
function showSupport(){
  heading('02','售后技术支持 · 商家服务','退款后，货到哪了？','10:12，商家来电。先查仓库回执和承运商记录，再逐个包裹决定下一步。换一张工单，比较同一句话背后的不同情况。');
  const ticket=tickets[support.index],checked=support.steps[support.index];
  const ticketView=inspectTicket(ticket,checked);
  const {events,reply,internal,status,body,done,result}=ticketView;
  const risky=result.some(p=>p.key!=='held');
  desk.innerHTML=selectBar('切换工单',tickets.map(t=>t.name),support.index,'sample')+
  `<div class="grid"><section class="paper">
    <div class="line"><h2>${ticket.id} · 事件记录</h2><span>${ticket.pieces.length} 个包裹</span></div>
    <div class="row"><button id="wh" ${checked.warehouse?'disabled':''}>${checked.warehouse?'已查仓库':'查仓库回执'}</button>
    <button id="carrier" ${checked.carrier?'disabled':''}>${checked.carrier?'已查物流':'查物流扫描'}</button></div>
    <ol class="steps">${events.map(([time,source,description])=>`<li><time>${time}</time><div><b>${source}</b>${description}</div></li>`).join('')}</ol>
    <p class="muted">同一天、同一时区。10:12 的“未见”只代表查询结果，不能当作未发货的证明。</p>
  </section>
  <section class="paper" id="decision" tabindex="-1">
    <div class="line"><h2>处理建议</h2><span>跟进中</span></div>
    <div class="callout ${risky?'warn':''}"><strong>${status}</strong>${done?result.map(p=>`<p>${p.id} · ${p.state}。${p.timing}${p.action}</p>`).join(''):internal}</div>
    <h3>对客户怎么说</h3>
    <p class="quote">${reply}</p>
    <p class="muted">模拟话术。10:30 是约定的进展反馈时间，无法保证届时完成拦截。</p>
    <p class="muted"><a id="tryCall" href="https://wang-builds.github.io/clickdrill/support-zh.html" target="_blank" rel="noreferrer noopener">换你接电话，试试四张工单 ↗</a></p>
    <details><summary>什么情况下能结单？</summary><p>把每个包裹的实际去向与商家端状态核对一致，记录处理凭据，回访后再结单。涉及多个包裹时，不能因第一个停发就关闭整单。</p></details>
  </section></div>`;
  for(const b of desk.querySelectorAll('[data-sample]'))b.onclick=()=>{
    support.index=Number(b.dataset.sample);showSupport();focusOn(desk.querySelector('[aria-pressed=true]'));
  };
  for(const [id,key] of [['wh','warehouse'],['carrier','carrier']])byId(id).onclick=()=>{
    checked[key]=true;showSupport();focusOn(checked.warehouse&&checked.carrier?'decision':checked.warehouse?'carrier':'wh');
  };
  report('售后跟进单',body,status);
  guide('为什么不直接让客户拒收？','先确定实物在哪。包裹可能只生成了面单，也可能已被承运商接收。拆包时一件能停发，另一件还需跟物流协调。先告知已证实的事实，再约定反馈时间。','在“两件拆包”先查物流再查仓库，最后应得到两种结论。切到“回执冲突”检验升级路径。这里是虚构的工作流，未接物流或支付平台。实际处理按商家与承运商的约定执行。');
}
