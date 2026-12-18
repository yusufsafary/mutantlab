(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const btn=$('#menuBtn'),panel=$('#menuPanel');
if(btn&&panel){btn.addEventListener('click',()=>{const o=panel.classList.toggle('open');
 btn.setAttribute('aria-expanded',o);btn.textContent=o?'Close':'Menu'});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.textContent='Menu'}});
 panel.addEventListener('click',e=>{if(e.target.closest('a'))panel.classList.remove('open')})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
$$('.reveal').forEach(el=>io.observe(el));
const CLASSES=[['CAGED',1833],['FRACTURED',1000],['BREACHED',389],['AT LARGE',111]];
function classOf(serial){let acc=0;for(const[n,c]of CLASSES){acc+=c;if(serial<=acc)return n}return 'AT LARGE'}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const TRAITS=['Glass scar','Serum bloom','Bone crown','Third eye','Split jaw','Blue veins','Iron hide','Twin tails','Horn plate','Mist lung','Crack palm','Night iris'];
function specimen(seedStr){const h=hash(seedStr.toLowerCase());const serial=h%3333+1;
 return{serial,cls:classOf(serial),chamber:'ABCDEFGHIJKL'[h%12],index:40+h%60,
 trait:TRAITS[h%12],trait2:TRAITS[(h>>4)%12]}}
window.ML={specimen,classOf,CLASSES};
// chamber map
const grid=$('#chamberGrid'),detail=$('#chamberDetail');
if(grid&&detail){const statuses=['Breach watch','Glass stress','Sealed','Mist rising','Serum low','Quiet','Breach watch','Sealed','Glass stress','Quiet','Mist rising','Sealed'];
 grid.innerHTML='ABCDEFGHIJKL'.split('').map((c,i)=>`<button class="ch-btn${i===0?' on':''}" data-ch="${i}">CHAMBER ${c}<small>${statuses[i]}</small></button>`).join('');
 const show=i=>{const per=[312,298,284,276,269,261,254,247,240,233,226,233][i];
  detail.innerHTML=`<div class="meta" style="color:var(--blue);letter-spacing:.22em;font-size:11px;font-weight:700">PREMINT PREVIEW · CHAMBER ${'ABCDEFGHIJKL'[i]}</div>
  <h3 style="font-family:Archivo;font-weight:900;font-size:28px;margin-top:8px">Chamber ${'ABCDEFGHIJKL'[i]} · ${statuses[i]}</h3>
  <dl><div><dt>Allocated slots</dt><dd>${per}</dd></div><div><dt>Minted</dt><dd>0</dd></div>
  <div><dt>Glass integrity</dt><dd>${92-i*3}%</dd></div><div><dt>Serum level</dt><dd>${58+i*3}%</dd></div></dl>
  <p style="color:#c8d4e0;line-height:1.6;margin-top:16px">Allocation record for planning. Minted count stays at honest zero until mint opens on Robinhood Chain.</p>`};
 show(0);grid.addEventListener('click',e=>{const b=e.target.closest('.ch-btn');if(!b)return;
  $$('.ch-btn').forEach(x=>x.classList.remove('on'));b.classList.add('on');show(+b.dataset.ch)})}
