// Fixtures belong to a single shop, a single count sheet and one store room.
// Barcodes are strings. A pack factor is used only when reading full packs.
const items=[
  {name:'燕麦奶',sku:'00127',unit:'盒',pack:12,cartons:2,loose:3,code:'00127',factor:'10'},
  {name:'柚子茶',sku:'00416',unit:'瓶',pack:6,cartons:3,loose:1,code:'416',factor:'6'}
];
const opening=item=>item.cartons*item.pack+item.loose;
const firstSheet=()=>items.map(i=>({code:i.code,factor:i.factor,loose:String(i.loose)}));
function validateSheet(rows){
  return rows.map(({code,factor,loose},i)=>{
    const ref=items[i],errors={},expected=opening(ref);
    if(code!==ref.sku) errors.code='对照原条码，保留前导零';
    if(rows.some((r,j)=>i!==j&&r.code===code)) errors.code='两个商品用了相同编码，请核实原单';
    if(!/^[1-9]\d{0,2}$/.test(factor)) errors.factor='箱规限 1 至 999 的整数';
    else if(Number(factor)!==ref.pack) errors.factor='核对每箱数量';
    if(!/^(0|[1-9]\d{0,3})$/.test(loose)) errors.loose='散件限 0 至 9999 的整数';
    else if(Number(loose)!==ref.loose) errors.loose='散件与盘点不符';
    const actual=/^[1-9]\d{0,2}$/.test(factor)&&/^(0|[1-9]\d{0,3})$/.test(loose)?ref.cartons*Number(factor)+Number(loose):null;
    return {expected,actual,errors,ok:!Object.keys(errors).length};
  });
}
const launchState=()=>({rows:firstSheet(),step:0,answer:'',reverted:false,entries:[]});
let launch=launchState();
const launchPhases=[
 ['待试卖','模拟卖出 2 盒','用测试单 S-17 卖出两盒燕麦奶，检查库存是否同步减少。'],
 ['已试卖','按原单退回 2 盒','用 S-17 的原单做可二次销售的退货，退货单号 R-17。'],
 ['已退货','再次提交 R-17','模拟断网后重试同一笔退货。库存不应再加 2 盒。'],
 ['重复退货已拦截','','现在请店员独立完成另一道盘点题。']
];
const trial=[
  {id:'S-17',amount:-2,description:'销售 2 盒'},
  {id:'R-17',amount:2,description:'原单退货 2 盒'},
  {id:'R-17',amount:2,description:'原单退货 2 盒'}
];
function replay(entries){
  const seen=new Set();
  let current=opening(items[0]);
  const log=[];
  for(const {id,amount,description} of entries){
    if(seen.has(id)){
      log.push('重试 '+id+' 已拦截，库存仍为 '+current+' 盒');
      continue;
    }
    seen.add(id);
    const old=current;
    current+=amount;
    log.push(id+' '+description+'，'+old+' → '+current);
  }
  return {current,log};
}
function progressLaunch(){
  if(launch.step<trial.length && validateSheet(launch.rows).every(x=>x.ok)){
    launch.entries.push(trial[launch.step]);
    launch.step=launch.entries.length;
    launch.reverted=false;
  }
}
function stockStatus(){
  const checks=validateSheet(launch.rows),bad=checks.filter(x=>!x.ok).length;
  const passed=launch.step===3&&launch.answer==='14';
  const {current}=replay(launch.entries);
  const stage=bad?'暂缓导入':passed?'本轮模拟验收通过':launch.step===3?'待店员复做':launchPhases[launch.step][0];
  return {checks,bad,passed,current,stage};
}
function stockReport(){
  const {checks,bad,current,stage}=stockStatus();
  const {log}=replay(launch.entries);
  return [
   '南街店 · 期初验收单　｜　'+stage,
   '08:30 盘点快照 · 单仓 · 不含在途货。核对期间暂停模拟写入。',
   ...checks.map(({ok,expected,actual,errors},i)=>{
    const item=items[i],row=launch.rows[i];
    return `${item.name} · 原码 ${item.sku} / 录入 ${row.code||'空'} · ${item.cartons} 箱 × ${row.factor||'?'} + ${row.loose||'?'} = ${actual??'无效'}${item.unit}，盘点 ${expected}${item.unit}。${ok?'一致':Object.values(errors).join('，')}`;
   }),
   '初检留痕 · 燕麦奶按 10 盒一箱少算 4 盒，柚子茶编码 416 丢失两位前导零。',
   '',
   ...(launch.step?log.slice(0,launch.step):[launch.reverted?'已恢复到试卖前，测试流水已清除。':'试卖尚未开始。']),
   !bad?'燕麦奶模拟库存 · '+current+' 盒。':'先由店长核对原始标签，修正后复核全部商品。',
   '店员复做 · '+(launch.answer?(launch.answer==='14'?'答对，2 × 6 + 2 = 14 瓶。':'未通过，重讲整箱与散件。'):'待演练。'),
   '交接 · '+(stage==='本轮模拟验收通过'?'请店长另核权限、真实盘点与备份后决定是否切换。':'本轮未验收，保留原系统和原单。'),
   '回退 · 如结果不符，停止切换。记录差异后恢复试卖前快照，逐单核对期间新增流水，避免直接覆盖。'
  ].join('\n');
}
function launchPanel(){
  const {bad,current,passed,stage}=stockStatus();
  const [step,cta,hint]=launchPhases[launch.step];
  return `<div class="line"><h2>收银台复测</h2><span>测试环境</span></div>
    ${bad?`<div class="callout warn"><strong>${bad} 项商品待核</strong>先核对商品编码、箱规和散件。数量凑对也不能放过错误的箱规。</div>`:
    `<div class="sig"><div><small>燕麦奶余量</small><strong id="balance">${current} 盒</strong></div><div><small>销售与退货</small><strong>${launch.step} / 3</strong></div></div>
    <div class="callout"><strong>${stage}</strong>${passed?'店员已完成复做题。实际切换仍需门店负责人确认。':hint}</div>
    ${launch.reverted?'<p class="muted">已恢复试卖前库存，测试流水已清除。</p>':''}
    ${cta?`<div class="row"><button id="trade">${cta}</button></div>`:
    `<h3>换一件商品，请店员自己算</h3><p>柚子茶有 2 箱，另有 2 瓶散装。应录入多少瓶？</p>
    <div class="switch mt" aria-label="选择瓶数">${['4','12','14'].map(n=>`<button type="button" data-answer="${n}" aria-pressed="${launch.answer===n}">${n} 瓶</button>`).join('')}</div>
    ${launch.answer?`<p class="valid ${passed?'':'warn'}">${passed?'正确，2 箱 × 6 瓶 + 2 瓶 = 14 瓶。':'整箱先换算成瓶，再加上 2 瓶散装。请再试一次。'}</p>`:''}`}
    ${launch.step?'<button class="quiet mt" id="rollback">回退到试卖前</button>':''}`}
    <hr class="rule">
    <h3>给店员的操作卡</h3>
    <ol><li>先核门店和盘点时间，编码列按文本处理。</li><li>看箱身标签，整箱换成最小单位，再加散件。</li><li>卖出和退回各查一次库存。遇到卡顿，先查原单再重试。</li></ol>`;
}
function showLaunch(){
  heading('01','软件实施 · 客户培训','燕麦奶为什么少了 4 盒？','南街店要换收银系统。拿盘点单核对导入草稿，再模拟一笔销售和两次相同的退货请求。');
  desk.innerHTML=`<div class="grid">
  <section class="paper">
   <div class="line"><h2>盘点单与导入草稿</h2><span>南街店 · 08:30</span></div>
   <p class="muted">对照原码和盘点数量，修改白框或按原单更正。</p>
   ${items.map((it,i)=>`<div class="stock">
      <b>${it.name}</b><span class="mono">原码 ${it.sku}</span>
      <small style="grid-column:1/-1">${it.cartons} 箱 × ${it.pack} ${it.unit} + ${it.loose} ${it.unit}散装 = ${opening(it)} ${it.unit}</small>
      <div class="fields">${[['code','商品编码'],['factor','每箱'+it.unit+'数'],['loose','散件数']].map(([field,label])=>`<label>${label}<input inputmode="numeric" maxlength="16" autocomplete="off" id="${field}${i}" aria-label="${it.name}${label}" aria-describedby="note${i}"></label>`).join('')}</div>
      <div class="valid" id="note${i}"></div></div>`).join('')}
   <div class="row"><button id="fix">按盘点单更正</button><button class="quiet" id="undo">还原错表</button></div>
   <p class="muted mt" id="locking"></p>
  </section>
  <section class="paper" id="pos"></section></div>`;
  launch.rows.forEach((row,i)=>Object.keys(row).forEach(k=>{
    const f=byId(k+i);
    f.value=row[k];
    f.oninput=()=>{
      row[k]=f.value;
      launch.reverted=false;
      updateLaunch();
    };
  }));
  byId('fix').onclick=()=>{
    launch.rows=items.map(i=>({code:i.sku,factor:String(i.pack),loose:String(i.loose)}));
    showLaunch(); focusOn('trade');
  };
  byId('undo').onclick=()=>{launch=launchState(); showLaunch();focusOn('factor0')};
  updateLaunch();
  guide('培训后，怎么知道店员真的会了？','用另一种商品、另一组数量请店员自己录。观察他是否先核原码、区分整箱和散件，再按原单退货。即使库存件数没变，箱规错了也会影响下次补货。','如更改每箱数量，再调整散件让总量刚好相等，校验仍应拦下。这里仅模拟两件商品的数量、编码和重复退货，不验证成本、税额、收款或正式系统的恢复。');
}
function updateLaunch(){
  const {checks,bad,stage}=stockStatus();
  const locked=launch.step>0;
  checks.forEach(({errors,ok,actual,expected},i)=>{
   for(const field of ['code','factor','loose']){
    const f=byId(field+i);
    f.setAttribute('aria-invalid',String(Boolean(errors[field])));
    f.disabled=locked;
   }
   const desc=actual===null?'无有效数量':(actual===expected?'数量相符':`${actual<expected?'少':'多'} ${Math.abs(actual-expected)} ${items[i].unit}`);
   byId('note'+i).textContent=`${actual===null?'':'草稿 '+actual+' '+items[i].unit+' · '}${desc}${ok?'，编码相符':'。'+Object.values(errors).join('，')}`;
   byId('note'+i).className='valid'+(ok?'':' warn');
  });
  byId('fix').disabled=!bad;
  byId('undo').disabled=locked;
  byId('locking').textContent=locked?'试卖中已锁定期初数据，回退后可修改。':bad?'这里只改本页的导入副本，原单保留。':'两项已核对。下一步到收银台复测。';
  byId('pos').innerHTML=launchPanel();
  if(byId('trade'))byId('trade').onclick=()=>{progressLaunch();updateLaunch();focusOn(byId('trade')?'trade':document.querySelector('[data-answer]'))};
  if(byId('rollback'))byId('rollback').onclick=()=>{launch.entries=[];launch.step=0;launch.answer='';launch.reverted=true;updateLaunch();focusOn('trade')};
  document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
    launch.answer=b.dataset.answer;updateLaunch();focusOn(document.querySelector('[data-answer="'+launch.answer+'"]'));
  });
  report('上线验收单',stockReport(),stage);
}
