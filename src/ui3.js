/* ================= v3 interface (dic 2026): ⋯ menu, scenes+media drawer, collapsible panel, Ctrl+K, phone tabs ================= */
if(!OUT){(()=>{
const PHONE=matchMedia('(max-width:920px)');let MT='capas',LASTMT='capas';
Object.assign(DICT,{'Más opciones':'More options','Buscar efectos y acciones':'Search effects and actions','Ocultar panel':'Hide panel','Mostrar panel':'Show panel','Ocultar panel (P)':'Hide panel (P)','Mostrar panel (P)':'Show panel (P)',
  'Idioma':'Language','Escenas y media':'Scenes and media','Tecla M':'Key M','Cerrar escenas y media':'Close scenes and media','Escenas (M)':'Scenes (M)','Media: cargar archivos y Giphy':'Media: load files and Giphy',
  'Panel oculto':'Hidden panel','Ajustes':'Settings','Secciones':'Sections','Capas':'Layers','Efectos':'Effects','Media':'Media',
  'Buscar un efecto, una capa o una acción':'Search an effect, a layer or an action','Resultados':'Results','Nada coincide con esa búsqueda.':'Nothing matches that search.',
  'Acciones':'Actions','Nueva capa':'New layer','encendido':'on','Exportar':'Export','Capturar cuadro':'Capture frame','Guardar proyecto':'Save project','Abrir proyecto':'Open project','Proyecto nuevo':'New project',
  'Salida en vivo':'Live output','Pantalla completa':'Full screen','Abrir escenas':'Open scenes','Abrir media':'Open media','Mostrar u ocultar el panel':'Show or hide the panel','Cómo usar xekuoia':'How to use xekuoia',
  'Apoyar xekuoia':'Support xekuoia','Capa seleccionada':'Selected layer','Salida general':'Main output','Fuentes':'Sources'});

/* ---------- ⋯ menu ---------- */
const moreBtn=$('#moreBtn'),menu=$('#moreMenu');
const items=()=>[...menu.querySelectorAll('.mi:not(.mlang),.mlang button')].filter(b=>b.getClientRects().length&&!b.closest('[hidden]'));
function openMenu(){if(menu.classList.contains('open'))return;for(const sh of SHEETS())closeSheet(sh);menu.hidden=false;
  if(!PHONE.matches){const r=moreBtn.getBoundingClientRect();menu.style.top=(r.bottom+8)+'px';menu.style.right=Math.max(12,innerWidth-r.right)+'px';}
  requestAnimationFrame(()=>menu.classList.add('open'));moreBtn.setAttribute('aria-expanded','true');setTimeout(()=>items()[0]?.focus(),20);}
function closeMenu(focus){if(!menu.classList.contains('open'))return;menu.classList.remove('open');moreBtn.setAttribute('aria-expanded','false');
  setTimeout(()=>{if(!menu.classList.contains('open'))menu.hidden=true;},180);if(focus)moreBtn.focus();}
moreBtn.addEventListener('click',()=>menu.classList.contains('open')?closeMenu():openMenu());
menu.addEventListener('click',e=>{const it=e.target.closest('.mi');if(it&&!it.classList.contains('mlang'))closeMenu();});
menu.addEventListener('keydown',e=>{const l=items(),i=l.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();l[(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length]?.focus();}
  else if(e.key==='Home'){e.preventDefault();l[0]?.focus();}else if(e.key==='End'){e.preventDefault();l[l.length-1]?.focus();}
  else if(e.key==='Escape'){e.stopPropagation();closeMenu(true);}else if(e.key==='Tab')closeMenu();});
document.addEventListener('pointerdown',e=>{if(menu.classList.contains('open')&&!menu.contains(e.target)&&!moreBtn.contains(e.target))closeMenu();});
$('#cmdBtn').addEventListener('click',()=>openCmd());
$('#pcolMi').addEventListener('click',()=>setPanel(!document.body.classList.contains('pnar')));
// help closes back onto the ⋯ button, since its own button lives in the closed menu
$('#helpClose').addEventListener('click',()=>setTimeout(()=>moreBtn.focus(),0));

/* ---------- scenes + media drawer ---------- */
const drawer=$('#drawer'),drHead=$('#drHead'),tabS=$('#drTabScn'),tabM=$('#drTabMed'),btnS=$('#drScn'),btnM=$('#drMed');
let drTab='scenes';
function drSync(){const open=drawer.classList.contains('open');
  btnS.setAttribute('aria-expanded',open&&drTab==='scenes');btnM.setAttribute('aria-expanded',open&&drTab==='media');
  tabS.setAttribute('aria-selected',drTab==='scenes');tabM.setAttribute('aria-selected',drTab==='media');
  tabS.tabIndex=drTab==='scenes'?0:-1;tabM.tabIndex=drTab==='media'?0:-1;
  $('#scenes').hidden=drTab!=='scenes';$('#bin').hidden=drTab!=='media';
  if(PHONE.matches)mtSync();}
function openDrawer(tab){if(tab)drTab=tab;if(WIDE.matches&&!PHONE.matches)drTab='media';drawer.style.transform='';drawer.inert=false;drawer.classList.add('open');drSync();}
function closeDrawer(focus){if(!drawer.classList.contains('open'))return;drawer.classList.remove('open');drawer.style.transform='';drawer.inert=true;
  if(PHONE.matches&&(MT==='escenas'||MT==='media'))MT=LASTMT;drSync();if(focus)(drTab==='media'?btnM:btnS).focus();}
const toggleDrawer=tab=>{if(drawer.classList.contains('open')&&drTab===tab)closeDrawer();else openDrawer(tab);};
btnS.addEventListener('click',()=>{if(WIDE.matches&&!PHONE.matches)setPMode(PMODE==='escenas'?'editar':'escenas');else toggleDrawer('scenes');});btnM.addEventListener('click',()=>toggleDrawer('media'));
tabS.addEventListener('click',()=>{drTab='scenes';if(PHONE.matches)MT='escenas';drSync();});tabM.addEventListener('click',()=>{drTab='media';if(PHONE.matches)MT='media';drSync();});
$('.drtabs').addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();drTab=drTab==='scenes'?'media':'scenes';if(PHONE.matches)MT=drTab==='scenes'?'escenas':'media';drSync();(drTab==='scenes'?tabS:tabM).focus();});
$('#drClose').addEventListener('click',()=>closeDrawer(true));
drawer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeDrawer(true);}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('open')&&!cmdk.classList.contains('open')&&!menu.classList.contains('open')&&!document.querySelector('.veil.open,.sheet.open'))closeDrawer();});
// drag the header down to dismiss: the drawer follows the finger 1:1, then a flick or half its height closes it
(()=>{let y0=0,h=1,on=false,moved=false,pts=[];
  drHead.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;on=true;moved=false;y0=e.clientY;pts=[{y:e.clientY,t:performance.now()}];h=drawer.offsetHeight||1;drHead.setPointerCapture(e.pointerId);});
  drHead.addEventListener('pointermove',e=>{if(!on)return;const dy=e.clientY-y0,t=performance.now();pts.push({y:e.clientY,t});while(pts.length>2&&t-pts[0].t>100)pts.shift();
    if(!moved&&Math.abs(dy)<4)return;if(!moved){moved=true;drawer.classList.add('dragging');}
    drawer.style.transform=`translateY(${dy<0?dy*.2:dy}px)`;});
  const end=e=>{if(!on)return;on=false;if(!moved)return;drawer.classList.remove('dragging');const dy=e.clientY-y0,t=performance.now(),p0=pts[0]||{y:e.clientY,t:t-1},vel=(e.clientY-p0.y)/Math.max(1,t-p0.t);
    if(dy>h*.4||(vel>.4&&dy>16))closeDrawer();else drawer.style.transform='';};
  drHead.addEventListener('pointerup',end);drHead.addEventListener('pointercancel',end);})();