// checker
const form=$('#checkerForm');
if(form){form.addEventListener('submit',e=>{e.preventDefault();
 const v=$('#walletInput').value.trim(),out=$('#checkerOut');
 if(!/^0x[0-9a-fA-F]{40}$/.test(v)){out.innerHTML='<p class="err">Enter a valid wallet address, 0x plus 40 hex characters.</p>';return}
 const s=specimen(v);
 out.innerHTML=`<div class="meta" style="color:var(--blue);letter-spacing:.22em;font-size:11px;font-weight:700">PREMINT PREVIEW · NO SEAT PROMISED</div>
 <p style="margin-top:10px"><b class="big">Specimen Nº ${String(s.serial).padStart(4,'0')}</b></p>
 <dl style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px">
 <div><dt style="color:var(--mut)">Class</dt><dd style="font-family:Archivo;font-weight:900;font-size:20px">${s.cls}</dd></div>
 <div><dt style="color:var(--mut)">Chamber</dt><dd style="font-family:Archivo;font-weight:900;font-size:20px">${s.chamber}</dd></div>
 <div><dt style="color:var(--mut)">Mutation index</dt><dd style="font-family:Archivo;font-weight:900;font-size:20px">${s.index} / 99</dd></div>
 <div><dt style="color:var(--mut)">Traits</dt><dd style="font-family:Archivo;font-weight:900;font-size:20px">${s.trait} · ${s.trait2}</dd></div></dl>
 <p style="color:#c8d4e0;line-height:1.6;margin-top:16px">Deterministic preview from wallet hash, computed locally. Whitelist follows $MUTANT holdings at launch. Final terms publish before mint.</p>
 <button class="btn ghost" id="copyBtn" style="margin-top:16px">Copy summary</button>`;
 const cb=$('#copyBtn');cb.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(
  `MutantLab preview Specimen ${s.serial} ${s.cls} Chamber ${s.chamber} mutantlab.fun`);
  cb.textContent='Copied'})})}
// WL calculator
const hold=$('#holdInput'),thr=$('#thrInput');
if(hold&&thr){const upd=()=>{const h=+hold.value||0,t=+thr.value||1;
 $('#thrVal').textContent=t.toLocaleString('en-US');
 const seats=Math.floor(h/t);
 $('#wlOut').innerHTML=`<b class="big">${seats}</b> <span style="color:var(--mut)">planned WL seat${seats===1?'':'s'} at a threshold of ${t.toLocaleString('en-US')} $MUTANT</span>
 <p style="color:#c8d4e0;line-height:1.6;margin-top:12px">Planning arithmetic only. Threshold and cap publish in final mint terms after Orynth launch. Holder allocation stays free.</p>`};
 hold.addEventListener('input',upd);thr.addEventListener('input',upd);upd()}
// registry
const reg=$('#registryBody');
if(reg){const q=$('#regQ'),cls=$('#regClass'),ch=$('#regChamber'),count=$('#regCount');
 let shown=60;
 const rows=[];for(let i=1;i<=3333;i++)rows.push({serial:i,cls:classOf(i),chamber:'ABCDEFGHIJKL'[hash('serial'+i)%12]});
 function render(){const term=(q.value||'').trim().toLowerCase();
  const f=rows.filter(r=>(!term||String(r.serial).includes(term)||r.cls.toLowerCase().includes(term))
   &&(!cls.value||r.cls===cls.value)&&(!ch.value||r.chamber===ch.value));
  count.textContent=`${f.length.toLocaleString('en-US')} serial slots · 0 minted`;
  reg.innerHTML=f.slice(0,shown).map(r=>`<tr><td>Nº ${String(r.serial).padStart(4,'0')}</td><td>${r.cls}</td><td>Chamber ${r.chamber}</td><td>Unminted</td></tr>`).join('')
   ||'<tr><td colspan="4">No serial matches. Clear search or filters.</td></tr>';
  $('#regMore').style.display=f.length>shown?'inline-flex':'none'}
 [q,cls,ch].forEach(el=>el.addEventListener('input',()=>{shown=60;render()}));
 $('#regMore').addEventListener('click',()=>{shown+=60;render()});render()}
// imitation checker on swap
const im=$('#imitForm');
if(im){im.addEventListener('submit',e=>{e.preventDefault();const v=$('#imitInput').value.trim();
 $('#imitOut').innerHTML=v?'<p style="line-height:1.65">No official $MUTANT contract exists yet. Any address claiming official status before Orynth launch is imitation. Official contract publishes here and on Orynth at launch.</p>':'<p class="err">Paste an address or ticker first.</p>'})}
})();
