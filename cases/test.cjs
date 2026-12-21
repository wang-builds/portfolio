// Run with Node.js. Load only local rules, without any browser dependencies.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const src = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const getRules=(file,exports)=>new Function("'use strict';\n"+src(file)+"\nreturn {"+exports+"}")();

const stock=getRules('launch.js','firstSheet,validateSheet,trial,replay,progressLaunch,stockStatus,launch');
const good=[{code:'00127',factor:'12',loose:'3'},{code:'00416',factor:'6',loose:'1'}];
assert.deepEqual(stock.validateSheet(stock.firstSheet()).map(r=>[r.ok,r.actual,r.expected]),[[false,23,27],[false,19,19]]);
stock.progressLaunch();
assert.equal(stock.launch.step,0);
for(const factor of ['-12','12.0','12a','', ' 12','1e2','0','0012','1000']){
  assert.equal(stock.validateSheet([{...good[0],factor},good[1]])[0].ok,false);
}
const offset=stock.validateSheet([{...good[0],factor:'10',loose:'7'},good[1]])[0];
assert.equal(offset.actual,27);
assert.equal(offset.ok,false);
assert.ok(stock.validateSheet([good[0],{...good[1],code:'00127'}]).every(r=>!r.ok));
stock.launch.rows=good;
assert.equal(stock.stockStatus().current,27);
for(const expected of [25,27,27,27]){stock.progressLaunch();assert.equal(stock.stockStatus().current,expected)}
assert.equal(stock.replay([...stock.trial,...stock.trial]).current,27);
assert.equal(stock.stockStatus().passed,false);
stock.launch.answer='14';
assert.equal(stock.stockStatus().passed,true);
console.log('Opening stock, offsetting errors, identifier loss, invalid input, repeated transactions and operator check OK');

const {tickets,inspectTicket}=getRules('support.js','tickets,inspectTicket');
const expected=[
 ['T-81','P1','仓库确认停发'],['T-82','P2','承运商已揽收'],
 ['T-83','P3','仓库确认停发'],['T-83','P4','承运商已揽收'],
 ['T-84','P5','记录冲突'],['T-85','P6','回执不足']
];
const facts=[];
for(const t of tickets){
  for(const checked of [{},{warehouse:true},{carrier:true}]){
    assert.ok(inspectTicket(t,checked).result.every(r=>r.key==='wait'));
  }
  const view=inspectTicket(t,{warehouse:true,carrier:true});
  const times=view.events.map(e=>e[0]);
  assert.deepEqual(times,[...times].sort());
  assert.match(view.body,/当前未结单/);
  for(const r of view.result)facts.push([t.id,r.id,r.state]);
}
assert.deepEqual(facts,expected);
const query=()=>execFileSync('sqlite3',['-batch','-noheader','-separator','|',':memory:'],{input:src('trace.sql'),encoding:'utf8'}).trim().split('\n').map(row=>row.split('|'));
assert.deepEqual(query().map(([ticket,parcel,,,result])=>[ticket,parcel,result]),expected);
console.log('Browser rules and SQLite match the six expected parcel results including a repeated scan and missing receipt');

const {scenes,advance,handover}=getRules('shift.js','scenes,advance,handover');
for(const [i,scene] of scenes.entries()){
  const at=(phases,clock='16:45',deferred=false)=>handover(scene,phases,clock,deferred);
  assert.equal(at([0,0,0],'16:20').urgent.length,0);
  assert.equal(at([0,0,0]).urgent.length,i===1?2:1);
  assert.equal(at([0,0,0],scene.work[0][3]).urgent.length,1);
  const board=[0,0,0];
  for(const step of [1,2,3]){
    board[0]=advance(board[0],scene.work[0]);assert.equal(board[0],step);
    assert.equal(at(board).closed.length,0);
  }
  assert.equal(at([5,0,0],'16:45',true).open[0].id,scene.work[1][0]);
  assert.equal(at([5,4,4],'16:45',true).open[0].activeDue,'17:10');
  assert.equal(at([5,4,4],'17:10',true).urgent.length,1);
  assert.equal(advance(5,scene.work[0]),4);
  for(const k of [0,1,1,2,2])board[k]=advance(board[k],scene.work[k]);
  assert.equal(at(board).open.length,0);
  assert.equal(at(board).closed.length,3);
  assert.match(at(board).body,/复查未通过/);
}
console.log('Three shift scenarios, escalation, reminder timing, rescheduling, recheck and history OK');
