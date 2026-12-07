
'use strict';
(function(){
const defaults=()=>({records:[],lists:[],pins:['journal','money','support','recovery'],recent:[],theme:'light',size:'normal',timer:null});
const tools=[
['work','仕事','優先順位・業務','blue','page','仕事 指示 作業'],
['life','暮らし','気持ち・生活','orange','page','生活 気持ち'],
['journal','ジャーナル','一言書く・道流に相談','purple','page','日記 感情'],
['money','お金の管理','支出・支払い・購入相談','khaki','page','家計簿 予算 衝動買い'],
['support','生活サポート','困りごとから選ぶ','blue','page','全体'],
['guides','20か条と道具','既存のガイド','green','page','道具'],
['records','記録・取扱説明書','バックアップ・記録','green','page','記録 保存'],
['energy','エネルギー管理','身体・心・思考の余力','blue','sup','疲労 睡眠'],
['thoughts','一時保管庫','考え事を置く','purple','sup','心配 もやもや'],
['words','言葉の解釈相談','相手の言葉を整理','orange','sup','会話 意味'],
['plans','ゆるい予定管理','期限・延期','khaki','sup','予定 タスク'],
['steps','最初の一歩','手順を細分化','green','sup','行動 動けない'],
['payday','次の給料日まで','資金の見通し','khaki','sup','残高 生活費'],
['wishes','自分の希望','相手と自分の希望','purple','sup','人間関係'],
['hobbies','趣味・勉強の再開','前回の続き','orange','sup','学習 英語'],
['medical','診察前メモ','体調や睡眠','blue','sup','医師 病院'],
['review','自己理解レポート','選んだ記録から振り返る','purple','sup','週間 分析'],
['switch','行動の切り替え','起床・帰宅・就寝','blue','extra','切替 中断'],
['checklist','繰り返しチェックリスト','持ち物・準備','khaki','extra','出勤 忘れ物'],
['decision','決断サポート','候補を比較','orange','extra','選択 迷う'],
['time','時間の逆算','準備・出発時刻','purple','extra','遅刻 移動'],
['recovery','回復リスト','時間・費用・余力から探す','green','extra','休息 お風呂 岩盤浴'],
['quiet','省エネモード','必要なことだけ','green','extra','しんどい つらい 疲れた'],
['joy','小さな幸せ','嬉しかったこと','orange','extra','楽しみ 思い出'],
['stimulus','刺激・負担の記録','音・光・人混みなど','blue','extra','感覚 疲労'],
['boundary','自分を守る境界線','断り方・お願い','purple','extra','人間関係 希望'],
['manual','業務マニュアル','手順・注意点を検索','blue','extra','仕事 作業'],
['translate','曖昧な指示の翻訳','確認する質問を作る','orange','extra','適当 早く 指示'],
['timer','区切りタイマー','集中・休憩','green','extra','過集中 時間'],
['weekly','週間振り返り','7日間の記録を選ぶ','purple','extra','レポート'],
['settings','表示・ホーム設定','文字・配色・お気に入り','khaki','extra','ダークモード 音声 オフライン']
];
tools.push(...compassRenewal.tools);
for(const g of G)tools.push([g[0],g[1],g[2],g[0][0]==='w'?'blue':g[0][0]==='p'?'purple':'green','guide',[g[3],g[4]].join(' ')]);const map=Object.assign(Object.create(null),Object.fromEntries(tools.map(t=>[t[0],t])));
const recordTypes=['recovery','joy','stimulus','boundary','manual','translate','decision','time'];
const txt=(v,n=4000)=>typeof v==='string'&&v.length<=n;
const num=(v,max=999999999)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const dateOK=v=>validMoneyDate(v);
function validExtra(x){return !!x&&Array.isArray(x.records)&&x.records.every(e=>e&&txt(e.id,120)&&dateOK(e.date)&&recordTypes.includes(e.kind)&&Array.isArray(e.values)&&e.values.length<=20&&e.values.every(v=>txt(v,e.kind==='decision'?25000:4000)))&&new Set(x.records.map(e=>e.id)).size===x.records.length&&Array.isArray(x.lists)&&x.lists.every(e=>e&&txt(e.id,120)&&txt(e.title,160)&&['switch','checklist'].includes(e.kind)&&Array.isArray(e.items)&&e.items.length>0&&e.items.length<=50&&e.items.every(t=>t&&txt(t.text,4000)&&typeof t.done==='boolean'))&&new Set(x.lists.map(e=>e.id)).size===x.lists.length&&['pins','recent'].every(k=>Array.isArray(x[k])&&x[k].length<=tools.length&&x[k].every(v=>!!map[v])&&new Set(x[k]).size===x[k].length)&&['light','dark','auto'].includes(x.theme)&&['small','normal','large'].includes(x.size)&&(x.timer===null||x.timer&&num(x.timer.end,9007199254740991)&&num(x.timer.duration,7200)&&x.timer.duration>=60&&['running','paused','done'].includes(x.timer.status)&&num(x.timer.remaining,7200))}
window.mcValid=validExtra;
if(!validExtra(state.extra))state.extra=defaults();
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const button=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
const row=(...items)=>{const d=el('div',undefined,'row');d.append(...items);return d};
const para=t=>el('p',t,'muted');
const panel=$('mcPanel'),home=$('mcHome');
let current='',editId=null,timerHandle=null,reviewSelection=new Set();
function write(status){const ok=save();if(status)status.textContent=ok?'この端末に保存しました。':'保存できませんでした。必要な内容を控えてください。';return ok}
function setTheme(){const dark=state.extra.theme==='dark'||state.extra.theme==='auto'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.mcTheme=dark?'dark':'light';document.documentElement.dataset.mcSize=state.extra.size;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#18221d':'#f7f8f5')}
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change',setTheme);
function remember(id){if(!map[id]||id==='settings'||id==='quiet')return;state.extra.recent=[id,...state.extra.recent.filter(t=>t!==id)].slice(0,6);write()}
const navIds={life2:'navLife',wins2:'navRecords',strengths:'navRecords',reflect2:'navRecords',observe:'navRecords',weekly:'navRecords',settings:'navTools'};
let routing=false;
function routeTo(id){
  if(routing||location.hash==='#'+id)return;
  history.pushState(null,'','#'+id);
}
window.mcRoutePage=p=>{if(p!=='extras')routeTo(p)};
function go(id,{rememberTool=true}={}){
  const t=map[id];
  if(!t)return;
  routeTo(id);
  const nested=routing;
  routing=true;
  try{
    if(rememberTool)remember(id);
    if(id==='buy2'){show('money');moneyTab('check')}
    else if(t[4]==='guide')openGuide(id);
    else if(t[4]==='page')show(id);
    else if(t[4]==='sup'){show('support');openSupport(id)}
    else {show('extras');openExtra(id)}
  } finally {routing=nested}
}
function restoreRoute(){
  routing=true;
  try{
    const id=location.hash.slice(1);
    if(map[id])go(id,{rememberTool:false});
    else show('home');
  } finally {routing=false}
}
window.addEventListener('popstate',restoreRoute);
function todayEnergy(){
  return state.support.energy.find(e=>e.date===day()&&e.levels[0]!==null)?.levels[0];
}
function todayEffort(){
  const val=todayEnergy();
  return val===undefined?'':val<=2?'少ない':val===3?'ふつう':'余裕あり';
}
function syncEnergy(){
  const n=todayEnergy(), selected=n===undefined?'':n<=2?'low':n===3?'mid':'high';
  energy=selected||'mid';step=0;pressed($('energy'),'energy',selected);suggestion();
}
for(const b of $('energy').querySelectorAll('button')){
  b.onclick=()=>{
    const previous=state.support.energy[0];
    const record=supItem({source:'home',levels:[{low:2,mid:3,high:4}[b.dataset.energy],null,null,null,null],sleep:null,note:''});
    const candidate={...state,support:{...state.support,energy:[record,...(previous?.date===day()&&previous.source==='home'?state.support.energy.slice(1):state.support.energy)]}};
    $('mcEnergyStatus').textContent=commit(candidate)?'今日の余力を保存しました。':'余力を保存できませんでした。';
    syncEnergy();
  };
}
function commit(candidate){
  try{persistState(candidate)}
  catch(e){return false}
  state=candidate;storageOK=true;$('storageWarning').hidden=true;renderRecords();return true;
}
function tile(id){const t=map[id],b=button('',()=>go(id),'mc-tile');b.dataset.tone=t[3];b.append(el('b',t[1]),el('small',t[2]));return b}
function group(parent,title,ids){if(!ids.length)return;parent.append(el('h2',title));const grid=el('div',undefined,'mc-grid');ids.forEach(id=>grid.append(tile(id)));parent.append(grid)}
function renderHome(){
  home.replaceChildren();
  syncEnergy();
  group(home,'自分を知る・育てる',['wins2','language2','wants2','atelier']);
  group(home,'生活を整える',['energy','money','work','journal','recovery','buy2','observe','life','support','quiet']);
  renewal.home(home);
  group(home,'お気に入り',state.extra.pins);
  group(home,'最近使った機能',state.extra.recent.filter(x=>!state.extra.pins.includes(x)).slice(0,4));
  const search=el('input');search.type='search';search.placeholder='機能を検索';search.setAttribute('aria-label','全機能検索');
  const matches=el('div',undefined,'mc-grid');
  search.oninput=()=>{
    matches.replaceChildren();
    const q=search.value.trim().toLowerCase();
    if(!q)return;
    tools.filter(t=>[t[1],t[2],t[5]].join(' ').toLowerCase().includes(q)).forEach(t=>matches.append(tile(t[0])));
    if(!matches.children.length)matches.append(para('一致する機能がありません。'));
  };
  const searchBox=el('div',undefined,'mc-search');searchBox.append(search,matches);home.append(searchBox);
  home.append(button('すべてのツール',()=>go('settings')));
}
function clearShare(){$('mcShare').hidden=true;$('mcShareText').value='';$('mcCopyStatus').textContent=''}
function share(title,lines,ask,{clinician=false}={}){$('mcShareText').value=[title,...lines.filter(Boolean),clinician?'相談したいこと：':'道流さん、'+(ask||'一緒に整理してほしい。質問は一つずつお願いします。')].join('\n\n');$('mcShare').hidden=false;$('mcShareApp').hidden=clinician;$('mcShareText').scrollIntoView({block:'center'})}
$('mcCopy').onclick=async()=>{const t=$('mcShareText');if(!t.value.trim())return;try{await navigator.clipboard.writeText(t.value);$('mcCopyStatus').textContent='コピーしました。'}catch(e){t.focus();t.select();$('mcCopyStatus').textContent='選択した文章を手動でコピーしてください。'}};
function card(parent=panel){const c=el('div',undefined,'card');parent.append(c);return c}
function field(parent,label,type='text',value='',opts=[]){const l=el('label',label);let x;if(type==='select'){x=el('select');for(const v of opts){const o=el('option',v);o.value=v;x.append(o)}}else{x=el(type==='textarea'?'textarea':'input');if(type!=='textarea')x.type=type;x.maxLength=type==='textarea'?4000:160;if(type==='number'){x.min=0;x.max=999999999;x.step=1;x.inputMode='numeric'}}x.value=value??'';l.append(x);parent.append(l);return x}
function header(id){panel.replaceChildren();panel.append(row(button('‹ ホーム',()=>show('home'),'ghost small'),button('全機能',()=>go('settings'),'small')),el('h1',map[id][1]),para(map[id][2]));}
function openExtra(id){if(!map[id]||map[id][4]!=='extra')return;current=id;editId=null;clearShare();document.documentElement.classList.toggle('mc-quiet',id==='quiet');header(id);$(navIds[id]||'navTools').setAttribute('aria-current','page');if(compassRenewal.tools.some(t=>t[0]===id))renewal.render(id);else if(id==='settings')settings();else if(id==='quiet')quiet();else if(id==='switch'||id==='checklist')lists(id);else if(id==='decision')decision();else if(id==='time')time();else if(id==='recovery')recovery();else if(id==='timer')timer();else if(id==='weekly')weekly();else generic(id);window.scrollTo(0,0)}
window.mcNavigate=p=>{if(p!=='extras'){document.documentElement.classList.remove('mc-quiet');clearShare();current=''}if(p==='home')renderHome()};
const schemas={
joy:[['嬉しかったこと','textarea'],['またしたいこと・理由（任意）','textarea']],
stimulus:[['負担の種類','select',['音','光','人混み','会話','予定変更','複数の指示','その他']],['どんな状況？','textarea'],['どんな対処をした？（任意）','textarea'],['助かったこと（任意）','textarea']],
boundary:[['場面','textarea'],['引き受けられること（任意）','textarea'],['難しいこと・断りたいこと（任意）','textarea'],['相手にお願いしたいこと（任意）','textarea']],
manual:[['作業名','text'],['手順（1行に1つでもOK）','textarea'],['注意点・困ったとき（任意）','textarea']],
translate:[['実際の指示','textarea'],['前後の状況（任意）','textarea'],['不明点（任意）','textarea'],['自分で確認したいこと（任意）','textarea']]
};
function record(kind,values,id=null){const e={id:id||moneyUid(),date:day(),kind,values};const i=state.extra.records.findIndex(v=>v.id===e.id);if(i>=0)state.extra.records[i]=e;else state.extra.records.unshift(e);return e}
function removeRecord(e,refresh){if(!confirm('この記録を削除しますか？'))return;if(editId===e.id)editId=null;state.extra.records=state.extra.records.filter(x=>x.id!==e.id);write();refresh()}
function generic(kind){const schema=schemas[kind],c=card(),fields=schema.map(a=>field(c,a[0],a[1],a[1]==='select'?a[2][0]:'',a[2]||[]));const status=el('p','','status'),saveBtn=button('記録を保存',()=>{const v=fields.map(x=>x.value.trim());if(!(kind==='stimulus'?v[1]:v[0])){status.textContent='最初の内容を入力してください。';return}record(kind,v,editId);editId=null;fields.forEach((x,i)=>x.value=schema[i][1]==='select'?schema[i][2][0]:'');saveBtn.textContent='記録を保存';write(status);render()},'primary full spaced');c.append(saveBtn,button('道流に相談する',()=>{const v=fields.map(x=>x.value.trim());if(!(kind==='stimulus'?v[1]:v[0])){status.textContent='相談したい内容を入力してください。';return}make(v)},'spaced'),status);
if(kind==='translate')c.append(para('確認例：優先順位・期限・完成の基準を教えてもらえますか？'));
const h=card();h.append(el('h2','保存した記録'));const search=field(h,'キーワード検索','search');const list=el('div');h.append(list);search.oninput=render;
function make(v){share('MY COMPASS｜'+map[kind][1],schema.map((a,i)=>v[i]?a[0]+'：'+v[i]:''),kind==='translate'?'指示の意味を決めつけず、具体的な確認質問と行動案を考えてほしい。':kind==='boundary'?'自分の希望と相手への配慮を両立できる伝え方を一緒に考えてほしい。':undefined)}
function render(){list.replaceChildren();const q=search.value.trim().toLowerCase();const a=state.extra.records.filter(e=>e.kind===kind&&e.values.join(' ').toLowerCase().includes(q));if(!a.length)list.append(para('まだ該当する記録はありません。'));a.forEach(e=>{const d=el('div',undefined,'mc-line');d.append(el('b',kind==='stimulus'?e.values[0]+'：'+e.values[1]:e.values[0]),para(e.date),el('p',schema.slice(kind==='stimulus'?2:1).map((a,i)=>e.values[i+(kind==='stimulus'?2:1)]?a[0]+'：'+e.values[i+(kind==='stimulus'?2:1)]:'').filter(Boolean).join('\n')),row(button('編集',()=>{editId=e.id;fields.forEach((x,i)=>x.value=e.values[i]||'');saveBtn.textContent='変更を保存';c.scrollIntoView({block:'start'})}),button('相談',()=>make(e.values)),button('削除',()=>removeRecord(e,render))));list.append(d)})}render()}
const presets={switch:{'起床':['上体を起こす','水分をとる','次の予定を確認する'],'帰宅':['荷物を置く','着替える','水分をとる','少し休む'],'就寝':['今の作業を区切る','明日の持ち物を確認する','照明を落とす'],'趣味を中断':['進捗をメモする','保存する','次にすることを一つ決める']},checklist:{'出勤前':['財布','スマホ','鍵','必要な持ち物'],'外出前':['財布','スマホ','鍵','行き先・交通'],'旅行前':['予約・チケット','充電器','着替え','必要な薬・日用品']}};
function lists(kind){const c=card(),p=field(c,'ひな形（任意）','select','自分で作る',['自分で作る',...Object.keys(presets[kind])]),title=field(c,'名前'),lines=field(c,'項目（1行に1つ）','textarea'),status=el('p','','status');let editing=null;p.onchange=()=>{if(presets[kind][p.value]){title.value=p.value;lines.value=presets[kind][p.value].join('\n')}};const add=button('保存',()=>{const a=lines.value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);if(!title.value.trim()||!a.length||a.length>50){status.textContent='名前と1〜50項目を入力してください。';return}const prev=state.extra.lists.find(e=>e.id===editing);const item={id:editing||moneyUid(),title:title.value.trim(),kind,items:a.map(t=>({text:t,done:prev?.items.find(i=>i.text===t)?.done||false}))};if(prev)Object.assign(prev,item);else state.extra.lists.unshift(item);editing=null;title.value='';lines.value='';p.value='自分で作る';add.textContent='保存';write(status);render()},'primary full spaced');c.append(add,status);const h=card();h.append(el('h2','保存済みのリスト'));const body=el('div');h.append(body);function render(){body.replaceChildren();const a=state.extra.lists.filter(e=>e.kind===kind);if(!a.length)body.append(para('ひな形を選ぶか、自分のリストを作ってください。'));a.forEach(e=>{const d=el('div',undefined,'mc-line mc-list');d.append(el('h2',e.title));if(kind==='switch'){const next=e.items.find(i=>!i.done);d.append(el('div',next?'次の一歩：'+next.text:'区切りがつきました。','mc-note'));if(next)d.append(button('できた',()=>{next.done=true;write(status);render()},'primary full'))}else e.items.forEach(i=>{const l=el('label');const cb=el('input');cb.type='checkbox';cb.checked=i.done;cb.onchange=()=>{i.done=cb.checked;write(status)};l.append(cb,el('span',i.text));d.append(l)});d.append(row(button('チェックをリセット',()=>{e.items.forEach(i=>i.done=false);write(status);render()}),button('編集',()=>{editing=e.id;title.value=e.title;lines.value=e.items.map(i=>i.text).join('\n');add.textContent='変更を保存';c.scrollIntoView({block:'start'})}),button('削除',()=>{if(confirm('このリストを削除しますか？')){state.extra.lists=state.extra.lists.filter(x=>x.id!==e.id);if(editing===e.id){editing=null;title.value='';lines.value='';add.textContent='保存'}write(status);render()}})));body.append(d)})}render()}
function time(){const c=card(),name=field(c,'予定名（任意）'),at=field(c,'到着したい時刻','time','16:30'),travel=field(c,'移動時間（分）','number','30'),prep=field(c,'準備時間（分）','number','30'),buffer=field(c,'余裕時間（分）','number','10'),result=el('div','','mc-note'),status=el('p','','status');const fmt=n=>{const days=Math.floor(n/1440),m=(n%1440+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+(days<0?'（'+(-days)+'日前）':'')};function calc(){const vals=[travel,prep,buffer].map(x=>x.value===''?NaN:Number(x.value));if(!/^\d{2}:\d{2}$/.test(at.value)||Number(at.value.slice(0,2))>23||Number(at.value.slice(3))>59||!vals.every(v=>num(v,1440))){result.textContent='正しい時刻と0〜1440分の整数を入力してください。';return null}const m=Number(at.value.slice(0,2))*60+Number(at.value.slice(3));return [fmt(m-vals[0]-vals[1]-vals[2]),fmt(m-vals[0]-vals[2]),fmt(m-vals[2]),at.value]}function update(){const a=calc();if(a)result.textContent='準備開始　'+a[0]+'\n出発　　　'+a[1]+'\n到着予定　'+a[2]+'\n予定時刻　'+a[3]}[at,travel,prep,buffer].forEach(x=>x.oninput=update);c.append(result,button('この条件を保存',()=>{if(!calc())return;record('time',[name.value,at.value,travel.value,prep.value,buffer.value],editId);editId=null;write(status);render()},'primary full'),status);const h=card(),list=el('div');h.append(el('h2','保存した逆算'),list);function render(){list.replaceChildren();state.extra.records.filter(e=>e.kind==='time').forEach(e=>{const d=el('div',undefined,'mc-line');d.append(el('b',e.values[0]||'予定'),para('到着 '+e.values[1]),row(button('開く',()=>{editId=e.id;[name,at,travel,prep,buffer].forEach((x,i)=>x.value=e.values[i]);update();c.scrollIntoView({block:'start'})}),button('削除',()=>removeRecord(e,render))));list.append(d)})}update();render()}
function decision(){const c=card(),title=field(c,'何を決めたい？'),wrap=el('div',undefined,'mc-options'),status=el('p','','status');c.append(wrap);let choices=[];function add(v=[]){if(choices.length>=5)return;const d=el('div',undefined,'mc-line'),a=[field(d,'候補名','text',v[0]),field(d,'費用（円・任意）','number',v[1]),field(d,'時間（分・任意）','number',v[2]),field(d,'体力・楽しさ・必要性など','textarea',v[3])];choices.push(a);wrap.append(d);d.append(button('候補を外す',()=>{if(choices.length<=2)return;choices=choices.filter(x=>x!==a);d.remove()}))}add();add();c.append(button('候補を追加（最大5）',()=>add(),'spaced'));function get(){const rows=choices.map(a=>a.map(x=>x.value.trim())).filter(a=>a[0]);if(!title.value.trim()||rows.length<2||rows.some(a=>[1,2].some(i=>a[i]!==''&&!num(Number(a[i]))))){status.textContent='テーマ、2つ以上の候補名、任意の金額・時間を確認してください。';return null}return rows}function make(){const a=get();if(a)share('MY COMPASS｜決断サポート',['テーマ：'+title.value,...a.map(v=>v[0]+'\n費用：'+(v[1]===''?'未入力':v[1]+'円')+'\n時間：'+(v[2]===''?'未入力':v[2]+'分')+'\n考え：'+v[3])],'費用、時間、体力、楽しさ、必要性を比較し、決めつけずに一緒に選びたい。質問は一つずつお願いします。')}c.append(button('比較を保存',()=>{const a=get();if(!a)return;record('decision',[title.value,...a.map(v=>JSON.stringify(v))],editId);editId=null;write(status);render()},'primary full spaced'),button('道流に相談する',make,'spaced'),status);const h=card(),list=el('div');h.append(el('h2','保存した比較'),list);function render(){list.replaceChildren();state.extra.records.filter(e=>e.kind==='decision').forEach(e=>{const d=el('div',undefined,'mc-line');d.append(el('b',e.values[0]),para(e.date),row(button('開く',()=>{editId=e.id;title.value=e.values[0];choices=[];wrap.replaceChildren();for(const v of e.values.slice(1)){try{add(JSON.parse(v))}catch{}}while(choices.length<2)add();c.scrollIntoView({block:'start'})}),button('削除',()=>removeRecord(e,render))));list.append(d)})}render()}
function recovery(){const c=card(),name=field(c,'回復できること'),cost=field(c,'費用の目安（円）','number','0'),minutes=field(c,'必要な時間（分）','number','15'),effort=field(c,'必要な身体の余力','select','少ない',['少ない','ふつう','多い']),note=field(c,'メモ（任意）','textarea'),status=el('p','','status');c.append(button('回復方法を保存',()=>{if(!name.value.trim()||cost.value===''||minutes.value===''||!num(Number(cost.value))||!num(Number(minutes.value),10080)){status.textContent='名前、費用、時間を確認してください。';return}record('recovery',[name.value,cost.value,minutes.value,effort.value,note.value],editId);editId=null;name.value='';note.value='';write(status);render()},'primary full spaced'),status);const h=card();h.append(el('h2','今できそうなことを探す'));const maxCost=field(h,'使える予算（円・空欄は指定なし）','number'),maxTime=field(h,'空き時間（分・空欄は指定なし）','number'),level=field(h,'今の身体の余力','select','指定なし',['指定なし','少ない','ふつう','多い']),hint=para('');h.append(hint);const list=el('div');h.append(list);const latest=state.support.energy[0],pay=state.support.payday;if(latest&&latest.date===day()&&latest.levels[0]!==null){const n=latest.levels[0];h.append(button('今日の余力を反映',()=>{level.value=n<=2?'少ない':n===3?'ふつう':'多い';render()}))}if(pay&&pay.asOf===day()){const calc=cashCalc(pay);if(calc&&calc.left>=0)h.append(button('給料日までの残額を上限にする',()=>{maxCost.value=calc.left;render()}))}h.append(para('残高は手入力の試算です。必要な生活費を優先し、余裕のある範囲で選んでください。'));
[maxCost,maxTime,level].forEach(x=>x.oninput=render);function render(){list.replaceChildren();const n=['少ない','ふつう','多い'];const all=state.extra.records.filter(e=>e.kind==='recovery');const filtered=all.filter(e=>(maxCost.value===''||Number(e.values[1])<=Number(maxCost.value))&&(maxTime.value===''||Number(e.values[2])<=Number(maxTime.value))&&(level.value==='指定なし'||n.indexOf(e.values[3])<=n.indexOf(level.value)));hint.textContent='条件に合うもの '+filtered.length+'件 / '+all.length+'件';if(!filtered.length)list.append(para('条件に合う記録がありません。無料で休むことも選べます。'));filtered.forEach(e=>{const v=e.values,d=el('div',undefined,'mc-line');d.append(el('b',v[0]),para(yen(Number(v[1]))+' ／ '+v[2]+'分 ／ 余力：'+v[3]),el('p',v[4]),row(button('編集',()=>{editId=e.id;[name,cost,minutes,effort,note].forEach((x,i)=>x.value=v[i]);c.scrollIntoView({block:'start'})}),button('削除',()=>removeRecord(e,render))));list.append(d)})}render()}
function quiet(){panel.replaceChildren();panel.append(button('通常のホームに戻る',()=>show('home'),'ghost'),el('h1','今日は省エネモード'),para('今必要なことだけ。全部できなくても構いません。'));const c=card();for(const t of ['水分をとる','何か食べる','処方された薬を指示どおりに服用する（該当する場合）','身体を休める']){const l=el('label',undefined,'inline-check');const cb=el('input');cb.type='checkbox';l.append(cb,el('span',t));c.append(l)}c.append(para('チェックはこの画面だけ。達成率や連続記録はありません。'));for(const [t,q] of [['身体がしんどい','身体がしんどい。今できることを一緒に考えたい。'],['心がしんどい','気持ちがしんどい。まず話を聞いてほしい。'],['何もする気が起きない','負担の少ない過ごし方を一緒に考えたい。'],['考え事が止まらない','考え事を一つずつ整理したい。']])c.append(button(t,()=>share('MY COMPASS｜省エネモード',[q],'無理のない方法を一緒に考えてほしい。質問は一つずつお願いします。'),'full spaced'));c.append(button('回復リストを開く',()=>go('recovery'),'full spaced'));const help=card();help.append(el('h2','ひとりで抱えなくていいとき'),para('今すぐ自分の安全が保てない、急な強い症状がある場合は、身近な人や医療機関に連絡し、緊急時は119へ。このアプリは見守りや緊急通報を自動で行いません。'))}
function timer(){const c=card(),mins=field(c,'集中する時間（分）','number','25'),out=el('div','','mc-big'),msg=para(''),status=el('p','','status');c.append(out,msg,row(button('開始・再設定',()=>{const n=Number(mins.value);if(!Number.isInteger(n)||n<1||n>120){status.textContent='1〜120分で設定してください。';return}if(state.extra.timer?.status==='running'&&!confirm('現在のタイマーを置き換えますか？'))return;state.extra.timer={end:Date.now()+n*60000,duration:n*60,status:'running',remaining:n*60};write(status);tick()}),button('一時停止・再開',()=>{const t=state.extra.timer;if(!t||t.status==='done')return;if(t.status==='running'){t.remaining=Math.max(0,Math.ceil((t.end-Date.now())/1000));t.status=t.remaining?'paused':'done'}else{t.end=Date.now()+t.remaining*1000;t.status='running'}write(status);tick()}),button('終了',()=>{state.extra.timer=null;write(status);tick()})),status,para('画面を閉じると音や通知は保証されません。時刻を保存するため、戻ったときに残り時間を再計算します。強制終了はしません。'));function tick(){const t=state.extra.timer;if(!t){out.textContent='--:--';msg.textContent='時間を決めて始めましょう。';return}let n=t.status==='running'?Math.max(0,Math.ceil((t.end-Date.now())/1000)):t.remaining;if(t.status==='running'&&!n){t.status='done';t.remaining=0;write()}out.textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');msg.textContent=t.status==='done'?'区切りの時間です。水分や休憩をとるか、続けるか選べます。':t.status==='paused'?'一時停止中':'集中時間';}if(timerHandle!==null)clearInterval(timerHandle);timerHandle=setInterval(()=>{if(current!=='timer'||page!=='extras'){clearInterval(timerHandle);timerHandle=null;return}tick()},500);tick()}
function weekly(){const c=card();c.append(button('週間・月間の記録を見る',()=>go('reflect2'),'full'));c.append(para('最近7日間の記録から、共有したいものだけを選びます。お金・診察メモは含めません。'));const d=new Date();d.setDate(d.getDate()-6);const cutoff=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const entries=[...state.journal.map(e=>({id:'j:'+e.id,date:e.date,title:'ジャーナル',body:[e.moods.join('・'),e.text].join('\n')})),...state.support.energy.map(e=>({id:'e:'+e.id,date:e.date,title:'余力',body:energyLines(e).join('\n')})),...state.support.wishes.map(e=>({id:'w:'+e.id,date:e.date,title:'自分の希望',body:wishLines(e).join('\n')})),...state.support.thoughts.map(e=>({id:'t:'+e.id,date:e.date,title:'考え事',body:e.type+'：'+e.text})),...state.support.hobbies.map(e=>({id:'h:'+e.id,date:e.date,title:'趣味・勉強',body:[e.kind,e.name,e.last,e.next].join('\n')})),...state.extra.records.filter(e=>['joy','stimulus','boundary','recovery'].includes(e.kind)).map(e=>({id:'x:'+e.id,date:e.date,title:map[e.kind][1],body:e.values.join('\n')}))].filter(e=>e.date>=cutoff&&e.date<=day()).sort((a,b)=>b.date.localeCompare(a.date));const picks=new Set(),list=el('div',undefined,'mc-list'),status=el('p','','status');c.append(list);entries.forEach(e=>{const l=el('label'),b=el('input');b.type='checkbox';b.onchange=()=>{b.checked?picks.add(e.id):picks.delete(e.id);clearShare()};l.append(b,el('span',e.date+' '+e.title+'：'+e.body.slice(0,100)));list.append(l)});if(!entries.length)list.append(para('まだこの期間の記録はありません。'));c.append(button('選んだ記録で振り返る',()=>{const a=entries.filter(e=>picks.has(e.id));if(!a.length){status.textContent='共有したい記録を選んでください。';return}share('MY COMPASS｜週間振り返り',['対象：'+cutoff+'〜'+day(),'選択：'+a.length+'件',...a.map(e=>e.date+' '+e.title+'\n'+e.body)],'嬉しかったこと、負担になったこと、役立った工夫、次の一週間を一緒に振り返りたい。決めつけず質問は一つずつお願いします。')},'primary full spaced'),status,button('期間を広げる・取扱説明書も使う',()=>go('review'),'spaced'))}
function settings(){const c=card(),theme=field(c,'配色','select',state.extra.theme,['light','dark','auto']),size=field(c,'文字サイズ','select',state.extra.size,['small','normal','large']),status=el('p','','status');theme.onchange=()=>{state.extra.theme=theme.value;setTheme();write(status)};size.onchange=()=>{state.extra.size=size.value;setTheme();write(status)};c.append(status,para('light＝明るい、dark＝夜間、auto＝端末設定に合わせる。音声入力はiPhoneのキーボードのマイクを利用できます。'));const h=card();h.append(el('h2','全機能・ホームのお気に入り'),para('☆を選ぶとホームに表示します。最大8個。'));const search=field(h,'機能を検索','search'),list=el('div');h.append(list);function draw(){list.replaceChildren();const q=search.value.trim().toLowerCase();tools.filter(t=>[t[1],t[2],t[5]].join(' ').toLowerCase().includes(q)).forEach(t=>{const d=el('div',undefined,'mc-line');const pin=button(state.extra.pins.includes(t[0])?'★':'☆',()=>{if(state.extra.pins.includes(t[0]))state.extra.pins=state.extra.pins.filter(id=>id!==t[0]);else if(state.extra.pins.length<8)state.extra.pins.push(t[0]);else{status.textContent='お気に入りは8個までです。';return}write(status);draw()});pin.setAttribute('aria-label',t[1]+'のお気に入り');d.append(row(button(t[1],()=>go(t[0]),'ghost'),pin),para(t[2]));list.append(d)})}search.oninput=draw;draw();const o=card();o.append(el('h2','オフライン・保存'),para('初回のオンライン読み込み後、端末がキャッシュを保持している間は記録を使えます。ChatGPTへの相談は接続が必要です。ブラウザデータを削除すると記録が失われることがあります。'),button('バックアップ・復元を開く',()=>show('records'),'full spaced'))}
window.mcReset=()=>{if(!validExtra(state.extra))state.extra=defaults();if(timerHandle!==null){clearInterval(timerHandle);timerHandle=null}clearShare();setTheme();renderHome();if(page==='extras')go('settings',{rememberTool:false})};
const renewal=compassRenewal.install({el,button,row,para,card,field,panel,day,go,share,
  getState:()=>state,commit:next=>commit({...state,renewal:next}),uid:moneyUid,todayEffort,energyLines});
$('mcSettings').onclick=()=>go('settings');
$('navLife').onclick=()=>go('life2');
$('navTools').onclick=()=>go('settings');
group($('mcRecordLinks'),'記録を見返す',['wins2','strengths','reflect2','observe','journal','weekly','review']);
renewal.recordSearch($('mcRecordLinks'));
const reviewLink=button('週間・月間の記録を見る',()=>go('reflect2'),'full');
$('supReviewDays').parentNode.before(reviewLink);
setTheme();restoreRoute();
if('serviceWorker'  in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
})();
