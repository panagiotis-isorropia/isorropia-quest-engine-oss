// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
/* Isorropia Quest Engine — independent prototype, private pending license review. */
(function(root){
  function createEngine(){
    const compound=(typeof createQuestCompound==="function"?createQuestCompound:require("./compound.js"))();
    const kit={
      choice:['Πολλαπλή επιλογή','Σωστή απάντηση πρώτη, μετά μία επιλογή ανά γραμμή','Αμπέρ\nΒολτ\nΩμ'],
      truth:['Σωστό ή λάθος','Σωστή απάντηση','Λάθος'],
      decision:['Λήψη απόφασης','Πρώτη η ορθή ενέργεια. Σε κάθε γραμμή ενέργεια | συνέπεια','Κλείνω τον διακόπτη | Το κύκλωμα έκλεισε και ο ασύρματος λειτουργεί.\nΑφήνω τον διακόπτη ανοικτό | Το ρεύμα δεν έχει κλειστή διαδρομή.'],
      gap:['Συμπλήρωση κενού','Δεκτές λέξεις, μία ανά γραμμή. Βάλε ___ στην εκφώνηση.','ενέργεια'],
      cipher:['Μυστικό μήνυμα','Λέξη ή φράση. Κάθε διαφορετικό γράμμα αποκτά δικό του σύμβολο.','ΦΑΡΟΣ'],
      graph:['Διαδραστικό διάγραμμα','Τίτλος οριζόντιου άξονα, κατακόρυφου άξονα, τιμές y ανά μονάδα x από 0 και σωστό x, σε τέσσερις γραμμές','t (s)\nx (m)\n0 2 4 4 3\n2'],
      geo:['Χάρτης συντεταγμένων','Στόχος σε πλέγμα Α–Ε και 1–5, π.χ. Γ3','Δ2'],
      lab:['Εικονικό εργαστήριο · νόμος του Ohm','Επιθυμητό ρεύμα σε A. Τάση 1–12 V και αντίσταση 1–12 Ω, ακέραιες ρυθμίσεις.','2'],
      open:['Ελεύθερη απάντηση','Κριτήρια για τον καθηγητή','Ελέγξτε την αιτιολόγηση και τη χρήση δεδομένων.']
    };
    const clean=x=>String(x).trim().toLocaleUpperCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
    const data=s=>(s.config||'').trim().split('\n').map(x=>x.trim());
    function checkPuzzle(s){
      if(!str(s.config)||s.config.length>2000)return false;
      const a=data(s),keys=a.map(x=>x.split('|')[0].trim());
      if(s.type==='truth')return ['Σωστό','Λάθος'].includes(s.config);
      if(s.type==='choice'||s.type==='decision')return a.length>=2&&a.length<=12&&keys.every(str)&&new Set(keys).size===a.length&&(s.type==='choice'?a.every(x=>!x.includes('|')):a.every(x=>x.split('|').length===2&&str(x.split('|')[1])));
      if(s.type==='geo')return /^[ΑΒΓΔΕ][1-5]$/.test(clean(s.config));
      if(s.type==='graph'){
        if(a.length!==4||!a.every(str))return false;
        const y=a[2].split(/\s+/).map(Number);
        return y.length>=2&&y.length<=10&&y.every(n=>Number.isFinite(n)&&Math.abs(n)<=9999)&&y.some(n=>n!==0)&&/^[0-9]$/.test(a[3])&&+a[3]<y.length;
      }
      if(s.type==='lab'){
        for(let i=1;i<=12;i++)for(let j=1;j<=12;j++)if(Math.abs(i/j-Number(s.config.replace(',','.')))<1e-6)return true;
        return false;
      }
      return s.config.length<=2000;
    }
    function evaluate(s,x){
      const a=data(s);
      if(s.type==='open')return str(x)&&x.length<=2000;
      if(s.type==='graph')return x===a[3];
      if(s.type==='lab'){
        const [u,r,...extra]=x.split('/').map(Number);
        return extra.length===0&&[u,r].every(n=>Number.isInteger(n)&&n>=1&&n<=12)&&Math.abs(u/r-Number(s.config.replace(',','.')))<1e-6;
      }
      if(s.type==='choice')return x===a[0];
      if(s.type==='decision')return x===a[0].split('|')[0].trim();
      return clean(x)!==''&&(s.type==='gap'?a.some(v=>clean(v)===clean(x)):clean(x)===clean(s.config));
    }
    const types=['timeline','match','assembly',...Object.keys(kit),'dialogue','discover','sequence','place','number','compound'];
    const copy=v=>JSON.parse(JSON.stringify(v));
    const str=v=>typeof v==='string' && v.trim().length>0;
    function safeLink(x){
      try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}
    }
    function matches(stage,value,rule){
      const norm=x=>String(x).trim().replace(',','.');
      return stage.type==='number'?norm(rule)!==''&&Number(norm(value))===Number(norm(rule)):value===rule.trim();
    }
    function checkLesson(p,s,i,e){
      const l=s.lesson;if(l===undefined)return;
      if(!l||typeof l!=='object'||Array.isArray(l)||Object.values(l).some(x=>typeof x!=='string'))return e('Έλεγξε τα στοιχεία μαθήματος');
      for(const k of ['url','extra'])if(l[k]&&!safeLink(l[k]))e('Χρειάζεται έγκυρος σύνδεσμος HTTPS');
      if(l.phase&&!str(l.goal))e('Συμπλήρωσε τον μαθησιακό στόχο');
      if(l.phase==='Επανέλεγχος'&&!p.stages.slice(0,i).some(t=>t?.type!=='dialogue'&&t?.lesson?.goal===l.goal&&t.prompt!==s.prompt))e('Χρειάζεται προηγούμενη διαφορετική δοκιμασία με ίδιο στόχο');
      const numeric=x=>str(x)&&Number.isFinite(Number(x.trim().replace(',','.')));
      if(s.type==='number'&&l.alts&&!l.alts.split(';').every(numeric))e('Χώρισε αριθμούς με ;');
      for(const line of (l.rules||'').split('\n').filter(str)){
        const fields=line.split('|');
        if(fields.length!==3||!fields.every(str)||(s.type==='number'&&!numeric(fields[0])))e('Έλεγξε τη γραμμή ανατροφοδότησης');
      }
    }
    function recorded(p,state,a){
      const stage=p.stages[state.stage],l=stage.lesson||{};
      if(stage.type==='compound'&&a.type.startsWith('compound')){
        const next=copy(state),event=compound.transition(stage,next,a);
        if(event)next.events=[...(state.events||[]),{id:stage.id,source:null,...event,at:Date.now(),ms:Math.max(0,Math.round(a.ms||0))}];
        return next;
      }
      const resource=a.type==='resource'?p.stages.filter((x,i)=>p.adventure?state.visited.includes(x.id):i<=state.stage).find(t=>t.id===a.resourceId):null;
      const next=action(p,state,a),events=state.events||[];
      next.events=events;
      const wrong=next.stage===state.stage&&next.mistakes>state.mistakes;
      const solved=state.status==='playing'&&next.status==='solved';
      const kind=a.type==='resource'&&['url','extra'].includes(a.key)&&safeLink(resource?.lesson?.[a.key])?'link':
        next.hints>state.hints?'hint':wrong?'error':solved?'solved':
        state.status==='retry'&&next.status==='playing'?'restart':
        ['found','chosen','placed'].some(k=>next[k].length>state[k].length)?'step':'';
      if(!kind)return next;
      const value=a.type==='place'?a.item+' → '+a.zone:String(a.value??a.key??'');
      let misconception='';
      if(wrong){
        const rule=(l.rules||'').split('\n').map(x=>x.split('|')).find(r=>r.length===3&&matches(stage,value,r[0]));
        misconception=rule?.[1].trim()||'';
        const note=rule?.[2].trim()||l.error;
        if(note)next.message=note+' '+next.message;
        if(events.some(x=>x.id===stage.id&&x.kind==='error')&&l.url)next.message+=' Δες τη θεωρία στο Ημερολόγιο.';
      }
      if(stage.type==='decision'&&a.type==='puzzle'){
        const line=data(stage).find(x=>x.split('|')[0].trim()===value);
        if(line)next.message=line.split('|')[1].trim()+' '+next.message;
      }
      next.events=[...events,{id:stage.id,source:resource?.id??null,kind,value,misconception,at:Date.now(),ms:Math.max(0,Math.round(a.ms||0))}];
      return next;
    }
    function report(p,state){
      return p.stages.filter(s=>s.type!=='dialogue'||state.events?.some(x=>x.id===s.id&&x.kind==='link')).map(s=>{
        const events=(state.events||[]).filter(x=>x.id===s.id);
        const end=events.findIndex(x=>x.kind==='solved');
        const before=end<0?events:events.slice(0,end+1);
        const count=k=>before.filter(x=>x.kind===k).length;
        const errors=count('error'),hints=count('hint'),links=count('link');
        return {id:s.id,type:s.type,rubric:s.type==="open"?s.config:undefined,title:s.title,goal:s.lesson?.goal,phase:s.lesson?.phase,grade:s.lesson?.grade,unit:s.lesson?.unit,bloom:s.lesson?.bloom,difficulty:s.lesson?.difficulty,errors,hints,links,allLinks:events.filter(x=>x.kind==='link').length,
          solved:end>=0,firstTry:end>=0&&!errors,independent:end>=0&&!hints&&!links,
          seconds:Math.round(before.reduce((v,x)=>v+x.ms,0)/1000),events,...(s.type==='compound'?compound.report(s,state):{})};
      }).filter(r=>r.events.length);
    }
    function gate(p,s,t){
      const r=t.route||{};
      if(s.done.includes(t.id)||s.visited.includes(t.id))return '';
      if(r.after&&!s.done.includes(r.after))return 'Πρώτα ολοκλήρωσε «'+p.stages.find(x=>x.id===r.after)?.title+'»';
      if(r.need&&!s.bag.includes(r.need))return 'Χρειάζεσαι '+r.need;
      if(p.stages.some(x=>x.route?.choices?.some(c=>c.to===t.id))&&!s.open.includes(t.id))return 'Απαιτείται επιλογή διαλόγου';
      return '';
    }
    function adventure(p,state,a){
      if(!p.adventure)return recorded(p,state,a);
      if(state.status==='finished')return state;
      const s=copy(state),t=p.stages[s.stage],r=t.route||{};
      const keys=['mistakes','hints','found','chosen','placed','status','message'];
      function give(item){if(item&&!s.bag.includes(item)){s.bag.push(item);s.log.push('Απέκτησες '+item);}}
      if(a.type==='visit'){
        const target=p.stages[a.index];
        if(!target||!Number.isInteger(a.index)||gate(p,s,target))return state;
        s.rooms[s.stage]=Object.fromEntries(keys.map(k=>[k,s[k]]));
        const room=s.rooms[a.index]||initial(p);
        for(const k of keys)s[k]=room[k];
        s.stage=a.index;
        if(!s.visited.includes(target.id)){s.visited.push(target.id);s.log.push('Εξερεύνηση · '+target.location);}
        return s;
      }
      if(a.type==='mix'){
        if(!s.bag.includes(a.left)||!s.bag.includes(a.right))return state;
        const recipe=(p.recipes||[]).find(x=>[x.left,x.right].includes(a.left)&&[x.left,x.right].includes(a.right)&&a.left!==a.right);
        s.message=recipe?'Συνδυασμός · '+recipe.result:'Αυτά τα αντικείμενα δεν συνδυάζονται.';
        if(recipe)give(recipe.result);
        return s;
      }
      if(a.type==='finish'&&s.status==='solved'&&r.end){s.status='finished';s.finale=r.end;return s;}
      if(['next','finish'].includes(a.type))return state;
      let choice;
      if(r.choices?.length&&t.type==='dialogue'){
        if(a.type==='continue')return state;
        if(a.type==='choose'){
          choice=r.choices[a.index];if(!choice||s.status!=='playing')return state;
          a={...a,type:'continue'};
        }
      }
      const n=recorded(p,s,a);
      for(const k of keys)s[k]=n[k];
      s.events=n.events;if(n.compounds)s.compounds=n.compounds;if(n.seed!==undefined)s.seed=n.seed;
      if(s.status==='solved'&&!s.done.includes(t.id)){
        s.done.push(t.id);s.completed=s.done.length;s.log.push('✓ '+t.title);
        give(r.reward);
        if(choice){
          s.paths[s.stage]=choice.to;s.open.push(choice.to);s.log.push(choice.text+' · '+(choice.reply||''));
          s.message=choice.reply||choice.text;
        }
      }
      return s;
    }
    function checkWorld(p,errors){
      if(!p.adventure||errors.length)return;
      const ids=p.stages.map(t=>t.id),items=new Set(),recipes=p.recipes||[];
      if(!Array.isArray(recipes)||recipes.some(x=>!x||![x.left,x.right,x.result].every(str)||x.left===x.right)){errors.push('Έλεγξε τους συνδυασμούς.');return;}
      if(new Set(recipes.map(x=>JSON.stringify([x.left,x.right].sort()))).size!==recipes.length)errors.push('Διπλός συνδυασμός.');
      for(const t of p.stages){
        const r=t.route||{};
        if(typeof r!=='object'||['reward','need','end','after'].some(k=>r[k]!=null&&typeof r[k]!=='string')||r.after&&(!ids.includes(r.after)||r.after===t.id))errors.push(t.title+' · Έλεγξε το προαπαιτούμενο.');
        if(r.reward)items.add(r.reward);
        if(r.choices!=null&&(!Array.isArray(r.choices)||r.choices.length&&t.type!=='dialogue'||r.choices.some(c=>!c||!str(c.text)||!ids.includes(c.to)||c.to===t.id||typeof (c.reply??'')!=='string')))errors.push(t.title+' · Έλεγξε τις επιλογές διαλόγου.');
      }
      if(errors.length)return;
      if(gate(p,{done:[],visited:[],open:[],bag:[]},p.stages[0]))errors.push('Η πρώτη αποστολή πρέπει να είναι ανοιχτή.');
      // Explore dialogue decisions separately. Visiting a room or crafting never consumes an item.
      const pending=[{}],reached=new Set();
      let checked=0;
      while(pending.length){
        if(++checked>512)return;
        const decisions=pending.pop(),v={done:[],visited:[],open:[],bag:[]};
        let changed=true;
        while(changed){
          changed=false;
          for(const [i,t] of p.stages.entries()){
            if(v.done.includes(t.id)||gate(p,v,t))continue;
            const options=t.route?.choices;
            if(options?.length&&decisions[i]===undefined)continue;
            changed=true;v.done.push(t.id);reached.add(t.id);
            if(t.route?.reward)v.bag.push(t.route.reward);
            if(options?.length)v.open.push(options[decisions[i]].to);
          }
          for(const x of recipes)if(v.bag.includes(x.left)&&v.bag.includes(x.right)&&!v.bag.includes(x.result)){v.bag.push(x.result);changed=true;}
        }
        const i=p.stages.findIndex((t,k)=>t.route?.choices?.length&&decisions[k]===undefined&&!gate(p,v,t));
        if(i>=0){
          p.stages[i].route.choices.forEach((c,j)=>pending.push({...decisions,[i]:j}));
        }else if(!p.stages.some(t=>t.route?.end&&v.done.includes(t.id))){
          const path=Object.entries(decisions).map(([k,j])=>p.stages[k].route.choices[j].text);
          errors.push('Δεν υπάρχει προσβάσιμη κατάληξη · '+path.join(' → '));return;
        }
      }
      for(const t of p.stages)if(!reached.has(t.id))errors.push('Απρόσιτη αποστολή · '+t.title);
    }
    function checkAppearance(p,s,e){
      const v=s.visual;if(v===undefined)return;
      const image=x=>typeof x==='string'&&x.length<=230000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x);
      const point=x=>Array.isArray(x)&&x.length===2&&x.every(n=>Number.isFinite(n)&&n>=0&&n<=100);
      if(!v||typeof v!=='object'||Array.isArray(v)){e('Μη έγκυρη σκηνή');return;}
      if(v.world&&!['coast','lab','ancient','forest','space','castle'].includes(v.world)||v.image&&!image(v.image)||v.actor&&!point(v.actor)||v.map&&!point(v.map)||v.interaction&&!point(v.interaction))e('Έλεγξε εικόνα και θέσεις σκηνής');
      if(v.props!==undefined&&(!Array.isArray(v.props)||v.props.length>10||v.props.some(o=>!o||!str(o.label)||!['star','door','chest','key','book','compass','lamp','crystal','plant','gear','flag','scroll'].includes(o.icon)||!point([o.x,o.y])||o.to&&(!p.adventure||!p.stages.some(t=>t?.id===o.to&&t!==s)))))e('Έλεγξε τα αντικείμενα και τις μεταβάσεις');
    }
    function validate(p){
      const errors=[];
      if(!p||typeof p!=='object')return ['Invalid project'];
      if(p.version!==1)errors.push('Unsupported schema version');
      if(!str(p.title))errors.push('Game title required');
      if(p.exploration!==undefined){
        const x=p.exploration,safeAsset=v=>typeof v==='string'&&v.length<=1200000&&/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
        if(!x||typeof x!=='object'||typeof x.enabled!=='boolean'||x.map&&!safeAsset(x.map)||x.heroes!==undefined&&(!Array.isArray(x.heroes)||x.heroes.length>6||x.heroes.some(h=>!h||!str(h.name)||!safeAsset(h.image))))errors.push('Έλεγξε τον χάρτη και τα γραφικά των ηρώων.');
      }
      if(!Array.isArray(p.stages)||!p.stages.length)return [...errors,'At least one stage required'];
      for(const k of ['plot','ending'])if(p[k]!=null&&typeof p[k]!=='string')errors.push('Μη έγκυρο σενάριο');
      for(const k of ['chapters','cast']){
        const entries=p[k];if(entries===undefined)continue;
        if(!Array.isArray(entries)||(k==='chapters'&&!entries.length)||entries.some(c=>!c||!str(c.id)||!str(c.name)||typeof (c[k==='cast'?'role':'intro']??'')!=='string')||new Set(entries.map(c=>c.id)).size!==entries.length)return [...errors,k==='cast'?'Έλεγξε τα ονόματα χαρακτήρων':'Έλεγξε τους τίτλους κεφαλαίων'];
      }
      for(const c of p.cast||[])if(c.look!==undefined){
        const l=c.look,color=x=>x===undefined||typeof x==='string'&&/^#[a-fA-F0-9]{6}$/.test(x);
        if(!l||!['avatar','portrait','custom'].includes(l.mode)||l.image&&!(typeof l.image==='string'&&l.image.length<=230000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l.image))||!color(l.hairColor)||!color(l.shirt))errors.push('Μη έγκυρη εμφάνιση χαρακτήρα');
      }
      const ids=new Set();
      p.stages.forEach((s,i)=>{
        const e=m=>errors.push('Stage '+(i+1)+': '+m);
        if(!s||typeof s!=='object'){e('Invalid stage');return;}
        checkLesson(p,s,i,e);
        checkAppearance(p,s,e);
        if(s.type==='compound')compound.check(s).forEach(e);
        if(s.chapter!=null&&!p.chapters?.some(c=>c.id===s.chapter))e('Άγνωστο κεφάλαιο');
        if(s.speaker&&!p.cast?.some(c=>c.id===s.speaker))e('Άγνωστος χαρακτήρας');
        if(!str(s.id)||ids.has(s.id))e('Unique ID required');else ids.add(s.id);
        if(!str(s.title)||!str(s.location)||!str(s.prompt))e('Title, location and prompt required');
        if(Object.hasOwn(kit,s.type)&&!checkPuzzle(s))e('Έλεγξε τις ρυθμίσεις του γρίφου');
        if(!types.includes(s.type))e('Unknown interaction');
        if(!Array.isArray(s.hints)||!s.hints.every(x=>typeof x==='string')||s.hints.length>3)e('Up to three text hints');
        if(!Number.isInteger(s.attempts)||s.attempts<1||s.attempts>10)e('Attempts must be 1–10');
        if(s.theme!==undefined&&!['none','forest','night','coast'].includes(s.theme))e('Invalid scene');
        if(s.points!==undefined&&(!Array.isArray(s.points)||s.points.some(pt=>pt!==null&&(!Array.isArray(pt)||pt.length!==2||!pt.every(n=>Number.isFinite(n)&&n>=12&&n<=88)))))e('Invalid coordinates');
        if(s.type==='discover'||['sequence','timeline'].includes(s.type)){
          if(s.theme&&s.theme!=='none'&&s.items?.length>9)e('Μέχρι 9 αντικείμενα ανά σκηνή');
          if(!Array.isArray(s.items)||s.items.length<2||!s.items.every(str)||new Set(s.items).size!==s.items.length)e('At least two unique items required');
          if(s.type==='discover'&&(!Array.isArray(s.targets)||!s.targets.length||new Set(s.targets).size!==s.targets.length||!s.targets.every(x=>Array.isArray(s.items)&&s.items.includes(x))))e('Select valid unique targets');
        }
        if(['place','match','assembly'].includes(s.type)){
          if(!Array.isArray(s.pairs)||s.pairs.length<2||!s.pairs.every(x=>x&&str(x.item)&&str(x.zone))||new Set(s.pairs.map(x=>x?.item)).size!==s.pairs.length)e('At least two unique objects and valid destinations');
        }
        if(s.type==='number'&&(!Number.isFinite(s.answer)||!Number.isFinite(s.tolerance)||s.tolerance<0))e('Finite answer and non-negative tolerance required');
      });
      checkWorld(p,errors);return errors;
    }
    function initial(project){return {...(project.stages.some(t=>t.type==='compound')?{seed:Math.floor(Math.random()*4294967296),compounds:[]}:{}),...(project.adventure?{bag:[],paths:[],rooms:[],done:[],visited:[project.stages[0].id],log:[],open:[]}:{}),stage:0,completed:0,mistakes:0,hints:0,found:[],chosen:[],placed:[],status:'playing',message:''};}
    function stageOf(p,s){return p.stages[s.stage];}
    function action(p,state,a){
      const s=copy(state),stage=stageOf(p,s);
      if(!stage||s.status==='finished')return s;
      const success=()=>{s.status='solved';s.completed=Math.max(s.completed,s.stage+1);s.message='Αποστολή ολοκληρώθηκε!';};
      const fail=()=>{s.mistakes++;s.message='Δοκίμασε ξανά.';if(s.mistakes>=stage.attempts){s.status='retry';s.message='Οι προσπάθειες εξαντλήθηκαν. Ξεκίνα ξανά την αποστολή.';}};
      if(a.type==='next'&&s.status==='solved'){
        if(s.stage===p.stages.length-1){s.status='finished';return s;}
        return {...initial(p),...(s.compounds?{seed:s.seed,compounds:s.compounds}:{}),stage:s.stage+1,completed:s.completed};
      }
      if(a.type==='restart'&&s.status==='retry')return {...initial(p),...(s.compounds?{seed:s.seed,compounds:s.compounds}:{}),stage:s.stage,completed:s.completed};
      if(s.status!=='playing')return s;
      if(a.type==='hint'&&s.hints<stage.hints.length){s.message=stage.hints[s.hints++];return s;}
      if(a.type==='puzzle'&&Object.hasOwn(kit,stage.type)&&str(a.value)){
        if(evaluate(stage,a.value))success();else fail();
        if(stage.type==='open')s.message='Καταχωρίστηκε για αξιολόγηση από τον καθηγητή.';
      }
      if(stage.type==='dialogue'&&a.type==='continue')success();
      if(stage.type==='discover'&&a.type==='pick'&&stage.items.includes(a.value)&&!s.found.includes(a.value)){
        if(stage.targets.includes(a.value)){s.found.push(a.value);s.message='Σωστή ανακάλυψη!';if(stage.targets.every(x=>s.found.includes(x)))success();}
        else fail();
      }
      if(['sequence','timeline'].includes(stage.type)&&a.type==='pick'&&stage.items.includes(a.value)&&!s.chosen.includes(a.value)){
        if(stage.items[s.chosen.length]===a.value){s.chosen.push(a.value);s.message='Σωστή σειρά!';if(s.chosen.length===stage.items.length)success();}else fail();
      }
      if(['place','match','assembly'].includes(stage.type)&&a.type==='place'&&!s.placed.includes(a.item)){
        const pair=stage.pairs.find(x=>x.item===a.item);
        if(pair&&stage.pairs.some(x=>x.zone===a.zone)){if(pair.zone===a.zone){s.placed.push(a.item);s.message='Σωστή τοποθέτηση!';if(s.placed.length===stage.pairs.length)success();}else fail();}
      }
      if(stage.type==='number'&&a.type==='answer'){
        const v=String(a.value).trim().replace(',','.');
        if(v===''||!Number.isFinite(Number(v))){s.message='Γράψε έναν αριθμό.';return s;}
        if(Math.abs(Number(v)-stage.answer)<=stage.tolerance+Number.EPSILON||stage.lesson?.alts?.split(";").some(x=>matches(stage,v,x)))success();else fail();
      }
      return s;
    }
    function storageKey(p){const v=JSON.stringify(p);let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v.charCodeAt(i),16777619);return 'isorropia-quest-v1-'+(h>>>0).toString(16);}
    function load(p,store){try{const s=JSON.parse(store.getItem(storageKey(p)));if(s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<p.stages.length&&Number.isInteger(s.completed)&&s.completed>=0&&s.completed<=p.stages.length&&['playing','solved','retry','finished'].includes(s.status)&&Number.isInteger(s.mistakes)&&Number.isInteger(s.hints)&&['found','chosen','placed'].every(k=>Array.isArray(s[k])))return s;}catch{}return initial(p);}
    function save(p,s,store){try{store.setItem(storageKey(p),JSON.stringify(s));return true;}catch{return false;}}
    return {compound,kit,data,clean,types,validate,initial,gate,action:adventure,report,safeLink,storageKey,load,save,copy};
  }
  root.createQuestEngine=createEngine;
  if(typeof module!=='undefined')module.exports=createEngine();
})(typeof globalThis!=='undefined'?globalThis:this);
