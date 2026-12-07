'use strict';

const compassRenewal = (() => {
  const categories = '仕事 料理 学習 創作 人間関係 趣味 生活 健康・休息 その他'.split(' ');
  const abilities = '判断力 分析力 計画力 改善力 観察力 創造力 論理的思考力 知識 経験 継続力 対応力 コミュニケーション 自分を守る力'.split(' ');
  const effort = ['少ない','ふつう','余裕あり'];
  const lifeTypes = ['理想の人生・ビジョン','避けたい未来','大切にしたい価値観','1年後の目標','今月のテーマ','日常の習慣','自分を守るルール','回復の目印','自分に贈りたい言葉'];
  const scores = ['1','2','3','4','5'];
  const blank = () => ({version:1, entries:[], wizard:{cursor:0, answers:{}}, highlights:{theme:'',words:''}});
  const multi = 'multi';
  const schemas = {
    wins2: [['title','今日できたこと','textarea'],['category','カテゴリ',categories],['tags','活かされた能力',multi],['evidence','できたと判断できる根拠','textarea'],['note','補足メモ','textarea']],
    strengths: [['title','強みの名称'],['category','カテゴリ',categories],['years','経験年数','number',80],['detail','具体的にできること','textarea'],['evidence','能力の根拠','textarea'],['related','関連する記録',multi],['recognition','自分の認識',['まだ分からない','自分の強みかもしれない','自分の強みとして認められる','自分でも誇れる']],['tags','関連する能力タグ',multi]],
    language2: [['title','質問','textarea'],['category','種類',compassQuestionBank.map(q=>q.title)],['level','入力方法',['1','2','3','4','5']],['choices','選んだ内容',multi],['reason','理由','textarea'],['answer','自分の言葉','textarea'],['organize','気持ちや理由を分ける','textarea'],['message','相手に伝える文章','textarea'],['status','回答の状態',['後で回答','回答済み']]],
    wants2: [['title','やりたいこと'],['category','カテゴリ','お出かけ グルメ 温泉・岩盤浴 カラオケ 謎解き 買い物 学習 創作 人との交流 自宅で楽しむ その他'.split(' ')],['people','人数',['一人','二人','複数人']],['minutes','必要な時間（分）','number',10080],['budget','予算（円）','number',999999999],['effort','必要な体力',effort],['place','過ごし方',['自宅','外出・屋内','外出・屋外']],['url','場所・URL'],['note','メモ','textarea'],['state','状態',['気になっている','いつかやりたい','近いうちにやりたい','楽しんだ','またやりたい','保留']]],
    projects: [['title','作品名'],['genre','ジャンル'],['concept','コンセプト','textarea'],['overview','作品概要','textarea'],['status','現在の制作状況'],['url','関連URL'],['note','制作メモ','textarea'],['deadline','締切','date'],['progress','進捗率（%）','number',100]],
    atelier: [['title','アイデア名'],['category','分類','小謎 大謎 ギミック ストーリー 世界観 キャラクター タイトル 演出 UI・デザイン 物理的な仕掛け Webとの連携 その他'.split(' ')],['project','作品'],['tags','タグ',multi],['detail','アイデア・制作メモ','textarea']],
    life2: [['title','内容','textarea'],['category','項目',lifeTypes]],
    observe: [['sleep','睡眠時間（時間）','number',24],['satisfaction','睡眠の満足度',scores],['weight','身体の重さ',scores],['fatigue','疲労度',scores],['headache','頭痛',['なし','あり']],['before','勤務前の余力',effort],['after','勤務後の余力',effort],['impact','仕事・日常生活への影響','textarea'],['note','自由記述','textarea']]
  };
  const tools = [
    ['wins2','できたこと貯金','自分の努力を知る','blue','extra','能力 根拠'],
    ['strengths','MY STRENGTHS','自分で認める強み','blue','extra','長所 能力 根拠'],
    ['language2','言語化トレーニング','今日の一問','purple','extra','気持ち 質問'],
    ['wants2','やりたいことリスト','楽しみの種を集める','green','extra','休日 趣味'],
    ['atelier','創作アトリエ','ひらめきを残す','orange','extra','謎解き アイデア 作品'],
    ['life2','MY LIFE COMPASS','人生の指針を見直す','khaki','extra','価値観 人生設計 自己分析'],
    ['observe','回復の観察','睡眠・疲労・勤務前後の余力','green','extra','体調 診察 睡眠'],
    ['reflect2','週間・月間振り返り','記録した出来事を見返す','purple','extra','お気に入り レポート'],
    ['buy2','買う前の相談','お金の管理から相談する','khaki','extra','予算 買い物']
  ];
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const text = (v,max=4000) => typeof v==='string' && v.length<=max;
  const date = v => typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
  const unique = a => new Set(a).size===a.length;
  function validField(value,type,max) {
    if (type===multi) return Array.isArray(value) && value.length<=200 && unique(value) && value.every(t=>text(t,120) && t.trim());
    if (Array.isArray(type)) return value==='' || type.includes(value);
    if (type==='number') return value==='' || text(value,20) && /^\d+(\.\d+)?$/.test(value) && Number(value)<=max && (max===24 || Number.isSafeInteger(Number(value)));
    if (type==='date') return value==='' || date(value);
    return text(value,type==='textarea'?4000:160);
  }
  function validEntry(e) {
    if (!isObject(e) || !Object.hasOwn(schemas,e.kind) || !text(e.id,120) || !e.id || !date(e.date) || typeof e.favorite!=='boolean' || !isObject(e.data)) return false;
    const schema=schemas[e.kind];
    if (Object.keys(e.data).length!==schema.length || !schema.every(([key,,type,max])=>validField(e.data[key],type,max))) return false;
    if (e.kind==='observe') return true;
    if (!e.data.title.trim()) return false;
    if (e.kind==='life2') return lifeTypes.includes(e.data.category);
    if (e.kind==='language2') return !!e.data.category && !!e.data.level && (e.data.status==='後で回答' || e.data.status==='回答済み' && (e.data.choices.length || ['reason','answer','organize','message'].some(k=>e.data[k].trim())));
    return true;
  }
  function valid(v) {
    if (!isObject(v) || v.version!==1 || !Array.isArray(v.entries) || !v.entries.every(validEntry) || !unique(v.entries.map(e=>e.id))) return false;
    const w=v.wizard;
    return isObject(v.highlights) && text(v.highlights.theme) && text(v.highlights.words) &&
      isObject(w) && Number.isInteger(w.cursor) && w.cursor>=0 && w.cursor<=compassWizard.length &&
      isObject(w.answers) && Object.entries(w.answers).every(([i,a])=>/^(0|[1-9]\d*)$/.test(i) && Number(i)<compassWizard.length && isObject(a) && text(a.text) && (a.choice==='' || compassWizard[i].choices.includes(a.choice)));
  }
  function migrate(state) {
    if (!Object.hasOwn(state,'renewal')) return {...state,renewal:blank()};
    if (!valid(state.renewal)) throw Error('Invalid renewal data');
    return state;
  }

  function install(ui) {
    const {el,button,row,para,card,field,panel,day,go,share,commit,getState,uid,todayEffort}=ui;
    const data=()=>getState().renewal;
    const entries=kind=>data().entries.filter(e=>e.kind===kind).sort((a,b)=>b.date.localeCompare(a.date));
    const saveEntries=(next,status)=>save({...data(),entries:next},status);
    function save(next,status) {
      if (!valid(next)) {status.textContent='入力内容を確認してください。';return false}
      if (!commit(next)) {status.textContent='保存できませんでした。入力内容は画面に残っています。';return false}
      status.textContent='この端末に保存しました。';
      return true;
    }
    const statusLine=()=>{const s=el('p','','status');s.setAttribute('role','status');return s};
    const searchText=e=>[e.date,...Object.values(e.data).flat()].join(' ').toLocaleLowerCase();
    const tags=kind=>[...new Set(entries(kind).flatMap(e=>e.data.tags||[]))];
    const titleOf=e=>e.data.title||'回復の観察';
    function lines(e) {
      return schemas[e.kind].flatMap(([key,label])=>{
        let v=e.data[key];
        if (key==='project') v=entries('projects').find(p=>p.id===v)?.data.title||'';
        if (key==='related') v=v.map(id=>entries('wins2').find(p=>p.id===id)?.data.title).filter(Boolean);
        if (Array.isArray(v)) v=v.join('、');
        return v?[label+'：'+v]:[];
      });
    }
    function details(parent,label) {
      const d=el('details');d.append(el('summary',label));parent.append(d);return d;
    }
    function checks(parent,label,options,initial=[]) {
      const group=el('fieldset',undefined,'mc-checks');group.append(el('legend',label));
      const inputs=options.map(([id,name])=>{
        const l=el('label'), x=el('input');x.type='checkbox';x.value=id;x.checked=initial.includes(id);
        l.append(x,el('span',name));group.append(l);return x;
      });
      parent.append(group);
      return ()=>inputs.filter(x=>x.checked).map(x=>x.value);
    }
    function editor(kind,mount,onSaved,entry,initial={}) {
      mount.replaceChildren();
      const s=statusLine(), f=el('form');mount.append(f);
      const schema=schemas[kind], values=entry?.data||initial;
      const dateField=field(f,'日付','date',entry?.date||day());
      const optional=details(f,'追加項目（任意）');
      const getters=schema.map(([key,label,type='text',max],index)=>{
        const parent=(index===0||kind==='observe'&&index<4||kind==='life2')?f:optional;
        const value=values[key]??(kind==='strengths'&&key==='recognition'?'まだ分からない':kind==='wants2'&&key==='state'?'気になっている':'');
        if (type===multi) {
          if (key==='related') return [key,checks(parent,label,entries('wins2').map(e=>[e.id,e.date+' '+e.data.title]),value)];
          const suggestions=[...new Set([...(kind==='atelier'?[]:abilities),...tags(kind),...(kind==='strengths'?tags('wins2'):[]),...(Array.isArray(value)?value:[])])];
          const selected=checks(details(parent,'候補から選ぶ'),label,suggestions.map(t=>[t,t]),value);
          const extra=field(parent,'タグを追加（読点・カンマ区切り）');
          return [key,()=>[...new Set([...selected(),...extra.value.split(/[、,]/).map(t=>t.trim()).filter(Boolean)])]];
        }
        if (key==='project') {
          const x=field(parent,label,'select','',['']);
          for(const p of entries('projects')) {const o=el('option',p.data.title);o.value=p.id;x.append(o)}
          x.value=value;
          return [key,()=>x.value];
        }
        const x=Array.isArray(type)?field(parent,label,'select',value,['',...type]):field(parent,label,type,value);
        if (type==='number') {x.max=max;if(key==='sleep')x.step='0.25'}
        if (key==='title'||kind==='life2'&&key==='category') x.required=true;
        x.onfocus=()=>{if(window.visualViewport?.height<window.innerHeight*.8)x.scrollIntoView({block:'center'})};
        return [key,()=>x.value.trim()];
      });
      f.prepend(dateField.parentNode);
      if (kind!=='observe') f.insertBefore(optional,f.querySelector('[required]').parentNode.nextSibling);
      if (kind==='life2') optional.remove();
      const submit=el('button',entry?'変更を保存':'保存','primary full spaced');
      f.append(submit,button('閉じる',()=>mount.replaceChildren(),'spaced'),s);
      f.onsubmit=event=>{
        event.preventDefault();
        const item={id:entry?.id||uid(),date:dateField.value||day(),favorite:entry?.favorite||false,kind,data:Object.fromEntries(getters.map(([key,read])=>[key,read()]))};
        if (saveEntries([item,...data().entries.filter(e=>e.id!==item.id)],s)) onSaved(s.textContent);
      };
    }
    function range(mode,end=day()) {
      if(mode==='月間') return end.slice(0,7)+'-01';
      const d=new Date(end+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-6);
      return d.toISOString().slice(0,10);
    }
    function listing(kind,mount=panel,onChange=()=>{}) {
      const c=card(mount), edit=el('div'), s=statusLine(), list=el('div');
      const filters=details(c,'検索・絞り込み');
      const q=field(filters,'キーワード','search');
      const cats=schemas[kind].find(([k])=>k==='category')?.[2];
      const cat=cats?field(filters,'カテゴリ','select','',['',...cats]):null;
      const tag=schemas[kind].some(([k])=>k==='tags')?field(filters,'タグ','select','',['',...tags(kind)]):null;
      const fav=field(filters,'表示','select','すべて',['すべて','お気に入り']);
      c.prepend(button(kind==='observe'?'観察を記録':'新しく記録',()=>open(), 'primary full'));
      c.append(edit,s,list);
      function open(e) {
        if(kind==='language2') return languageEditor(edit,finish,e);
        editor(kind,edit,finish,e,kind==='life2'?{category:lifeTypes[0]}:{});
      }
      function finish(message){edit.replaceChildren();s.textContent=message;draw();onChange()}
      function draw(){
        const all=entries(kind);
        const current=all.filter(e=>(!cat?.value||e.data.category===cat.value)&&(!tag?.value||e.data.tags?.includes(tag.value))&&(fav.value!=='お気に入り'||e.favorite)&&searchText(e).includes(q.value.trim().toLocaleLowerCase()));
        list.replaceChildren();
        if (tag) {
          const previous=tag.value;tag.replaceChildren();
          for(const value of ['',...new Set([previous,...tags(kind)])].filter((v,i)=>i===0||v)){const o=el('option',value||'すべて');o.value=value;tag.append(o)}
          tag.value=previous;
        }
        if(kind==='wins2'){
          const count=from=>all.filter(e=>e.date>=from&&e.date<=day()).length;
          list.append(para('直近7日 '+count(range('週間'))+'件 ／ 今月 '+count(range('月間'))+'件'));
        }
        if(kind==='language2')list.append(para('後で回答 '+all.filter(e=>e.data.status==='後で回答').length+'件'));
        if(!current.length)list.append(para('記録なし'));
        current.forEach(e=>{
          const d=details(list,titleOf(e)+' · '+e.date+(e.data.status==='後で回答'?' · 後で回答':'')+(e.favorite?' ★':''));
          d.classList.add('mc-entry');
          d.append(el('p',lines(e).filter(x=>!x.startsWith('今日できたこと：')).join('\n')));
          if(kind==='strengths') {
            const linked=entries('wins2').filter(w=>e.data.related.includes(w.id)||e.data.tags.some(t=>w.data.tags.includes(t)));
            d.append(el('h3','この強みに関連する記録 '+linked.length+'件'));
            linked.forEach(w=>d.append(para(w.date+' '+w.data.title+(w.data.evidence?' ／ '+w.data.evidence:''))));
          }
          if(kind==='wins2') e.data.tags.forEach(t=>d.append(button(t+'の記録を見る',()=>{filters.open=true;tag.value=t;draw()})));
          const actions=row(button('編集',()=>{open(e);edit.scrollIntoView({block:'start'})}),button(e.favorite?'★を外す':'お気に入り',()=>{if(saveEntries(data().entries.map(x=>x.id===e.id?{...x,favorite:!x.favorite}:x),s))draw()}),button('削除',()=>{
            if(!confirm('この記録を削除しますか？'))return;
            const next=data().entries.filter(x=>x.id!==e.id).map(x=>{
              if(kind==='projects'&&x.kind==='atelier'&&x.data.project===e.id)return {...x,data:{...x.data,project:''}};
              if(kind==='wins2'&&x.kind==='strengths'&&x.data.related.includes(e.id))return {...x,data:{...x.data,related:x.data.related.filter(id=>id!==e.id)}};
              return x;
            });
            if(saveEntries(next,s))finish(s.textContent);
          }));
          if(kind==='atelier')actions.append(button('複製',()=>{editor(kind,edit,finish,null,e.data);edit.scrollIntoView({block:'start'})}));
          actions.append(button('共有文を作る',()=>share('MY COMPASS｜'+toolTitle(kind),[e.date,...lines(e)],kind==='language2'?'この回答をもとに言語化の練習を手伝ってください。質問は一つずつ、私の言葉を引き出すようにお願いします。':kind==='atelier'||kind==='projects'?'この創作メモをもとに相談に乗ってください。':'この記録をもとに、一緒に整理してください。',{clinician:kind==='observe'})));
          if(kind==='life2'&&[lifeTypes[4],lifeTypes[8]].includes(e.data.category)){
            actions.append(button('ホームに表示',()=>save({...data(),highlights:{...data().highlights,[e.data.category===lifeTypes[4]?'theme':'words']:e.data.title}},s)));
          }
          d.append(actions);
        });
      }
      [q,cat,tag,fav].filter(Boolean).forEach(x=>x.oninput=draw);
      draw();
    }
    function toolTitle(kind){return tools.find(t=>t[0]===kind)?.[1]||'作品'}
    function languageEditor(mount,finish,e) {
      mount.replaceChildren();
      const c=card(mount), s=statusLine(), v=e?.data;
      const category=field(c,'種類','select',v?.category||'すべて',['すべて',...compassQuestionBank.map(q=>q.title)]);
      const modes=['Lv.1 選択肢から選ぶ','Lv.2 理由を一言','Lv.3 自分の言葉','Lv.4 気持ちや理由を整理','Lv.5 相手に伝える文章'];
      const mode=field(c,'入力方法','select',modes[Number(v?.level||1)-1],modes);
      const item=el('div');
      let prompt;
      function pick(previous){
        const options=compassQuestionBank.filter(q=>category.value==='すべて'||q.title===category.value).flatMap(q=>q.questions.map(title=>({title,category:q.title,choices:q.choices}))).filter(q=>q.title!==previous);
        return options[Math.floor(Math.random()*options.length)];
      }
      prompt=v?{title:v.title,category:v.category,choices:compassQuestionBank.find(q=>q.title===v.category).choices}:pick();
      const reason=field(c,'理由を一言（任意）','textarea',v?.reason);
      const answer=field(c,'自分の言葉（任意）','textarea',v?.answer);
      const organize=field(c,'気持ちや理由を分ける（任意）','textarea',v?.organize);
      const message=field(c,'相手に伝える文章（任意）','textarea',v?.message);
      let selection;
      function draw(initial=[]){
        item.replaceChildren(el('h3',prompt.title));
        selection=checks(item,'近いものを選ぶ（任意）',[...new Set([...prompt.choices,...initial])].map(t=>[t,t]),initial);
      }
      function refresh(){[reason,answer,organize,message].forEach((x,i)=>x.parentNode.hidden=modes.indexOf(mode.value)<=i)}
      function redraw(){
        if(selection().length||[reason,answer,organize,message].some(x=>x.value.trim())){
          if(!confirm('入力中の内容をクリアして別の質問を出しますか？'))return;
        }
        [reason,answer,organize,message].forEach(x=>x.value='');prompt=pick(prompt.title);draw();
      }
      c.insertBefore(item,reason.parentNode);
      let lastCategory=category.value;
      category.onchange=()=>{
        const before=prompt;
        redraw();
        if(before===prompt)category.value=lastCategory;
        else lastCategory=category.value;
      };
      mode.onchange=refresh;draw(v?.choices);refresh();
      function record(status){
        const item={id:e?.id||uid(),date:e?.date||day(),kind:'language2',favorite:e?.favorite||false,data:{title:prompt.title,category:prompt.category,level:String(modes.indexOf(mode.value)+1),choices:selection(),reason:reason.value,answer:answer.value,organize:organize.value,message:message.value,status}};
        if(!validEntry(item)){s.textContent='選択肢を選ぶか、一言入力して保存できます。';return}
        if(saveEntries([item,...data().entries.filter(x=>x.id!==item.id)],s))finish(s.textContent);
      }
      c.append(row(button('保存',()=>record('回答済み'),'primary'),button('後で回答',()=>record('後で回答')),button('別の質問',redraw),button('閉じる',()=>mount.replaceChildren())),s);
    }

    function holiday(){
      const c=card(), d=details(c,'休日の候補を探す');
      const energy=field(d,'今日の余力','select',todayEffort()||'',['',...effort]);
      const budget=field(d,'使える予算（円）','number'), time=field(d,'使える時間（分）','number');
      const people=field(d,'人数','select','',['','一人','二人','複数人']);
      const place=field(d,'過ごす場所','select','',['','自宅','外出']);
      const result=el('div');
      d.append(button('候補を見る',()=>{
        result.replaceChildren();
        const candidates=entries('wants2').filter(({data:v})=>!['楽しんだ','保留'].includes(v.state)&&
          (!energy.value||v.effort&&effort.indexOf(v.effort)<=effort.indexOf(energy.value))&&
          (!budget.value||v.budget!==''&&Number(v.budget)<=Number(budget.value))&&
          (!time.value||v.minutes!==''&&Number(v.minutes)<=Number(time.value))&&
          (!people.value||v.people===people.value)&&(!place.value||v.place.startsWith(place.value)));
        candidates.slice(0,3).forEach(e=>{const d=details(result,e.data.title);d.append(el('p',lines(e).join('\n')))});
        if(!candidates.length)result.append(para('条件に合う記録はありません。休んで過ごすことも選べます。'));
      }),result);
    }

    function atelier(){
      const c=card(), result=el('div'), projects=details(c,'作品管理');
      listing('projects',projects);
      c.append(button('過去のアイデアをひとつ見る',()=>{
        const a=entries('atelier'), e=a[Math.floor(Math.random()*a.length)];
        result.replaceChildren(para(e?lines(e).join('\n'):'記録なし'));
      }),result);
      listing('atelier');
    }

    function life(){
      const c=card(), d=details(c,'ホームに表示する言葉'), s=statusLine();
      const theme=field(d,'今のテーマ','textarea',data().highlights.theme);
      const words=field(d,'大切にしている言葉','textarea',data().highlights.words);
      d.append(button('ホーム表示を保存',()=>save({...data(),highlights:{theme:theme.value,words:words.value}},s),'primary spaced'),s);
      const w=details(c,'自己分析ウィザード');
      listing('life2');wizard(w,()=>go('life2'));
    }
    function wizard(mount,finish){
      mount.replaceChildren(el('summary','自己分析ウィザード'));
      const w=data().wizard, s=statusLine(), i=w.cursor, q=compassWizard[i];
      function move(cursor,answer){
        const answers={...w.answers};
        if(answer)answers[i]=answer;
        if(save({...data(),wizard:{cursor,answers}},s))wizard(mount,finish);
      }
      if(q){
        const prev=w.answers[i]||{choice:'',text:''};
        mount.append(el('h3','第'+(Math.floor(i/4)+1)+'段階　'+q.stage),para('この段階の質問 '+(q.index+1)+' / 4'),el('p',q.question));
        const choice=field(mount,'近いもの（任意）','select',prev.choice,['',...q.choices]);
        const answer=field(mount,'自分の言葉（任意）','textarea',prev.text);
        const current=()=>({choice:choice.value,text:answer.value});
        mount.append(row(button('保存して次へ',()=>move(i+1,current()),'primary'),button('途中保存',()=>move(i,current())),button('スキップ',()=>move(i+1)),button('前の質問',()=>move(Math.max(0,i-1),current()))),s);
        return;
      }
      mount.append(el('h3','回答から作った下書き'));
      const fields=lifeTypes.map((label,target)=>{
        const initial=compassWizard.flatMap((p,j)=>{
          const a=w.answers[j];
          return p.target===target&&a&&(a.choice||a.text.trim())?[[a.choice,a.text.trim()].filter(Boolean).join(' ／ ')]:[];
        }).join('\n');
        return field(mount,label,'textarea',initial.slice(0,4000));
      });
      mount.append(row(button('確認した内容を人生設計に追加',()=>{
        const draft=fields.flatMap((x,j)=>x.value.trim().split('\n').map(t=>t.trim()).filter(Boolean).map(title=>({id:uid(),date:day(),favorite:false,kind:'life2',data:{title,category:lifeTypes[j]}})));
        if(!draft.length){s.textContent='下書きが空欄です。';return}
        if(save({...data(),entries:[...draft,...data().entries],wizard:blank().wizard},s))finish();
      },'primary'),button('質問に戻る',()=>move(compassWizard.length-1))),s);
    }
    function observe(){
      const c=card(), control=field(c,'グラフに表示','select','睡眠時間',['睡眠時間','睡眠の満足度','身体の重さ','疲労度','勤務前の余力','勤務後の余力']);
      const box=el('div');
      c.append(box,row(button('エネルギー管理',()=>go('energy')),button('診察前メモ',()=>go('medical'))));
      const handoff=details(c,'診察で見せる記録を選ぶ');
      function refreshHandoff(){
        handoff.replaceChildren(el('summary','診察で見せる記録を選ぶ'));
        const recent=entries('observe').slice(0,30);
        if(!recent.length){handoff.append(para('記録なし'));return}
        const picked=checks(handoff,'含める日付',recent.map(e=>[e.id,e.date+' '+(e.data.note||e.data.impact||'観察記録').slice(0,45)]));
        const s=statusLine();
        handoff.append(button('診察用の文章を作る',()=>{
          const ids=picked();
          if(!ids.length){s.textContent='共有する記録を選んでください。';return}
          share('MY COMPASS｜診察用の観察記録',recent.filter(e=>ids.includes(e.id)).map(e=>[e.date,...lines(e)].join('\n')),null,{clinician:true});
        }),s);
      }
      function chart(){
        box.replaceChildren();
        const key=['sleep','satisfaction','weight','fatigue','before','after'][Array.from(control.options).findIndex(o=>o.selected)];
        const obs=entries('observe').filter(e=>e.data[key]!==''), samples=obs.map(e=>[e.date,e.data[key]]);
        if(key==='sleep')getState().support.energy.filter(e=>e.sleep!==null&&!obs.some(o=>o.date===e.date)).forEach(e=>samples.push([e.date,String(e.sleep)]));
        const max=key==='sleep'?24:['before','after'].includes(key)?3:5;
        const values=samples.sort((a,b)=>b[0].localeCompare(a[0])).slice(0,14).reverse();
        if(!values.length)box.append(para('記録なし'));
        values.forEach(([date,value])=>{
          const line=el('div',undefined,'mc-chart-row');
          const meter=el('meter');meter.min=0;meter.max=max;meter.value=effort.includes(value)?effort.indexOf(value)+1:Number(value);
          meter.setAttribute('aria-label',date+' '+control.value+' '+value);
          line.append(el('span',date),meter,el('span',value+(key==='sleep'?'時間':'')));box.append(line);
        });
      }
      control.onchange=chart;chart();refreshHandoff();
      listing('observe',panel,()=>{chart();refreshHandoff()});
    }

    function reflect(){
      const c=card(), period=field(c,'期間','select','週間',['週間','月間']), end=field(c,'基準日','date',day()), box=el('div');
      c.append(box);
      function draw(){
        const until=end.value||day(), first=range(period.value,until), last=period.value==='月間'?until.slice(0,7)+'-31':until;
        const inRange=e=>e.date>=first&&e.date<=last;
        box.replaceChildren(para(period.value==='月間'?until.slice(0,7):first+' 〜 '+last));
        const state=getState(), all=data().entries.filter(inRange);
        function section(title,items){
          const d=details(box,title+'（'+items.length+'件）');d.open=title==='できたこと';
          if(!items.length)d.append(para('記録なし'));
          items.forEach(t=>d.append(el('p',t)));
        }
        const successes=all.filter(e=>e.kind==='wins2');
        section('できたこと',successes.map(e=>e.date+'\n'+lines(e).join('\n')));
        section('カテゴリ別の記録件数',categories.concat('').flatMap(k=>{
          const n=successes.filter(e=>e.data.category===k).length;return n?[(k||'カテゴリ未選択')+' '+n+'件']:[];
        }));
        for(const kind of ['language2','wants2','atelier','observe']){
          section(toolTitle(kind),all.filter(e=>e.kind===kind&&(kind!=='language2'||e.data.status==='回答済み')).map(e=>e.date+'\n'+lines(e).join('\n')));
        }
        section('楽しかったこと',[
          ...state.extra.records.filter(e=>e.kind==='joy'&&inRange(e)).map(e=>e.date+' '+e.values.join(' ／ ')),
          ...all.filter(e=>e.kind==='wants2'&&['楽しんだ','またやりたい'].includes(e.data.state)).map(e=>e.date+' '+e.data.title)
        ]);
        section('余力の記録',state.support.energy.filter(inRange).map(e=>e.date+' '+ui.energyLines(e).join(' ／ ')));
        section('今月の人生テーマ',[
          ...new Set([data().highlights.theme,...entries('life2').filter(e=>e.data.category===lifeTypes[4]&&e.date.startsWith(until.slice(0,7))).map(e=>e.data.title)].filter(Boolean))
        ]);
        section('お気に入りを見返す',data().entries.filter(e=>e.favorite).map(e=>e.date+'\n'+lines(e).join('\n')));
        section('過去の記録を見返す',data().entries.filter(e=>e.date<first).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12).map(e=>e.date+'\n'+lines(e).join('\n')));
      }
      period.onchange=draw;end.onchange=draw;draw();
    }

    function home(parent){
      const c=card(parent), h=data().highlights;
      c.append(el('h2','人生の指針'));
      if(h.theme)c.append(para('今のテーマ'),el('p',h.theme));
      if(h.words)c.append(para('大切にしている言葉'),el('p',h.words));
      c.append(button(h.theme||h.words?'人生の指針を編集':'人生の指針を設定',()=>go('life2')));
    }

    function render(id){
      if(id==='wins2')panel.append(button('MY STRENGTHSを開く',()=>go('strengths')));
      if(id==='strengths')panel.append(button('できたこと貯金を開く',()=>go('wins2')));
      if(id==='wants2')holiday();
      if(id==='life2')life();
      else if(id==='atelier')atelier();
      else if(id==='reflect2')reflect();
      else if(id==='observe')observe();
      else listing(id);
    }
    function recordSearch(parent){
      const c=card(parent), d=details(c,'新しい記録をまとめて検索');
      const q=field(d,'キーワード','search'), filter=field(d,'表示','select','すべて',['すべて','お気に入り']);
      const result=el('div');d.append(result);
      function draw(){
        result.replaceChildren();
        if(!q.value.trim()&&filter.value==='すべて')return;
        const matches=data().entries.filter(e=>searchText(e).includes(q.value.trim().toLocaleLowerCase())&&(filter.value!=='お気に入り'||e.favorite)).sort((a,b)=>b.date.localeCompare(a.date));
        if(!matches.length)result.append(para('記録なし'));
        matches.forEach(e=>{
          const match=details(result,titleOf(e)+' · '+toolTitle(e.kind)+' · '+e.date);
          match.append(el('p',lines(e).join('\n')),button('この機能を開く',()=>go(e.kind==='projects'?'atelier':e.kind)));
        });
      }
      q.oninput=draw;filter.onchange=draw;d.addEventListener('toggle',()=>{if(d.open)draw()});
      return draw;
    }
    return {render,home,recordSearch};
  }
  return {blank,valid,migrate,tools,install};
})();