/* ---------- collapsible panel ---------- */
function setPanel(collapsed){document.body.classList.toggle('pnar',collapsed);
  $('#pcolBtn').setAttribute('aria-expanded',!collapsed);$('#pexpBtn').setAttribute('aria-expanded',!collapsed);
  const t=$('#pcolMi .ml');t.textContent=collapsed?'Mostrar panel':'Ocultar panel';
  try{localStorage.setItem('xekuoia-panel',collapsed?'0':'1');}catch(e){}
  if(collapsed&&$('#panel').contains(document.activeElement))$('#pexpBtn').focus();
  else if(!collapsed&&document.activeElement===$('#pexpBtn'))$('#pcolBtn').focus();}
$('#pcolBtn').addEventListener('click',()=>setPanel(true));$('#pexpBtn').addEventListener('click',()=>setPanel(false));
try{if(localStorage.getItem('xekuoia-panel')==='0')setPanel(true);}catch(e){}

/* ---------- keys: M drawer, P panel, Ctrl+K search ---------- */
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();$('#cmdk').classList.contains('open')?closeCmd():openCmd();return;}
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.repeat||e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(e.code==='KeyM'){e.preventDefault();if(WIDE.matches&&!PHONE.matches)setPMode(PMODE==='escenas'?'editar':'escenas');else drawer.classList.contains('open')?closeDrawer():openDrawer('scenes');}
  else if(e.code==='KeyP'&&!PHONE.matches){e.preventDefault();setPanel(!document.body.classList.contains('pnar'));}});

