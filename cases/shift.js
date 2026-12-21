// All deadlines and escalation paths are conventions of these fictional teams.
const scenes=[
 {
  name:'商场楼层',role:'楼层营运 · 商户协调',title:'活动券到底扣了几次？',
  brief:'午班巡场，商户发现同一张券有两条核销记录。先确认顾客实际扣了几次，再把尚未解决的事交给晚班。',
  figures:['券码 K08','流水 3 条','净核销 1 次'],
  evidence:'14:02 核销 1 次，14:03 撤销 1 次，14:05 再核销 1 次。活动台账净核销为 1，顾客账户还要单独确认。',
  lesson:'为什么流水相符，仍要回访？',
  point:'活动台账和顾客看到的余额可能更新时间不同。先解释复核依据，再约回访时间。只记录券尾号和处理结果，避免在群里传顾客截图。',
  work:[
   ['F07','服务台 · K08 重复扣券投诉','服务台主管','16:30','核对活动台账与顾客券包，回访前不重复补券。','台账净扣 1 次，顾客券包仍显示扣了两次。','活动后台复核撤销回写，服务台再次联系顾客。','撤销已同步，券包净扣 1 次，顾客回访确认。'],
   ['F09','二楼 · 活动立牌与收银规则不符','企划与商户店长','17:00','暂停使用旧立牌，核对活动范围和收银规则。','','','已换新立牌，现场试扫，店员复述排除品类正确。'],
   ['F12','中庭 · 导览缺少临时展位','楼层营运','17:30','请活动方确认展位号，更新服务台和导览牌。','','','导览和服务台口径相符，现场走查可找到展位。']
  ]
 },
 {
  name:'餐厅值班',role:'门店管理 · 高峰交接',title:'出了餐，顾客拿到了吗？',
  brief:'晚高峰前复盘午班。先找出尚未交付的订单，分清后厨出餐和前台交付，再安排下一班的岗位。',
  figures:['午班 48 单','交付 46 单','待核 2 单'],
  evidence:'取餐记录比出餐记录少 2 单。D16 和 D19 都没有取餐确认，须逐一核实。先核对是否已领，避免重复制作。',
  point:'预先安排一人负责出餐对号，一人负责领取确认。不能用厨房出餐时间代替顾客取餐时间。重复制作或补偿由当班负责人按门店规则处理。',
  lesson:'高峰时怎样避免一单做两次？',
  work:[
   ['D16','堂食 · 顾客仍在等餐','前台领班','16:25','核单号、出餐记录和交付人，同步向顾客说明。','前台已叫号但顾客仍未拿到。','由领班协调后厨核对去向，重新约定反馈时点。','顾客确认已取餐，前台完成交付登记。'],
   ['D19','外带 · 缺少领取记录','取餐岗','16:35','查交接班记录并核对实际领取情况。','','','确认顾客已取，原交付人补记交接时间。'],
   ['D21','晚高峰 · 新人未独立交接','值班经理','17:15','安排带教，模拟同名不同单号的两笔取餐。','','','新人按单号逐一复核，两份模拟订单交付正确。']
  ]
 },
 {
  name:'租后服务',role:'租后管家 · 报修跟进',title:'已报完工，住户还在等？',
  brief:'接班前核查三条服务记录。区分接单、到场和住户验收，未取得同意不安排人员入户。',
  figures:['报修单 H03','到场 1 次','验收待确认'],
  evidence:'住户报修衣柜推拉门卡顿，维修端已点完工。回访时住户反映仍会卡住。仅有工单状态，不能确认已修复。',
  point:'先确认问题是否仍存在，说明复检的目的和大概时长。预约前征得住户同意，无法接通时保留待跟进记录，交班单不留门锁信息或联系方式。',
  lesson:'遇到住户和维修方说法不同怎么办？',
  work:[
   ['H03','报修 · 衣柜推拉门卡顿','租后管家','16:40','查维修记录，回访住户，询问是否同意复检。','住户确认仍卡顿，同意预约复检。','协调维修方复检，重新约定时段，完成后再回访。','复检完成，住户确认推拉顺畅。'],
   ['H06','公共区域 · 快递架标识不清','物业前台','17:00','核对分区，现场检查更换后的标识。','','','现场走查分区与标识一致，已向住户反馈。'],
   ['H08','入住 · 门禁使用答疑','管家助理','17:30','说明办理入口，引导住户自行操作，不代收密码。','','','住户完成操作，确认能正常使用。']
  ]
 }
];
const shiftState=()=>({index:0,boards:scenes.map(scene=>scene.work.map(()=>0)),deferred:scenes.map(()=>false),later:scenes.map(()=>false)});
let shift=shiftState();
const shiftLabels=['待分派','待复查','复查未通过','已升级','已核实','待回访'];
function advance(stage,record){
  if(stage===0)return 1;
  if(stage===1)return record[5]?2:4;
  if(stage===2)return 3;
  if(stage===3||stage===5)return 4;
  return stage;
}
function handover(scene,board,now,deferred=false){
  const records=scene.work.map(([id,name,owner,due,plan,failed,retry,verified],i)=>{
    const phase=board[i],closed=phase===4;
    const history=[plan];
    if(phase>=2&&failed)history.push('复查未通过，'+failed);
    if(phase>=3&&retry)history.push('升级处理，'+retry);
    if(i===0&&deferred)history.push('二次复查时未收到确认，已约定晚班 17:10 再核。');
    if(closed)history.push('复核凭据 · '+verified);
    const next=['交给'+owner+'，请对方确认接单。','核查处理结果，记录现场或回访凭据。',retry,'确认升级结果，完成二次复查。','无需交给下一班。','17:10 前由晚班联系'+owner+'核实结果并回访，仍无反馈则报值班负责人。'][phase];
    const activeDue=phase===5?'17:10':due;
    const late=!closed&&now>=activeDue;
    const label=(late?'到期 · ':'')+shiftLabels[phase];
    return {id,name,owner,due,activeDue,phase,closed,late,next,history,label};
  });
  const open=records.filter(t=>!t.closed).sort((a,b)=>a.activeDue.localeCompare(b.activeDue));
  const closed=records.filter(t=>t.closed);
  const urgent=open.filter(t=>t.late);
  const lines=records=>records.map(t=>
    `${t.id} ${t.name} · ${t.label}\n${t.owner} / 原定 ${t.due} 复查\n${t.history.join('\n')}${t.closed?'':'\n下一步 · '+(t.late?'立即报值班负责人并更新进度。':'')+t.next}`
  ).join('\n\n')||'无';
  const status=`待交接 ${open.length} 项，已核实 ${closed.length} 项，到期未结 ${urgent.length} 项`;
  const body=[scene.name+' · '+now+' 值班快照',status,'接班前原始记录 · '+scene.evidence,'','未结事项（按下次复查时间）',lines(open),'','已核实事项',lines(closed),'','接班人复述未结单号、负责人和下次复查节点。仅记录模拟结果，未实际指派。'].join('\n');
  return {records,open,closed,urgent,status,body};
}
function showShift(){
  const {index}=shift;
  const scene=scenes[index],board=shift.boards[index];
  const now=shift.deferred[index]&&board[0]===4?'17:10':shift.later[index]?'16:45':'16:20';
  const {records,open,closed,urgent,status,body}=handover(scene,board,now,shift.deferred[index]);
  heading('03',scene.role,scene.title,scene.brief);
  desk.innerHTML=selectBar('选择业务场景',scenes.map(s=>s.name),index,'place')+
  `<div class="grid"><section class="paper">
    <div class="line"><h2>当班事项</h2><span>模拟时间 ${now}</span></div>
    <p class="muted">分派后要复查。未通过的事项留给下一班跟进。</p>
    <div class="list">${records.map((t,i)=>`<article class="ticket" id="task${i}" tabindex="-1">
      <div class="line"><small class="mono">${t.id} / ${t.activeDue}</small><b class="status ${t.closed?'':'warn'}">${t.label}</b></div>
      <h3>${t.name}</h3><p>${t.owner} · ${t.history.at(-1)}</p>
      ${t.phase===2?`<p class="warn">下一步 · ${t.next}</p>`:''}
      ${t.closed?'':`<button class="mt ${i?'soft':''}" data-task="${i}" aria-label="${t.id} ${['分派','复查结果','升级处理','已获复核凭据','','17:10 晚班回访'][t.phase]}">${['分派','复查结果','升级处理','已获复核凭据','','17:10 晚班回访'][t.phase]}</button>`}
      ${t.phase===3?'<button class="soft mt" id="defer">未确认，交晚班</button>':''}
    </article>`).join('')}</div>
  </section>
  <section class="paper">
    <div class="line"><h2>交接概览</h2><span>${scene.name}</span></div>
    <div class="sig"><div><small>待交接</small><strong>${open.length}</strong></div><div><small>已核实</small><strong>${closed.length}</strong></div><div><small>到期未结</small><strong>${urgent.length}</strong></div></div>
    <div tabindex="-1" class="callout ${open.length?'warn':''}"><strong>${open.length?'先跟进 '+open[0].id:'本班三项均已核实'}</strong>
      ${urgent.length?'到期未结，立即同步值班负责人并约定新反馈时间。':''}${open[0]?.next||'交班单保留复查经过，可下载留档。'}</div>
    <button id="later" class="soft" ${now!=='16:20'?'disabled':''}>${now!=='16:20'?'已到 '+now:'模拟时间到 16:45'}</button>
    <hr class="rule"><h3>接班前的原始记录</h3>
    <p class="muted">${scene.figures.join(' · ')}</p><p class="mt">${scene.evidence}</p>
  </section></div>`;
  for(const b of desk.querySelectorAll('[data-place]'))b.onclick=()=>{
    shift.index=Number(b.dataset.place);showShift();focusOn(desk.querySelector('[aria-pressed=true]'));
  };
  for(const b of desk.querySelectorAll('[data-task]'))b.onclick=()=>{
    const i=Number(b.dataset.task);
    board[i]=advance(board[i],scene.work[i]);showShift();
    focusOn(byId('task'+i).querySelector('button')||byId('task'+i));
  };
  if(byId('defer'))byId('defer').onclick=()=>{
    board[0]=5;shift.deferred[index]=true;showShift();
    focusOn(byId('task0'));
  };
  byId('later').onclick=()=>{shift.later[index]=true;showShift();focusOn(byId('later').closest('section').querySelector('.callout'));};
  report('现场交班单',body,status);
  guide(scene.lesson,scene.point,'第一次复查第一条会失败。升级后选“未确认，交晚班”，再核对负责人、17:10 和剩余事项的排序。推进到 16:45 检查未结提醒。时点、分工和回执均为演示假设，按钮只推进模拟剧情，不表示真实服务已完成。');
}
