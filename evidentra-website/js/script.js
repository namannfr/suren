{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* nav */
const menu=$('#menu'),links=$('#links');
menu.addEventListener('click',()=>{const o=links.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
links.addEventListener('click',e=>{if(e.target.tagName==='A'){links.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
const navObs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-40% 0px -55% 0px'});
['problem','approach','method','safety','services','partners','founder','company'].forEach(id=>{const el=document.getElementById(id);if(el)navObs.observe(el)});

/* hidden-fault model */
const ETA=96.5,K=1.6,MAXOBS=19,CUR=12;
const p=t=>1-Math.exp(-((t/ETA)**K));
const hw=t=>p(t)*(0.18+0.025*Math.abs(t-10));
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pts=[3,4,5,6,6,6.5,7,8,9,10,11,11.5,12,12,12,12.5,13,14,15,15.5,16,17,18,19].map(t=>({t,v:Math.max(0.002,p(t)*(0.72+rnd()*0.56)),n:20+Math.round(rnd()*(t>=11&&t<=13?160:70))}));
const svg=$('#faultSvg'),cand=$('#cand'),lim=$('#limit');
let drawn=false;
const drawFault=()=>{
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const narrow=W<520,m={l:narrow?40:48,r:narrow?12:18,t:18,b:42};
  const X=t=>m.l+(t/24)*(W-m.l-m.r),Y=v=>m.t+(1-v/0.15)*(H-m.t-m.b);
  const c=+cand.value,L=+lim.value/100;
  let g='<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="var(--rule)" stroke-width="2"/></pattern></defs>';
  for(let v=0;v<=0.15001;v+=0.03){g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end">${Math.round(v*100)}%</text>`}
  for(let t=0;t<=24;t+=narrow?6:3){g+=`<line y1="${m.t}" y2="${H-m.b}" x1="${X(t)}" x2="${X(t)}" stroke="var(--grid)"/><text x="${X(t)}" y="${H-m.b+18}" text-anchor="middle">${t}</text>`}
  g+=`<text x="${W-m.r}" y="${H-6}" text-anchor="end">months since last visit</text>`;
  g+=`<rect x="${X(MAXOBS)}" y="${m.t}" width="${X(24)-X(MAXOBS)}" height="${H-m.t-m.b}" fill="url(#hatch)" opacity=".7"/>`;
  if(!narrow)g+=`<text x="${(X(MAXOBS)+X(24))/2}" y="${m.t+16}" text-anchor="middle">no records</text><text x="${(X(MAXOBS)+X(24))/2}" y="${m.t+32}" text-anchor="middle">not modelled</text>`;
  let up='',lo='';for(let t=1;t<=MAXOBS;t+=0.5){up+=`${X(t)},${Y(p(t)+hw(t))} `;lo=`${X(t)},${Y(Math.max(0,p(t)-hw(t)))} `+lo}
  g+=`<polygon points="${up}${lo}" fill="var(--pink)" opacity=".13"/>`;
  let d='';for(let t=0;t<=MAXOBS;t+=0.25)d+=(d?'L':'M')+X(t).toFixed(1)+','+Y(p(t)).toFixed(1);
  g+=`<path d="${d}" fill="none" stroke="var(--pink)" stroke-width="3" stroke-linecap="round" ${drawn?'':'class="curve" stroke-dasharray="1200"'}/>`;
  pts.forEach(q=>{g+=`<circle cx="${X(q.t)}" cy="${Y(q.v)}" r="${2+Math.sqrt(q.n)/3.2}" fill="var(--paper)" stroke="var(--ink)" stroke-opacity=".55" stroke-width="1.3"/>`});
  g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(L)}" y2="${Y(L)}" stroke="var(--signal)" stroke-width="2"/><text class="r" x="${m.l+8}" y="${Y(L)-8}">risk limit ${(L*100).toFixed(1)}%</text>`;
  g+=`<line x1="${X(CUR)}" x2="${X(CUR)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  const cx=X(c);g+=`<line x1="${cx}" x2="${cx}" y1="${m.t}" y2="${H-m.b}" stroke="var(--pink)" stroke-width="2"/>`;
  const labY=H-m.b-10;
  if(Math.abs(c-CUR)>=(narrow?4:3)){g+=`<text class="k" x="${X(CUR)+(c<CUR?6:-6)}" y="${labY}" text-anchor="${c<CUR?'start':'end'}">current ${CUR}</text>`}
  g+=`<text class="p" x="${cx+(c>20?-6:6)}" y="${labY-(Math.abs(c-CUR)<(narrow?4:3)?0:18)}" text-anchor="${c>20?'end':'start'}">test ${c}</text>`;
  if(c<=MAXOBS){g+=`<line x1="${cx}" x2="${cx}" y1="${Y(p(c)+hw(c))}" y2="${Y(Math.max(0,p(c)-hw(c)))}" stroke="var(--pink)" stroke-width="7" stroke-linecap="round" opacity=".35"/><circle cx="${cx}" cy="${Y(p(c))}" r="6" fill="var(--pink)" stroke="var(--paper)" stroke-width="2"/>`}
  svg.innerHTML=g;drawn=true;
};
const verdict=()=>{
  const c=+cand.value,L=+lim.value/100;
  $('#candOut').textContent=c+' months';$('#limOut').textContent=(L*100).toFixed(1)+'%';
  const upC=p(c)+hw(c),upCur=p(CUR)+hw(CUR);let w,txt,col='var(--ink)';
  if(upCur>L){w='Tighten';col='var(--signal)';txt='Even the current 12-month interval may cross this limit. The evidence points to a shorter interval or an added check.'}
  else if(c>MAXOBS){w='Not testable';col='var(--muted)';txt='No devices in the records went this long between visits. The curve is never stretched beyond its data, so this interval cannot be tested fairly.'}
  else if(c<=CUR){w='Keep';txt='A shorter interval is not needed at this limit. Confirming the current interval is a complete answer.'}
  else if(upC>L){w='Keep';txt='At this limit, the upper band crosses before '+c+' months. The evidence does not support a longer interval.'}
  else{w='Extend';col='var(--pink)';txt='The upper band stays below the limit at '+c+' months. A recommendation would carry reversal triggers and a Phase B confirmation plan.'}
  const vw=$('#vWord');vw.textContent=w;vw.style.color=col;$('#vText').textContent=txt;
  $('#readout').innerHTML=c<=MAXOBS?`<span>Estimated chance at ${c} months <b>${(p(c)*100).toFixed(1)}%</b></span><span>Upper band <b>${(upC*100).toFixed(1)}%</b></span>`:`<span>Longest gap in the records <b>${MAXOBS} months</b></span>`;
  drawFault();
};
cand.addEventListener('input',verdict);lim.addEventListener('input',verdict);
const faultObs=new ResizeObserver(drawFault);faultObs.observe(svg);verdict();

/* who holds what */
const parties=[
 ['Manufacturer','Authority to change the IFU; the risk file; its own service records; device logs from some connected products','Records from many hospital sites; a recognised route to test a change'],
 ['NHS trusts','Years of planned preventive maintenance records and test results','Authority to change the IFU; time to analyse the data'],
 ['Statisticians','Methods for fair comparison and safety monitoring','Data access; a commercial route to manufacturers'],
 ['Evidentra','Brings the three together: one method, one data standard and a two-phase route','This is the gap the company fills']];
const pt=$('#partyTabs'),pp=$('#partyPanel');
pt.innerHTML=parties.map((x,i)=>`<button class="tab" role="tab" id="pt${i}" aria-selected="${i===0}" data-i="${i}">${x[0]}</button>`).join('');
const showParty=i=>{pt.querySelectorAll('.tab').forEach((b,j)=>b.setAttribute('aria-selected',i===j));const x=parties[i];pp.innerHTML=`<div class="hl"><div><h4>${i===3?'Brings':'Holds'}</h4><p style="margin:0">${x[1]}</p></div><div><h4>${i===3?'Role':'Lacks'}</h4><p style="margin:0">${x[2]}</p></div></div>`};
pt.addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)showParty(+b.dataset.i)});showParty(0);

/* route */
const stops=[
 ['0','Scoping Study','8–10 weeks · fixed fee','Checks, before any larger commitment, that a change is worth testing.',['Can manufacturer and hospital records be matched to individual devices and checks?','Is a change worth testing, given the manufacturer\'s own fleet and costs?','Which checks guard against serious harm?','How many devices were actually serviced at or beyond the proposed interval?'],'Output: a short report, a sample analysis and a fixed quote for Phase A. If the data are not good enough, the study says so and work stops.'],
 ['A','Evidence and Decision','10 months','Uses existing records. Different sites already run slightly different schedules, and those differences are the raw material.',['Gather and match: one clean history for every device in the family','Fair comparison, planned in advance, correcting for age, usage and site','Hidden-fault curve: how long a device can safely go between visits','Check yield and drift: which checks earn their place, early warning of wear'],'Output: a decision dossier, linked to the manufacturer\'s risk file, with one of four recommendations and pre-agreed reversal triggers.'],
 ['M','Manufacturer decides','About 4 months','The manufacturer decides whether to adopt the recommendation and updates its instructions under its own quality system.',['Change control runs inside the manufacturer, not Evidentra','The dossier supports a notified or approved body notification where required','If the answer is keep, there is nothing new to confirm and no Phase B'],'Evidentra never approves or certifies a change.'],
 ['B','Confirmation and Surveillance','Minimum 2 years · only after a change','Confirms in the field what Phase A predicted, without any hospital running a device outside its instructions.',['Sentinel inspections of a random sample before their next scheduled visit','Fault rates compared with the prediction and the old baseline against pre-set limits','A named stop authority at the manufacturer, advised by an independent reviewer','Staged adoption in random order where the manufacturer can adopt by market or region'],'Phase B runs until the whole fleet has passed through the new interval, plus six months.']];
const rt=$('#route'),sp=$('#stopPanel');
rt.innerHTML=stops.map((s,i)=>`<button class="stop${i===2?' mfr':''}" role="tab" aria-selected="${i===1}" data-i="${i}"><span class="dot">${s[0]}</span><b>${s[1]}</b><span>${s[2]}</span></button>`).join('');
const showStop=i=>{rt.querySelectorAll('.stop').forEach((b,j)=>b.setAttribute('aria-selected',i===j));const s=stops[i];sp.innerHTML=`<div><h3>${i===0?'Step 0':i===2?'Change':'Phase '+s[0]}: ${s[1]}</h3><p class="meta">${s[2]}</p><p>${s[3]}</p></div><div><ul>${s[4].map(x=>`<li>${x}</li>`).join('')}</ul><p class="meta" style="margin:12px 0 0">${s[5]}</p></div>`};
rt.addEventListener('click',e=>{const b=e.target.closest('.stop');if(b)showStop(+b.dataset.i)});
rt.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;const bs=[...rt.querySelectorAll('.stop')];let i=bs.findIndex(b=>b.getAttribute('aria-selected')==='true');i=(i+(e.key==='ArrowRight'?1:3))%4;showStop(i);bs[i].focus()});
showStop(1);

/* check-yield map */
const fams={
 pump:{name:'Infusion pumps',rows:[['Visual and mechanical inspection',18.4,.08,'keep'],['Battery capacity test',21.0,.05,'keep'],['Flow-rate accuracy check',8.6,.55,'protected'],['Occlusion pressure check',5.9,.7,'protected'],['Air-in-line alarm test',2.4,.9,'protected'],['Electrical safety test',1.1,.3,'extend'],['Keypad and display check',0.7,0,'convert'],['Label and accessory check',0.3,0,'remove']],gap:'Flagged: an intermittent mains-connector fault appears in failure records, but no scheduled check detects it. Candidate for an added check.'},
 mon:{name:'Patient monitors',rows:[['Battery capacity test',16.5,.05,'keep'],['Visual inspection',12.2,.05,'keep'],['NIBP accuracy check',7.8,.4,'keep'],['SpO₂ simulator check',4.2,.35,'keep'],['Alarm function test',3.1,.85,'protected'],['ECG simulator check',1.4,.3,'extend'],['Electrical safety test',0.9,.3,'extend'],['Display and keypad check',0.5,0,'convert']],gap:'Flagged: numeric NIBP readings on older units drift towards their limit. The drift check sends this for review before it becomes a fault.'},
 an:{name:'Anaesthesia machines',rows:[['Oxygen sensor calibration',11.3,.4,'keep'],['Leak test',6.8,.9,'protected'],['Gas delivery and flow check',4.6,.85,'protected'],['Ventilator function check',3.0,.5,'keep'],['Vaporiser interlock check',0.8,.6,'keep'],['Electrical safety test',0.6,.3,'keep'],['Castor and frame inspection',0.4,0,'remove']],gap:'Single-check changes only for this family. Leak and gas-delivery tests can only be kept or tightened; the whole-visit interval is not changed.'}};
const tagName={keep:'Keep',extend:'Space out',convert:'User check',remove:'Remove',protected:'Protected'};
const ft=$('#famTabs'),yl=$('#yield');
ft.innerHTML=Object.entries(fams).map(([k,f],i)=>`<button class="tab" role="tab" aria-selected="${i===0}" data-k="${k}">${f.name}</button>`).join('');
const showFam=k=>{ft.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));const f=fams[k],mx=Math.max(...f.rows.map(r=>r[1]));
 yl.innerHTML=`<div class="yield-row hdr"><span>Check</span><span class="hb">Faults found</span><span style="text-align:right">per 1,000</span><span>Class</span></div>`+f.rows.map(r=>`<div class="yield-row"><span>${r[0]}</span><div class="ybar" aria-hidden="true"><i class="s" style="width:${r[1]/mx*r[2]*100}%"></i><i class="m" style="width:${r[1]/mx*(1-r[2])*100}%"></i></div><span class="yval">${r[1].toFixed(1)}</span><span><span class="tag ${r[3]}">${tagName[r[3]]}</span></span></div>`).join('');
 $('#gapflag').textContent=f.gap};
ft.addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)showFam(b.dataset.k)});showFam('pump');

/* TRL */
const trl=[['Job-sheet coding',7],['Hidden-fault model and fair comparison',7],['Check-yield map',7],['Structured safety case',6],['Sentinel inspections and limits',6],['Whole route',7]];
$('#trl').innerHTML=trl.map(r=>`<div class="trlrow"><span>${r[0]}</span><div class="trlbar" role="img" aria-label="TRL 2 today, about TRL ${r[1]} by year 3">${Array.from({length:9},(_,i)=>`<i class="${i<2?'now':i<r[1]?'y3':''}"></i>`).join('')}</div></div>`).join('')+'<div class="legend"><span><i style="background:var(--pink)"></i>Today: TRL 2</span><span><i style="background:var(--soft);opacity:.55"></i>Target by end of year 3</span></div>';

/* value test */
const ids=['units','cost','cur','nw','adopt'],el=Object.fromEntries(ids.map(i=>[i,document.getElementById(i)]));
const gbp=v=>v>=1e6?'£'+(v/1e6).toFixed(2)+'m':'£'+Math.round(v/1000)+'k';
const calc=()=>{
 const u=Math.max(0,+el.units.value||0),s=Math.max(0,+el.cost.value||0),a=+el.cur.value,b=+el.nw.value,pr=+el.adopt.value/100;
 $('#adoptOut').textContent=Math.round(pr*100)+'%';
 const vis=b>a?(60/a-60/b)*0.9:0,val=u*vis*s*pr,ratio=val/410000;
 $('#ratio').textContent=(b>a?ratio.toFixed(1):'0.0')+'×';$('#kVisits').textContent=vis.toFixed(2);$('#kValue').textContent=gbp(val);
 const cap=10;$('#mFill').style.width=Math.min(ratio,cap)/cap*100+'%';$('#mLine').style.left='30%';$('#mLab').style.left='30%';
 let v;if(b<=a)v='Choose a longer interval to test. Check-level changes are scoped separately.';else if(ratio>=3)v='Passes the 3× test: worth a scoping study.';else if(ratio>=1.5)v='Below 3×: we would offer single-check changes instead.';else v='Does not qualify for an interval programme.';
 $('#cVerd').textContent=v;try{localStorage.setItem('ev-calc',JSON.stringify(ids.map(i=>el[i].value)))}catch(e){}};
try{const sv=JSON.parse(localStorage.getItem('ev-calc')||'null');if(Array.isArray(sv))ids.forEach((i,j)=>{if(sv[j]!=null)el[i].value=sv[j]})}catch(e){}
ids.forEach(i=>el[i].addEventListener('input',calc));
document.querySelector('.presets').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.p.split(',');ids.forEach((i,j)=>el[i].value=v[j]);calc()});
calc();

/* contact */
const form=$('#form');let msg='';
form.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 ['fn','fo','fe','fm'].forEach(id=>{const f=document.getElementById(id),w=f.closest('.f');const good=id==='fe'?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()):f.value.trim().length>1;w.classList.toggle('bad',!good);if(!good&&ok){f.focus();ok=false}});
 if(!ok)return;const who=form.querySelector('input[name=who]:checked').value;
 msg=`Enquiry from ${$('#fn').value.trim()} (${$('#fo').value.trim()}, ${who})\nEmail: ${$('#fe').value.trim()}\nDevice family: ${$('#ff').value}\n\n${$('#fm').value.trim()}`;
 $('#done').classList.add('show');$('#done').scrollIntoView({block:'nearest',behavior:'smooth'})});
form.addEventListener('input',e=>{const w=e.target.closest('.f');if(w)w.classList.remove('bad')});
$('#copy').addEventListener('click',async()=>{const b=$('#copy');try{await navigator.clipboard.writeText(msg);b.textContent='Copied'}catch(err){b.textContent='Copy not available here'}setTimeout(()=>b.textContent='Copy message',2200)});

/* stacked tables */
document.querySelectorAll('.stack').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent);[...t.tBodies[0].rows].forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||''))});
}