/* ---------- Ctrl+K: search effects, layers and actions ---------- */
const cmdk=$('#cmdk'),cmdQ=$('#cmdQ'),cmdList=$('#cmdList');let CMD=[],CSEL=0,cmdBack=null;
const fold=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const T=s=>LANG==='en'?(tr(s)??s):s;
const click=sel=>()=>$(sel)?.click();
function cmdItems(){const L=selLayer(),out=[];
  for(const u of FXU){const on=!!L.fx[u.id]?.on,cat=CATS.find(c=>c[0]===u.cat);
    out.push({g:'Efectos',label:u.name,hint:(cat?cat[1]:'')+(on?' · encendido':''),hue:HUE[u.cat],key:u.desc,run:()=>{S.tab=u.cat;S.selU=u.id;if(!L.fx[u.id].on)toggleFx(L.id,u.id,true);else{buildCats();buildBrowser();buildInsp();}if(PHONE.matches)setMT('efectos');persist();}});}
  for(const l of [S.master,...[...S.layers].reverse()])out.push({g:'Capas',label:l.type==='master'?'Salida general':l.name,hint:l.id===S.selL?'Capa seleccionada':U[l.type]?.name||'',hue:HUE.fuentes,run:()=>{selectLayer(l.id);if(PHONE.matches)setMT('capas');}});
  for(const t of SRC)out.push({g:'Nueva capa',label:U[t].name,hint:U[t].desc,hue:HUE.fuentes,run:()=>{$('#addRow').hidden=false;$(`#addRow [data-add="${t}"]`)?.click();}});
  const A=(label,run,k)=>out.push({g:'Acciones',label,hint:k||'',run});
  A('Exportar',click('#expBtn'));A('Grabar video',click('#vidBtn'));A('Capturar cuadro',click('#capBtn'));A('Grabar movimientos',click('#recBtn'),'G');
  A('Guardar proyecto',()=>saveProject(),'Ctrl S');A('Abrir proyecto',()=>openProject(),'Ctrl O');A('Proyecto nuevo',click('#newProj'));
  A('Modo Escenas',()=>{if(WIDE.matches&&!PHONE.matches)setPMode(PMODE==='escenas'?'editar':'escenas');else openDrawer('scenes');},'M');A('Guardar escena',()=>saveNext());A('Abrir media',()=>openDrawer('media'));
  A('Sonido',()=>{if(PHONE.matches)setMT('ajustes');$('#sndBtn').click();});A('MIDI',()=>{if(PHONE.matches)setMT('ajustes');$('#midiBtn').click();});A('Salida en vivo',()=>{if(PHONE.matches)setMT('ajustes');$('#outBtn').click();});
  A('Pantalla completa',click('#fsBtn'),'F');if(!PHONE.matches)A('Mostrar u ocultar el panel',()=>setPanel(!document.body.classList.contains('pnar')),'P');A('Cómo usar xekuoia',click('#helpBtn'));A('Ver la bienvenida',()=>openHola());
  return out;}
function cmdRender(){const q=fold(cmdQ.value.trim()),words=q.split(/\s+/).filter(Boolean);
  const all=cmdItems().map(it=>({...it,lab:T(it.label),hin:T(it.hint),grp:T(it.g),key:it.key?T(it.key)+' '+it.key:''}));
  let list=all;if(words.length){list=all.map(it=>{const a=fold(it.lab),b=fold(it.hin+' '+it.grp+' '+it.key);if(!words.every(w=>a.includes(w)||b.includes(w)))return null;
      return {...it,score:(a.startsWith(words[0])?0:a.includes(words[0])?1:2)};}).filter(Boolean);
    const order=['Efectos','Acciones','Capas','Nueva capa'];list.sort((x,y)=>x.score-y.score||order.indexOf(x.g)-order.indexOf(y.g));}
  else list=all.filter(it=>it.g==='Acciones'||it.g==='Capas');
  CMD=list.slice(0,40);CSEL=0;
  if(!CMD.length){cmdList.innerHTML=`<li class="cmpty" role="presentation">${esc(T('Nada coincide con esa búsqueda.'))}</li>`;cmdQ.removeAttribute('aria-activedescendant');return;}
  let html='',g='';CMD.forEach((it,i)=>{if(!words.length&&it.g!==g){g=it.g;html+=`<li class="cg" role="presentation">${esc(it.grp)}</li>`;}
    html+=`<li role="option" id="cmo${i}" data-i="${i}" aria-selected="${i===0}"${it.hue?` style="--hue:${it.hue}"`:''}><span class="cd"></span><span class="cl">${esc(it.lab)}</span><span class="ch">${esc(it.hin.length>48?it.hin.slice(0,46)+'…':it.hin)}</span></li>`;});
  cmdList.innerHTML=html;cmdQ.setAttribute('aria-activedescendant','cmo0');cmdList.scrollTop=0;}
