const byId=id=>document.getElementById(id);
const desk=byId('desktop');
const routes={
  launch:{show:showLaunch,reset:()=>{launch=launchState()}},
  support:{show:showSupport,reset:()=>{support=supportState()}},
  shift:{show:showShift,reset:()=>{shift=shiftState()}}
};
let route='launch';
function focusOn(what){
  const target=typeof what==='string'?byId(what):what;
  if(!target)return;
  target.focus({preventScroll:true});
  const r=target.getBoundingClientRect();
  if(r.bottom>window.innerHeight-16||r.top<14){
    const box=target.closest('article,section');
    if(box&&box.offsetHeight<window.innerHeight-16) box.scrollIntoView({block:'start'});
    else target.scrollIntoView({block:'center'});
  }
}
function heading(number,role,title,description){
  document.title=role+' · 贺洋的岗位实操';
  byId('heading').innerHTML=`<div class="eyebrow"><span><b>${number} / 03</b>${role}</span><span>模拟案例</span></div>
    <h1 tabindex="-1">${title}</h1><p class="lead">${description}</p>`;
}
function guide(question,answer,boundary){
  byId('guide').innerHTML=`<details><summary>${question}</summary><p>${answer}</p></details>
  <details><summary>如何复测？有哪些限制？</summary><p>${boundary}</p></details>`;
}
function report(name,body,status){
  byId('reportName').textContent=name;
  byId('report').textContent=body+'\n\n贺洋 · 个人岗位实操 · 模拟数据，非实际业务记录';
  byId('message').textContent=status;
  byId('notice').textContent='下载受限时可长按选取记录。刷新页面会重置演示。';
}
function selectBar(label,options,selected,key){
  return `<div class="switch" role="group" aria-label="${label}">${options.map((opt,i)=>`<button data-${key}="${i}" aria-pressed="${selected===i}">${opt}</button>`).join('')}</div>`;
}
function changeRoute(){
  const raw=location.hash.slice(1);
  const target=tickets.findIndex(t=>raw==='support/'+t.id);
  const name=target>=0?'support':raw;
  if(target>=0)support.index=target;
  route=Object.hasOwn(routes,name)?name:'launch';
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+route)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  routes[route].show();
  window.scrollTo(0,0);
}
byId('save').onclick=()=>{
  const content=byId('report').textContent;
  const title=byId('reportName').textContent;
  const address=route==='support'?'support/'+tickets[support.index].id:route;
  const text='贺洋 · '+title+'\n'+content+'\nhttps://wang-builds.github.io/portfolio/work/#'+address+'\n';
  const notice=byId('notice');
  try{
    const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download=title+'-模拟.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    notice.textContent='已请求下载当前记录。若浏览器拦截，请长按选取上方文字。';
  }catch{notice.textContent='此浏览器无法下载，请选取上方文字。'}
};
byId('print').onclick=()=>window.print();
byId('restart').onclick=()=>{
  routes[route].reset();
  changeRoute();
  document.querySelector('h1').focus({preventScroll:true});
};
if(location.protocol==='file:')byId('offline').hidden=true;
window.addEventListener('hashchange',changeRoute);
changeRoute();
