/* Shared display for daily scores. The games own all save and puzzle logic. */
(() => {
  'use strict';
  const script = document.currentScript;
  const game = script.dataset.game;
  const server = script.dataset.server;
  const cfg = {
    costguesser: ['Cost Guesser', 5, 'Items solved', 'More solves rank higher. Fewer guesses break ties.'],
    historale: ['Historale', 5, 'Correct answers', 'One point for each correct answer.'],
    spydle: ['Spydle', 3, 'Words decoded', 'More decodes rank higher. Lower trace, then fewer guesses, break ties.'],
    tiltally: ['Tiltally', 300, 'Rounds balanced', 'Daily ranks use your score out of 300.']
  }[game];
  const zone = game === 'tiltally' ? 'Melbourne time' : 'UTC';
  const key = 'puzzles.v1.' + game;
  const get = name => { try {return localStorage.getItem(key+name);} catch {return null;} };
  const set = (name,value) => { try {localStorage.setItem(key+name,value);} catch {} };
  let identifier, latest;
  function playerId() {
    let id = get('.id') || identifier;
    if (!id || !/^[0-9a-f]{32}$/.test(id)) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
      set('.id',id);
    }
    return identifier = id;
  }
  const format = n => n.toLocaleString('en');
  const dateShort = iso => new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  const count = n => format(n) + (n === 1 ? ' player' : ' players');
  function node(tag, cls, content) {
    const el = document.createElement(tag);
    el.className = 'ps-'+cls;
    if (content != null) el.textContent = content;
    if (tag === 'button') el.type='button';
    return el;
  }
  function dailyTable(view, data) {
    const rows=data.today.rows;
    if (!rows?.length) return;
    const table=node('table','table'), head=table.createTHead().insertRow(), body=table.createTBody();
    table.setAttribute('aria-label',cfg[0]+' daily leaderboard');
    const extra=game==='costguesser' ? 'Guesses' : game==='spydle' ? 'Trace' : null;
    const labels=extra?['Rank','Player',extra,'Score']:['Rank','Player','Score'];
    for (const label of labels) {
      const th=node('th','column',label);
      th.scope='col';
      head.append(th);
    }
    for (const [i,r] of rows.entries()) {
      const row=body.insertRow();
      if (r.me) row.classList.add('ps-me');
      if (i===10) row.classList.add('ps-extra');
      row.insertCell().textContent='#'+format(r.rank);
      const who=row.insertCell();
      who.append(node('span',r.me?'my-name':'player',r.me?displayName():r.name));
      if (r.me) who.append(node('span','you','You'));
      if (extra) row.insertCell().textContent=game==='spydle'?r.trace:r.guesses;
      row.insertCell().textContent=r.points+'/'+cfg[1];
    }
    view.append(table);
  }
  function today(view, data, full) {
    const d = data.today;
    if (d.yours == null) {
      view.append(node('div','lead',d.players ? count(d.players)+' today' : 'No scores yet today'),
        node('div','note',d.players?'Average '+Number(d.average.toFixed(1))+'/'+cfg[1]+' · Finish the daily to see your rank.':'Play today’s daily to start the board.'));
      dailyTable(view,data);
      if(d.players) view.append(node('div','rule',cfg[3]));
      return;
    }
    const headline = d.players === 1 ? 'First to finish today' :
      (d.tied>1 ? 'Tied for #' : '#')+format(d.rank)+' of '+count(d.players);
    view.append(node('div','lead',headline));
    if (d.players===1) {
      view.append(node('div','note','Copy your grid and challenge a friend. Check back as others finish.'));
      if(full)dailyTable(view,data);
      return;
    }
    const percent=d.behind/(d.players-1)*100;
    const value=percent>0 && percent<1 ? 'less than 1' : percent>99 && percent<100 ? 'over 99' : Math.round(percent);
    const comparison=d.tied===d.players ? 'Everyone finished level today.' :
      d.behind===0 ? 'No lower scores yet today.' : 'You beat '+value+'% of other players today.';
    view.append(node('div','comparison',comparison));
    const metrics=node('div','metrics');
    for (const [label,value] of [['You',d.yours],['Daily average',Number(d.average.toFixed(1))]]) {
      const line=node('div','metric'), track=node('div','track'), fill=node('div','fill');
      fill.style.width=(value/cfg[1]*100)+'%';
      track.append(fill);
      line.append(node('span','label',label),track,node('strong','value',value+'/'+cfg[1]));
      metrics.append(line);
    }
    view.append(metrics,node('div','note',format(d.behind)+' behind you · '+format(d.tied-1)+' tied with you · '+format(d.ahead)+' ahead'),
      node('div','rule',cfg[3]));
    if (full) dailyTable(view,data);
    else {
      const details=node('details','leaders'), summary=node('summary','title','Today’s leaderboard');
      details.append(summary);
      dailyTable(details,data);
      view.append(details);
    }
  }
  function week(view, data) {
    const w=data.weekly, mine=w.rows.find(r=>r.me);
    view.append(node('div','lead',mine ? 'Your weekly rank is #'+format(mine.rank) : 'Weekly leaderboard'),
      node('div','note',dateShort(data.start)+' – '+dateShort(data.end)+' · '+count(w.players)));
    if (w.players) {
      const table=node('table','table'), head=table.createTHead().insertRow(), body=table.createTBody();
      table.setAttribute('aria-label',cfg[0]+' weekly leaderboard');
      for (const label of ['Rank','Player','Days',cfg[2]]) {
        const th=node('th','column',label);
        th.scope='col';
        head.append(th);
      }
      for (const [i,r] of w.rows.entries()) {
        const row=body.insertRow();
        if (r.me) row.classList.add('ps-me');
        if (i===10) row.classList.add('ps-extra');
        row.insertCell().textContent='#'+format(r.rank);
        const who=row.insertCell();
        who.append(node('span',r.me?'my-name':'player',r.me?displayName():r.name));
        if (r.me) who.append(node('span','you','You'));
        row.insertCell().textContent=r.days;
        row.insertCell().textContent=r.correct;
      }
      view.append(table);
    } else {
      view.append(node('div','empty','Be the first to finish a daily this week.'));
    }
    view.append(node('div','rule',cfg[2]+' add up from Monday to Sunday ('+zone+'). Equal totals share a rank. One daily per browser. Practice doesn’t count.'));
  }
  let profile, profileVersion=0;
  const displayName=()=>profile?.username || profile?.generated || '';
  function applyProfile(next) {
    if (!next) return;
    // The weekly hash changes on Monday. Keep the player's preference on
    // this device until the new week's first result is posted.
    profile={generated:next.generated,username:next.username ?? (get('.username')||'')};
    if (next.username!==null) set('.username',next.username);
    for (const name of document.querySelectorAll('.ps-my-name')) name.textContent=displayName();
  }
  function profileBar() {
    const bar=node('div','profile'), info=node('div','identity');
    info.append(node('span','label','Username'),node('strong','my-name',displayName()));
    const edit=node('button','edit','Edit username');
    edit.setAttribute('aria-haspopup','dialog');
    edit.onclick=()=>editName(edit);
    bar.append(info,edit);
    return bar;
  }
  function editName(trigger) {
    const dialog=node('dialog','editor');
    dialog.setAttribute('aria-labelledby','ps-editor-title');
    const title=node('h2','lead','Edit username');
    title.id='ps-editor-title';
    const form=node('form','form');
    const intro=node('div','note','Public on both '+cfg[0]+' leaderboards. Pick a nickname and keep personal details private.');
    const field=node('input','field'), label=node('label','label','Username');
    label.htmlFor=field.id='ps-username';
    field.autocomplete='off';
    field.setAttribute('autocapitalize','off');
    field.spellcheck=false;
    field.value=profile.username;
    field.placeholder='Your nickname';
    const hint=node('div','hint','2–18 characters. Start with a letter or number. Spaces, hyphens and underscores are welcome.');
    const error=node('div','error');
    hint.id='ps-name-hint';
    error.id='ps-name-error';
    error.setAttribute('role','alert');
    field.setAttribute('aria-describedby',hint.id+' '+error.id);
    const actions=node('div','actions'), cancel=node('button','cancel','Cancel'),
          save=node('button','save','Save'), reset=node('button','reset','Use generated name');
    reset.hidden=!profile.username;
    save.type='submit';
    actions.append(cancel,save);
    form.append(label,field,hint,error,actions,reset);
    dialog.append(title,intro,form);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true});});
    dialog.addEventListener('cancel',event=>{if(save.disabled)event.preventDefault();});
    cancel.onclick=()=>dialog.close();
    field.oninput=()=>{error.textContent='';field.removeAttribute('aria-invalid');};
    function invalid(message) {
      error.textContent=message;
      field.setAttribute('aria-invalid','true');
      field.focus();
    }
    async function update(username) {
      if(save.disabled) return;
      error.textContent='';
      save.disabled=cancel.disabled=reset.disabled=field.readOnly=true;
      save.textContent='Saving…';
      try {
        const response=await request({action:'rename',id:playerId(),username});
        if (response.status===422) return invalid('Please choose another nickname.');
        if (response.status===429) throw new Error('busy');
        if (!response.ok) throw new Error();
        const next=(await response.json()).profile;
        if (!next || next.username!==username) throw new Error();
        profileVersion++;
        applyProfile(next);
        dialog.close();
      } catch (err) {
        error.textContent=err.message==='busy'?'Please wait a minute before trying again.':'Couldn’t confirm the change. Check your connection and try again.';
      } finally {
        save.disabled=cancel.disabled=reset.disabled=field.readOnly=false;
        save.textContent='Save';
      }
    }
    form.onsubmit=event=>{
      event.preventDefault();
      const value=field.value.normalize('NFKC').trim().replace(/ +/g,' ');
      if (!/^[\p{L}\p{Nd}][\p{L}\p{Nd} _-]{1,17}$/u.test(value))
        return invalid('Enter 2–18 characters using the rules above.');
      update(value);
    };
    reset.onclick=()=>update('');
    dialog.showModal();
    field.select();
  }
  async function request(payload) {
    const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),10000);
    try {
      return await fetch(server+'?game='+game,{
        method:'POST',credentials:'omit',referrerPolicy:'strict-origin',cache:'no-store',
        headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),signal:controller.signal
      });
    } finally {clearTimeout(timeout);}
  }
  async function query(finish) {
    const version=profileVersion;
    const id=playerId();
    const submit=finish && get('.sent')!==id+finish.day;
    const payload=submit ? {action:'finish',id,...finish} : {action:'board',id};
    if (submit && get('.username')) payload.username=get('.username');
    const response=await request(payload);
    if (response.status===409) return null;
    if (!response.ok) throw new Error('Unavailable');
    const data=await response.json();
    if (!data?.today || !data?.weekly || !Array.isArray(data.weekly.rows)) throw new Error('Invalid reply');
    if (finish && finish.day!==data.day) return null;
    if (finish && !submit && data.today.yours==null) {
      set('.sent','');
      return query(finish);
    }
    if (submit && data.today.yours!=null && get('.id')===id) set('.sent',id+finish.day);
    if (version===profileVersion) applyProfile(data.profile);
    return data;
  }
  function panel(element, finish=null, weekly=false, full=false) {
    const base=node('section','board');
    base.setAttribute('aria-label',cfg[0]+' standings');
    element.replaceChildren(base);
    const nav=node('div','nav'), day=node('button','choice','Today'), board=node('button','choice','Weekly leaderboard'),
          refresh=node('button','refresh'), view=node('div','view');
    refresh.setAttribute('aria-label','Refresh standings');
    refresh.title='Refresh standings';
    refresh.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M20 10a8 8 0 1 0-2.1 7.4M20 4v6h-6"/></svg>';
    view.setAttribute('aria-live','polite');
    nav.append(day,board,refresh);
    base.append(nav,view);
    let data, busy=false, message='';
    function paint() {
      day.setAttribute('aria-pressed',String(!weekly));
      board.setAttribute('aria-pressed',String(weekly));
      view.replaceChildren();
      if (data) (weekly?week:today)(view,data,full);
      else view.append(node('div','note',message));
    }
    async function load() {
      if (busy) return;
      if (!server) {
        message='Online standings are not connected yet. You can still copy your result.';
        paint();return;
      }
      busy=refresh.disabled=true;
      message='Checking scores…';
      paint();
      try {
        data=await query(finish);
        if (!data && full) {latest=null;data=await query(null);}
        if (data?.profile && !base.querySelector('.ps-profile')) {
          if (full) base.prepend(profileBar());
          else base.append(profileBar());
        }
        if (!data) message='This daily has closed. Open the new puzzle for today’s standings.';
      } catch {
        data=null;
        message='Scores are unavailable. Tap refresh to try again.';
      } finally {busy=refresh.disabled=false;paint();}
    }
    refresh.onclick=load;
    day.onclick=()=>{weekly=false;paint();};
    board.onclick=()=>{weekly=true;paint();};
    load();
  }
  function result(button, text, finish, selector) {
    // Never infer a daily score from review text or the practice screen.
    const actions=button.closest(selector);
    const preview=node('div','preview');
    const grid=text.split('\n').find(line=>/^[🟩🟨🟥⬜]+$/u.test(line));
    if (grid) {
      const row=node('span','grid',grid);
      row.setAttribute('aria-hidden','true');
      preview.append(row);
    }
    preview.append(node('span','caption','Spoiler-free result'));
    actions.before(preview);
    if (typeof navigator.share==='function') {
      const share=node('button','send','Share');
      share.setAttribute('aria-label','Share result using another app');
      share.onclick=async()=>{
        try {await navigator.share({text});}
        catch (err) {if (err.name!=='AbortError') button.click();}
      };
      preview.append(share);
    }
    const slot=node('div','slot');
    actions.after(slot);
    if (finish?.mode==='daily') {
      latest=finish;
      panel(slot,finish);
    }
  }
  const navigation=document.querySelector('.ps-main');
  navigation.hidden=false;
  const area=document.getElementById('ps-area');
  const sections=['play','rankings','records','games'];
  const buttons=[...navigation.querySelectorAll('button')];
  let readRecords;
  function showRecords() {
    const root=node('section','board'), history=readRecords?.() || [];
    const entries=history.slice().sort((a,b)=>b.date.localeCompare(a.date));
    const best=entries.reduce((a,b)=>a==null||a.score<b.score?b:a,null);
    const avg=entries.reduce((total,row)=>total+row.score,0)/entries.length;
    root.append(node('div','lead','My records'),node('div','note','Daily results saved on this browser.'));
    if (best) {
      const records=node('div','records');
      for (const [label,number] of [['Played',entries.length],['Best',best.score+'/'+cfg[1]],['Average',Number(avg.toFixed(1))+'/'+cfg[1]]]) {
        const box=node('div','record');
        box.append(node('strong','num',number),node('span','descriptor',label));
        records.append(box);
      }
      root.append(records,node('div','sub','Recent results'));
      for (const row of entries.slice(0,7)) {
        const item=node('div','history');
        item.append(node('span','date',dateShort(row.date)),node('span','detail',row.note||''),node('strong','score',row.score+'/'+cfg[1]));
        root.append(item);
      }
    } else root.append(node('div','empty','Your first daily result will appear here.'));
    const more=node('button','fullstats','View streaks and all stats');
    more.onclick=()=>document.getElementById(game==='tiltally'?'stats-button':'stats-open').click();
    root.append(more);
    area.replaceChildren(root);
  }
  function showGames() {
    const root=node('section','board');
    root.append(node('div','lead','More daily games'));
    for(const [key,name,site,desc,icon] of [
      ['costguesser','Cost Guesser','costguesser.com','Guess five prices','$'],
      ['historale','Historale','historale.com','Spot the invented stories','H'],
      ['spydle','Spydle','spydlegame.com','Crack three codewords','S'],
      ['tiltally','Tiltally Classic','tiltally.com/classic','Balance the scales','⚖']
    ]) {
      if (key===game) continue;
      const a=node('a','game');
      a.href='https://'+site+'/';
      const title=node('div','game-name');
      title.append(node('strong','name',name),node('div','note',desc));
      const badge=node('span','badge',icon);
      badge.dataset.game=key;badge.setAttribute('aria-hidden','true');
      a.append(badge,title);
      root.append(a);
    }
    area.replaceChildren(root);
  }
  function select(section) {
    for (const [i,btn] of buttons.entries()) btn.setAttribute('aria-pressed',String(section===sections[i]));
    document.body.dataset.section=section;
    area.hidden=section==='play';
    if (area.hidden) {area.replaceChildren();return;}
    if (section==='rankings') panel(area,latest,false,true);
    if (section==='records') showRecords();
    if (section==='games') showGames();
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>select(sections[i]));
  document.getElementById('ps-open').addEventListener('click',()=>{
    select('rankings');
    area.querySelectorAll('.ps-choice')[1].click();
    navigation.scrollIntoView({block:'start'});
    buttons[1].focus({preventScroll:true});
  });
  document.addEventListener('keydown',event=>{
    if (area.hidden || document.querySelector('dialog[open]')) return;
    if (event.key==='Escape') {select('play');buttons[0].focus();}
    if (event.target.closest('.ps-main, #ps-area') || event.target===document.body) event.stopPropagation();
  },true);
  window.PuzzleScores={result,records:reader=>{readRecords=reader;}};
})();