function cmdMove(i){if(!CMD.length)return;CSEL=(i+CMD.length)%CMD.length;cmdList.querySelectorAll('[role=option]').forEach(o=>o.setAttribute('aria-selected',+o.dataset.i===CSEL));
  const o=$('#cmo'+CSEL);cmdQ.setAttribute('aria-activedescendant','cmo'+CSEL);o?.scrollIntoView({block:'nearest'});}
function cmdRun(i){const it=CMD[i];if(!it)return;closeCmd(true);setTimeout(()=>{try{it.run();}catch(err){console.warn(err);}},0);}
function openCmd(){if(cmdk.classList.contains('open'))return;closeMenu();cmdBack=document.activeElement;cmdQ.value='';cmdRender();cmdk.classList.add('open');cmdQ.focus();}
function closeCmd(keepFocus){if(!cmdk.classList.contains('open'))return;cmdk.classList.remove('open');if(!keepFocus&&cmdBack&&cmdBack.focus)cmdBack.focus();}
cmdQ.addEventListener('input',cmdRender);
cmdQ.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();cmdMove(CSEL+1);}else if(e.key==='ArrowUp'){e.preventDefault();cmdMove(CSEL-1);}
  else if(e.key==='Enter'){e.preventDefault();cmdRun(CSEL);}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeCmd();}});
cmdList.addEventListener('pointermove',e=>{const o=e.target.closest('[role=option]');if(o&&+o.dataset.i!==CSEL)cmdMove(+o.dataset.i);});
cmdList.addEventListener('click',e=>{const o=e.target.closest('[role=option]');if(o)cmdRun(+o.dataset.i);});
cmdk.addEventListener('pointerdown',e=>{if(e.target===cmdk)closeCmd();});

/* ---------- phone: monitor on top, tabs below ---------- */
const MOVE=[()=>$('#scene').closest('.grp'),()=>$('#fmt'),()=>$('#bpm').closest('.grp'),()=>$('#dur').closest('.durg'),()=>$('#sndBtn'),()=>$('#midiBtn'),()=>$('#outBtn'),()=>$('#vidBtn'),()=>$('#capBtn')];const HOME=new Map();
function mtSync(){document.body.dataset.mt=MT;$('#mtabs').querySelectorAll('[data-mt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mt===MT));}
function setMT(t){if(t==='escenas'||t==='media'){if(MT!=='escenas'&&MT!=='media')LASTMT=MT;MT=t;openDrawer(t==='escenas'?'scenes':'media');}
  else{MT=LASTMT=t;closeDrawer();for(const sh of SHEETS())closeSheet(sh);$('#panel').scrollTop=0;}mtSync();}
$('#mtabs').addEventListener('click',e=>{const b=e.target.closest('[data-mt]');if(!b)return;const t=b.dataset.mt;
  if((t==='escenas'||t==='media')&&MT===t){closeDrawer();mtSync();return;}setMT(t);});
function layoutPhone(){const ph=PHONE.matches,box=$('#mset');
  if(ph){for(const get of MOVE){const el=get();if(!el||box.contains(el))continue;const mark=document.createComment('home');el.before(mark);HOME.set(el,mark);box.append(el);}
    document.body.dataset.mt=MT;mtSync();}
  else{for(const [el,mark] of HOME){mark.replaceWith(el);}HOME.clear();delete document.body.dataset.mt;if(MT==='escenas'||MT==='media')MT=LASTMT;}
  if(menu.classList.contains('open'))closeMenu();menu.style.top=menu.style.right='';}
PHONE.addEventListener('change',layoutPhone);layoutPhone();
// when the phone sheet for scenes or media closes by dragging, go back to the tab that was open
new MutationObserver(()=>{if(PHONE.matches&&!drawer.classList.contains('open')&&(MT==='escenas'||MT==='media')){MT=LASTMT;mtSync();}}).observe(drawer,{attributes:true,attributeFilter:['class']});

/* ---------- effects bar under the monitor (desktop): tabs as a numbered text list (pads 1-8), effects as pads 9-16 ---------- */
const fxL=$('#fxL'),fxR=$('#fxR'),catsEl=$('#cats'),brEl=$('#browser'),FXHOME=new Map();
function layoutFx(){const ph=PHONE.matches;
  if(!ph){for(const [el,box] of [[catsEl,fxL],[brEl,fxR]]){if(box.contains(el))continue;const mark=document.createComment('fxhome');el.before(mark);FXHOME.set(el,mark);box.append(el);}}
  else{for(const [el,mark] of FXHOME)mark.replaceWith(el);FXHOME.clear();}
  fxSync();}
let fxBusy=false;
function fxSync(){if(fxBusy)return;fxBusy=true;try{
  const L=selLayer(),t=S.tab,tl=brEl.querySelector('.tiles');
  if(tl){const ph=[...tl.querySelectorAll('.ph')],need=Math.max(0,8-(tl.children.length-ph.length));if(ph.length!==need){ph.forEach(x=>x.remove());for(let i=0;i<need;i++){const d=document.createElement('div');d.className='tile ph';d.setAttribute('aria-hidden','true');tl.append(d);}}}
  if(!PHONE.matches&&t==='fuente'&&!brEl.querySelector('.fxsrc')){const p=document.createElement('p');p.className='empty fxsrc';p.textContent='Las opciones de esta capa están a la derecha. Con los pads 1 a 8 elegís una familia.';brEl.append(p);}
  const name=t==='fuente'?U[L.type].name:t==='activos'?'Activos':t==='auto'?'Automatización':(CATS.find(c=>c[0]===t)||[,''])[1];
  $('#fxTitle').textContent=name;
  $('#fxHint').textContent=t==='fuente'||t==='auto'?'Pads 1 a 8: familias':'Pads 9 a 16: efectos';
}finally{fxBusy=false;}}
new MutationObserver(()=>fxSync()).observe(brEl,{childList:true});new MutationObserver(()=>fxSync()).observe(catsEl,{childList:true});
PHONE.addEventListener('change',layoutFx);layoutFx();
Object.assign(DICT,{'Las opciones de esta capa están a la derecha. Con los pads 1 a 8 elegís una familia.':'This layer’s options are on the right. Pads 1 to 8 pick a family.','Pads 1 a 8: familias':'Pads 1 to 8: families','Pads 9 a 16: efectos':'Pads 9 to 16: effects','Efectos y pads':'Effects and pads','Arrastrá para cambiar el alto de Capas':'Drag to change the height of Layers'});

/* ---------- layers list: drag its bottom edge to change its height (double click resets, arrows step) ---------- */
const llist=$('#llist'),LLDEF=300,llKey='xekuoia-llh';
const lgrip=document.createElement('div');lgrip.className='llgrip';lgrip.tabIndex=0;lgrip.setAttribute('role','separator');lgrip.setAttribute('aria-orientation','horizontal');
lgrip.setAttribute('aria-label','Arrastrá para cambiar el alto de Capas');lgrip.title='Arrastrá para cambiar el alto. Doble clic vuelve al original.';lgrip.innerHTML='<i></i>';llist.after(lgrip);
function setLL(h,save){h=Math.round(Math.max(96,Math.min(window.innerHeight-260,h)));document.body.style.setProperty('--llH',h+'px');document.body.classList.add('llset');lgrip.setAttribute('aria-valuenow',h);
  if(save)try{localStorage.setItem(llKey,h);}catch(e){}}
try{const v=+localStorage.getItem(llKey);if(v)setLL(v);}catch(e){}
lgrip.addEventListener('pointerdown',e=>{if(PHONE.matches)return;e.preventDefault();lgrip.setPointerCapture(e.pointerId);const y0=e.clientY,h0=llist.getBoundingClientRect().height;lgrip.classList.add('drag');
  const mv=ev=>setLL(h0+ev.clientY-y0),up=()=>{lgrip.classList.remove('drag');lgrip.removeEventListener('pointermove',mv);setLL(llist.getBoundingClientRect().height,true);};
  lgrip.addEventListener('pointermove',mv);lgrip.addEventListener('pointerup',up,{once:true});lgrip.addEventListener('pointercancel',up,{once:true});});
lgrip.addEventListener('dblclick',()=>{document.body.style.removeProperty('--llH');document.body.classList.remove('llset');try{localStorage.removeItem(llKey);}catch(e){}});
lgrip.addEventListener('keydown',e=>{if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();e.stopPropagation();setLL(llist.getBoundingClientRect().height+(e.key==='ArrowDown'?24:-24),true);});

drSync();if(LANG==='en')walkTr(document.body);
})();}
