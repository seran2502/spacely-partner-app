// @ts-nocheck
/*
 * Spacely interaction engine.
 *
 * Ported from the Figma clickable prototype (v26). It takes the screen designs in
 * src/data/screens.json and makes them behave like the app: navigation history,
 * screen transitions, search and filters, forms and validation, OTP keypad, guest
 * log-in prompts, enquiries, visits and listing states.
 *
 * It is kept as one module on purpose so its behaviour matches the tested prototype
 * exactly. Type checking is switched off for this file only; the public surface is
 * typed in ./types.ts and everything around it (React shell, sizing, back button)
 * is strict TypeScript.
 */
import type { Engine, EngineOptions, ScreenData } from './types'

export function startEngine(opts: EngineOptions, DATA: ScreenData): Engine {

const {S}=DATA,$=i=>document.getElementById(i),V=opts.v;let HH=Math.round(opts.height||852);let BKD=false;
const IC=Object.fromEntries(Object.entries(DATA.I).map(([k,v])=>{const d=document.createElement('div');d.innerHTML='<svg>'+v+'</svg>';return[k,d.firstChild.innerHTML]}));
let A='s',cur='',hist=[],tm=0;
const START={s:'Splash_2',p:'Partner_Splash'};
// Splash: two stacked squares open into the logo mark, then the name comes in letter by letter.
const splash=(()=>{const A0=[[46,41],[130,41],[130,125],[46,125]],A1=[[62,22],[147,22],[85,114],[0,114]],
 B0=[[62,57],[146,57],[146,141],[62,141],[62,113],[62,85]],B1=[[127,67],[192,67],[130,158.5],[42,158.5],[66,123],[89,123]],
 cl=x=>Math.max(0,Math.min(1,x)),out=x=>1-Math.pow(1-cl(x),4),io=x=>(x=cl(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2),
 P=(a,b,k)=>'M'+a.map((p,i)=>(p[0]+(b[i][0]-p[0])*k).toFixed(2)+' '+(p[1]+(b[i][1]-p[1])*k).toFixed(2)).join('L')+'Z';
 return(svg,pt,t)=>{const mk=svg.querySelector('.mk'),a=svg.querySelector('.ma'),b=svg.querySelector('.mb'),L=svg.querySelectorAll('.lt');
  const pop=out(t/.4),open=io((t-.45)/.6),mv=io((t-1.05)/.55),z=(1.75-.75*mv)*(.6+.4*pop);
  if(a.nextSibling)mk.appendChild(a);a.setAttribute('d',P(A0,A1,open));b.setAttribute('d',P(B0,B1,open));
  mk.setAttribute('transform',`translate(${412+(96-412)*mv} 91) scale(${z}) translate(-96 -91)`);mk.setAttribute('opacity',cl(t/.15));
  L.forEach((e,i)=>{const k=out((t-1.5-i*.05)/.4);e.setAttribute('transform',`translate(${-22*(1-k)} 0)`);e.setAttribute('opacity',k)});
  if(pt){const k=out((t-2)/.4);pt.style.opacity=k;pt.style.transform=`translateY(${8*(1-k)}px)`}}})();

const norm=t=>t.replace(/\s+/g,' ').trim();
// "Screen": [[visible text, where it goes]]. A target starting with "!" shows a message; "go|message" does both.
const ALL='~results';
const det=(s,n,he)=>({['Space_Details'+s]:[['Send enquiry','Enquiry_Form'+s],['Request a visit','Schedule_Visit'+s],['Report this listing','!This opens a short report form.']],
 ['Enquiry_Form'+s]:[['Send enquiry','*~enq']],
 ['Enquiry_Success'+s]:[['Request a visit','Schedule_Visit'+s],['View my enquiry','My_Enquiries']],
 ['Schedule_Visit'+s]:[['^Request ','*~req']]});
// ================= catalogue, search and filters
const X=DATA.X,CAT=X.cat,money=n=>'₹'+n.toLocaleString('en-IN'),sz=n=>n.toLocaleString('en-US')+' sq. ft.',spaces=n=>n+(n==1?' space':' spaces');
const REC0=()=>[{t:'Storage in Red Hills',f:{type:'Storage',place:'Red Hills'}},{t:'Office in Taramani',f:{type:'Office',place:'Taramani'}}];
const F0=()=>({type:'',place:'',area:0,cap:0,min:0,max:0,now:0,date:'',dur:0,must:[]});
// v27: minimum rental period per listing (months), and date helpers for move-in filtering
const MINDUR={A:1,G:3,R:1,O:6,T:3,V:1,P:1,M:1};Object.entries(MINDUR).forEach(([k,v])=>{if(X.cat[k])X.cat[k].dur=v});
const MON={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11},MN=Object.keys(MON);
const dOf=w=>{if(w=='now')return 0;const m=w.match(/(\d+) (\w{3}) (\d{4})/);return m?new Date(+m[3],MON[m[2]],+m[1]).getTime():0};
const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const fromIso=v=>{const[a,b,c]=v.split('-').map(Number);return new Date(a,b-1,c)},fmtD=v=>{const d=fromIso(v);return d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear()};
const DURS=[[0,'Any'],[1,'1 month'],[3,'3 months'],[6,'6 months'],[11,'11 months'],[24,'2 years +']],durL=m=>(DURS.find(d=>d[0]==m)||[0,m+' months'])[1];
let F=F0(),D=F0(),SORT='Best match',GAL={k:'A',i:0},REC=REC0(),QRY='',ETAB='New',PAST=0;
const hits=f=>Object.entries(CAT).filter(([k,c])=>(!f.type||c.t==f.type)&&(!f.place||c.a==f.place)&&c.v>=(f.area||0)&&(!f.cap||c.v<=f.cap)&&(!f.min||c.r>=f.min)&&(!f.max||c.r<=f.max)&&(f.now!=1||c.when=='now')&&(f.now!=2||!f.date||c.when=='now'||dOf(c.when)<=fromIso(f.date).getTime())&&(!f.dur||(c.dur||1)<=f.dur)&&(f.must||[]).every(m=>c.fac.includes(m))).map(([k])=>k);
const sorted=f=>{const a=hits(f),c=CAT;if(SORT=='Lowest rent')a.sort((x,y)=>c[x].r-c[y].r);if(SORT=='Largest space')a.sort((x,y)=>c[y].v-c[x].v);if(SORT=='Available soonest')a.sort((x,y)=>(c[x].when!='now')-(c[y].when!='now')||c[x].when.localeCompare(c[y].when));return a};
const chips=f=>[f.type&&[f.type,{type:''},'Any type'],f.place&&[f.place,{place:''},'All of Chennai'],f.area&&f.cap?[f.area.toLocaleString('en-US')+' to '+sz(f.cap),{area:0,cap:0},'Any size']:f.area?[f.area.toLocaleString('en-US')+'+ sq. ft.',{area:0},'Any size']:f.cap&&['Up to '+sz(f.cap),{cap:0},'Any size'],f.min&&f.max?[money(f.min)+' to '+money(f.max),{min:0,max:0},'Any rent']:f.min?[money(f.min)+'+ a month',{min:0},'Any rent']:f.max&&['Up to '+money(f.max),{max:0},'Any rent'],f.now==1&&['Available now',{now:0},'Any move-in date'],f.now==2&&f.date&&['Move in by '+fmtD(f.date),{now:0,date:''},'Any move-in date'],f.dur&&['For '+durL(f.dur),{dur:0},'Any rental period'],...(f.must||[]).map(m=>[X.fa[m],{must:f.must.filter(x=>x!=m)},'Without '+X.fa[m].toLowerCase()])].filter(Boolean);
const plural={Warehouse:'Warehouses',Storage:'Storage',Office:'Offices',Parking:'Parking','Industrial shed':'Sheds',Commercial:'Commercial'};
const title=f=>f.type?plural[f.type]+' in '+(f.place||'Chennai'):f.place?'Spaces in '+f.place:'All of Chennai';
// turn "warehouse ambattur 2000" into filters
const parse=q=>{const f=F0(),t=q.toLowerCase(),left=[];for(const w of Object.keys(X.types)){const a=w.toLowerCase();if(t.includes(a)||t.includes(a.replace(/e$/,''))&&a.length>5||a=='industrial shed'&&/\bsheds?\b|industrial/.test(t)||a=='commercial'&&/shop|showroom/.test(t)){f.type=w;break}}
 for(const c of Object.values(CAT))if(t.includes(c.a.toLowerCase()))f.place=c.a;const n=t.replace(/,/g,'').match(/\d{3,5}/);if(n)f.area=+n[0];const known=t.replace(/[\d,]+/g,' ').split(/\s+/).filter(w=>w.length>2&&!/^(in|near|for|the|and|sq|ft|feet|chennai|space|spaces|from|with)$/.test(w));
 f.bad=known.filter(w=>!(f.type&&(f.type.toLowerCase().includes(w.replace(/s$/,''))||/shop|showroom/.test(w)))&&!(f.place&&f.place.toLowerCase().includes(w)));return f};
const search=(f,e)=>{F={...F0(),...f};delete F.bad;scr.sSearch_Results=0;run(ALL,e)};
const row=(i,bgc,t,s)=>`<div class="r" data-name="Suggestion" style="gap:14px;min-height:64px;border-bottom:1px solid #EDE6DE"><div style="width:44px;height:44px;border-radius:16px;background:${bgc};display:flex;align-items:center;justify-content:center;flex:none"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0D1116" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[i]}</svg></div><div class="c f"><b style="font-size:17px;line-height:22px">${t}</b><span class="sm">${s}</span></div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5F5C57" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC.right}</svg></div>`;
const esc=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),img=k=>X.img[k]+' center/cover';
const tagHtml=(t,on,x)=>`<span data-name="Tag" style="display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:22px;font-size:15px;font-weight:500;white-space:nowrap;flex:none;background:${on?'#FFF3EC':'#fff'};border:1px solid ${on?'#FF5B37':'#7A756E'};color:#0D1116"><span>${t}</span>${x?`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0D1116" stroke-width="2.2" stroke-linecap="round">${IC.x}</svg>`:''}</span>`;
const N=(s,n)=>s.querySelector(`[data-name="${n}"]`);
const hintOf=w=>w.querySelector(':scope>span.sm');
// error sits next to the field, is read aloud, and clears when the person types
const fieldErr=(label,m)=>{const w=[...V.querySelectorAll('[data-name=Input]')].find(x=>norm(x.querySelector('.lb').textContent).startsWith(label));if(!w)return true;const b=w.querySelector('.in'),i=w.querySelector('input');let h=hintOf(w);if(!h){h=document.createElement('span');h.className='sm';w.append(h);h.dataset.x=1}if(h.dataset.o===undefined)h.dataset.o=h.textContent;h.textContent=m;h.style.color='#B3261E';h.setAttribute('role','alert');b.style.border='2px solid #B3261E';i.setAttribute('aria-invalid','true');h.id='err';i.setAttribute('aria-describedby','err');i.focus();
 i.addEventListener('input',()=>{h.textContent=h.dataset.o;h.style.color='#5F5C57';h.removeAttribute('role');b.style.border='';i.removeAttribute('aria-invalid')},{once:true});return true};
const val=l=>{const w=[...V.querySelectorAll('[data-name=Input]')].find(x=>norm(x.querySelector('.lb').textContent).startsWith(l));return w?.querySelector('input')?.value.trim()||''},numOf=t=>+t.replace(/[^\d]/g,'');
const setText=(s,l,v)=>{const w=[...s.querySelectorAll('[data-name=Input]')].find(x=>norm(x.querySelector('.lb').textContent).startsWith(l)),q=w?.querySelector('span.f');if(q)q.textContent=v};
const draft0=()=>({type:'Warehouse',name:'Ambattur Warehouse',rent:20000,area:2000,photos:['amb','dock','warehouse']});
const draft=()=>St.p.d||(St.p.d=draft0());
const paintDraft=(s,d)=>{swap(s,'Ambattur Warehouse',d.name);swap(s,'20,000',d.rent.toLocaleString('en-US'));if(d.area!=2000)swap(s,'2,000',d.area.toLocaleString('en-US'));const k=d.photos[0]||'floor';s.querySelectorAll('[data-img=amb]').forEach(e=>e.style.background=img(k));const h=N(s,'Hero');if(h)h.style.background=img(k);if(d.type!='Warehouse')s.querySelectorAll('.bd').forEach(b=>{if(norm(b.textContent)=='Warehouse')b.lastElementChild.textContent=d.type})};
// v27 "Pick by size": one card with Small / Medium / Large. The room grows against a 20 ft truck (1 grid square = 5 ft),
// with rough pallet and truckload estimates and a live count of matching spaces.
const SIZES=[{t:'Small',f:{cap:1000},w:80,h:50,ft:'40 × 25',a:'1,000',u:'sq. ft. or less',pl:'40',tr:'4',pu:'pallets',tu:'truckloads'},
 {t:'Medium',f:{area:1000,cap:2500},w:124,h:80,ft:'62 × 40',a:'1,000–2,500',u:'sq. ft.',pl:'40–100',tr:'4–10',pu:'pallets',tu:'truckloads'},
 {t:'Large',f:{area:2500},w:180,h:112,ft:'90 × 56',a:'2,500+',u:'sq. ft. or more',pl:'100+',tr:'10+',pu:'pallets',tu:'truckloads'}];
let SZ=0;
const sizePick=mod=>{const w=N(mod,'Size picker');if(!w)return;const o=[...w.querySelectorAll('[data-name="Size option"]')],go=N(w,'Size go'),room=N(w,'Room');
 N(w,'Size options').setAttribute('role','radiogroup');N(w,'Size options').setAttribute('aria-label','Space size');
 const paint=(i,anim)=>{SZ=i;const z=SIZES[i],n=hits({...F0(),...z.f}).length;
  o.forEach((e,j)=>{e.classList.toggle('on',j==i);e.setAttribute('aria-checked',j==i)});
  if(!anim)room.style.transition='none';room.style.width=z.w+'px';room.style.height=z.h+'px';if(!anim){room.offsetWidth;room.style.transition=''}
  N(w,'Room size').textContent='About '+z.ft+' ft';
  [['Area',z.a],['Pallets',z.pl],['Trucks',z.tr]].forEach(([k,v])=>N(w,k).querySelector('b').textContent=v);N(w,'Area').querySelector('span').textContent=z.u;N(w,'Pallets').querySelector('span').textContent=z.pu;N(w,'Trucks').querySelector('span').textContent=z.tu;
  go.querySelector('span').textContent=n?'Show '+spaces(n):'See all spaces';go.setAttribute('aria-label',(n?'Show '+spaces(n):'See all spaces')+', '+z.t.toLowerCase())};
 o.forEach((e,i)=>tap(e,()=>paint(i,1),SIZES[i].t+', '+SIZES[i].a+' '+SIZES[i].u,'radio'));
 tap(go,()=>{const z=SIZES[SZ];search(hits({...F0(),...z.f}).length?z.f:{})});paint(SZ,0)};
// v27 filter sheet: type, location, area and rent ranges, move-in date, rental period, facilities, with a live count.
const chipH=(t,k,v)=>`<span data-name="Choice" data-k="${k}" data-v="${v}" style="display:inline-flex;align-items:center;height:44px;padding:0 14px;border-radius:22px;font-size:15px;font-weight:500;white-space:nowrap;flex:none;border:1px solid #7A756E;background:#fff;color:#0D1116">${t}</span>`;
const grpH=(t,k,body,hint)=>`<div class="c" data-name="Filter group" data-g="${k}" style="gap:12px"><div class="r sb" style="gap:12px"><h3 style="font-size:18px">${t}</h3><span class="sm" data-val="${k}" style="text-align:right"></span></div>${body}${hint?`<span class="sm" data-hint="${k}" style="font-size:14px;line-height:18px">${hint}</span>`:''}<span class="sm" data-err="${k}" role="alert" style="color:#B3261E;font-size:14px;line-height:18px" hidden></span></div>`;
const wrapH=h=>`<div style="display:flex;flex-wrap:wrap;gap:8px">${h}</div>`;
const rngH=(k,pre,suf,what)=>`<div class="r" style="gap:10px">${['Min','Max'].map(m=>`<label class="c f" style="gap:6px"><span class="sm" style="font-size:14px;line-height:18px">${m}</span><div class="in" style="padding:0 16px;gap:6px">${pre?`<span class="m">${pre}</span>`:''}<input data-r="${k}${m}" inputmode="numeric" autocomplete="off" placeholder="${m=='Min'?'No min':'No max'}" aria-label="${m=='Min'?'Minimum':'Maximum'} ${what}" style="min-width:0;font-size:17px">${suf?`<span class="m" style="font-size:15px;white-space:nowrap">${suf}</span>`:''}</div></label>`).join('<span class="m" style="align-self:flex-end;line-height:54px">to</span>')}</div>`;
const filterHtml=()=>{const C=Object.values(CAT),vs=C.map(c=>c.v),rs=C.map(c=>c.r),pl=[...new Set(C.map(c=>c.a))].sort();
 return grpH('Type of space','type',wrapH(chipH('Any','type','')+Object.keys(X.types).map(t=>chipH(t,'type',t)).join('')))
 +grpH('Location','place',wrapH(chipH('All of Chennai','place','')+pl.map(t=>chipH(t,'place',t)).join('')))
 +grpH('Area','area',rngH('area','','sq. ft.','area in square feet'),'Listed spaces range from '+sz(Math.min(...vs))+' to '+sz(Math.max(...vs))+'.')
 +grpH('Monthly rent','rent',rngH('rent','₹','','monthly rent in rupees'),'Listed rents range from '+money(Math.min(...rs))+' to '+money(Math.max(...rs))+' a month.')
 +grpH('Move-in date','now',`<div class="sg2" role="radiogroup" aria-label="Move-in date">${['Any time','Available now','Pick a date'].map((t,i)=>`<span data-name="When" data-i="${i}">${t}</span>`).join('')}</div><label class="c" data-name="Date field" style="gap:6px" hidden><span class="sm" style="font-size:14px;line-height:18px">I want to move in by</span><div class="in" style="padding:0 16px"><input type="date" data-r="date" aria-label="Move-in date" style="font-size:17px"></div></label>`)
 +grpH('Rental period','dur',wrapH(DURS.map(([m,t])=>chipH(t,'dur',m)).join('')),'Shows spaces whose minimum rental period fits.')
 +grpH('Facilities','must',wrapH(Object.entries(X.fa).map(([k,t])=>chipH(t,'must',k)).join('')))};
const filterSheet=(mod,all,btn)=>{D={...F0(),...F,must:[...F.must]};const body=N(mod,'Filter body'),b=all('.b').pop(),q=x=>body.querySelector(x),inp=k=>q(`[data-r=${k}]`),err={};
 const fmtN=(k,v)=>{const e=inp(k);if(document.activeElement!==e)e.value=v?v.toLocaleString(k.startsWith('rent')?'en-IN':'en-US'):''};
 const chk=()=>{err.area=D.area&&D.cap&&D.area>D.cap?'Minimum area is more than the maximum.':'';err.rent=D.min&&D.max&&D.min>D.max?'Minimum rent is more than the maximum.':'';err.now=D.now==2&&!D.date?'Pick the date you want to move in by.':'';
  for(const k of['area','rent','now']){const e=q(`[data-err=${k}]`);e.hidden=!err[k]||k=='now';e.textContent=err[k];const hn=q(`[data-hint=${k}]`);if(hn)hn.hidden=!!err[k]}
  ['areaMin','areaMax'].forEach(k=>inp(k).closest('.in').style.borderColor=err.area?'#B3261E':'');['rentMin','rentMax'].forEach(k=>inp(k).closest('.in').style.borderColor=err.rent?'#B3261E':'');return!err.area&&!err.rent&&!err.now};
 const up=()=>{const ok=chk(),k=ok?hits(D).length:0;b.firstElementChild.textContent=!ok?(err.area||err.rent?'Fix the filters above':'Pick a move-in date'):k?'Show '+spaces(k):'No match · see options';b.classList.toggle('dis',!ok);b.setAttribute('aria-disabled',!ok);b.setAttribute('aria-live','polite');
  body.querySelectorAll('[data-name=Choice]').forEach(c=>{const k=c.dataset.k,v=c.dataset.v,on=k=='must'?D.must.includes(v):String(D[k]||'')==String(v=='0'?'':v);c.style.background=on?'#FFF3EC':'#fff';c.style.borderColor=on?'#FF5B37':'#7A756E';c.setAttribute('aria-pressed',on)});
  body.querySelectorAll('[data-name=When]').forEach(x=>{const on=+x.dataset.i==D.now;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});q('[data-name="Date field"]').hidden=D.now!=2;
  const v=(k,t)=>q(`[data-val=${k}]`).textContent=t;v('type',D.type||'Any');v('place',D.place||'All of Chennai');v('area',D.area||D.cap?(D.area?D.area.toLocaleString('en-US'):'0')+' to '+(D.cap?sz(D.cap):'any'):'Any size');
  v('rent',D.min||D.max?(D.min?money(D.min):'₹0')+' to '+(D.max?money(D.max):'any'):'Any rent');v('now',D.now==1?'Now':D.now==2&&D.date?'By '+fmtD(D.date):'Any time');v('dur',D.dur?durL(D.dur):'Any');v('must',D.must.length?D.must.length+' selected':'Any')};
 body.querySelectorAll('[data-name=Choice]').forEach(c=>tap(c,()=>{const k=c.dataset.k,v=c.dataset.v;if(k=='must'){const j=D.must.indexOf(v);j<0?D.must.push(v):D.must.splice(j,1)}else D[k]=k=='dur'?+v:v;up()},norm(c.textContent)));
 body.querySelectorAll('[data-name=When]').forEach(x=>tap(x,()=>{D.now=+x.dataset.i;if(D.now==2&&!D.date)setTimeout(()=>inp('date').focus(),0);up()},norm(x.textContent),'radio'));
 const map={areaMin:'area',areaMax:'cap',rentMin:'min',rentMax:'max'};
 Object.entries(map).forEach(([r,k])=>{const e=inp(r);e.addEventListener('input',()=>{D[k]=numOf(e.value)||0;up()});e.addEventListener('blur',()=>fmtN(r,D[k]))});
 const di=inp('date');di.min=isoD(today());di.addEventListener('change',()=>{const v=di.value;D.date=v&&fromIso(v)>=today()?v:'';if(v&&!D.date){di.value='';say('Pick today or a later date.')}up()});
 const fill=()=>{Object.entries(map).forEach(([r,k])=>fmtN(r,D[k]));di.value=D.date||'';up()};
 tap(btn('Reset'),()=>{D=F0();fill();say('Filters reset.')});tap(b,()=>{if(!chk())return say('Fix the highlighted filters first.');const f={...D};if(f.now!=2)f.date='';search(f)});fill()};
// v27 listing facts shown on Space details. Sample data: deposit in months of rent, other charges, price type,
// days since the partner last confirmed availability, and which checks Spacely has actually done.
const PROMO=new Set(['A','G']);
const REPORTED=new Set();
const ROLE={Arjun:'Broker',Meena:'Owner',Ravi:'Property manager',Suresh:'Owner',Latha:'Broker'};
const LX={A:{dep:3,ex:'Maintenance ₹1,500 a month. Electricity billed on meter reading.',neg:1,conf:2,ck:[1,1,0,0]},
 G:{dep:6,ex:'Maintenance ₹3,000 a month. Electricity billed on meter reading.',neg:0,conf:5,ck:[1,1,1,0]},
 R:{dep:2,ex:'Electricity billed on meter reading.',neg:1,conf:1,ck:[1,0,0,0]},
 O:{dep:6,ex:'Maintenance ₹5,000 and water ₹1,000 a month. Electricity billed on meter reading.',neg:1,conf:9,ck:[1,1,1,1]},
 T:{dep:6,ex:'Maintenance ₹4,000 a month, includes housekeeping.',neg:0,conf:3,ck:[1,1,0,0]},
 V:{dep:2,ex:'None. Rent includes electricity and internet.',neg:0,conf:4,ck:[1,0,0,0]},
 P:{dep:1,ex:'None.',neg:1,conf:12,ck:[1,0,0,0]},
 M:{dep:1,ex:'Electricity billed on meter reading.',neg:1,conf:2,ck:[1,1,0,0]}};
const CHECKS=['Phone and email','Business (GST)','Property papers','Site visit'];
const ago=n=>n==0?'today':n==1?'yesterday':n+' days ago',dayStr=n=>{const d=today();d.setDate(d.getDate()-n);return d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear()};
const factRow=(l,v,sub,last)=>`<div class="r sb" style="gap:16px;padding:14px 0;align-items:flex-start${last?'':';border-bottom:1px solid #EDE6DE'}"><span class="m" style="flex:none">${l}</span><div class="c" style="text-align:right;align-items:flex-end;gap:2px"><b style="font-family:'DM Sans';font-size:16px;line-height:22px;font-weight:600">${v}</b>${sub?`<span class="sm" style="font-size:14px;line-height:18px">${sub}</span>`:''}</div></div>`;
const detailsV27=(s,k)=>{const c=CAT[k],x=LX[k];if(!c||!x)return;const role=ROLE[c.f]||'Partner',per=Math.round(c.r/c.v*10)/10;
 [...s.querySelectorAll('.sm')].filter(e=>/^Broker · /.test(norm(e.textContent))).forEach(e=>e.textContent=role+' · replies in about 3 hours');
 const cl=[...s.querySelectorAll('span.r')].find(e=>norm(e.textContent)=='Phone and email checked');
 if(cl){const box=cl.parentElement,g=cl.querySelector('svg').outerHTML,nb=[...box.children].find(e=>/not checked/.test(e.textContent))?.querySelector('svg')?.outerHTML||'';
  box.dataset.name='Verification checks';box.style.gap='10px';
  box.innerHTML='<b style="font-family:\'DM Sans\';font-size:16px;font-weight:600">What Spacely has checked</b>'+CHECKS.map((t,i)=>`<span class="r${x.ck[i]?'':' m'}" style="gap:8px;font-size:16px;line-height:22px">${x.ck[i]?g:nb}<span>${t}${x.ck[i]?'':' · not checked'}</span></span>`).join('')+'<span class="sm" style="font-size:14px;line-height:18px">We only list checks we have done. A check is not a guarantee, so visit before you agree to rent.</span>'}
 const h=[...s.querySelectorAll('h2')].find(e=>norm(e.textContent)=='See the size');const sec=h&&h.closest('.c[style*="gap:12px"]');if(!sec)return;
 const conf=x.conf<=7?`Availability confirmed by ${c.f} ${ago(x.conf)}, on ${dayStr(x.conf)}.`:`Last confirmed ${ago(x.conf)}, on ${dayStr(x.conf)}. Ask ${c.f} to confirm before you visit.`;
 const w=document.createElement('div');w.className='c';w.dataset.name='Rent and charges';w.style.gap='12px';
 w.innerHTML='<div class="r sb"><h2>Rent and charges</h2>'+(x.neg?'<span class="bd" style="background:#EFF9ED;border-color:#B9DDB4;color:#256B2A">Negotiable</span>':'<span class="bd" style="background:#F3EFE9;border-color:#DAD1C6;color:#5F5C57">Fixed price</span>')+'</div>'
  +'<div class="cd c" style="padding:0 16px">'+factRow('Monthly rent',money(c.r),'₹'+per.toLocaleString('en-IN')+' per sq. ft.')+factRow('Security deposit',money(c.r*x.dep),x.dep+(x.dep==1?' month':' months')+'’ rent, refundable')
  +`<div class="c" style="gap:4px;padding:14px 0;border-bottom:1px solid #EDE6DE"><span class="m">Other charges</span><span style="font-size:16px;line-height:22px">${x.ex}</span></div>`+factRow('Minimum rental',(c.dur||1)+((c.dur||1)==1?' month':' months'),'')+factRow('Space',sz(c.v)+' free',(t=>t?norm(t.textContent)+' sq. ft. in total':'')([...s.querySelectorAll('.sm')].find(e=>/^of [\d,]+$/.test(norm(e.textContent)))),1)+'</div>'
  +`<div class="r" data-name="Availability" style="gap:10px;padding:12px 14px;border-radius:18px;align-items:flex-start;background:${x.conf<=7?'#EFF9ED':'#FFF6E3'};border:1px solid ${x.conf<=7?'#B9DDB4':'#F0CF8E'};color:${x.conf<=7?'#256B2A':'#8A5200'}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;margin-top:1px"><path d="M21 10H3m13-8v4M8 2v4m1 10 2 2 4-4M7.8 22h8.4c1.68 0 2.52 0 3.162-.327a3 3 0 0 0 1.311-1.311C21 19.72 21 18.88 21 17.2V8.8c0-1.68 0-2.52-.327-3.162a3 3 0 0 0-1.311-1.311C18.72 4 17.88 4 16.2 4H7.8c-1.68 0-2.52 0-3.162.327a3 3 0 0 0-1.311 1.311C3 6.28 3 7.12 3 8.8v8.4c0 1.68 0 2.52.327 3.162a3 3 0 0 0 1.311 1.311C5.28 22 6.12 22 7.8 22Z"/></svg><span style="font-size:15px;line-height:21px">${conf}</span></div>`;
 const dv=document.createElement('div');dv.style.cssText='height:1px;background:#EDE6DE';sec.before(w,dv)
 const oe=St.s.enq[k],sb=[...s.querySelectorAll('.b')].find(e=>norm(e.textContent)=='Send enquiry');
 if(oe&&oe.b!='cancelled'&&sb){sb.querySelector('span').textContent='View your enquiry';tap(sb,()=>go('My_Enquiries'),'View your enquiry')}
 // report a listing: reasons inline, nothing leaves the demo
 const rp=[...s.querySelectorAll('div,b,span')].find(e=>norm(e.textContent)=='Report this listing');if(!rp)return;
 const done=()=>{rp.querySelector('span')?rp.querySelector('span').textContent='Reported. Thank you.':rp.lastChild.textContent='Reported. Thank you.';rp.style.opacity=.7};
 if(REPORTED.has(k))return done();
 tap(rp,()=>{if(REPORTED.has(k)||rp.nextElementSibling?.dataset.name=='Report form')return;const f=document.createElement('div');f.className='cd c';f.dataset.name='Report form';f.style.cssText='padding:16px;gap:12px';let why='';
  f.innerHTML='<h3>What is wrong with this listing?</h3><div style="display:flex;flex-wrap:wrap;gap:8px">'+['Already rented','Wrong price','Photos do not match','Looks fake or suspicious','Something else'].map(t=>chipH(t,'why',t)).join('')+'</div><div class="r" style="gap:10px"><div class="b sec" style="flex:1">Cancel</div><div class="b pri dis" style="flex:1">Send report</div></div><span class="sm" style="font-size:14px;line-height:18px">Demo: nothing is sent. In the app, our team reviews reports within 2 working days and hides listings that break the rules.</span>';
  rp.after(f);const [cn,go]=f.querySelectorAll('.b');f.querySelectorAll('[data-name=Choice]').forEach(c=>tap(c,()=>{why=c.dataset.v;f.querySelectorAll('[data-name=Choice]').forEach(x=>{const on=x===c;x.style.background=on?'#FFF3EC':'#fff';x.style.borderColor=on?'#FF5B37':'#7A756E';x.setAttribute('aria-pressed',on)});go.classList.remove('dis')},c.dataset.v,'radio'));
  tap(cn,()=>{f.remove();rp.focus()},'Cancel report');tap(go,()=>{if(!why)return say('Pick a reason first.');REPORTED.add(k);f.remove();done();say('Report saved for review. Demo only: nothing was sent.')},'Send report');f.querySelector('[data-name=Choice]').focus()},'Report this listing')};
// v27 enquiries: structured move-in date and rental period, drafts kept per listing, one open enquiry per listing,
// reminders and cancelling from Activity. Sample data; nothing is sent.
const EDRAFT={};let EQ=null;
const errSpan=k=>`<span class="sm" data-eerr="${k}" role="alert" style="color:#B3261E" hidden></span>`;
const showErr=(s,k,m,focus)=>{const e=s.querySelector(`[data-eerr=${k}]`);if(!e)return;e.hidden=!m;const hn=e.previousElementSibling;if(hn&&hn.classList.contains('sm'))hn.hidden=!!m;e.textContent=m||'';if(m&&focus)focus.focus()};
const enqFormV27=(s,k)=>{const c=CAT[k];if(!c)return;const av=Math.max(today().getTime(),dOf(c.when)),avIso=isoD(new Date(av));
 const w=[...s.querySelectorAll('[data-name=Input]')].find(x=>norm(x.querySelector('.lb').textContent).startsWith('Move-in date'));if(!w)return;
 w.dataset.name='Date input';const ic=w.querySelector('.in svg')?.outerHTML||'';w.querySelector('.in').innerHTML=ic+`<input type="date" data-e="date" min="${avIso}" aria-label="Move-in date" style="font-size:17px">`;
 w.insertAdjacentHTML('beforeend',`<span class="sm">${c.when=='now'?'Available now.':'Available from '+c.when+'.'} Pick ${c.when=='now'?'today':'that date'} or later.</span>`+errSpan('date'));
 const d=document.createElement('div');d.className='c';d.dataset.name='Duration';d.style.gap='10px';
 d.innerHTML='<span class="lb">How long do you need it?</span>'+wrapH(DURS.slice(1).map(([m,t])=>chipH(t,'edur',m)).join(''))+`<span class="sm">${c.f} rents for at least ${(c.dur||1)+((c.dur||1)==1?' month':' months')}.</span>`+errSpan('dur');w.after(d);
 const box=document.createElement('div');box.dataset.name='Send error';box.hidden=true;box.setAttribute('role','alert');box.style.cssText='padding:12px 14px;border-radius:18px;background:#FDECEA;border:1px solid #E3A09C;color:#B3261E;font-size:15px;line-height:21px';
 box.textContent='Could not send. You seem to be offline. Your answers are kept here; send again when you are connected.';d.after(box)};
const enqWire=(mod,k,b,tg)=>{const c=CAT[k],dr=EDRAFT[k]||(EDRAFT[k]={}),q=x=>mod.querySelector(x),di=q('[data-e=date]'),ch=[...mod.querySelectorAll('[data-k=edur]')];
 const paint=()=>ch.forEach(x=>{const on=+x.dataset.v==dr.dur;x.style.background=on?'#FFF3EC':'#fff';x.style.borderColor=on?'#FF5B37':'#7A756E';x.setAttribute('aria-pressed',on)});
 ch.forEach(x=>tap(x,()=>{dr.dur=+x.dataset.v;showErr(mod,'dur','');paint()},norm(x.textContent),'radio'));paint();
 if(di){if(dr.date)di.value=dr.date;di.addEventListener('change',()=>{dr.date=di.value;showErr(mod,'date','')})}
 if(dr.use)tg.forEach(x=>{const on=norm(x.textContent)==dr.use;x.style.background=on?'#FFF3EC':'#fff';x.style.borderColor=on?'#FF5B37':'#7A756E';x.setAttribute('aria-pressed',on)});
 tg.forEach(x=>x.addEventListener('click',()=>dr.use=norm(x.textContent)));
 // the area and message fields become inputs during shared wiring, so attach to them a moment later
 setTimeout(()=>{const ai=[...mod.querySelectorAll('[data-name=Input]')].find(x=>/How much space/.test(x.textContent))?.querySelector('input'),ta=mod.querySelector('[data-name=Textarea] textarea,[data-name=Textarea] input');
  if(ai){if(dr.area)ai.value=dr.area;ai.addEventListener('input',()=>dr.area=ai.value)}if(ta){if(dr.msg!=null)ta.value=dr.msg;ta.addEventListener('input',()=>dr.msg=ta.value)}},0);
 tap(b,()=>{const e=St.s.enq[k];if(e&&e.b!='cancelled'){say('You already have an open enquiry with '+c.f+'.');return go('My_Enquiries')}
  const a=numOf(val('How much space'));if(!a)return fieldErr('How much space','Enter how much space you need.');if(a>c.v)return fieldErr('How much space','Only '+sz(c.v)+' is free. Enter '+c.v.toLocaleString('en-US')+' or less.');
  const v=di?.value;if(!v)return showErr(mod,'date','Pick your move-in date.',di);if(v<di.min)return showErr(mod,'date',(c.when=='now'?'Pick today or a later date.':'This space is free from '+c.when+'. Pick that date or later.'),di);
  if(!dr.dur)return showErr(mod,'dur','Choose how long you need the space.',ch[0]);if(dr.dur<(c.dur||1))return showErr(mod,'dur',c.f+' rents for at least '+c.dur+' months. Choose '+c.dur+' months or more.',ch[0]);
  const box=N(mod,'Send error');if(!navigator.onLine){box.hidden=false;box.scrollIntoView({block:'nearest'});return}box.hidden=true;
  const way=norm(mod.querySelector('.sg .on')?.textContent||'WhatsApp');if(/Call|WhatsApp/.test(way)&&needPhone(()=>{back();say('Mobile verified. Your answers are kept; tap Send enquiry.')}))return;EQ={area:a,date:v,dur:dr.dur,use:dr.use||'',way};spin(b,()=>{delete EDRAFT[k];ACT['~enq']()})},'Send enquiry')};
const enqListV27=s=>{const t=St.s;s.querySelectorAll('[data-name="Feed item"]').forEach(c=>{const k=norm(c.querySelector('b').textContent)[0],e=t.enq[k];if(!e)return;
  if(e.b=='cancelled'){c.querySelector('.bd').outerHTML=badge('mut','Cancelled');c.style.opacity='.85';c.parentElement.append(c)}
  const info=[];if(e.area)info.push(sz(e.area));if(e.date)info.push('from '+fmtD(e.date));if(e.dur)info.push(durL(e.dur));
  const x=document.createElement('div');x.className='c';x.dataset.name='Enquiry actions';x.style.gap='10px';
  let h=info.length?`<span class="sm">${info.join(' · ')}</span>`:'';
  if(e.b=='wait'&&e.d!='Today'&&!e.rem)h+=`<span class="sm" style="color:#8A5200">No reply yet. You can send ${CAT[k].f} a reminder.</span>`;
  if(e.rem)h+=`<span class="sm">Reminder sent ${e.rem}.</span>`;
  const btns=[];if(e.b=='wait'&&!e.rem)btns.push(['Remind '+CAT[k].f,'sec','rem']);if(/wait|replied|asked/.test(e.b))btns.push(['Cancel','sec','can']);if(e.b=='cancelled')btns.push(['Enquire again','sec','again']);
  if(btns.length)h+='<div class="r" style="gap:10px">'+btns.map(([l,k2,a])=>`<div class="b ${k2}" data-a="${a}" style="flex:1;height:48px;font-size:16px;padding:0 10px">${l}</div>`).join('')+'</div>';
  x.innerHTML=h;c.append(x)})};
const enqActions=mod=>mod.querySelectorAll('[data-name="Enquiry actions"]').forEach(x=>{const c=x.closest('[data-name="Feed item"]'),k=norm(c.querySelector('b').textContent)[0],e=St.s.enq[k],who=CAT[k].f;
 x.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a;
  if(a=='rem')tap(b,()=>{e.rem='today';persist();show('My_Enquiries','');say('Reminder sent to '+who+'. Demo only: nothing was sent.')},'Send '+who+' a reminder');
  if(a=='again')tap(b,()=>go('Space_Details'+KEY[k]),'Enquire again about '+CAT[k].n);
  if(a=='can')tap(b,()=>{const v=St.s.vis[k],cf=document.createElement('div');cf.className='c';cf.style.gap='10px';
   cf.innerHTML=`<span style="font-size:15px;line-height:21px">Cancel your enquiry to ${who}?${v&&v.s!='conf'?' Your visit request will be cancelled too.':''} ${who} will be told.</span><div class="r" style="gap:10px"><div class="b sec" style="flex:1;height:48px;font-size:16px">Keep it</div><div class="b del" style="flex:1;height:48px;font-size:16px">Cancel enquiry</div></div>`;
   x.replaceChildren(cf);const[kp,go2]=cf.querySelectorAll('.b');tap(kp,()=>show('My_Enquiries',''),'Keep enquiry');
   tap(go2,()=>{e.b='cancelled';if(v&&v.s!='conf')delete St.s.vis[k];persist();show('My_Enquiries','');say('Enquiry cancelled. '+who+' has been told.')},'Cancel enquiry');kp.focus()},'Cancel enquiry to '+who)})});
// v27 visits: a real calendar from today, partner's days off and taken slots, no double booking, pending requests
// you can change or cancel, and a history of past, cancelled, declined and missed visits.
const WD3=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],SLOTS=['10:00 AM','11:30 AM','2:00 PM','4:00 PM'];
const vLabel=d=>WD3[d.getDay()]+' '+d.getDate()+' '+MN[d.getMonth()];
const vTs=t=>{const m=t&&t.match(/(\d+) (\w{3}), (\d+):(\d+) ([AP]M)/);if(!m)return 0;const n=today();let y=n.getFullYear();if(MON[m[2]]<n.getMonth()-6)y++;let h=+m[3]%12+(m[5]=='PM'?12:0);return new Date(y,MON[m[2]],+m[1],h,+m[4]).getTime()};
const toPast=(k,st)=>{const v=St.s.vis[k];if(!v)return;(St.s.past||(St.s.past=[])).unshift({k,s:st,t:v.t});delete St.s.vis[k]};
const taken=(k,d,h)=>((d.getDate()*7+d.getMonth()*3+SLOTS.indexOf(h)*5+k.charCodeAt(0))%6)==0;
const visitCal=(mod,k,one,o)=>{const cal=N(mod,'Date picker'),c=o?{f:o.who}:CAT[k],grid=cal.children[1],[pv,nx]=[...cal.children[0].children].filter(e=>e.tagName=='DIV'),title=cal.querySelector('b');
 const tl=one('.lb').find(e=>/^Time on/.test(e.textContent)),slotEls=one('div').filter(e=>/^\d+:\d\d [AP]M$/.test(norm(e.textContent))&&!e.children.length),btn=one('.b').pop();
 const t0=today(),first=new Date(t0);first.setDate(first.getDate()+1);const last=new Date(t0);last.setDate(last.getDate()+45);
 const off=d=>d.getDay()==0,mine=(d,h)=>o?o.busy.includes(vLabel(d)+', '+h):Object.entries(St.s.vis).some(([j,v])=>j!=k&&v.t==vLabel(d)+', '+h);
 const st=(d,h)=>!o&&St.s.vis[k]?.t==vLabel(d)+', '+h?'free':!o&&taken(k,d,h)?'taken':mine(d,h)?'mine':'free',open=d=>d>=first&&d<=last&&!off(d)&&SLOTS.some(h=>st(d,h)=='free');
 const hint=document.createElement('span');hint.className='sm';hint.dataset.name='Slot hint';hint.textContent=o?o.hint:`These are times ${c.f} usually has free. ${c.f} confirms the final time, and the full address is shared once it is confirmed.`;slotEls[0].parentElement.after(hint);
 let sel=null,h=null;const ex=o?null:St.s.vis[k];if(ex){const ts=vTs(ex.t);if(ts){const d=new Date(ts);d.setHours(0,0,0,0);if(d>=first){sel=d;h=ex.t.split(', ')[1]}}}
 if(!sel){const d=new Date(first);while(d<=last&&!open(d))d.setDate(d.getDate()+1);if(d<=last)sel=new Date(d)}
 let mv=new Date((sel||first).getFullYear(),(sel||first).getMonth(),1);
 const pickH=()=>{if(!sel)return h=null;if(!h||st(sel,h)!='free')h=SLOTS.find(x=>st(sel,x)=='free')||null};
 const draw=()=>{title.textContent=MN[mv.getMonth()]=='Jan'?'January '+mv.getFullYear():new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric'}).format(mv);
  [...grid.children].slice(7).forEach(e=>e.remove());const lead=(mv.getDay()+6)%7,dim=new Date(mv.getFullYear(),mv.getMonth()+1,0).getDate();
  for(let i=0;i<lead;i++)grid.insertAdjacentHTML('beforeend','<div style="width:14.28%;height:38px"></div>');
  for(let i=1;i<=dim;i++){const d=new Date(mv.getFullYear(),mv.getMonth(),i),ok=open(d),on=sel&&+d==+sel,w=document.createElement('div');w.style.cssText='width:14.28%;display:flex;justify-content:center';
   const x=document.createElement('div');x.textContent=i;x.style.cssText=`width:38px;height:38px;border-radius:19px;line-height:38px;text-align:center;font-size:15px;background:${on?'#FF5B37':+d==+t0?'#F3EFE9':''};color:${on||ok?'#0D1116':'#BDB6AC'};font-weight:${on?600:ok?500:400}${ok?'':';text-decoration:'+(d<first?'none':'line-through')}`;
   if(ok){tap(x,()=>{sel=d;pickH();draw()},vLabel(d)+(on?', selected':''));x.setAttribute('aria-pressed',on)}else x.setAttribute('aria-disabled','true');w.append(x);grid.append(w)}
  const pOk=mv>new Date(t0.getFullYear(),t0.getMonth(),1),nOk=new Date(mv.getFullYear(),mv.getMonth()+1,1)<=last;pv.style.opacity=pOk?1:.3;nx.style.opacity=nOk?1:.3;pv.dataset.ok=pOk?1:'';nx.dataset.ok=nOk?1:'';
  tl.textContent=sel?'Times on '+vLabel(sel):'No free days in the next 6 weeks';
  slotEls.forEach(e=>{const t=e.dataset.t||(e.dataset.t=norm(e.textContent)),s2=sel?st(sel,t):'taken',on=t==h&&s2=='free';e.textContent=s2=='free'?t:t+(s2=='mine'?(o?' · booked':' · your visit'):' · taken');
   e.style.border=(on?'2px':'1px')+' solid '+(on?'#FF5B37':s2=='free'?'#7A756E':'#DAD1C6');e.style.background=on?'#FFF3EC':s2=='free'?'#fff':'#F3EFE9';e.style.color=s2=='free'?'#0D1116':'#8C857B';e.style.fontSize=s2=='free'?'':'14px';
   e.setAttribute('aria-pressed',on);e.setAttribute('aria-disabled',s2!='free')});
  ACT.when=sel&&h?vLabel(sel)+', '+h:'';const same=ex&&ex.t==ACT.when;btn.classList.toggle('dis',!ACT.when||same);btn.textContent=same?'Pick a new day or time':ACT.when?(o?o.verb:ex?'Change to ':'Request ')+ACT.when:'Pick a day and time'};
 slotEls.forEach(e=>tap(e,()=>{const t=e.dataset.t||norm(e.textContent);if(!sel||st(sel,t)!='free')return say(st(sel,t)=='mine'?(o?'You have a confirmed visit then. Pick another time.':'You already have a visit at this time.'):'This time is taken. Pick another.');h=t;draw()},norm(e.textContent)));
 btn.addEventListener('click',e=>{if(btn.classList.contains('dis')){e.stopImmediatePropagation();say(ACT.when?'This is already your requested time.':'Pick a day and time first.')}},true);
 tap(pv,()=>{if(pv.dataset.ok){mv=new Date(mv.getFullYear(),mv.getMonth()-1,1);draw()}},'Previous month');tap(nx,()=>{if(nx.dataset.ok){mv=new Date(mv.getFullYear(),mv.getMonth()+1,1);draw()}},'Next month');
 pickH();draw()};
const pastV27=s=>{const p=St.s.past||[],l=N(s,'List');if(!l||!p.length)return;const B={done:['ok','Completed','You visited this space.'],cancelled:['mut','Cancelled','Kept here for your records.'],declined:['mut','Declined','The partner declined this time.'],noshow:['warn','Missed','Marked as a missed visit by the partner.']};
 const w=document.createElement('div');w.className='c';w.dataset.name='Past visits';w.style.cssText='gap:12px;margin-top:8px';
 w.innerHTML='<h2>Past and cancelled</h2>'+p.map(v=>{const c=CAT[v.k],b=B[v.s]||B.cancelled;return`<div class="cd r" data-name="Past visit" style="padding:12px 14px 12px 12px;gap:14px;align-items:center"><div style="width:60px;height:60px;border-radius:16px;flex:none;background:${img(c.pics?.[0]?.[0]||'warehouse')}"></div><div class="c f" style="gap:3px"><b style="font-size:16px;line-height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.n}</b><span class="sm">${v.t}</span><div class="r" style="gap:8px;margin-top:2px">${badge(b[0],b[1])}</div><span class="sm" style="font-size:14px;line-height:18px">${b[2]}</span></div></div>`}).join('');l.append(w)};
const visitActions=mod=>mod.querySelectorAll('[data-name="Feed item"]').forEach(c=>{const k=norm(c.querySelector('b').textContent)[0],v=St.s.vis[k];if(!v||v.s!='req'||c.querySelector('[data-name="Visit actions"]'))return;
 const x=document.createElement('div');x.className='r';x.dataset.name='Visit actions';x.style.gap='10px';x.innerHTML='<div class="b sec" style="flex:1;height:48px;font-size:16px">Change time</div><div class="b sec" style="flex:1;height:48px;font-size:16px">Cancel request</div>';c.append(x);
 const[ch,cn]=x.querySelectorAll('.b');tap(ch,()=>go('Schedule_Visit'+KEY[k]),'Change visit time for '+CAT[k].n);
 tap(cn,()=>{x.innerHTML=`<div class="c f" style="gap:10px"><span style="font-size:15px;line-height:21px">Cancel your visit request for ${v.t}? ${WHO[k]} will be told.</span><div class="r" style="gap:10px"><div class="b sec" style="flex:1;height:48px;font-size:16px">Keep it</div><div class="b del" style="flex:1;height:48px;font-size:16px">Cancel request</div></div></div>`;const[kp,ok]=x.querySelectorAll('.b');
  tap(kp,()=>show('My_Visits',''),'Keep visit request');tap(ok,()=>{toPast(k,'cancelled');if(St.s.enq[k])St.s.enq[k].b='replied';persist();show(Object.keys(St.s.vis).length||(St.s.past||[]).length?'My_Visits':'Activity_Empty','');say('Visit request cancelled. '+WHO[k]+' has been told.')},'Cancel visit request');kp.focus()},'Cancel visit request for '+CAT[k].n)});
// v27 account: profile editing, notification choices, phone check before call or WhatsApp contact, and account deletion.
// The pages are built from the shared page layout. Demo only: codes are not sent, nothing leaves the browser.
const page=(id,title,lead,body,cta,cls='pri',app='s')=>{const tn=app=='s'?'Reset_New':'Partner_Reset_New',t=S[app][tn];let h=t.replace(`id="${tn}" data-name="${tn}"`,`id="${id}" data-name="${id}"`);
 const a=h.indexOf('<div class="pd c"'),b=h.indexOf('<div data-name="Section footer"');h=h.slice(0,a)+`<div class="pd c" style="gap:20px;padding-top:8px;padding-bottom:24px"><div class="c" style="gap:4px"><h1>${title}</h1><span class=m style=font-size:17px;line-height:24px>${lead}</span></div>${body}</div>`+h.slice(b);
 return h.replace('<div class="b pri" data-name="Button" style=""><span>Save password</span></div>',`<div class="b ${cls}" data-name="Button" data-cta="1"><span>${cta}</span></div>`)};
const fld=(k,l,type,ph,extra='')=>`<label class="c" data-name="Field" style="gap:6px"><span class="lb">${l}</span><div class="in" style="padding:0 18px;gap:8px">${extra}<input data-f="${k}" type="${type}" placeholder="${ph}" autocomplete="${{name:'name',email:'email',phone:'tel-national',biz:'organization',code:'one-time-code'}[k]||'off'}"${k=='phone'||k=='code'?' inputmode="numeric"':''} style="font-size:17px;min-width:0"></div><span class="sm" data-ferr="${k}" role="alert" style="color:#B3261E" hidden></span></label>`;
const sw=(k,l,sub)=>`<div class="r sb" data-name="Pref" data-p="${k}" style="gap:14px;padding:14px 0;border-bottom:1px solid #EDE6DE"><div class="c f" style="gap:2px"><span style="font-size:16px;line-height:22px;font-weight:500">${l}</span><span class="sm" style="font-size:14px;line-height:18px">${sub}</span></div><div data-name="Switch" style="width:52px;height:32px;border-radius:16px;flex:none;position:relative;transition:background .2s"><div style="position:absolute;top:3px;width:26px;height:26px;border-radius:13px;background:#fff;box-shadow:0 1px 3px rgba(13,17,22,.25);transition:left .2s"></div></div></div>`;
if(S.s){
S.s.Profile_Edit=page('Profile_Edit','Personal information','Partners see your name and business. Your phone and email are shared only when you contact them.',
 fld('name','Full name','text','Your name')+fld('biz','Business name (optional)','text','Your business')+fld('email','Email','email','name@example.com')
 +'<div class="c" style="gap:6px">'+fld('phone','Mobile number','tel','10-digit mobile','<span class="m">+91</span>')+'<div class="r sb" data-name="Phone status" style="gap:10px"></div></div>','Save changes');
S.s.Notification_Settings=page('Notification_Settings','Notifications','Choose what we tell you about, and how.',
 '<div class="c">'+sw('rep','Enquiry replies','When a partner replies or changes your enquiry')+sw('vis','Visit changes','Confirmed, moved, declined or cancelled visits')+sw('avail','Saved spaces','When a saved space becomes free or changes price')+sw('tips','Tips and offers','Occasional news from Spacely')+'</div>'
 +'<div class="c" style="gap:10px"><h3>Send them by</h3>'+wrapH(['App','WhatsApp','SMS','Email'].map(t=>chipH(t,'ch',t)).join(''))+'<span class="sm" style="font-size:14px;line-height:18px">Visit changes are always sent in the app, so you never miss one.</span></div>','Save');
S.s.Delete_Account=page('Delete_Account','Delete your account','This removes your Spacely account for good.',
 '<div class="cd c" style="padding:16px;gap:10px"><b style="font-family:\'DM Sans\';font-size:16px">What happens</b>'+['Your profile, saved spaces and searches are deleted.','Open enquiries and visit requests are cancelled, and partners are told.','Messages partners already received stay with them.','You can make a new account later with the same email.'].map(t=>`<span class="r" style="gap:10px;align-items:flex-start;font-size:15px;line-height:21px"><span style="width:6px;height:6px;border-radius:3px;background:#5F5C57;flex:none;margin-top:8px"></span><span>${t}</span></span>`).join('')+'</div>'
 +'<label class="r" data-name="Agree" style="gap:12px;align-items:flex-start;cursor:pointer"><input type="checkbox" data-f="agree" style="width:24px;height:24px;margin:0;accent-color:#B3261E;flex:none"><span style="font-size:16px;line-height:22px">I understand this cannot be undone.</span></label>','Delete my account','del dis');
S.s.Phone_Verify=page('Phone_Verify','Verify your mobile','Partners call or WhatsApp you on this number, so we check it first.',
 '<div class="c" data-name="Step phone" style="gap:16px">'+fld('phone','Mobile number','tel','10-digit mobile','<span class="m">+91</span>')+'</div>'
 +'<div class="c" data-name="Step code" style="gap:12px" hidden>'+fld('code','6-digit code','text','••••••')+'<div class="r sb"><span class="sm" data-name="Resend"></span><b data-name="Change number" style="text-decoration:underline;font-size:15px">Change number</b></div><span class="sm" style="font-size:14px;line-height:18px">Demo: no SMS is sent. Use 123456.</span></div>','Send code');
}
let VRET=null;
const needPhone=then=>{if(A!='s'||U.s=='guest'||St.s.prof?.ok)return false;VRET=then;go('Phone_Verify');return true};
const fe=(m,k,t)=>{const e=m.querySelector(`[data-ferr=${k}]`),i=m.querySelector(`[data-f=${k}]`);if(e){e.hidden=!t;e.textContent=t||''}if(i&&i.closest('.in')){i.closest('.in').style.borderColor=t?'#B3261E':'';if(t)i.focus();i.setAttribute('aria-invalid',!!t)}return!t};
const phoneOk=v=>/^[6-9]\d{9}$/.test(v.replace(/\D/g,''));
const acctWire=(mod,n)=>{const P=St.s.prof||(St.s.prof={name:'',email:'',phone:'',biz:'',ok:0}),f=k=>mod.querySelector(`[data-f=${k}]`),cta=mod.querySelector('[data-cta]');
 mod.querySelectorAll('[data-f]').forEach(i=>i.addEventListener('input',()=>fe(mod,i.dataset.f,'')));
 if(n=='Profile_Edit'){['name','biz','email','phone'].forEach(k=>f(k).value=P[k]||'');const ps=N(mod,'Phone status');
  const st=()=>{const same=f('phone').value.replace(/\D/g,'')==P.phone&&P.phone;ps.innerHTML=P.ok&&same?badge('ok','Verified'):'<span class="sm">'+(f('phone').value?'Not verified yet. We check it by SMS code.':'Needed if partners should call or WhatsApp you.')+'</span>'};f('phone').addEventListener('input',st);st();
  tap(cta,()=>{const v={name:f('name').value.trim(),biz:f('biz').value.trim(),email:f('email').value.trim(),phone:f('phone').value.replace(/\D/g,'')};
   if(!fe(mod,'name',v.name.length<2?'Enter your name.':''))return;if(!fe(mod,'email',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)?'':'Enter an email like name@example.com.'))return;if(v.phone&&!fe(mod,'phone',phoneOk(v.phone)?'':'Enter a 10-digit Indian mobile number.'))return;
   const changed=v.phone!=P.phone;Object.assign(P,v);if(changed)P.ok=0;persist();if(v.phone&&!P.ok){VRET=()=>show('Account_Main','fa');go('Phone_Verify');say('Saved. Now verify your new number.')}else{back();say('Changes saved.')}},'Save changes')}
 if(n=='Notification_Settings'){const N0=P.notif||(P.notif={rep:1,vis:1,avail:1,tips:0,ch:['App','WhatsApp']}),d={...N0,ch:[...N0.ch]};
  const paint=()=>{mod.querySelectorAll('[data-name=Pref]').forEach(r=>{const on=!!d[r.dataset.p],s2=N(r,'Switch');s2.style.background=on?'#FF5B37':'#DAD1C6';s2.firstChild.style.left=on?'23px':'3px';r.setAttribute('aria-checked',on)});
   mod.querySelectorAll('[data-k=ch]').forEach(c=>{const on=d.ch.includes(c.dataset.v);c.style.background=on?'#FFF3EC':'#fff';c.style.borderColor=on?'#FF5B37':'#7A756E';c.setAttribute('aria-pressed',on)})};
  mod.querySelectorAll('[data-name=Pref]').forEach(r=>tap(r,()=>{d[r.dataset.p]=d[r.dataset.p]?0:1;paint()},norm(r.querySelector('span').textContent),'switch'));
  mod.querySelectorAll('[data-k=ch]').forEach(c=>tap(c,()=>{const v=c.dataset.v;if(v=='App')return say('The app always shows your updates.');const j=d.ch.indexOf(v);j<0?d.ch.push(v):d.ch.splice(j,1);if((v=='WhatsApp'||v=='SMS')&&j<0&&!P.ok)say('We’ll ask you to verify your mobile when you save.');paint()},c.dataset.v));
  tap(cta,()=>{P.notif=d;persist();if(d.ch.some(c=>c=='WhatsApp'||c=='SMS')&&!P.ok){VRET=()=>show('Account_Main','fa');go('Phone_Verify');return}back();say('Notification settings saved.')},'Save notification settings');paint()}
 if(n=='Delete_Account'){const ag=f('agree');ag.addEventListener('change',()=>cta.classList.toggle('dis',!ag.checked));
  tap(cta,()=>{if(!ag.checked)return say('Tick the box to confirm first.');const n2=Object.values(St.s.enq).filter(e=>e.b!='cancelled').length+Object.keys(St.s.vis).length;try{localStorage.removeItem(SKEY)}catch{}forget();signIn('s','guest');pend=null;hist=[];show('Welcome_Screen','fa');say('Account deleted.'+(n2?' '+n2+' open requests were cancelled.':'')+' Demo only.')},'Delete my account')}
 if(n=='Phone_Verify'){let step=0,tries=0,left=0,timer=0;const sp=N(mod,'Step phone'),sc=N(mod,'Step code'),rs=N(mod,'Resend');if(P.phone)f('phone').value=P.phone;
  const tick=()=>{clearInterval(timer);left=30;const u=()=>{if(!rs.isConnected)return clearInterval(timer);rs.textContent=left>0?'Send a new code in 0:'+String(left).padStart(2,'0'):'';if(left<=0){clearInterval(timer);rs.innerHTML='<b style="text-decoration:underline;font-size:15px">Send a new code</b>';tap(rs.firstChild,()=>{tries=0;f('code').value='';fe(mod,'code','');tick();say('New code sent. Demo: use 123456.')},'Send a new code')}left--};u();timer=setInterval(u,1000)};
  const to=x=>{step=x;sp.hidden=!!x;sc.hidden=!x;cta.querySelector('span').textContent=x?'Verify':'Send code';if(x){f('code').focus();tick()}else f('phone').focus()};
  tap(N(mod,'Change number'),()=>{clearInterval(timer);to(0)},'Change number');
  tap(cta,()=>{if(!step){const v=f('phone').value.replace(/\D/g,'');if(!fe(mod,'phone',phoneOk(v)?'':'Enter a 10-digit Indian mobile number, like 98765 43210.'))return;P.phone=v;persist();to(1);say('Code sent to +91 '+v.slice(0,5)+' '+v.slice(5)+'. Demo: use 123456.')}
   else{const c=f('code').value.replace(/\D/g,'');if(tries>=3)return fe(mod,'code','Too many tries. Wait for a new code.');if(c.length!=6)return fe(mod,'code','Enter all 6 digits.');
    if(c!='123456'){tries++;return fe(mod,'code',tries>=3?'That code isn’t right. Too many tries, so wait for a new code.':'That code isn’t right. '+(3-tries)+(3-tries==1?' try':' tries')+' left.')}
    P.ok=1;persist();clearInterval(timer);const r=VRET;VRET=null;say('Mobile number verified.');if(r)r();else back()}},'Continue');}};
// ================= v27 Spacely Partner: listing lifecycle, availability, verification, safer listing flow.
// Sample data in the browser; nothing is reviewed, uploaded or sent.
const LST0=()=>[
 {id:'amb',n:'Ambattur Warehouse',img:'amb',v:2000,tot:6000,r:20000,st:'live',av:'full',views:148,enq:6,conf:2,promo:{t:'Boost',to:'23 Dec'}},
 {id:'padi',n:'Padi Storage Unit',img:'units',v:1200,tot:1200,r:14000,st:'changes',fix:2},
 {id:'avadi',n:'Avadi Industrial Shed',img:'shed',v:4000,tot:4000,r:45000,st:'paused',since:'12 Dec'},
 {id:'poon',n:'Poonamallee Parking',img:'parking',v:1500,tot:1500,r:12000,st:'draft',steps:4},
 {id:'kol',n:'Kolathur Storage',img:'storage',v:800,tot:800,r:9000,st:'unavailable',av:'rented'},
 {id:'tam',n:'Tambaram Shop Front',img:'shop',v:450,tot:450,r:22000,st:'rejected',why:'The photos show a home, not a shop front. Add photos of the shop from the street and inside.'},
 {id:'gud',n:'Guduvanchery Yard',img:'yard',v:3000,tot:3000,r:15000,st:'expired',conf:34},
 {id:'per',n:'Perambur Godown',img:'floor',v:2500,tot:2500,r:18000,st:'archived',since:'1 Nov'}];
const LS={draft:['mut','Draft'],review:['info','Under review','clock'],changes:['warn','Changes required','alert'],rejected:['warn','Not approved','alert'],live:['ok','Live'],paused:['mut','Paused'],unavailable:['mut','Unavailable'],expired:['warn','Expired','clock'],archived:['mut','Archived']};
const LGRP={All:()=>1,Live:l=>l.st=='live','Needs action':l=>/draft|changes|rejected|expired/.test(l.st),'In review':l=>l.st=='review','Not in search':l=>/paused|unavailable|archived/.test(l.st)};
let LF='All',AVK='amb';
const lst=()=>{const t=St.p;if(!t.lst)t.lst=LST0();const L=t.lst,f=id=>L.find(l=>l.id==id);if(t.padi&&f('padi')?.st=='changes')f('padi').st='review';if(t.resumed&&f('avadi')?.st=='paused')f('avadi').st='live';
 const x=t.extra;if(x&&!f('extra'))L.unshift({id:'extra',n:x.name,img:x.photos?.[0]||'floor',v:x.area,tot:x.area,r:x.rent,st:x.st=='Draft'?'draft':'review',steps:8});else if(x&&f('extra'))Object.assign(f('extra'),{n:x.name,v:x.area,r:x.rent,st:x.st=='Draft'?'draft':f('extra').st});return L};
const lInfo=l=>({draft:[`Not sent yet. ${l.steps||1} of 8 steps done, saved automatically.`,[['Continue','cont']]],
 review:['We check new listings within 1 business day. You’ll get a notification.',[['Preview','prev']]],
 changes:[`${l.fixes?.length?'To fix: '+l.fixes.join(', ').toLowerCase()+'. ':l.why?l.why+' ':(l.fix||1)+' things to fix before it can go live.'}`,[['Fix now','fix']]],
 rejected:['Our review team did not approve this listing.',[['See why','why'],['Archive','arch']]],
 live:[`${l.views||0} views, ${l.enq||0} enquiries. ${l.av=='partial'?sz(l.v)+' of '+sz(l.tot)+' free. ':''}Availability confirmed ${ago(l.conf||0)}.`,[['Update availability','av'],['Pause','pause']]],
 paused:[`Hidden from search since ${l.since||'today'}. New enquiries are off.`,[['Resume','resume']]],
 unavailable:[l.av=='rented'?'Rented out. Not shown in search.':`Unavailable until ${l.until?fmtD(l.until):'a date you choose'}. Not shown in search.`,[['Update availability','av']]],
 expired:[`Not confirmed for ${l.conf||30} days, so it was taken out of search.`,[['Confirm it’s free','renew'],['Update availability','av']]],
 archived:[`Archived on ${l.since||'today'}. Only you can see it.`,[['Restore','restore']]]})[l.st];
const lCard=l=>{const[i,a]=lInfo(l),b=LS[l.st];return`<div class="cd c" data-name="Partner listing" data-id="${l.id}" style="padding:10px;gap:12px;border-radius:32px"><div style="position:relative;flex:none;width:100%;height:140px;border-radius:24px;background:${img(l.img)}"><div style="position:absolute;left:12px;top:12px;display:flex;gap:6px">${badge(b[0],b[1],b[2])}${l.promo&&l.st=='live'?'<span class="bd" style="background:#FEF19E;border-color:#EBD968;color:#0D1116"><span>Promoted</span></span>':''}</div></div><div class="c" style="gap:2px;padding:0 8px"><b style="font-size:20px;line-height:26px">${esc(l.n)}</b><span class="m" style="font-size:16px;line-height:22px">${sz(l.tot)} · ${money(l.r)} a month</span><span class="sm" style="margin-top:6px">${i}</span><div data-name="Reason" class="sm" style="margin-top:6px;padding:10px 12px;border-radius:14px;background:#FFF6E3;color:#8A5200" hidden>${esc(l.why||'')} Fix it in a new listing, or ask our team about the decision.</div></div><div class="r" style="gap:10px;padding:0 4px 4px">${a.map(([t,k],j)=>`<div class="b ${j?'sec':'pri'}" data-la="${k}" style="flex:1;height:48px;padding:0 12px;font-size:16px">${t}</div>`).join('')}</div>${l.st=='live'?promoH(l):''}</div>`};
const PROMOS=[['boost','Boost for 7 days',499,'Shown first in matching searches'],['feat','Featured for 30 days',1499,'Top of matching searches and on Home']];
const promoH=l=>l.promo?`<div class="sm" style="padding:10px 12px;margin:0 4px 4px;border-radius:14px;background:#F6F3EF">${l.promo.t} until ${l.promo.to}. Seekers see a “Promoted” label. More views are likely, but enquiries aren’t guaranteed.</div>`:`<div data-name="Promote" class="c" style="gap:10px;padding:0 4px 4px"><div class="r sb" style="gap:10px"><span class="sm">Want more people to see it?</span><b data-la="promo" role="button" tabindex="0" style="text-decoration:underline;font-size:16px;cursor:pointer;min-height:44px;display:flex;align-items:center">Promote</b></div><div data-name="Promo options" class="c" style="gap:8px" hidden>${PROMOS.map(([k,t,pr,d])=>`<div class="cd r sb" data-pr="${k}" style="padding:12px 14px;gap:10px"><div class="c f" style="gap:2px"><b style="font-family:'DM Sans';font-size:16px;font-weight:600">${t}</b><span class="sm" style="font-size:14px;line-height:18px">${d}</span></div><b style="font-size:16px">${money(pr)}</b></div>`).join('')}<span class="sm" style="font-size:14px;line-height:18px">Promoted spaces carry a “Promoted” label. Promotion doesn’t change your verification, and we can’t promise enquiries.</span></div></div>`;
const v27p=(s,n)=>{const t=St.p;
 if(n=='My_Listings'&&U.p=='full'){const L=lst(),box=s.querySelector('[data-name="Listing card"]')?.parentElement,tags=s.querySelector('[data-name=Tag]')?.parentElement;if(!box||!tags)return;
  tags.innerHTML=Object.keys(LGRP).map(k=>chipH(k+' '+L.filter(LGRP[k]).length,'lf',k)).join('');tags.classList.add('hs');tags.style.flexWrap='nowrap';
  const sh=L.filter(LGRP[LF]);box.innerHTML=sh.length?sh.map(lCard).join(''):'<div class="c" style="padding:40px 8px;text-align:center;gap:6px"><h3>Nothing here</h3><span class="sm">No listings with this status.</span></div>'}
 if(/^Partner_Enquiry_Details/.test(n)){const mv=[...s.querySelectorAll('.m')].find(e=>norm(e.textContent)=='Move in')?.parentElement;if(mv){const k=/__k/.test(n),add=(l,v)=>{const r=mv.cloneNode(true);r.style.borderBottom='';r.querySelector('.m').textContent=l;r.querySelector('b').innerHTML=v;mv.parentElement.append(r)};mv.style.borderBottom='1px solid #F3EFE9';
  [['Rental period',k?'12 months':'6 months'],['Budget',k?'Up to ₹25,000 a month':'Up to ₹20,000 a month'],['Reply by',k?'Call':'WhatsApp'],['Mobile',badge('ok','Verified')]].forEach(([l,v],i,a)=>{add(l,v);if(i<a.length-1)mv.parentElement.lastElementChild.style.borderBottom='1px solid #F3EFE9'})}}
 if(n=='Enquiries_Main'&&U.p=='full'&&ETAB=='In progress')s.querySelectorAll('[data-name="Feed item"]').forEach(f=>{if(f.querySelector('[data-name="Follow up"]'))return;const nm=norm(f.querySelector('b').textContent).split(' ')[0],done=(St.p.fu||[]).includes(nm),r=document.createElement('div');r.dataset.name='Follow up';r.className='r sb';r.style.cssText='gap:10px;margin-top:10px;width:100%';
  r.innerHTML=done?`<span class="sm">Follow-up sent today.</span>`:`<span class="sm" style="color:#8A5200">No answer from ${nm} for 2 days.</span><div class="b sec" style="height:44px;padding:0 16px;font-size:15px">Follow up</div>`;(f.querySelector('.c.f')||f).append(r)});
 if(n=='Visits_Main'&&U.p=='full'&&PAST){const host=s.querySelectorAll('[data-name=Tag]')[0]?.parentElement?.nextElementSibling;const H=St.p.vh||(St.p.vh=[{n:'Meera K.',d:'Fri 18',t:'11:30 AM',s:'ask'},{n:'Lakshmi P.',d:'Tue 15',t:'2:00 PM',s:'noshow'},{n:'Rahul V.',d:'Mon 14',t:'10:00 AM',s:'cancelled'},{n:'Suresh M.',d:'Sat 12',t:'4:00 PM',s:'declined'}]);
  const B={visited:['mut','Visited'],noshow:['warn','Didn’t come'],cancelled:['mut','Cancelled by seeker'],declined:['mut','Declined by you']};
  const w=document.createElement('div');w.className='c';w.dataset.name='Visit history';w.style.gap='12px';w.innerHTML=H.map((v,i)=>{const[wd,dd]=v.d.split(' ');return`<div class="cd c" data-h="${i}" style="padding:12px 14px 12px 12px;gap:12px"><div class="r" style="gap:14px"><div class="c" style="width:60px;height:72px;border-radius:20px;background:#F9DBCD;align-items:center;justify-content:center;flex:none"><span class="sm" style="font-size:14px">${wd}</span><b style="font-size:22px">${dd}</b></div><div class="c f" style="gap:4px"><b style="font-size:16px">${v.n}</b><span class="sm">${v.t} · Ambattur</span>${v.s=='ask'?'<span class="sm" style="color:#8A5200">Did they come? Record it so your history is right.</span>':`<div class="r">${badge(...B[v.s])}</div>`}</div></div>${v.s=='ask'?'<div class="r" style="gap:10px"><div class="b sec" data-o="visited" style="flex:1;height:46px;font-size:16px">They came</div><div class="b sec" data-o="noshow" style="flex:1;height:46px;font-size:16px">Didn’t come</div></div>':''}</div>`}).join('');
  (host?.parentElement||s).insertBefore(w,host?host.nextElementSibling:null);const tg=s.querySelectorAll('[data-name=Tag]')[1];if(tg)swap(tg,/\d+/.test(tg.textContent)?norm(tg.textContent):'',('Past '+(1+H.length)))}
 if(/^Listing_(Basic_Info|Location|Area_Availability|Pricing|Facilities|Photos|Authorisation)/.test(n)){const se=[...s.querySelectorAll('b')].find(b=>norm(b.textContent)=='Save and exit');if(se&&!s.querySelector('[data-name="Autosave"]')){const a=document.createElement('span');a.dataset.name='Autosave';a.className='sm';a.setAttribute('role','status');a.style.cssText='font-size:13px;line-height:16px;display:flex;align-items:center;gap:4px;white-space:nowrap';a.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#256B2A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>Draft saved';const st=se.previousElementSibling||se.parentElement.firstElementChild;se.parentElement.insertBefore(a,se)}}};
const DOCS={'Broker or agent':[['auth','Owner’s permission letter','Signed by the owner, naming you'],['id','Your photo ID','Aadhaar, PAN or passport'],['rera','Agent registration (optional)','TNRERA agent number, if you have one']],
  'Property owner':[['own','Proof of ownership','Sale deed, patta or latest property tax receipt'],['id','Your photo ID','Aadhaar, PAN or passport']],
  'Property manager':[['mgmt','Management agreement','Your agreement with the owner'],['gst','Company GST certificate','For the company that manages the space'],['id','Your photo ID','Aadhaar, PAN or passport']]};
const pagesP=()=>{if(!S.p||S.p.Listing_Availability)return;
 const opt=(k,t,sub)=>`<div class="cd r" data-name="Av option" data-av="${k}" style="padding:14px 16px;gap:12px;align-items:flex-start"><div data-name="Radio" style="width:24px;height:24px;border-radius:12px;border:1.5px solid #7A756E;flex:none;margin-top:1px"></div><div class="c f" style="gap:2px"><b style="font-family:'DM Sans';font-size:16px;font-weight:600">${t}</b><span class="sm">${sub}</span></div></div>`;
 S.p.Listing_Availability=page('Listing_Availability','Update availability','Seekers only see spaces that are free. Keep this up to date.',
  '<div class="c" data-name="Listing name" style="gap:2px"></div><div class="c" style="gap:10px">'+opt('full','Fully available','All of the space is free')+opt('partial','Partially available','Some of the space is free')+opt('temp','Temporarily unavailable','Hidden until a date you choose')+opt('rented','Rented out','Taken out of search')+'</div>'
  +'<div class="c" data-name="Av partial" style="gap:6px" hidden>'+fld('free','Free area (sq. ft.)','text','e.g. 1,200')+'<span class="sm" data-name="Total hint"></span></div>'
  +'<div class="c" data-name="Av from" style="gap:10px" hidden><span class="lb">Free from</span><div class="sg2"><span data-name="From" data-i="0">Now</span><span data-name="From" data-i="1">A later date</span></div><label class="c" data-name="From date" style="gap:6px" hidden><div class="in" style="padding:0 16px"><input type="date" data-f="from" aria-label="Free from" style="font-size:17px"></div><span class="sm" data-ferr="from" role="alert" style="color:#B3261E" hidden></span></label></div>'
  +'<div class="c" data-name="Av until" style="gap:6px" hidden><span class="lb">Back on</span><div class="in" style="padding:0 16px"><input type="date" data-f="until" aria-label="Back on" style="font-size:17px"></div><span class="sm" data-ferr="until" role="alert" style="color:#B3261E" hidden></span></div>'
  +'<div class="r" data-name="Av note" style="gap:10px;padding:12px 14px;border-radius:18px;background:#FFF6E3;border:1px solid #F2D7A0;color:#8A5200;font-size:15px;line-height:21px" hidden></div>','Save availability','pri','p');

 S.p.Partner_Verification=page('Partner_Verification','Verification','Each check is separate. Seekers see only the checks we have actually done.',
  '<div class="c" data-name="Checks" style="gap:10px"></div><div class="c" style="gap:10px"><h3>Documents for brokers</h3><span class="sm" data-name="Doc lead">We ask for these because you list spaces for owners. Only our review team sees them.</span><div class="c" data-name="Docs" style="gap:10px"></div></div>'
  +'<div class="cd c" style="padding:16px;gap:6px"><b style="font-family:\'DM Sans\';font-size:16px;font-weight:600">Site check (paid service)</b><span class="sm">A Spacely inspector visits the space and confirms size, access and photos. ₹999 per space. Only shown on listings we have inspected.</span></div>','Send for review','pri dis','p');
};
pagesP();
const roleP=()=>St.p.role||'Broker or agent';
const v27pWire=(mod,n)=>{const t=St.p;
 if(n=='My_Listings'&&U.p=='full'){mod.querySelectorAll('[data-k=lf]').forEach(c=>{const on=c.dataset.v==LF;c.style.background=on?'#FFF3EC':'#fff';c.style.borderColor=on?'#FF5B37':'#7A756E';c.setAttribute('aria-pressed',on);tap(c,()=>{LF=c.dataset.v;show('My_Listings','')},norm(c.textContent))});
  mod.querySelectorAll('[data-name="Partner listing"]').forEach(c=>{const l=lst().find(x=>x.id==c.dataset.id);c.querySelectorAll('[data-pr]').forEach(o=>{const P=PROMOS.find(x=>x[0]==o.dataset.pr),d=new Date(today());d.setDate(d.getDate()+(P[0]=='boost'?7:30));tap(o,()=>{l.promo={t:P[0]=='boost'?'Boost':'Featured',to:d.getDate()+' '+MN[d.getMonth()]};persist();show('My_Listings','');say(`${P[1]} started for ${l.n}. Demo only: nothing was charged.`)},P[1]+', '+money(P[2]))});c.querySelectorAll('[data-la]').forEach(b=>{const a=b.dataset.la,lab=norm(b.textContent)+': '+l.n;
   const set=(st,msg,ex)=>{l.st=st;Object.assign(l,ex||{});persist();show('My_Listings','');say(msg)};
   tap(b,()=>({cont:()=>{St.p.d={...draft0(),name:l.n,area:l.v,rent:l.r,photos:[l.img,'dock','power']};go('Listing_Basic_Info')},prev:()=>{St.p.d={...draft0(),name:l.n,area:l.v,rent:l.r,photos:[l.img,'dock','power']};go('Listing_Preview')},
    promo:()=>{const o=N(c,'Promo options');o.hidden=!o.hidden;b.textContent=o.hidden?'Promote':'Not now'},fix:()=>go('Listing_Changes_Required'),why:()=>{const r=N(c,'Reason');r.hidden=!r.hidden;b.textContent=r.hidden?'See why':'Hide reason'},arch:()=>set('archived','Archived. Only you can see it now.',{since:'today'}),
    av:()=>{AVK=l.id;go('Listing_Availability')},pause:()=>set('paused','Paused. It’s hidden from search and new enquiries are off.',{since:'today'}),resume:()=>set('live','Live again. Seekers can find it now.',{conf:0}),
    renew:()=>set('live','Confirmed and back in search.',{conf:0,av:l.av||'full'}),restore:()=>set('paused','Restored as paused. Resume it when you’re ready.',{since:'today'})})[a](),lab)})})}
 if(n=='Enquiries_Main')mod.querySelectorAll('[data-name="Follow up"] .b').forEach(b=>{const nm=norm(b.parentElement.querySelector('.sm').textContent).match(/from (\w+)/)?.[1];tap(b,()=>{(St.p.fu||(St.p.fu=[])).push(nm);persist();show('Enquiries_Main','');say('Follow-up sent to '+nm+'. Demo only: nothing was sent.')},'Follow up with '+nm)});
 if(n=='Visits_Main')mod.querySelectorAll('[data-h] [data-o]').forEach(b=>{const i=+b.closest('[data-h]').dataset.h,v=St.p.vh[i];tap(b,()=>{v.s=b.dataset.o;persist();show('Visits_Main','');say(v.s=='visited'?'Saved: '+v.n+' visited.':'Saved: '+v.n+' didn’t come. This stays in your history.')},norm(b.textContent)+': '+v.n)});
 if(n=='Listing_Availability'){const l=lst().find(x=>x.id==AVK)||lst()[0],f=k=>mod.querySelector(`[data-f=${k}]`),cta=mod.querySelector('[data-cta]'),q=x=>N(mod,x);
  q('Listing name').innerHTML=`<b style="font-size:18px">${esc(l.n)}</b><span class="sm">${sz(l.tot)} in total · now ${LS[l.st][1].toLowerCase()}</span>`;q('Total hint').textContent='Up to '+sz(l.tot)+'.';
  let av=l.st=='unavailable'?(l.av=='rented'?'rented':'temp'):l.av||'full',later=l.from?1:0;if(l.from)f('from').value=l.from;if(l.av=='partial')f('free').value=l.v;if(l.until)f('until').value=l.until;
  const tm=new Date(today());tm.setDate(tm.getDate()+1);f('from').min=isoD(tm);f('until').min=isoD(tm);
  const paint=()=>{mod.querySelectorAll('[data-name="Av option"]').forEach(o=>{const on=o.dataset.av==av;o.style.borderColor=on?'#FF5B37':'';o.style.background=on?'#FFF3EC':'';N(o,'Radio').style.border=on?'7px solid #FF5B37':'1.5px solid #7A756E';o.setAttribute('aria-checked',on)});
   q('Av partial').hidden=av!='partial';q('Av from').hidden=!/full|partial/.test(av);q('Av until').hidden=av!='temp';q('From date').hidden=!later;mod.querySelectorAll('[data-name=From]').forEach(x=>x.classList.toggle('on',+x.dataset.i==later));
   const nt=q('Av note'),w=(l.enq||0)+3;nt.hidden=!/temp|rented/.test(av);nt.textContent=av=='rented'?`It leaves search now. ${w} seekers who saved it or asked about it will be told it’s no longer available.`:`It’s hidden from search until then. ${w} seekers who saved it or asked about it will be told.`};
  mod.querySelectorAll('[data-name="Av option"]').forEach(o=>tap(o,()=>{av=o.dataset.av;paint()},norm(o.querySelector('b').textContent),'radio'));
  mod.querySelectorAll('[data-name=From]').forEach(x=>tap(x,()=>{later=+x.dataset.i;paint();if(later)f('from').focus()},norm(x.textContent),'radio'));
  tap(cta,()=>{const w=(l.enq||0)+3;
   if(av=='partial'){const v=numOf(f('free').value);if(!fe(mod,'free',!v?'Enter how much is free.':v>=l.tot?'That’s all of it. Choose Fully available instead.':''))return;l.v=v}else if(av=='full')l.v=l.tot;
   if(/full|partial/.test(av)){if(later&&!fe(mod,'from',f('from').value&&f('from').value>=f('from').min?'':'Pick a date from tomorrow on.'))return;l.from=later?f('from').value:'';l.av=av;l.st='live';l.conf=0;l.until=''}
   if(av=='temp'){if(!fe(mod,'until',f('until').value&&f('until').value>=f('until').min?'':'Pick the date it’s free again.'))return;l.st='unavailable';l.av='temp';l.until=f('until').value}
   if(av=='rented'){l.st='unavailable';l.av='rented';l.until=''}
   persist();back();say(/temp|rented/.test(av)?`Saved. It’s out of search, and ${w} seekers will be told. Demo only: nothing was sent.`:'Availability saved. Seekers see the update now.')},'Save availability');paint()}
 if(n=='Partner_Verification'){const D=DOCS[roleP()]||DOCS['Broker or agent'],docs=t.docs||(t.docs={}),cta=mod.querySelector('[data-cta]');
  const CK=[['Contact details','Phone and email confirmed by code','ok','Verified'],['Business details','GST number and business name',t.biz=='ok'?'ok':t.biz=='no'?'warn':'info',t.biz=='ok'?'Verified':t.biz=='no'?'Not matched':'In review'],['Documents','Ownership or permission papers',null,null],['Site check','Optional paid inspection','mut','Not booked']];
  const ds=()=>{const v=D.filter(d=>!/optional/.test(d[1])).map(d=>docs[d[0]]);return t.vstat=='approved'?['ok','Verified']:t.vstat=='sent'?['info','In review']:v.every(x=>x=='ok')?['mut','Ready to send']:t.vstat=='changes'?['warn','Changes needed']:v.some(x=>x=='ok')?['warn','Incomplete']:['mut','Not started']};
  const draw=()=>{N(mod,'Checks').innerHTML=(t.vstat=='changes'&&t.vnote?`<div class="cd c" style="padding:12px 14px;gap:4px;background:#FFF6E5;border-color:#F3D9A4"><b style="font-family:'DM Sans';font-size:16px;font-weight:600">Our review team asked for changes</b><span class="sm" style="font-size:14px;line-height:18px;color:#5C4300">${esc(t.vnote)}</span></div>`:'')+CK.map(c=>{const b=c[2]?[c[2],c[3]]:ds();return`<div class="cd r sb" style="padding:12px 14px;gap:10px"><div class="c f" style="gap:2px"><b style="font-family:'DM Sans';font-size:16px;font-weight:600">${c[0]}</b><span class="sm" style="font-size:14px;line-height:18px">${c[1]}</span></div>${badge(b[0],b[1])}</div>`}).join('');
   mod.querySelector('h3').textContent='Documents for '+({'Property owner':'owners','Property manager':'property managers'}[roleP()]||'brokers');
   N(mod,'Docs').innerHTML=D.map(([k,ti,sub])=>{const st=docs[k];return`<div class="cd c" data-name="Doc" data-d="${k}" style="padding:12px 14px;gap:10px"><div class="r sb" style="gap:10px"><div class="c f" style="gap:2px"><b style="font-family:'DM Sans';font-size:16px;font-weight:600">${ti}</b><span class="sm" style="font-size:14px;line-height:18px">${st=='ok'?'document.pdf · uploaded':st=='fail'?'Upload failed. Check your connection and try again.':sub}</span></div>${st=='ok'?badge('ok','Added'):`<div class="b ${st=='fail'?'pri':'sec'}" data-up="1" style="height:44px;padding:0 16px;font-size:15px">${st=='fail'?'Retry':'Upload'}</div>`}</div><div data-name="Progress" style="height:6px;border-radius:3px;background:#EDE6DE;overflow:hidden" hidden><div style="height:100%;width:0;background:#FF5B37;transition:width .25s"></div></div></div>`}).join('');
   const ready=!/sent|approved/.test(t.vstat||'')&&ds()[1]=='Ready to send';cta.classList.toggle('dis',!ready);cta.querySelector('span').textContent=t.vstat=='approved'?'Verified':t.vstat=='sent'?'Sent for review':'Send for review';
   mod.querySelectorAll('[data-name=Doc]').forEach(d=>{const k=d.dataset.d,b=d.querySelector('[data-up]');if(!b)return;tap(b,()=>{const pg=N(d,'Progress'),bar=pg.firstChild;pg.hidden=false;b.classList.add('dis');let p2=0;const fail=k=='id'&&!docs['_tried'];
     const it=setInterval(()=>{p2+=20;bar.style.width=Math.min(p2,fail?60:100)+'%';if(fail&&p2>=60||p2>=100){clearInterval(it);if(fail){docs._tried=1;docs[k]='fail'}else docs[k]='ok';persist();draw();if(fail)say('Upload failed. Tap Retry.')}},180);bar.parentElement.setAttribute('aria-label','Uploading')},(docs[k]=='fail'?'Retry ':'Upload ')+norm(d.querySelector('b').textContent))})};
  tap(cta,()=>{if(cta.classList.contains('dis'))return say(t.vstat=='sent'?'Already sent. We review within 2 business days.':'Add the required documents first.');t.vstat='sent';persist();draw();say('Sent. We review documents within 2 business days. Demo only.')},'Send for review');draw()}
 if(/^Listing_Basic_Info/.test(n)){const bk=[...mod.querySelectorAll('.ib')].find(b=>svgOf(b)==IC.back);if(bk&&!bk.dataset.go)tap(bk,()=>{if(mod.querySelector('[data-name="Leave check"]'))return;const w=document.createElement('div');w.dataset.name='Leave check';w.className='cd c';w.style.cssText='position:absolute;left:16px;right:16px;top:120px;z-index:30;padding:16px;gap:12px;box-shadow:0 18px 40px -12px rgba(120,70,50,.45)';w.setAttribute('role','alertdialog');
  w.innerHTML='<h3>Leave this listing?</h3><span class="sm">Your draft is saved. Finish it any time from Listings.</span><div class="r" style="gap:10px"><div class="b sec" style="flex:1;height:48px;font-size:16px">Keep editing</div><div class="b pri" style="flex:1;height:48px;font-size:16px">Leave</div></div>';mod.append(w);const[k2,l2]=w.querySelectorAll('.b');tap(k2,()=>{w.remove();bk.focus()},'Keep editing');tap(l2,()=>{w.remove();run('~draft')},'Leave and keep draft');k2.focus()},'Back')}
 if(n=='Listing_Photos'){const ad=[...mod.querySelectorAll('.b,b,[data-name="File upload"]')].find(e=>/Add photos/.test(norm(e.textContent)));if(ad&&!ad.dataset.go){let n2=0;tap(ad,()=>{const st=N(mod,'Photo status');if(!st)return say('This opens your photo library.');n2++;const fail=n2==1;st.innerHTML=`<div class="c f" style="gap:6px"><span class="sm">Uploading 2 photos…</span><div style="height:6px;border-radius:3px;background:#EDE6DE;overflow:hidden"><div style="height:100%;width:0;background:#FF5B37;transition:width .25s"></div></div></div>`;const bar=st.querySelector('div div div');let p2=0;
  const it=setInterval(()=>{p2+=25;bar.style.width=Math.min(p2,fail?50:100)+'%';if(fail&&p2>=50){clearInterval(it);st.innerHTML='<span class="sm" style="color:#B3261E">1 photo didn’t upload. Your other photos are safe.</span><b style="text-decoration:underline;font-size:15px;margin-left:auto">Retry</b>';st.style.display='flex';st.style.alignItems='center';st.style.gap='10px';tap(st.querySelector('b'),()=>ad.click(),'Retry upload')}else if(p2>=100){clearInterval(it);st.innerHTML='<span class="sm" style="color:#256B2A">Photos uploaded. Demo only: sample photos are used.</span>'}},200)},'Add photos')}}};
// ---------------- fill a page with live content, before it is laid out
const adapt=(s,n)=>{const id=s.id;
 if(A=='s'){
  if(id=='Search_Filters'){const fb=N(s,'Filter body');if(fb)fb.innerHTML=filterHtml()}
  if(/^Space_Details/.test(id))detailsV27(s,keyOf(id));
  if(/^Enquiry_Form/.test(id))enqFormV27(s,keyOf(id));
  if(id=='My_Enquiries')enqListV27(s);
  if(id=='My_Visits')pastV27(s);
  if(id=='Account_Main'){const P=St.s.prof;if(P?.name)swap(s,'Priya Sharma',P.name);const lo=[...s.querySelectorAll('b')].find(e=>norm(e.textContent)=='Log out');if(lo){const d=document.createElement('b');d.textContent='Delete account';d.style.cssText='text-decoration:underline;font-size:15px;line-height:20px;font-weight:600;color:#5F5C57;white-space:nowrap';d.dataset.name='Delete link';lo.after(d);lo.parentElement.style.display='flex';lo.parentElement.style.gap='24px';lo.parentElement.style.alignItems='center';tap(d,()=>go('Delete_Account'),'Delete account')}}
  if(/Search_Results|No_Results|Loading|Sort_Sheet/.test(id)){const root=id=='Sort_Sheet'?s.children[0]:s,cs=chips(F);root.querySelector('.in b').textContent=title(F);const cn=N(root,'Count');if(cn)cs.length?cn.textContent=cs.length:cn.remove();const ch=N(root,'Applied filters');
   if(ch){if(!cs.length)ch.remove();else{ch.innerHTML=cs.map(c=>tagHtml(c[0],1,1)).join('')+(cs.length>1?'<b style="text-decoration:underline;font-size:15px;line-height:44px;font-weight:600;white-space:nowrap;padding:0 4px">Clear all</b>':'');ch.classList.add('hs')}}
   const l=N(root,'Results');if(l){const ks=sorted(F),pk=ks.filter(k=>PROMO.has(k)).slice(0,1),ord=[...pk,...ks.filter(k=>!pk.includes(k))];l.innerHTML=ord.map(k=>CAT[k].card).join('')+'<span class="sm" style="text-align:center">'+(pk.length?'Promoted spaces are paid placements and are checked like any other. ':'')+'Images are samples, not real listings.</span>';ord.filter(k=>PROMO.has(k)&&!/Promoted/.test(CAT[k].card)).forEach(k=>{const b=l.querySelector(`[data-k="${k}"] [data-name=Badge]`);b?.insertAdjacentHTML('afterend','<span class="bd" data-name="Promoted" style="background:#FEF19E;border-color:#EBD968;color:#0D1116"><span>Promoted</span></span>')});N(root,'Result count').textContent=spaces(hits(F).length);N(root,'Sort').querySelector('b').textContent=SORT}
   if(id=='No_Results'){const e=N(s,'Empty state');e.querySelector('h1').nextElementSibling.textContent=cs.length>1?'Nothing fits all '+cs.length+' filters yet. Try one of these.':'Nothing fits this filter yet.';N(s,'Suggestions').replaceChildren()}}
  if(id=='Sort_Sheet')s.querySelectorAll('[data-name=Option]').forEach(o=>{const on=norm(o.textContent)==SORT,r=N(o,'Radio');o.firstElementChild.style.fontWeight=on?600:400;r.style.border=on?'7px solid #FF5B37':'1.5px solid #7A756E'});
  if(id=='Home_Main'){const v=Object.entries(St.s.vis).map(([k,v])=>({k,...v,d:vTs(v.t)})).sort((a,b)=>(a.s!='conf')-(b.s!='conf')||a.d-b.d)[0],c=N(s,'Next up');if(v){const m=v.t.match(/(\w+) (\d+) \w{3}, (.*)/);c.dataset.k=v.k;c.dataset.s=v.s;const d=c.firstElementChild.children;d[0].textContent=m[1];d[1].textContent=m[2];c.querySelector('.f b').textContent=(v.s=='sug'?'New time for ':'Visit ')+CAT[v.k].a;c.querySelector('.sm').textContent=m[3]+' with '+CAT[v.k].b;c.querySelector('.bd').outerHTML=v.s=='conf'?badge('ok','Confirmed'):v.s=='sug'?badge('info','Needs your answer','cal'):badge('warn','Requested')}}
  if(/Home_/.test(id))s.querySelectorAll('[data-name=Category]').forEach(c=>{});
  if(id=='Gallery'){const p=CAT[GAL.k].pics,t=N(s,'Thumbnails');t.innerHTML=p.map(([k],i)=>`<div data-name="Thumbnail" style="width:60px;height:60px;border-radius:16px;background:${img(k)};flex:none"></div>`).join('')}
 }else{
  if(/^Listing_(Basic|Area|Pricing|Photos|Review|Preview)/.test(id)||/Publish_Success$/.test(id)||id=='Home_First_Time__r'){const d=draft();
   if(id=='Listing_Basic_Info'){setText(s,'Listing name',d.name);s.querySelectorAll('[data-type]').forEach(c=>{const on=c.dataset.type==d.type,r=N(c,'Radio');c.style.border=on?'2px solid #FF5B37':'1px solid #EDE6DE';c.style.background=on?'#FFF3EC':'#fff';r.style.border=on?'7px solid #FF5B37':'1.5px solid #7A756E'})}
   else if(/Area_/.test(id))setText(s,'Free area',sz(d.area));else if(id=='Listing_Pricing'){setText(s,'Rent per month',d.rent?d.rent.toLocaleString('en-US'):'');const w=hintOf(s.querySelector('[data-name=Input]'));w.textContent=perFt(d.rent,d.area)}
   else if(id!='Listing_Photos')paintDraft(s,d);if(id=='Home_First_Time__r')N(s,'First listing').querySelector('[data-img]').style.background=img(d.photos[0]||'floor')}
  if(id=='My_Listings'){const x=St.p.extra;if(U.p=='full'&&x){const h=X.listing.replace('{n}',esc(x.name)).replace('{s}',sz(x.area)+' · '+money(x.rent)+' a month').replace('{b}',x.st=='Draft'?badge('mut','Draft'):badge('info','Under review','clock')).replace('{a}',x.st=='Draft'?'Not sent yet':'Usually within 1 business day').replace('{x}',x.st=='Draft'?'Continue':'Preview');const b=document.createElement('div');b.innerHTML=h;b.querySelector('[data-img]').style.background=img(x.photos[0]||'floor');s.querySelector('[data-name="Listing card"]').before(b.firstElementChild);swap(s.querySelector('[data-name=Tag]'),'All 3','All 4')}else if(U.p=='new')paintDraft(s,draft())}
  if(id=='Enquiries_Main'&&U.p=='full'){const e=enqs(),tg=[...s.querySelectorAll('[data-name=Tag]')],l=N(s,'Enquiry list');['New','In progress','Closed'].forEach((k,i)=>{const on=k==ETAB;tg[i].firstElementChild.textContent=k+' '+e.filter(x=>x.s==k).length;tg[i].style.background=on?'#FFF3EC':'#fff';tg[i].style.borderColor=on?'#FF5B37':'#7A756E'});const a=e.filter(x=>x.s==ETAB);l.innerHTML=a.length?a.map(x=>X.en[x.n].replace('{b}',x.b)).join(X.ln):`<div data-name="Empty list" style="padding:28px 12px;text-align:center" class="c"><b style="font-size:17px;line-height:24px">${ETAB=='New'?'You’ve answered everyone':'Nothing here yet'}</b><span class="sm">${ETAB=='New'?'New enquiries will show here.':'Answer an enquiry to move it here.'}</span></div>`}
  if(id=='Visits_Main'&&PAST){const cd=[...s.querySelectorAll('.pd>.cd')];cd.forEach(c=>c.remove());const b=document.createElement('div');b.innerHTML=X.past;s.querySelectorAll('[data-name=Tag]')[0].parentElement.after(b.firstElementChild)}
  if(/^Partner_Enquiry_Details/.test(id)){const k=/__k/.test(id),v=k?St.p.karthik:St.p.priya,i={new:0,pending:0,replied:1,confirmed:2,suggested:2}[v]??3,g=N(s,'Stage');[...g.children[0].children].forEach((e,j)=>e.style.background=j<=i?'#FF5B37':'#EDE6DE');[...g.children[1].children].forEach((e,j)=>{e.style.fontWeight=j==i?600:400;e.style.color=j<=i?'#0D1116':'#5F5C57'});g.setAttribute('role','img');g.setAttribute('aria-label','Stage: '+['New','Replied','Visit','Closed'][i]);if(k&&v=='replied'){find(s,'.bd','New')?.remove();const al=N(s,'Alert');al.querySelector('b').textContent='You replied to Karthik';al.querySelector('.sm').textContent='Waiting for him to pick a time'}}
 }};
const perFt=(r,a)=>r?money(Math.round(r/a*10)/10)+' per sq. ft. for '+sz(a):'';
const enqs=()=>{const t=St.p,o=[];o.push({n:'Priya',...(t.priya=='pending'?{s:'New',b:badge('warn','Wants a visit','cal')}:/confirmed|suggested/.test(t.priya)?{s:'In progress',b:t.priya=='confirmed'?badge('ok','Visit confirmed'):badge('warn','New time sent')}:{s:'Closed',b:badge('mut',t.priya=='declined'?'Declined':'Closed')})});
 o.push({n:'Karthik',...(t.karthik=='new'?{s:'New',b:badge('warn','Needs a reply','chat')}:t.karthik=='replied'?{s:'In progress',b:badge('info','Replied')}:{s:'Closed',b:badge('mut','Not suitable')})});o.push({n:'Divya',...(t.divya=='gone'?{s:'Closed',b:badge('mut','Visit cancelled')}:{s:'In progress',b:t.divya=='confirmed'?badge('ok','Visit confirmed'):badge('warn','New time sent')})});o.push({n:'Imran',s:'Closed',b:badge('mut','Visited')});return o};
// ---------------- taps that belong to this version; runs before the shared wiring
const pop=e=>{if(calm())return;e.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})};
const slider=(el,max,step,get,set,txt)=>{const th=N(el,'Thumb'),fl=N(el,'Fill'),dr=()=>{const p=get()/max*100;fl.style.width=p+'%';th.style.left=`calc(${p}% - ${p*.28}px)`;th.setAttribute('aria-valuenow',get());th.setAttribute('aria-valuetext',txt(get()))},put=v=>{set(Math.max(0,Math.min(max,Math.round(v/step)*step)));dr()};
 th.tabIndex=0;th.setAttribute('role','slider');th.setAttribute('aria-valuemin',0);th.setAttribute('aria-valuemax',max);th.setAttribute('aria-label',el.dataset.for=='area'?'Smallest size':'Highest rent');th.dataset.go=1;el.style.touchAction='pan-y';el.style.cursor='pointer';
 const at=e=>{const r=el.getBoundingClientRect();put((e.clientX-r.left)/r.width*max)};el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);at(e);th.focus({preventScroll:true})});el.addEventListener('pointermove',e=>{if(el.hasPointerCapture(e.pointerId))at(e)});
 th.addEventListener('keydown',e=>{const d={ArrowRight:step,ArrowUp:step,ArrowLeft:-step,ArrowDown:-step,PageUp:step*4,PageDown:-step*4}[e.key];if(d||e.key=='Home'||e.key=='End'){e.preventDefault();put(e.key=='Home'?0:e.key=='End'?max:get()+d)}});dr();return dr};
const more=(s,mod,n)=>{const all=q=>[...mod.querySelectorAll(q)],btn=t=>all('.b').find(b=>norm(b.textContent)==t),lnk=t=>all('b').find(b=>norm(b.textContent)==t);
 all('[data-name=Scroller]').forEach(e=>e.classList.add('hs'));
 if(n=='Welcome_Screen')all('[data-type]').forEach(e=>tap(e,()=>{const t=e.dataset.type=='Shed'?'Industrial shed':e.dataset.type;signIn('s','guest');hist=[];req='Home_Main';search({type:t})},'Browse '+e.dataset.type.toLowerCase()+' spaces'));
 if(/^Home_(Main|Guest)$/.test(n)){all('[data-name=Category]').forEach(c=>{const t=norm(c.querySelector('b').textContent);tap(c,()=>search({type:t}),t+', '+norm(c.querySelector('.sm').textContent))});tap(lnk('See all'),()=>search({}),'See all spaces');
  sizePick(mod);const x=N(mod,'Next up');if(x)tap(x,()=>go(x.dataset.s=='conf'?'Visit_Details'+KEY[x.dataset.k]:'My_Visits'),norm(x.textContent))
  const p=lnk('Ambattur, Chennai');tap(p.parentElement,()=>search({place:'Ambattur'}),'Spaces in Ambattur')}
 if(/Search_Results|No_Results/.test(n)){const redo=f=>{F={...F,...f};scr.sSearch_Results=0;const k=hits(F).length;show(k?'Search_Results':'No_Results','fa');say(k?spaces(k)+' found.':'No spaces match.')};const ch=N(mod,'Applied filters'),cs=chips(F);
  if(ch){[...ch.querySelectorAll('[data-name=Tag]')].forEach((t,i)=>tap(t,()=>redo(cs[i][1]),'Remove filter: '+cs[i][0]));tap(lnk('Clear all'),()=>redo(F0()),'Clear all filters')}
  const so=N(mod,'Sort');if(so)tap(so,()=>go('Sort_Sheet'),'Sort: '+SORT);
  if(n=='No_Results'){const box=N(mod,'Suggestions'),opt=[];for(const[l,f,lab]of cs){const g={...F,...f};if('max'in f&&F.max&&!F.min){const h=hits(g);if(h.length){const m=Math.ceil(Math.min(...h.map(k=>CAT[k].r))/5000)*5000;opt.push([{max:m},'Rent up to '+money(m),hits({...F,max:m}).length])}}else{const c=hits(g).length;if(c)opt.push([f,lab,c])}}
   opt.sort((a,b)=>b[2]-a[2]);const mk=(t,k,f)=>{const d=document.createElement('div');d.className='b '+k;d.innerHTML='<span>'+t+'</span>';box.append(d);tap(d,()=>redo(f))};opt.slice(0,2).forEach(([f,t,c],i)=>mk(t+' · '+spaces(c),i?'sec':'pri',f));mk('Clear all filters',opt.length?'sec':'pri',F0())}}
 if(n=='Sort_Sheet')all('[data-name=Option]').forEach(o=>{const t=norm(o.textContent);tap(o,()=>{SORT=t;scr.sSearch_Results=0;back();say('Sorted by '+t.toLowerCase()+'.')},t,'radio');o.setAttribute('aria-checked',t==SORT)});
 if(n=='Search_Filters')filterSheet(mod,all,btn);
 if(n=='Search_Main'){const q=N(mod,'Search bar'),sp=q.querySelector('span.f'),bx=N(mod,'Suggestions');sp.innerHTML='<input type="search" enterkeyhint="search" autocomplete="off" aria-label="Search by area, type or size" placeholder="Area, type or size" style="font-size:17px">';const i=sp.firstChild;i.value=QRY;i.style.webkitAppearance='none';
  const add=(h,rows)=>{if(!rows.length)return;const d=document.createElement('div');d.className='c';d.innerHTML='<div class="r sb"><h2>'+h+'</h2></div>';for(const[ic,c,t,x,f]of rows){const w=document.createElement('div');w.innerHTML=row(ic,c,t,x);const e=w.firstChild;d.append(e);tap(e,f,t+', '+x)}bx.append(d);return d};
  const doit=()=>{const f=parse(i.value);if(!i.value.trim())return search({});if(f.bad.length&&!f.type&&!f.place&&!f.area)return i.focus();const t=norm(i.value);REC=[{t:t[0].toUpperCase()+t.slice(1),f},...REC.filter(r=>r.t.toLowerCase()!=t.toLowerCase())].slice(0,4);search(f)};
  const dr=()=>{QRY=i.value;bx.replaceChildren();const t=i.value.trim().toLowerCase(),f=parse(t);q.lastElementChild.style.visibility=t?'':'hidden';if(!t){add('Popular',Object.entries(X.types).slice(0,4).map(([k,v])=>[v[1],v[0],k,spaces(hits({...F0(),type:k}).length),()=>search({type:k})]));const r=add('Recent',REC.map(r=>['clock','#EDE6DE',esc(r.t),spaces(hits({...F0(),...r.f}).length),()=>search(r.f)]));if(r){const c=document.createElement('b');c.textContent='Clear';c.style.cssText='text-decoration:underline;font-size:15px;line-height:44px';r.firstChild.append(c);tap(c,()=>{REC=[];dr();say('Recent searches cleared.')},'Clear recent searches')}return}
   const ok=f.type||f.place||f.area,rows=[];if(ok){const n=hits(f).length,tt=[f.type||'Spaces',f.place&&'in '+f.place].filter(Boolean).join(' ')+(f.area?', '+f.area.toLocaleString('en-US')+'+ sq. ft.':''),ty=X.types[f.type];rows.push([ty?ty[1]:'search',ty?ty[0]:'#FFE1D3',tt,n?spaces(n):'No match yet, see options',()=>doit()])}
   const named=Object.entries(CAT).filter(([k,c])=>c.n.toLowerCase().includes(t)||ok&&hits(f).includes(k)).slice(0,4);for(const[k,c]of named)rows.push(['pin','#EDE6DE',c.n,sz(c.v)+' · '+money(c.r)+' a month',()=>go('Space_Details'+KEY[k])]);
   if(rows.length)add('Matches',rows);else{const d=document.createElement('div');d.className='c';d.dataset.name='No match';d.style.cssText='gap:6px;padding-top:8px';d.innerHTML='<h2>No match for “'+esc(i.value.trim())+'”</h2><span class="m" style="font-size:16px">Try an area like Guindy, a type like office, or a size like 2000.</span>';bx.append(d);add('Or try',[['search','#FFE1D3','See all spaces',spaces(Object.keys(CAT).length),()=>search({})]])}};
  bx.setAttribute('aria-live','polite');i.addEventListener('input',dr);i.addEventListener('keydown',e=>{if(e.key=='Enter')doit()});tap(q.lastElementChild,()=>{i.value='';dr();i.focus()},'Clear search');dr();setTimeout(()=>{if(i.isConnected&&innerWidth>700)i.focus({preventScroll:true})},360)}
 if(/^Space_Details/.test(n)){const k=keyOf(n),op=i=>{GAL={k,i};go('Gallery')},h=N(mod,'Open gallery');tap(h,()=>op(0),'Open '+CAT[k].pics.length+' images');const hero=N(mod,'Hero');hero.addEventListener('click',()=>op(0));tap(btn('Message'),()=>need('contact')||say('This opens WhatsApp.'));tap(btn('Call'),()=>need('contact')||say('This starts a phone call.'))}
 if(n=='Gallery'){const p=CAT[GAL.k].pics,g=N(mod,'Gallery image'),th=all('[data-name=Thumbnail]'),pv=N(mod,'Previous'),nx=N(mod,'Next'),set=(i,d)=>{if(i<0||i>=p.length)return;GAL.i=i;g.style.background=img(p[i][0]);g.setAttribute('role','img');g.setAttribute('aria-label',p[i][1]);N(mod,'Position').textContent=(i+1)+' of '+p.length;N(mod,'Caption').textContent=p[i][1];N(mod,'Image note').textContent=/amb|gui/.test(p[i][0])?'Sample photo':'Placeholder image, not a real photo';th.forEach((t,j)=>{t.style.boxShadow=j==i?'0 0 0 3px #FAFAF6,0 0 0 6px #FF5B37':'none';t.setAttribute('aria-current',j==i)});for(const[b,off]of[[pv,i==0],[nx,i==p.length-1]]){b.setAttribute('aria-disabled',off);b.style.opacity=off?.35:1}if(d)g.animate(calm()?[{opacity:.3},{opacity:1}]:[{opacity:.4,transform:`translateX(${d*28}px)`},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})};
  tap(pv,()=>set(GAL.i-1,-1),'Previous image');tap(nx,()=>set(GAL.i+1,1),'Next image');th.forEach((t,i)=>tap(t,()=>set(i,Math.sign(i-GAL.i)),p[i][1]));N(mod,'Position').setAttribute('aria-live','polite');s.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')set(GAL.i-1,-1);if(e.key=='ArrowRight')set(GAL.i+1,1);if(e.key=='Escape')back()});let x0=null;g.style.touchAction='pan-y';g.addEventListener('pointerdown',e=>x0=e.clientX);g.addEventListener('pointerup',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>36){const d=e.clientX<x0?1:-1;set(GAL.i+d,d)}x0=null});set(GAL.i)}
 if(/^Enquiry_Form/.test(n)){const c=CAT[keyOf(n)],tg=all('[data-name=Tag]');tg.forEach(t=>tap(t,()=>tg.forEach(x=>{const on=x===t;x.style.background=on?'#FFF3EC':'#fff';x.style.borderColor=on?'#FF5B37':'#7A756E';x.setAttribute('aria-pressed',on)}),norm(t.textContent)));enqWire(mod,keyOf(n),btn('Send enquiry'),tg)}
 if(n=='My_Enquiries')enqActions(mod);
 if(n=='My_Visits')visitActions(mod);
 if(/^(Profile_Edit|Notification_Settings|Delete_Account|Phone_Verify)$/.test(n))acctWire(mod,n);
 if(A=='p')v27pWire(mod,n);
 // partner
 if(n=='Home_First_Time')all('[data-name=Category]').forEach(c=>{const t=norm(c.querySelector('b').textContent);tap(c,()=>{St.p.d={...draft0(),type:t,name:'Ambattur '+t,photos:t=='Warehouse'?['amb','dock','warehouse']:[X.types[t][2],'dock','power']};go('Listing_Basic_Info')},'List a '+t.toLowerCase()+' space')});
 if(/^Listing_Basic_Info/.test(n)){const tl=all('[data-type]'),sync=()=>{const d=draft(),t=tl.find(x=>N(x,'Radio').style.borderWidth=='7px')?.dataset.type||d.type,v=val('Listing name');if(t!=d.type){d.photos=t=='Warehouse'?['amb','dock','warehouse']:[X.types[t][2],'dock','power']}d.type=t;d.name=v;return v};tap(btn('Continue'),()=>sync()?go('Listing_Location'):fieldErr('Listing name','Give your space a name, like Ambattur Warehouse.'));more.sync=sync}
 if(/^Listing_Area/.test(n))tap(btn('Continue'),()=>{const a=numOf(val('Free area')),t=numOf(val('Total area'));if(!a)return fieldErr('Free area','Enter the free area.');if(a>t)return fieldErr('Free area','Can’t be more than the total.');draft().area=a;go('Listing_Pricing')});
 if(/^Listing_Pricing/.test(n))tap(btn('Continue'),()=>{const r=numOf(val('Rent per month'));if(!r)return fieldErr('Rent per month','Enter your monthly rent to continue.');draft().rent=r;go('Listing_Facilities')});
 if(n=='Listing_Photos'){const d=draft(),g=N(mod,'Photo grid'),st=N(mod,'Photo status'),pool=['amb','warehouse','dock','power','yard','floor','office','storage','shed','parking','shop','meeting'].sort((a,b)=>(b==X.types[d.type][2])-(a==X.types[d.type][2])),nm={amb:'Main hall',warehouse:'Inside',dock:'Dock',power:'Power',yard:'Parking',floor:'Floor',office:'Desks',storage:'Units',shed:'Outside',parking:'Bays',shop:'Front',meeting:'Meeting room',units:'Units'};
  const dr=()=>{g.innerHTML='';g.style.cssText='display:flex;flex-wrap:wrap;gap:10px';d.photos.forEach((k,i)=>{const e=document.createElement('div');e.dataset.name='Photo slot';e.style.cssText=`position:relative;width:${i?175:361}px;height:${i?132:200}px;border-radius:22px;background:${img(k)};flex:none`;e.innerHTML=`<div class="r" style="position:absolute;left:10px;bottom:10px;height:30px;border-radius:15px;background:#fff;padding:0 12px;font-size:14px;font-weight:600"><span>${i?nm[k]:'Cover'}</span></div><div class="ib" data-name="Remove photo" style="position:absolute;right:8px;top:8px;width:44px;height:44px;border:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D1116" stroke-width="2" stroke-linecap="round">${IC.x}</svg></div>`;g.append(e);tap(e.lastElementChild,()=>{d.photos.splice(i,1);dr();say('Photo removed.','Undo',()=>{d.photos.splice(i,0,k);dr()})},'Remove photo '+(i+1)+', '+nm[k])});
   const c=d.photos.length,ok=c>=3;st.setAttribute('role','status');st.style.color=ok?'':'#B3261E';st.lastElementChild.textContent=ok?c+' photos added':'Add '+(3-c)+' more photo'+(c==2?'':'s')+' to continue';st.firstElementChild.innerHTML=ok?IC.checkc:IC.alert;st.firstElementChild.setAttribute('stroke',ok?'#256B2A':'#B3261E')};dr();
  tap(btn('Add photos'),()=>{const k=pool.find(x=>!d.photos.includes(x));if(!k||d.photos.length>=7)return say('You’ve added the most photos allowed.');d.photos.push(k);dr();say('Sample photo added.')});tap(btn('Continue'),()=>{if(d.photos.length<3){st.animate([{opacity:.3},{opacity:1}],240);const c=st.closest('.sc');if(c)c.scrollTop=st.offsetTop-c.clientHeight/2;return}go('Listing_Authorisation')})}
 if(n=='Listing_Changes_Required'){const it=all('[data-name="Fix item"]'),b=btn('Send back for review'),up=()=>{const k=it.filter(x=>x.dataset.ok).length,ok=k==it.length;b.className='b '+(ok?'pri':'dis');b.setAttribute('aria-disabled',!ok);b.firstElementChild.textContent=ok?'Send back for review':k+' of 2 fixed';const a=N(mod,'Alert');a.querySelector('b').textContent=ok?'All fixed':(2-k)+(k?' thing':' things')+' to fix'};it.forEach((x,i)=>{const c=x.querySelector('.b');tap(c,()=>{x.dataset.ok=1;c.innerHTML=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#256B2A" stroke-width="2.4" stroke-linecap="round">${IC.check}</svg><span>${i?'New letter added':'2 new photos added'}</span>`;c.style.cssText+=';background:#EFF9ED;border-color:#B9DDB4';up()})});tap(b,()=>{if(it.every(x=>x.dataset.ok))spin(b,ACT['~fixed'])});up()}
 if(n=='Enquiries_Main')all('[data-name=Tag]').forEach((t,i)=>{tap(t,()=>{ETAB=['New','In progress','Closed'][i];show(req,'')},norm(t.textContent));t.setAttribute('aria-pressed',i==['New','In progress','Closed'].indexOf(ETAB))}),all('[data-name="Feed item"]').forEach(f=>{const t=norm(f.querySelector('b').textContent);tap(f,()=>/Priya/.test(t)?go('Partner_Enquiry_Details'):/Karthik/.test(t)?go('Partner_Enquiry_Details__k'):/Divya/.test(t)&&St.p.divya!='gone'?go('Partner_Visit_Confirmed__d'):say('This enquiry is closed.'),norm(f.textContent))});
 if(n=='Visits_Main'){const tg=all('[data-name=Tag]');tg.forEach((t,i)=>{const on=i==PAST;t.style.background=on?'#FFF3EC':'#fff';t.style.borderColor=on?'#FF5B37':'#7A756E';tap(t,()=>{PAST=i;show(req,'')},norm(t.textContent));t.setAttribute('aria-pressed',on)})}
 if(n=='Partner_Enquiry_Details__k'&&St.p.karthik=='new')tap(btn('Reply'),()=>{St.p.karthik='replied';ETAB='In progress';show(req,'');say('Marked as replied. WhatsApp would open here.')});
 if(n=='My_Listings'){const p=btn('Preview');if(p)tap(p,()=>{St.p.d={...St.p.extra};go('Listing_Preview')})}
};

// ---------------- who is using the app, and what they have done
// U: guest (not logged in), new (just signed up), full (sample account with history)
const U={s:'guest',p:'guest'},KEY=Object.fromEntries(Object.keys(CAT).map(k=>[k,k=='A'?'':'__'+k.toLowerCase()])),WHO=Object.fromEntries(Object.entries(CAT).map(([k,c])=>[k,c.f]));
const full={s:()=>({saved:['A','R','G'],enq:{A:{b:'wait',d:'18 Dec'},G:{b:'booked',d:'16 Dec'},R:{b:'replied',d:'17 Dec'}},vis:{R:{s:'sug',t:'Sat 26 Dec, 11:30 AM'},A:{s:'req',t:'Tue 22 Dec, 10:00 AM'},G:{s:'conf',t:'Wed 23 Dec, 2:00 PM'}},prof:{name:'Priya Sharma',email:'priya@sharmadistributors.example',phone:'',biz:'Sharma Distributors',ok:0},past:[{k:'O',s:'done',t:'Mon 14 Dec, 11:30 AM'},{k:'M',s:'cancelled',t:'Thu 10 Dec, 4:00 PM'},{k:'V',s:'declined',t:'Wed 9 Dec, 2:00 PM'},{k:'P',s:'noshow',t:'Fri 4 Dec, 10:00 AM'}],read:[],flash:'',way:'mail'}),
 p:()=>({priya:'pending',pt:'Tue 22 Dec, 10:00 AM',divya:'confirmed',dt:'Mon 21 Dec, 4:00 PM',karthik:'new',avail:1,rate:1,read:[],resumed:0,padi:0,job:'',way:'mail',lst:null,docs:{}})};
const none={s:()=>({saved:[],enq:{},vis:{},read:[],flash:'',way:'mail'}),p:()=>({...full.p(),priya:'gone',divya:'gone',karthik:'gone',avail:0,rate:0})};
const St={s:none.s(),p:none.p()};
let req='',pend=null;
const forget=()=>{F=F0();SORT='Best match';QRY='';ETAB='New';PAST=0;REC=REC0()};
const signIn=(a,k)=>{if(a=='p'){ETAB='New';PAST=0}U[a]=k;St[a]=(k=='full'?full:none)[a]()};
const ROOT=/^(Welcome_Screen|Partner_Welcome|Home_Main|Saved_Spaces|My_Enquiries|My_Visits|Account_Main|Dashboard_Main|My_Listings|Enquiries_Main|Visits_Main)$/;
const AUTH=/^(Login_|Signup_|Reset_|Partner_(Login|Signup|Reset_|Type_|Business_|Contact_))/;
const PASS=/^(Splash|Partner_Splash|Loading|Partner_Loading|Search_Filters|No_Results|Sort_Sheet|.*Cancel_Visit|.*Log_Out|Decline_Visit)/;
const keyOf=n=>/__\w$/.test(n)?n.slice(-1).toUpperCase():'A';
const homeOf=()=>A=='s'?'Home_Main':'Dashboard_Main',welcomeOf=()=>A=='s'?'Welcome_Screen':'Partner_Welcome';
const nEnq=()=>(St.p.priya=='pending')+(St.p.karthik=='new'),nVis=()=>(St.p.priya!='gone')+(St.p.divya!='gone');
const unread=()=>U[A]!='full'?0:(A=='s'?['New time suggested','Guindy is free from 1 Jan']:['Priya wants to visit','New enquiry','Is Ambattur still available?']).filter(t=>!St[A].read.includes(t)).length;
// which drawing to use for the page that was asked for
const pick=n=>{const u=U[A],t=St[A];
 if(A=='s'){if(n=='Home_Main'&&!Object.keys(t.vis).length)return'Home_Guest';if(u=='guest'&&/^(Saved_Spaces|My_Enquiries|My_Visits)$/.test(n))return'Activity_Guest';if(u=='guest'&&n=='Account_Main')return'Account_Guest';
  if((n=='Saved_Spaces'&&!t.saved.length)||(n=='My_Enquiries'&&!Object.keys(t.enq).length)||(n=='My_Visits'&&!Object.keys(t.vis).length&&!(t.past||[]).length))return'Activity_Empty';
  if(n=='Notifications'&&u!='full')return'Notifications_Empty'}
 else if(u=='new'){if(n=='Dashboard_Main')return t.job=='sent'?'Home_First_Time__r':'Home_First_Time';if(n=='My_Listings'&&!t.job)return'Listings_Empty';if(/^(Enquiries_Main|Visits_Main)$/.test(n))return'Enquiries_Empty';if(n=='Partner_Notifications')return'Partner_Notifications_Empty'}
 return n};
const rowsE=()=>(St.p.priya!='gone'&&St.p.priya!='declined')+(St.p.karthik!='gone');
const BC={ok:['#EFF9ED','#B9DDB4','#256B2A','check'],warn:['#FFF6E3','#F2D7A0','#8A5200','clock'],info:['#EEF4FC','#BCD3EE','#1D5FA8','chat'],mut:['#F3EFE9','#DAD1C6','#5F5C57','']};
const badge=(k,t,i)=>{const[a,b,c,d]=BC[k];i=i||d;return`<span class="bd" data-name="Badge" style="background:${a};border-color:${b};color:${c}">${i?`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${IC[i]}</svg>`:''}<span>${t}</span></span>`};
// replace words inside one element without touching its layout
const swap=(el,a,b)=>{const w=document.createTreeWalker(el,4);let x;while(x=w.nextNode())if(x.nodeValue.includes(a))x.nodeValue=x.nodeValue.replaceAll(a,b)};
const find=(s,q,t)=>[...s.querySelectorAll(q)].find(e=>norm(e.textContent)==t);
const segs=(s,o)=>s.querySelectorAll('.sg span').forEach(e=>{const k=norm(e.textContent).split(' ·')[0];if(k in o)e.textContent=k+(o[k]?' · '+o[k]:'')});
const pre=(s,n)=>{if(A!='s')return;const l=N(s,'List'),t=St.s;if(!l)return;if(s.id=='Saved_Spaces')l.innerHTML=t.saved.map(k=>CAT[k].saved).join('');if(s.id=='My_Enquiries')l.innerHTML=Object.keys(t.enq).map(k=>CAT[k].feed).join('');if(s.id=='My_Visits'){const a=N(l,'Alert');l.innerHTML=Object.keys(t.vis).map(k=>t.vis[k].s=='sug'?CAT[k].feedx:CAT[k].feed).join('');l.prepend(a)}};
const apply=(s,n)=>{const id=s.id,t=St[A],u=U[A];
 const dot=s.querySelector('.ib div[style*="B3261E"]');if(dot&&!unread())dot.remove();
 if(A=='s'){
  const cnt={Saved:t.saved.length,Enquiries:Object.keys(t.enq).length,Visits:Object.keys(t.vis).length};segs(s,cnt);
  if(id=='Activity_Empty'){const w={Saved_Spaces:['Saved','No saved spaces yet','Tap the heart on a space to keep it here.'],My_Enquiries:['Enquiries'],My_Visits:['Visits','No visits yet','Ask for a visit from any space you like.']}[n];if(w){s.querySelectorAll('.sg span').forEach(e=>e.classList.toggle('on',norm(e.textContent).split(' ·')[0]==w[0]));if(w[1]){const b=s.querySelector('[data-name="Empty state"]');b.querySelector('h1').textContent=w[1];b.querySelector('h1').nextElementSibling.textContent=w[2]}}}
  if(id=='Saved_Spaces')s.querySelectorAll('[data-name="Space row"]').forEach(c=>{if(!t.saved.includes(norm(c.querySelector('h3').textContent)[0]))c.remove()});
  if(id=='My_Enquiries')s.querySelectorAll('[data-name="Feed item"]').forEach(c=>{const k=norm(c.querySelector('b').textContent)[0],e=t.enq[k];if(!e)return c.remove();c.querySelector('.bd').outerHTML={wait:badge('warn','Waiting for reply'),booked:badge('ok','Visit booked'),asked:badge('warn','Visit requested'),replied:badge('info','Replied'),cancelled:badge('mut','Cancelled')}[e.b];const l=c.querySelector('.sm');l.textContent=(e.b=='replied'?'':'Sent to ')+CAT[k].b+' · '+e.d});
  if(id=='My_Visits'){const al=s.querySelector('[data-name=Alert]');if(t.flash){swap(al,'Arjun',WHO[t.flash]);t.flash=''}else al.remove();
   s.querySelectorAll('[data-name="Feed item"]').forEach(c=>{const k=norm(c.querySelector('b').textContent)[0],v=t.vis[k];if(!v)return c.remove();c.querySelector('.sm').textContent=v.t;if(v.s!='sug'){c.querySelector('.bd').outerHTML=v.s=='conf'?badge('ok','Confirmed'):badge('warn','Requested');const a=find(c,'.b','Accept');if(a)a.parentElement.remove()}})}
  if(/^Visit_Details/.test(id)){const v=t.vis[keyOf(id)];if(v)s.querySelector('h1').textContent=v.t}
  if(/^Cancel_Visit/.test(id)){const v=t.vis[keyOf(id)];if(v)for(const o of['Tue 22 Dec, 10:00 AM','Wed 23 Dec, 2:00 PM','Sat 26 Dec, 11:30 AM'])swap(s,o,v.t)}
  if(/^Enquiry_Success/.test(id)&&t.enq[keyOf(id)]?.d=='Today')swap(s,'Fri 18 Dec, 9:30 PM','Just now');
  if(id=='Enquiry_Details'&&t.vis.R?.s!='sug'){const v=t.vis.R;swap(s,'Ravi suggested Sat 26 Dec, 11:30 AM',v?(v.s=='conf'?'Confirmed for ':'You asked for ')+v.t:'No visit booked')}
 }else{
  s.querySelectorAll('.ct').forEach(c=>{const k=nEnq()+t.rate;k?c.textContent=k:c.remove()});
  segs(s,{Enquiries:nEnq(),Visits:nVis()});
  if(id=='Dashboard_Main'){const k=nEnq()+t.avail+t.rate,h=[...s.querySelectorAll('span')].find(e=>/things need your reply/.test(e.textContent));h.textContent=k?k+(k>1?' things need':' thing needs')+' your reply':'You’re all caught up';
   if(t.priya!='pending')find(s,'.sm','Visit request').closest('.cd').remove();if(!t.avail)s.querySelector('[data-name=Alert]').remove();
   if(!nEnq()){let g=find(s,'h2','New enquiries').parentElement;while(!g.querySelector('[data-name="Feed item"]'))g=g.parentElement;g.remove()}}
  if(id=='Dashboard_Main')s.querySelectorAll('[data-name="Feed item"]').forEach(c=>{const me=norm(c.querySelector('b').textContent)[0]=='P'?'priya':'karthik',v=t[me],b=c.querySelector('.bd')?.parentElement;
   if(id=='Dashboard_Main'?!/pending|new/.test(v):/declined|gone/.test(v))return c.remove();if(me=='priya'&&v!='pending')b.innerHTML=v=='confirmed'?badge('ok','Visit confirmed'):badge('warn','New time sent')});
  if(id=='Partner_Enquiry_Details'&&/confirmed|suggested/.test(t.priya)){const al=s.querySelector('[data-name=Alert]'),c=t.priya=='confirmed';swap(al,'Wants to visit Tue 22 Dec, 10:00 AM',(c?'Visit confirmed, ':'You suggested ')+t.pt);swap(al,'Waiting for your answer',c?'She has the full address':'Waiting for Priya to accept');find(s,'.b','Answer visit').textContent='See visits';find(s,'.bd','New')?.remove()}
  if(id=='Visits_Main'){if(!t.rate)find(s,'b','How did Imran’s visit go?').closest('.cd').remove();swap(s,'Upcoming 2','Upcoming '+nVis());
   for(const[p,nm,tm]of[['priya','Priya Sharma','pt'],['divya','Divya M.','dt']]){const c=find(s,'b',nm).closest('.cd'),v=t[p];if(/declined|gone/.test(v)){c.remove();continue}c.querySelector('.bd').outerHTML=v=='confirmed'?badge('ok','Confirmed'):v=='pending'?badge('warn','Needs your answer'):badge('warn','New time sent');const m=t[tm].match(/(\w+) (\d+) Dec, (.*)/);c.querySelector('.sm').textContent=m[1];c.querySelector('.p').textContent=m[2];c.querySelectorAll('.sm')[1].textContent=m[3]+' · Ambattur'}
   if(!nVis()&&!t.rate){const e=document.createElement('span');e.className='m';e.style.cssText='text-align:center;padding:24px 0';e.textContent='No visits coming up.';s.querySelectorAll('[data-name=Tag]')[0].parentElement.after(e)}}
  if(/^Partner_Visit_Confirmed/.test(id)){const d=/__d/.test(id);s.querySelector('h1').textContent=d?t.dt:t.pt}
  if(/^Partner_Cancel_Visit/.test(id)){const d=/__d/.test(id);swap(s,d?'Mon 21 Dec, 4:00 PM':'Tue 22 Dec, 10:00 AM',d?t.dt:t.pt)}
  if(id=='My_Listings'){const cc=[...s.querySelectorAll('[data-name="Listing card"]')],c=['Ambattur','Padi','Avadi'].map(k=>cc.find(x=>x.querySelector('.c b').textContent.startsWith(k)));
   const put=(x,b,l,a)=>{x.querySelector('.bd').outerHTML=b;const f=[...x.querySelectorAll('.sm')].pop();f.textContent=l;const k=f.nextElementSibling;a?(k.querySelector('span')||k).textContent=a:k.remove()};
   if(u=='new'){c[1].remove();c[2].remove();s.querySelectorAll('[data-name=Tag]')[0].parentElement.remove();t.job=='sent'?put(c[0],badge('info','Under review','clock'),'Usually within 1 business day'):put(c[0],badge('mut','Draft'),'Not sent yet','Continue')}
   else{if(t.padi)put(c[1],badge('info','Under review','clock'),'Usually within 1 business day');if(t.resumed)put(c[2],badge('ok','Live'),'Live again today','Edit');
    const b=c.map(x=>norm(x.querySelector('.bd').textContent)),g=[...s.querySelectorAll('[data-name=Tag] span')];for(const x of g){const k=norm(x.textContent).replace(/ \d+$/,'');if(k!='All')x.textContent=k+' '+b.filter(y=>k=='Live'?y=='Live':k=='Paused'?y=='Paused':/Changes/.test(y)).length}}}
 }
 if(/Notifications$/.test(id)){const left=unread();s.querySelectorAll('[data-name=Notification]').forEach(x=>{const b=x.querySelector('b'),on=!t.read.includes(norm(b.textContent))&&/E0441F|224, 68, 31/i.test(x.lastElementChild.getAttribute('style'));if(!on){x.lastElementChild.style.background='transparent';b.style.fontWeight=500}x.dataset.unread=on?1:''});if(!left)find(s,'b','Mark all read')?.remove()}
 if(/Reset_Code/.test(id)&&t.way=='sms')swap(s,A=='s'?'p•••a@sharma•••.example':'a•••n@example.com',A=='s'?'+91 ••••• ••210':'+91 ••••• ••480');
};
// ---------------- guests log in only when they save, enquire or ask for a visit
const ASK={save:['Log in to save spaces','It’s free. You’ll come straight back here.'],enquire:['Log in to send an enquiry','It’s free. You’ll come straight back to this space.'],visit:['Log in to ask for a visit','It’s free. You’ll come straight back to this space.'],contact:['Log in to contact the owner','It’s free. You’ll come straight back to this space.'],updates:['Log in to see updates','Replies and visit changes show here.']};
const need=(why,then)=>{if(A!='s'||U.s!='guest')return false;pend={then,from:req};if(document.activeElement?.dataset.go)opener=nameOf(document.activeElement);settle();const old=V.querySelector('section'),box=document.createElement('div');scr[A+req]=old.querySelector('.sc')?.scrollTop||0;box.innerHTML=S.s.Login_Prompt;const m=box.firstElementChild;m.style.height=m.style.minHeight=HH+'px';const u=m.firstElementChild;
 const k=keep(old);old.before(m);u.replaceChildren(...[...old.children].filter(c=>c.dataset.name!='Home indicator'));old.remove();k();u.inert=true;m.querySelector('[data-name=Modal] h1').textContent=ASK[why][0];m.querySelector('[data-name=Modal] h1').nextElementSibling.textContent=ASK[why][1];wire(m);cur='Login_Prompt';focusOn(m);move(m,null,'up');return true};
// after logging in: finish what the guest started, otherwise open Home
const enter=k=>{signIn(A,k);const p=pend;pend=null;hist=p?hist.filter(x=>!AUTH.test(x)&&!/Welcome/.test(x)):[];if(!p){show(homeOf(),'fa');return}const i=hist.lastIndexOf(p.from);if(i>=0)hist.length=i;show(p.from,'fa');p.then&&p.then()};
const ACT={
 '~in':()=>enter('full'),'~new':()=>enter('new'),
 '~guest':()=>{signIn('s','guest');hist=[];show('Home_Main','fa')},
 '~out':()=>{forget();signIn(A,'guest');pend=null;hist=[];show(welcomeOf(),'fa');say('You’re logged out.')},
 '~saved':()=>{hist=hist.filter(x=>!/Reset_/.test(x));show(A=='s'?'Reset_Done':'Partner_Reset_Done','fa')},
 '~enq':e=>{const n=cur,k=keyOf(n);St.s.enq[k]={...(EQ||{}),b:St.s.enq[k]?.b=='booked'?'booked':'wait',d:'Today'};EQ=null;hist=hist.filter(x=>!/Enquiry_Form/.test(x));show('Enquiry_Success'+KEY[k],'fa')},
 '~req':e=>{const k=keyOf(cur),t=ACT.when,was=St.s.vis[k];St.s.vis[k]={s:'req',t};if(was)say(WHO[k]+' will see your new time. Demo only: nothing was sent.');if(St.s.enq[k])St.s.enq[k].b='asked';St.s.flash=k;go('My_Visits')},
 '~cancelv':()=>{const k=keyOf(cur);toPast(k,'cancelled');if(St.s.enq[k])St.s.enq[k].b='replied';go('My_Visits');say('Visit cancelled. '+WHO[k]+' has been told.')},
 '~accept':()=>{St.s.vis.R.s='conf';if(St.s.enq.R)St.s.enq.R.b='booked';show('My_Visits','');say('Visit confirmed for '+St.s.vis.R.t+'.')},
 '~confirm':()=>{St.p.priya='confirmed';hist=[];show('Confirm_Visit','fa')},
 '~sug':()=>{const d=/__d/.test(cur);St.p[d?'divya':'priya']='suggested';St.p[d?'dt':'pt']=ACT.when;go('Visits_Main');say('New time sent to '+(d?'Divya':'Priya')+'.')},
 '~dec':()=>{ETAB='Closed';St.p.priya='declined';go('Enquiries_Main');say('Visit declined. Priya has been told.')},
 '~nope':()=>{ETAB='Closed';const k=/__k/.test(cur);St.p[k?'karthik':'priya']='gone';go('Enquiries_Main');say('We’ll tell '+(k?'Karthik':'Priya')+' and suggest similar spaces.')},
 '~pcan':()=>{const d=/__d/.test(cur);St.p[d?'divya':'priya']='gone';go('Visits_Main');say('Visit cancelled. '+(d?'Divya':'Priya')+' has been told.')},
 '~free':()=>{St.p.avail=0;go('Dashboard_Main');say('Saved. Ambattur Warehouse stays up to date.')},
 '~rate':()=>{St.p.rate=0;show('Visits_Main','');say('Thanks. Your answer is saved.')},
 '~resume':()=>{St.p.resumed=1;show('My_Listings','');say('Avadi Industrial Shed is live again.')},
 '~addsp':()=>{St.p.d=null;St.p.edit=0;go('Listing_Basic_Info')},'~edit':()=>{St.p.edit=1;St.p.d=draft0();go('Listing_Review')},
 '~sent':()=>{if(U.p=='new')St.p.job='sent';else if(!St.p.edit)St.p.extra={...draft(),st:'Under review'};St.p.edit=0;hist=[];show('Listing_Publish_Success','fa')},
 '~fixed':()=>{St.p.padi=1;hist=[];show('Listing_Publish_Success__p','fa')},
 '~draft':()=>{if(/Basic/.test(cur))more.sync?.();if(U.p=='new'&&!St.p.job)St.p.job='draft';else if(U.p=='full'&&!St.p.edit)St.p.extra={...draft(),st:'Draft'};go('My_Listings');say(U.p=='new'?'Draft saved. You can finish it later.':'Draft saved.')},
 '~code':e=>{St[A].way=[...V.querySelectorAll('[role=radio]')].findIndex(x=>x.getAttribute('aria-checked')=='true')==1?'sms':'mail';go(A=='s'?'Reset_Code':'Partner_Reset_Code')},
 '~read':()=>{V.querySelectorAll('[data-name=Notification] b').forEach(b=>St[A].read.push(norm(b.textContent)));show(req,'');say('All marked as read.')},
 '~reset':()=>{show(req,'');say('Filters reset.')},'~app':()=>opts.openPartner?opts.openPartner():say('Get the Spacely Partner app to list your space.'),'~back':()=>back()};

const R={
Welcome_Screen:[['Log in','Login_Screen'],['Browse spaces','~guest'],['Create an account','Signup_Screen']],
Login_Screen:[['Log in','*~in'],['Create an account','Signup_Screen'],['Forgot password?','Reset_Method']],
Login_Error:[['Log in','*~in'],['Create an account','Signup_Screen'],['Forgot password?','Reset_Method']],
Signup_Screen:[['Create account','*~new'],['Log in','Login_Screen']],
Reset_Method:[['Send code','*~code']],Reset_Code:[['Use another way','Reset_Method']],Reset_New:[['Save password','*~saved']],Reset_Done:[['Log in','Login_Screen']],
Notifications:[['New time suggested','My_Visits'],['Guindy is free from 1 Jan','Space_Details__g'],['Enquiry sent','My_Enquiries'],['Ravi replied','Enquiry_Details'],['Visit confirmed','~gv'],['Mark all read','~read']],
Partner_Reset_Method:[['Send code','*~code']],Partner_Reset_Code:[['Use another way','Partner_Reset_Method']],Partner_Reset_New:[['Save password','*~saved']],Partner_Reset_Done:[['Log in','Partner_Login']],
Partner_Notifications:[['Priya wants to visit','Partner_Visit_Details'],['New enquiry','Partner_Enquiry_Details__k'],['Is Ambattur still available?','Availability_Check'],['Padi needs changes','Listing_Changes_Required'],['How did Imran’s visit go?','Visits_Main'],['Mark all read','~read']],
...Object.assign({},...Object.keys(CAT).map(k=>det(KEY[k]))),
...Object.fromEntries(Object.keys(CAT).flatMap(k=>{const x=KEY[k];return[['Visit_Details'+x,[['Change time','Schedule_Visit'+x],['Directions','!This opens your maps app.'],['Cancel visit','Cancel_Visit'+x]]],['Cancel_Visit'+x,[['Cancel visit','*~cancelv'],['Change time instead','Schedule_Visit'+x],['Keep visit','~back']]]]})),
Account_Guest:[['Log in','Login_Screen'],['Sign up','Signup_Screen'],['Have space to share?','~app'],['Language','!Opens the language list.'],['Help','!Opens help topics.'],['Terms and privacy','!Opens the terms.']],
Activity_Guest:[['Log in','Login_Screen'],['Sign up','Signup_Screen']],Login_Prompt:[['Log in','Login_Screen'],['Sign up','Signup_Screen'],['Not now','~close']],
Listings_Empty:[['Add a space','Listing_Basic_Info']],Home_First_Time__r:[['View my listing','My_Listings']],Listing_Publish_Success__p:[['View my listings','My_Listings'],['Add another space','~addsp']],
Enquiry_Details:[['Contact Ravi','!This opens WhatsApp with Ravi.'],['See visit','My_Visits']],
My_Visits:[['Other time','Schedule_Visit__r'],['Accept','~accept']],
Account_Main:[['Personal information','Profile_Edit'],['Password','!Opens change password.'],['Notification settings','Notification_Settings'],['Language','!Opens the language list.'],['Help','!Opens help topics.'],['Terms and privacy','!Opens the terms.'],['Have space to share?','~app'],['Log out','Log_Out']],
Log_Out:[['Log out','*~out'],['Stay logged in','~back']],
Offline:[['Try again','*Home_Main'],['See saved spaces','Saved_Spaces']],
Activity_Empty:[['Find a space','Search_Main']],
Partner_Welcome:[['Create a partner account','Partner_Signup'],['Log in','Partner_Login']],
Partner_Login:[['Log in','*~in'],['Create an account','Partner_Signup'],['Forgot password?','Partner_Reset_Method']],
Partner_Login_Error:[['Log in','*~in'],['Create an account','Partner_Signup'],['Forgot password?','Partner_Reset_Method']],
Partner_Signup:[['Continue','Partner_Type_Selection'],['Log in','Partner_Login']],
Partner_Type_Selection:[['Continue','Partner_Business_Info']],Partner_Business_Info:[['Continue','Partner_Contact_Verification']],
Partner_Contact_Verification:[['Change email','Partner_Signup']],
Home_First_Time:[['Add your first space','Listing_Basic_Info']],
Listing_Basic_Info:[['Continue','Listing_Location']],Listing_Location:[['Continue','Listing_Area_Availability']],Listing_Area_Availability:[['Continue','Listing_Pricing']],Listing_Pricing:[],Listing_Facilities:[['Continue','Listing_Photos']],Listing_Photos:[['Continue','Listing_Authorisation'],['Add photos','!This opens your photo library.']],Listing_Authorisation:[['Continue','Listing_Review'],['Add proof of ownership','!This opens your files.']],
Listing_Review:[['Preview','Listing_Preview'],['Submit','*~sent']],
Listing_Preview:[['Edit','~edit'],['Submit','*~sent']],
Listing_Publish_Success:[['View my listings','My_Listings'],['Add another space','~addsp']],
Listing_Changes_Required:[['Change photos','!This opens your photo library.'],['Replace letter','!This opens your files.'],['Send back for review','*~fixed'],['Ask about this review','!This opens a chat with our review team.']],
My_Listings:[['Add space','~addsp'],['Edit','Listing_Review'],['Fix now','Listing_Changes_Required'],['Resume','~resume'],['Continue','Listing_Basic_Info']],
Availability_Check:[['Save','*~free']],
Dashboard_Main:[['Other time','Suggest_Time'],['=b Confirm','Availability_Check'],['Confirm','*~confirm'],['See all','Enquiries_Main'],['Priya Sharma','Partner_Enquiry_Details'],['Karthik R.','Partner_Enquiry_Details__k']],
Enquiries_Main:[['Priya Sharma','Partner_Enquiry_Details'],['Karthik R.','Partner_Enquiry_Details__k']],
Partner_Enquiry_Details:[['Call','!This starts a phone call.'],['WhatsApp','!This opens WhatsApp.'],['Not suitable','~nope'],['Answer visit','Partner_Visit_Details'],['See visits','Visits_Main']],
Partner_Enquiry_Details__k:[['Call','!This starts a phone call.'],['WhatsApp','!This opens WhatsApp.'],['Not suitable','~nope'],['Reply','!This opens WhatsApp.']],
Partner_Visit_Details:[['Confirm visit','*~confirm'],['Suggest another time','Suggest_Time'],['Decline','Decline_Visit']],
Partner_Visit_Confirmed:[['Add to calendar','!Added to your calendar.'],['Suggest another time','Suggest_Time'],['Cancel visit','Partner_Cancel_Visit']],
Partner_Visit_Confirmed__d:[['Add to calendar','!Added to your calendar.'],['Suggest another time','Suggest_Time__d'],['Cancel visit','Partner_Cancel_Visit__d']],
Confirm_Visit:[['Add to calendar','!Added to your calendar.'],['Back to enquiries','Enquiries_Main']],
Suggest_Time:[['^Suggest ','*~sug']],Suggest_Time__d:[['^Suggest ','*~sug']],
Decline_Visit:[['Decline visit','*~dec'],['Keep visit','~back']],
Visits_Main:[['Interested','~rate'],['Undecided','~rate'],['No, thanks','~rate'],['Divya M.','Partner_Visit_Confirmed__d'],['Priya Sharma','~priya']],
Partner_Cancel_Visit:[['Cancel visit','*~pcan'],['Suggest another time','Suggest_Time'],['Keep visit','~back']],
Partner_Cancel_Visit__d:[['Cancel visit','*~pcan'],['Suggest another time','Suggest_Time__d'],['Keep visit','~back']],
Partner_Profile_Main:[['Business information','!Opens your business details.'],['Verification','Partner_Verification'],['Password','!Opens change password.'],['Notification settings','!Opens notification settings.'],['Language','!Opens the language list.'],['Help','!Opens help topics.'],['Terms and privacy','!Opens the terms.'],['Log out','Partner_Log_Out']],
Partner_Log_Out:[['Log out','*~out'],['Stay logged in','~back']],
Partner_Offline:[['Try again','*Dashboard_Main'],['See my listings','My_Listings']],
Enquiries_Empty:[['Check my listing','My_Listings'],['Add a space','Listing_Basic_Info']]};
const TAB={s:{Home:'Home_Main',Activity:'Saved_Spaces',Account:'Account_Main'},p:{Home:'Dashboard_Main',Listings:'My_Listings',Activity:'Enquiries_Main'}};
const SEG={s:{Saved:'Saved_Spaces',Enquiries:'My_Enquiries',Visits:'My_Visits'},p:{Enquiries:'Enquiries_Main',Visits:'Visits_Main'}};
const SPACE=Object.fromEntries(Object.entries(CAT).map(([k,c])=>[c.n,'Space_Details'+KEY[k]]));
const STEP=['Location','Area','Facilities','Permission'],STEPGO=['Listing_Location','Listing_Area_Availability','Listing_Facilities','Listing_Authorisation'];
// the message sits in the lowest free strip, so it never covers a button or the number pad
const place=t=>{const q0=V.getBoundingClientRect(),k=q0.width/393,h=t.offsetHeight,all=[...V.querySelectorAll('.b,.nv,[data-go],[data-name=Code],[data-name="Number pad"],h1,h2')].filter(e=>!e.closest('[inert],#to')&&e.offsetParent!==null),bar=V.querySelector('[data-name="Section footer"] .b,.nv'),slot=list=>{const el=list.map(e=>{const q=e.getBoundingClientRect();return[(q.top-q0.top)/k-6,(q.bottom-q0.top)/k+6]});let y=HH-46-h;while(y>62&&el.some(([a,b])=>a<y+h&&b>y))y-=4;return y>62?y:0};
 t.style.top=(slot(all)||slot(all.filter(e=>!(e.closest('.sc')&&bar)))||64)+'px';t.style.bottom='auto'};
const focusOn=s=>{s.tabIndex=-1;s.focus({preventScroll:true})};
const say=(m,act,f)=>{const t=$('to');if(!t)return;t.textContent=m;if(act){const b=document.createElement('b');b.textContent=act;t.append(b);tap(b,()=>{t.classList.remove('o');f()},act)}t.classList.toggle('act',!!act);place(t);t.classList.add('o');clearTimeout(say.t);say.t=setTimeout(()=>t.classList.remove('o'),act?4500:2600)};
const tap=(e,f,label,role='button')=>{if(!e||e.dataset.go)return;e.dataset.go=1;e.tabIndex=0;e.setAttribute('role',role);if(label)e.setAttribute('aria-label',label);
 e.addEventListener('click',x=>{x.stopPropagation();f(e)});e.addEventListener('keydown',x=>{if(x.target===e&&(x.key=='Enter'||x.key==' ')){x.preventDefault();x.stopPropagation();f(e)}})};
const back=()=>{clearTimeout(tm);if(cur=='Login_Prompt'){pend=null;return show(req,'dn')}const h=hist.pop();if(h)return show(h,'bw');
 if(ROOT.test(req)&&req!=homeOf())return/Welcome/.test(req)?0:show(homeOf(),'fa');
 if(req==homeOf())return U[A]=='guest'&&A=='s'?show('Welcome_Screen','bw'):0;
 show(U[A]=='guest'&&(AUTH.test(req)||A=='p')?welcomeOf():homeOf(),'bw')};
const spin=(e,f)=>{if(e&&e.classList.contains('b')){e.style.width=e.offsetWidth+'px';e.style.flex='none';e.innerHTML='<div class="spn"></div>';e.setAttribute('aria-busy','true');if(/del/.test(e.className))e.firstChild.style.cssText='border-color:rgba(255,255,255,.35);border-top-color:#fff'}V.style.pointerEvents='none';clearTimeout(tm);tm=setTimeout(()=>{V.style.pointerEvents='';f()},650)};
const run=(to,e)=>{if(to[0]=='!')return say(to.slice(1));
 if(to==ALL){if(!PASS.test(req))hist.push(req);show('Loading',cur=='Search_Filters'?'dn':/Results/.test(cur)?'fa':'fw');tm=setTimeout(()=>{const i=hist.lastIndexOf('Search_Results');if(i>=0)hist.length=i;show(hits(F).length?'Search_Results':'No_Results','fa')},650);return}
 if(to=='~close'){pend=null;return show(req,'dn')}
 if(to=='~priya')return go(St.p.priya=='pending'?'Partner_Visit_Details':'Partner_Visit_Confirmed');
 if(to=='~gv')return go(St.s.vis.G?.s=='conf'?'Visit_Details__g':'My_Visits');
 if(/^Enquiry_Form|^Schedule_Visit/.test(to)&&need(/^E/.test(to)?'enquire':'visit',()=>go(to)))return;
 const w=to.replace('*',''),f=()=>w[0]=='~'?ACT[w](e):go(w);to[0]=='*'?spin(e,f):f()};
// main pages start a fresh trail; going to a page already behind you returns to it
const go=n=>{clearTimeout(tm);let an=/Filters|Cancel_Visit|Log_Out|Sort_Sheet/.test(n)?'up':'fw';if(ROOT.test(n)){hist=[];an='fa'}else{const i=hist.lastIndexOf(n);if(i>=0){hist.length=i;an='bw'}else if(req&&req!=n&&!PASS.test(req)&&!(AUTH.test(req)&&U[A]!='guest')&&!/Success|^Confirm_Visit|Reset_(Code_Full|New|Done)/.test(req)||/Enquiry_Success/.test(req)&&/Schedule/.test(n))hist.push(req)}
 show(n,an)};
// keeps header and bottom bar in place and lets only the middle scroll
const fit=s=>{if(/Modal/.test([...s.children].map(c=>c.dataset.name).join()))return;const ft=[...s.querySelectorAll('.nv,[data-name="Section footer"]')].filter(f=>!f.closest('[data-name=Modal],[data-name=Slideout]')).pop();if(!ft)return;
 const hi=s.querySelector(':scope>[data-name="Home indicator"]'),st=s.querySelector('.st');if(!st)return;const photo=st.parentElement!==s,wv=s.querySelector(':scope>svg');
 const pin=[];if(!photo&&!/rings/.test('')){let e=st;while(e&&(e===st||e.dataset.name=='Page header'||e.dataset.pin)){pin.push(e);e=e.nextElementSibling}}
 const fh=ft.offsetHeight,ph=pin.reduce((a,e)=>a+e.offsetHeight,0),sc=document.createElement('div'),bar=document.createElement('div');sc.className='sc';
 if(/Success/.test(s.id))return;
 [...s.children].filter(e=>!pin.includes(e)&&e!==ft&&e!==hi).forEach(e=>{if(getComputedStyle(e).position!='absolute'||e===wv)sc.appendChild(e)});
 if(photo){const sh=sc.querySelector('.c.f');sh&&(sh.style.flex='none')}
 ft.style.cssText+=';position:absolute;left:0;bottom:0;width:393px;margin:0;z-index:3';
 bar.style.cssText='position:absolute;left:0;top:0;width:393px;z-index:2;background:'+(wv?'#FFE1D3':'#FAFAF6');pin.forEach(e=>bar.appendChild(e));
 const top=wv?0:ph;if(wv){const g=document.createElement('div');g.style.cssText='height:'+ph+'px;flex:none';sc.prepend(g)}
 const fl=ft.classList.contains('nv');sc.style.top=top+'px';sc.style.height=HH-(fl?0:fh)-top+'px';if(wv)sc.style.isolation='isolate';if(!ft.dataset.name||1)s.append(sc);
 if(photo){bar.innerHTML='';const c=st.cloneNode(true);c.innerHTML=c.innerHTML.replaceAll('#FFFFFF','#0D1116');c.querySelectorAll('b').forEach(b=>b.style.color='#0D1116');const h=document.createElement('div');h.style.cssText='height:52px;display:flex;align-items:center;padding:0 16px;gap:8px';const b=s.querySelector('.ib').cloneNode(true),t=document.createElement('h3');t.textContent=s.querySelector('h1').textContent;t.style.cssText='flex:1;text-align:center;padding-right:52px';h.append(b,t);bar.append(c,h);bar.hidden=true;sc.addEventListener('scroll',()=>{bar.hidden=sc.scrollTop<220})}
 if(bar.children.length)s.append(bar);s.append(ft);if(hi){hi.style.zIndex=4;s.append(hi)}
 const blank=sc.querySelector(':scope>[data-name="Empty state"]');if(blank)blank.style.minHeight=(HH-fh-top-[...sc.children].filter(x=>x!==blank&&x!==wv).reduce((a,e)=>a+e.offsetHeight,0))+'px';
 // v27: the tab bar floats over the content, so the list scrolls behind it and ends with room to clear it
 if(fl){const g=document.createElement('div');g.dataset.name='Nav spacer';g.style.cssText='height:'+fh+'px;flex:none';sc.append(g)}};
const svgOf=e=>e.querySelector('svg')?.innerHTML||'';
const wire=s=>{const n=s.id,mod=s.querySelector(':scope>[data-name=Modal]')&&/Cancel|Log_Out|Login_Prompt|Sort_Sheet/.test(n)?s.querySelector(':scope>[data-name=Modal]'):s;
 if(mod!==s){s.querySelectorAll(':scope>div:not([data-name=Modal])').forEach(e=>e.inert=true);tap([...s.children].find(e=>e.style.background.includes('rgba')),back,'Close');mod.setAttribute('role','dialog');mod.setAttribute('aria-modal','true');mod.setAttribute('aria-label',norm(mod.querySelector('h1').textContent));s.addEventListener('keydown',e=>{if(e.key=='Escape'){e.preventDefault();return back()}if(e.key!='Tab')return;const f=[...mod.querySelectorAll('[tabindex="0"],input')],i=f.indexOf(document.activeElement),n=e.shiftKey?i<=0?f.length-1:i-1:i>=f.length-1?0:i+1;e.preventDefault();f[n]?.focus()})}
 const one=q=>[...mod.querySelectorAll(q)];more(s,mod,n);
 one('.t').forEach(t=>{const k=t.dataset.name.replace('Tab / ','');const on=t.dataset.on;tap(t,()=>{if(!on||!ROOT.test(req))go(TAB[A][k])},k+(t.querySelector('.ct')?', '+t.querySelector('.ct').textContent+' new':''));if(on)t.setAttribute('aria-current','page')});
 one('[data-name^="Button / "]').forEach(b=>{const k=b.dataset.name.slice(9);if(/^(Google|Facebook|X)$/.test(k))tap(b,x=>spin(x,()=>enter(/Signup/.test(n)?'new':'full')),'Continue with '+k)});
 const cd=one('[data-name=Code]')[0];if(cd){const bx=[...cd.children],vb=one('.b')[0];let v=/_Full/.test(n)?'407293':'';const ok=()=>v.length==6;
  const dr=()=>{bx.forEach((e,i)=>{e.textContent=v[i]||(i==v.length?'|':'');e.style.border=i==v.length?'2px solid #FF5B37':'1px solid #7A756E'});cd.setAttribute('aria-label','Code, '+v.length+' of 6 digits');vb.classList.toggle('dis',!ok());vb.classList.toggle('pri',ok());vb.setAttribute('aria-disabled',!ok())},add=d=>{if(v.length<6)v+=d;dr()},del=()=>{v=v.slice(0,-1);dr()};
  cd.setAttribute('role','group');one('[data-name=Key]').forEach(k=>{const d=norm(k.textContent);if(d)tap(k,()=>add(d),d);else if(k.querySelector('svg'))tap(k,del,'Delete')});
  const next=()=>/Contact/.test(n)?enter('new'):go(A=='s'?'Reset_New':'Partner_Reset_New');tap(vb,x=>{if(ok())spin(x,next)});
  s.addEventListener('keydown',e=>{if(/^\d$/.test(e.key))add(e.key);else if(e.key=='Backspace')del();else if(e.key=='Enter'&&e.target===s&&ok())vb.click()});
  const c=[...s.querySelectorAll('span')].find(e=>/^Send a new code in/.test(e.textContent));let q=24;const tk=()=>{if(!c.isConnected)return;if(q){c.textContent='Send a new code in 0:'+String(q--).padStart(2,'0');setTimeout(tk,1000)}else{c.innerHTML='<b style="font-weight:600;text-decoration:underline;color:#0D1116">Send a new code</b>';delete c.dataset.go;if(!c.dataset.w){c.dataset.w=1;tap(c.firstChild,()=>{say('New code sent.');q=24;c.dataset.w='';tk()})}}};tk();dr()}
 // explicit links by visible text
 const leaf=one('b,span,h3').filter(e=>!e.closest('.nv,.sg,[data-name=Input],[data-name="Page header"]'));
 const used=new Set();
 for(let[t,to]of R[n]||[]){let onlyB=0;if(t.startsWith('=b ')){onlyB=1;t=t.slice(3)}const cs=leaf.filter(e=>{if(used.has(e))return 0;const x=norm(e.textContent);return(t[0]=='^'?x.startsWith(t.slice(1)):x==t)&&(!onlyB||!e.closest('.b'))});
  const e=cs.find(e=>e.closest('.b'))||cs[cs.length-1];if(!e)continue;if(n=='My_Listings'&&cs.length>1)used.add(e);
  let h=e.closest('.b,[data-name="Category"],[data-name="Visit row"],[data-name="Feed item"],[data-name="File upload"],[data-name=Notification]');
  if(!h){h=e;if(e.tagName!='B'||!/See all|Clear|Edit|Fix now|Resume|Confirm|password|account|Log in|email|Save|review|visit|Decline/.test(t)||/Have space|Personal|Log out/.test(t)){let q=e.parentElement;while(q&&q!==s&&!q.classList.contains('r')&&!q.classList.contains('cd'))q=q.parentElement;if(q&&q!==s&&q.offsetHeight<130)h=q}}
  if(n=='Visits_Main'&&/Divya|Priya/.test(t))h=e.closest('.cd');if(/^(Interested|Undecided|No, thanks)$/.test(t))h=e.parentElement;if(n=='Account_Main'||n=='Partner_Profile_Main'||n=='Account_Guest'&&!e.closest('.b')){h=e.closest('.r')||h}
  used.add(e);const nt=h.dataset.name=='Notification';tap(h,x=>{if(nt)St[A].read.push(t);run(to,x)},nt&&h.dataset.unread?'Unread. '+norm(h.textContent):'')}
 one('b').filter(b=>norm(b.textContent)=='Save and exit').forEach(b=>tap(b,()=>run('~draft')));
 if(n=='Listing_Review')one('b').filter(b=>norm(b.textContent)=='Edit').forEach((b,i)=>tap(b,()=>run(STEPGO[i]),'Edit '+STEP[i]));
 // likes
 one('[data-name=Like]').forEach(h=>{const nm=norm((h.closest('[data-name="Space card"],[data-name="Space row"]')?.querySelector('h3')||s.querySelector('h1')).textContent),k=nm[0],v=h.querySelector('svg'),set=()=>{const on=St.s.saved.includes(k);v.setAttribute('fill',on?'#FF5B37':'none');v.setAttribute('stroke',on?'#FF5B37':'#0D1116');h.setAttribute('aria-pressed',on)},sv=()=>{const a=St.s.saved,i=a.indexOf(k);i<0?a.push(k):a.splice(i,1);if(req=='Saved_Spaces')show(req,'');else set();pop(v);i<0?say('Saved to Activity.','View',()=>go('Saved_Spaces')):say('Removed from saved.','Undo',()=>{if(!a.includes(k))a.push(k);show(req,'')})};
  tap(h,()=>{if(need('save',()=>{if(!St.s.saved.includes(k))St.s.saved.push(k);show(req,'');say('Saved to Activity.')}))return;sv()},'Save '+nm);set()});
 // cards open their own space
 one('[data-name="Space card"],[data-name="Space row"]').forEach(c=>{const t=SPACE[norm(c.querySelector('h3').textContent)];if(t&&A=='s'&&/Home_(Main|Guest)|Results|Saved/.test(n))tap(c,()=>go(t),norm(c.querySelector('h3').textContent))});
 if(n=='My_Enquiries'||n=='My_Visits')one('[data-name="Feed item"]').forEach(c=>{const t=norm(c.querySelector('b').textContent),k=t[0],v=St.s.vis[k],wait=w=>say('Waiting for '+WHO[k]+' to '+w+'.');if(n=='My_Visits'&&v.s=='sug')return;tap(c,()=>v?.s=='conf'?go('Visit_Details'+KEY[k]):n=='My_Visits'?wait('confirm'):k=='R'&&St.s.enq.R.b!='wait'?go('Enquiry_Details'):v?wait('confirm your visit'):St.s.enq[k].b=='wait'?wait('reply'):go('Space_Details'+KEY[k]),t)});
 // round icon buttons, recognised by their drawing
 one('.ib:not([data-name=Like])').forEach(b=>{const v=svgOf(b),eq=k=>v==IC[k];if(b.dataset.go)return;
  if(eq('back'))tap(b,back,'Back');else if(eq('x'))tap(b,/Success|Confirm_Visit/.test(n)&&A=='p'?()=>go(/Listing/.test(n)?'My_Listings':'Dashboard_Main'):back,'Close');
  else if(eq('filter'))tap(b,()=>go('Search_Filters'),chips(F).length?'Filters, '+chips(F).length+' applied':'Filters');else if(eq('bell'))tap(b,()=>need('updates',()=>go('Notifications'))||go(A=='s'?'Notifications':'Partner_Notifications'),unread()?'Notifications, '+unread()+' unread':'Notifications');else if(eq('phone'))tap(b,()=>need('contact')||needPhone(()=>{back();say('Verified. Tap Call again to ring '+(WHO[keyOf(req)]||'them')+'.')})||say('This starts a phone call.'),'Call');else if(eq('chat'))tap(b,()=>need('contact')||needPhone(()=>{back();say('Verified. Tap Message again to open WhatsApp.')})||say('This opens WhatsApp.'),'Message');else if(eq('share'))tap(b,()=>say('This opens the share menu.'),'Share')});
 if(/Home_First_Time|Dashboard_Main|Partner_Loading/.test(n)){const a=one('[data-name=Avatar]')[0],h=a.nextElementSibling;tap(a,()=>go('Partner_Profile_Main'),'Open profile');tap(h,()=>go('Partner_Profile_Main'),'Open profile')}
 // search fields
 if(/^Home_(Main|Guest)$/.test(n)){const q=one('[data-name="Search bar"]')[0];tap(q.lastElementChild,()=>go('Search_Filters'),'Filters');tap(q,()=>go('Search_Main'),'Search spaces')}
 if(/Search_Results|No_Results/.test(n))tap(one('.in')[0],()=>go('Search_Main'),'Edit search');
 // fields you can type in
 one('[data-name=Input] .in,[data-name=Textarea] .in').forEach(d=>{const sp=d.querySelector('span.f'),ta=d.parentElement.dataset.name=='Textarea',l=norm(d.parentElement.querySelector('.lb').textContent),v=sp?sp.textContent:d.textContent;
  if(/^•/.test(v)){const e=d.lastElementChild;tap(e.closest('svg')&&Object.assign(document.createElement('span'),{})&&d,()=>say('This is a sample password. You can’t change it here.'),l);return}
  const ic=d.lastElementChild,iv=ic&&ic.tagName.toLowerCase()=='svg'?ic.innerHTML:'';if(iv==IC.down||iv==IC.right){tap(d,()=>say('This opens a list to choose from.'),l+', '+v);return}if(d.querySelector('svg')&&d.querySelector('svg').innerHTML==IC.cal){tap(d,()=>say('This opens the calendar.'),l+', '+v);return}
  if(ta){d.innerHTML='<textarea rows="3"></textarea>';d.firstChild.value=v;d.firstChild.setAttribute('aria-label',l)}else{const ph=/655F57|5F5C57/i.test(sp.getAttribute('style')||'');sp.innerHTML='<input>';const i=sp.firstChild;ph?i.placeholder=v:i.value=v;i.setAttribute('aria-label',l)}});
 // choices
 one('[data-name=Checkbox]').forEach(c=>{const row=c.parentElement,set=on=>{c.style.background=on?'#FF5B37':'#fff';c.style.borderColor=on?'#FF5B37':'#7A756E';c.innerHTML=on?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+IC.check+'</svg>':'';row.setAttribute('aria-checked',on)};const on0=!!c.innerHTML;tap(row,()=>set(row.getAttribute('aria-checked')!='true'),norm(row.textContent),'checkbox');row.setAttribute('aria-checked',on0)});
 const rad=one('[data-name=Radio]').map(r=>({r,c:r.closest('.cd')})).filter(o=>o.c);rad.forEach(o=>tap(o.c,()=>rad.forEach(x=>{const on=x===o;x.c.style.border=on?'2px solid #FF5B37':'1px solid #EDE6DE';x.c.style.background=on?'#FFF3EC':'#fff';x.r.style.border=(on?'7px':'1.5px')+' solid '+(on?'#FF5B37':'#7A756E');x.c.setAttribute('aria-checked',on)}),norm(o.c.textContent),'radio'));
 rad.forEach(o=>o.c.setAttribute('aria-checked',o.r.style.borderWidth=='7px'));
 const tags=one('[data-name=Tag]'),paint=(t,on)=>{t.style.background=on?'#FFF3EC':'#fff';t.style.borderColor=on?'#FF5B37':'#7A756E';t.style.boxShadow=on?'inset 0 0 0 1px #FF5B37':'none';t.setAttribute('aria-pressed',on)};
 tags.forEach((t,i)=>{const on0=/FFF3EC|255, 243, 236/i.test(t.getAttribute('style'));tap(t,()=>{if(t.lastElementChild.innerHTML==IC.x){t.remove();say('Filter removed.');return}const g=[...t.parentElement.children];if(/Enquiries_Main|Visits_Main/.test(n)){if(i)say('“'+norm(t.textContent).replace(/ \d+$/,'')+'” has no sample list yet.');return}if(n=='My_Listings'){g.forEach(x=>paint(x,x===t));const w=norm(t.textContent).replace(/ \d+$/,'');one('[data-name="Listing card"]').forEach(c=>{const b=norm(c.querySelector('.bd').textContent);c.style.display=!i||(w=='To fix'?/Changes/.test(b):b==w)?'':'none'})}else if(n=='Search_Filters'&&i<7)g.forEach(x=>paint(x,x===t));else paint(t,t.getAttribute('aria-pressed')!='true')},norm(t.textContent));t.setAttribute('aria-pressed',on0)});
 one('.sg span').forEach(x=>{const k=norm(x.textContent).split(' ·')[0];tap(x,()=>{if(SEG[A][k]){if(!x.classList.contains('on'))show(SEG[A][k],'fa');return}x.parentElement.querySelectorAll('span').forEach(y=>{y.classList.toggle('on',y===x);y.setAttribute('aria-pressed',y===x)})});x.setAttribute('aria-pressed',x.classList.contains('on'))});
 // date and time
 const cal=one('[data-name="Date picker"]')[0];if(cal&&A=='s'&&/^Schedule_Visit/.test(n))visitCal(mod,keyOf(n),one);else if(cal&&A=='p'&&/^Suggest_Time/.test(n)){const d=/__d/.test(n),t=St.p,busy=[];if(t.divya=='confirmed'&&!d)busy.push(t.dt);if(t.priya=='confirmed'&&d)busy.push(t.pt);busy.push(...(t.busyX||[]));visitCal(mod,'',one,{who:d?'Divya':'Priya',busy,verb:'Suggest ',hint:'Times that clash with your confirmed visits are blocked. '+(d?'Divya':'Priya')+' has to accept the new time.'})}else if(cal){let d=/Suggest/.test(n)?23:22,h='10:00 AM';const days=[...cal.querySelectorAll('div')].filter(e=>/^\d+$/.test(norm(e.textContent))&&e.style.borderRadius=='19px'),WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],tl=one('.lb').find(e=>/^Time on/.test(e.textContent)),btn=one('.b').pop();
  const tms=one('div').filter(e=>/^\d+:\d\d [AP]M$/.test(norm(e.textContent))&&!e.children.length);const up=()=>{const w=WD[d%7],l=w+' '+d+' Dec';tl.textContent='Time on '+l;ACT.when=l+', '+h;btn.textContent=(/Suggest/.test(n)?'Suggest ':'Request ')+ACT.when;days.forEach(e=>{const x=+e.textContent,f=x>=20&&!off(x);e.style.background=x==d?'#FF5B37':x==19?'#F3EFE9':'';e.style.color=x==d||f?'#0D1116':x==19?'#5F5C57':'#7A756E';e.style.fontWeight=x==d?600:f?500:400;if(f)e.setAttribute('aria-pressed',x==d)});tms.forEach(e=>{const on=norm(e.textContent)==h;e.style.border=(on?'2px':'1px')+' solid '+(on?'#FF5B37':'#7A756E');e.style.background=on?'#FFF3EC':'#fff';e.setAttribute('aria-pressed',on)})};
  const off=x=>x%7==6||x==25;const wd=x=>WD[x%7];days.forEach(e=>{const x=+e.textContent;if(x>=20&&!off(x))tap(e,()=>{d=x;up()},wd(x)+' '+x+' December')});tms.forEach(e=>tap(e,()=>{h=norm(e.textContent);up()}));up()}
 one('div').filter(e=>e.style.overflow=='hidden'&&e.children.length>1&&[...e.children].every(c=>c.dataset.name=='Space card')).forEach(e=>e.classList.add('hs'));
 s.querySelectorAll('svg').forEach(v=>v.setAttribute('aria-hidden','true'))};
// ---------------- moving between pages. The old page stays on screen until the new one has covered it.
// fw: next page slides in from the right | bw: back, slides away to the right | fa: tabs and finished steps cross-fade
// up/dn: a sheet rises over the page you are on, and drops away again
const O=opts.vo,EASE='cubic-bezier(.32,.72,0,1)',scr={},calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const sheet=s=>s&&s.children[2]?.dataset.name=='Modal'?{under:s.children[0],dim:s.children[1],box:s.children[2]}:null;
const keep=s=>{const a=[...s.querySelectorAll('.sc,.hs')].map(e=>[e,e.scrollTop,e.scrollLeft]);return()=>a.forEach(([e,t,l])=>{e.scrollTop=t;e.scrollLeft=l})};
const settle=()=>{move.id++;document.getAnimations().forEach(a=>a.id=='move'&&a.cancel());O.replaceChildren();O.className='';V.querySelectorAll('.pin').forEach(e=>e.remove());V.classList.remove('hst','hnv');V.style.pointerEvents=''};
// the page being left sits under the sheet, at the same scroll position
const lay=(s,old)=>{const k=keep(old),o=sheet(s);o.under.replaceChildren(...[...old.children].filter(c=>c.dataset.name!='Home indicator'));k()};
// clock, signal and battery stay still while pages move beneath them; between tabs the navbar stays still too
const hold=(s,old,an,A1)=>{const top=O.className=='top'?O:V,x=old.querySelector('.st'),y=s.querySelector('.st'),ink=e=>e.querySelector('b').style.color,
 pin=(e,fr)=>{const d=document.createElement('div');d.className='pin';d.setAttribute('aria-hidden','true');d.append(e.cloneNode(true));top.append(d);if(fr)A1(d,fr,{easing:'linear'});return d};
 if(x&&y){if(ink(x)==ink(y))pin(y);else{pin(x,[{opacity:1},{opacity:0}]);pin(y,[{opacity:0},{opacity:1}])}V.classList.add('hst');O.classList.add('hst')}
 const p=old.querySelector('.nv'),q=s.querySelector('.nv');if(an=='fa'&&p&&q){const k=V.getBoundingClientRect(),z=q.getBoundingClientRect(),f=k.width/393,d=pin(q);d.style.left=(z.left-k.left)/f+'px';d.style.top=(z.top-k.top)/f+'px';d.style.width=z.width/f+'px';d.firstChild.style.position='static';d.firstChild.style.margin='0';V.classList.add('hnv');O.classList.add('hnv')}};
const move=(s,old,an)=>{move.last=an;if(!an)return;const still=calm(),sh0=sheet(s);if(still&&!(an=='up'&&sh0)&&an!='dn')an='fa';const id=++move.id,ms={fw:340,bw:320,fa:200,up:320,dn:240}[an],A1=(e,f,o={})=>{const a=e.animate(f,{duration:ms,easing:EASE,fill:'both',...o});a.id='move';return a},b=sheet(s);let m;
 V.style.pointerEvents='none';
 if(an=='up'&&b){m=A1(b.box,still?[{opacity:0},{opacity:1}]:[{transform:'translateY(100%)'},{transform:'none'}]);A1(b.dim,[{opacity:0},{opacity:1}],{easing:'linear'})}
 else if(!old){V.style.pointerEvents='';return}
 else{const k=keep(old),c=sheet(old);O.replaceChildren(old);old.style.background=getComputedStyle(old).backgroundColor;k();
  if(an=='dn'){O.className='top';if(c){c.under.style.visibility='hidden';old.style.background='none';m=A1(c.box,still?[{opacity:1},{opacity:0}]:[{transform:'none'},{transform:'translateY(100%)'}],{easing:'ease-in'});A1(c.dim,[{opacity:1},{opacity:0}],{easing:'linear'})}else m=A1(old,still?[{opacity:1},{opacity:0}]:[{transform:'none'},{transform:'translateY(100%)'}],{easing:'ease-in'})}
  else if(an=='up')m=A1(s,[{transform:'translateY(100%)'},{transform:'none'}]);
  else if(an=='fa'){A1(old,[{opacity:1},{opacity:0}],{duration:80,easing:'linear'});m=A1(s,[{opacity:0},{opacity:1}],{duration:150,delay:70,easing:'ease-out'})}
  else{const f=an=='fw',R='translateX(100%)',L='translateX(-30%)',Z='none',sh='-10px 0 28px -12px rgba(120,70,50,.28)',a=f?s:old,u=f?old:s;a.style.boxShadow=sh;if(!f)O.className='top';m=A1(a,f?[{transform:R},{transform:Z}]:[{transform:Z},{transform:R}]);A1(u,f?[{transform:Z},{transform:L}]:[{transform:L},{transform:Z}]);}
  if(!c||an=='fa')hold(s,old,an,A1)}
 m.finished.then(()=>{if(id==move.id){settle();s.style.boxShadow=''}},()=>{})};
move.id=0;
let opener='';const nameOf=e=>e.getAttribute('aria-label')||norm(e.textContent);
const show=(n,an)=>{clearTimeout(tm);settle();if(an=='up'&&document.activeElement?.dataset.go)opener=nameOf(document.activeElement);const old=V.querySelector('section'),was=req;if(old)scr[A+was]=old.querySelector('.sc')?.scrollTop||0;req=n;if(pend&&!AUTH.test(n))pend=null;cur=pick(n);if(old)old.remove();V.innerHTML=S[A][cur]+'<div id="to" role="status"></div>';const s=V.firstElementChild,ov=sheet(s);s.style.height=s.style.minHeight=HH+'px';if(HH<852&&!ov)s.style.overflowY='auto';pre(s,n);apply(s,n);adapt(s,n);if(A=='p')v27p(s,n);fit(s);shortFit(s);wire(s);if(an=='bw'&&old&&(sheet(old)||old.id=='Search_Filters'))an='dn';
 if(an=='up'&&ov&&old&&!sheet(old)){lay(s,old);ov.under.inert=true}else if((an=='bw'||an=='dn'||was==n)&&!ov){const c=s.querySelector('.sc');if(c&&scr[A+n])c.scrollTop=scr[A+n]}
 if(an)focusOn(s);if(an=='dn'&&opener){const e=[...s.querySelectorAll('[data-go]')].find(e=>nameOf(e)==opener);e&&e.focus({preventScroll:true});opener=''}move(s,old,an);BKD=!hist.length&&(/Welcome|Splash/.test(n)||n==homeOf()&&!(A=='s'&&U.s=='guest'));
 persist();opts.onScreen?.(cur);
 const nx={Splash_2:U.s!='guest'?'Home_Main':'Welcome_Screen',Partner_Splash:U.p!='guest'?'Dashboard_Main':'Partner_Welcome'}[n];if(nx){const lg=s.querySelector('.lg'),pt=s.querySelector('.pt'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now(),f=t=>{if(!lg.isConnected)return;const q=(t-t0)/1000;splash(lg,pt,still?9:q);if(q<2.5&&!still)requestAnimationFrame(f)};requestAnimationFrame(f);if(!show.hold)tm=setTimeout(()=>show(nx,'fa'),still?1200:3000)}show.hold=0};
// opening a page from the list also puts the app in the state that page belongs to
const jump=(n,hold)=>{show.hold=hold;hist=[];pend=null;const a=A,g=/Guest|Login_Prompt|Welcome|Splash/.test(n)||AUTH.test(n),nw=/_Empty|Home_First_Time/.test(n),open=/^(Home_Main|Search_|No_Results|Loading|Offline|Space_Details|Gallery|Sort_Sheet)/.test(n);if(g||nw||!open||a=='p')if(!(U[a]==(g?'guest':nw?'new':'full')))signIn(a,g?'guest':nw?'new':'full');
 if(n=='Login_Prompt'){show('Space_Details','');return need('enquire',()=>go('Enquiry_Form'))}if(/Search_Results|Sort_Sheet|Loading|Search_Filters/.test(n))F={...F0(),area:1500,max:40000};if(n=='No_Results')F={...F0(),area:3000,max:10000};if(n=='Sort_Sheet'){show('Search_Results','');return go(n)}if(n=='Gallery')GAL={k:'A',i:0};if(n=='Listing_Pricing_Error'){show('Listing_Pricing','');draft();setTimeout(()=>{const i=V.querySelector('input');if(!i||cur!='Listing_Pricing')return;i.value='';fieldErr('Rent per month','Enter your monthly rent to continue.')},60);return}if(n=='Enquiry_Form_Error'){show('Enquiry_Form','');setTimeout(()=>{const i=V.querySelector('input');if(!i||cur!='Enquiry_Form')return;i.value='3,000 sq. ft.';fieldErr('How much space','Only 2,000 sq. ft. is free. Enter 2,000 or less.')},60);return}if(/_Empty|__|_Full/.test(n)||n=='Home_First_Time'){req=n;const p=St[a];if(n=='Home_First_Time__r')p.job='sent'}show({Activity_Empty:'My_Enquiries',Notifications_Empty:'Notifications',Listings_Empty:'My_Listings',Enquiries_Empty:'Enquiries_Main',Partner_Notifications_Empty:'Partner_Notifications',Home_First_Time:'Dashboard_Main',Home_First_Time__r:'Dashboard_Main',Activity_Guest:'Saved_Spaces',Account_Guest:'Account_Main',Home_Guest:'Home_Main'}[n]||n,'fa')};

// ---------------- one app per project: start, resize, keep demo state between visits
const SKEY='spacely-demo:'+opts.app+':v1';
const persist=()=>{try{localStorage.setItem(SKEY,JSON.stringify({u:U[A],st:St[A]}))}catch{}};
const restore=()=>{try{return JSON.parse(localStorage.getItem(SKEY)||'null')}catch{return null}};
// short phones: crop backgrounds, shrink the welcome artwork, then let the middle scroll above a fixed footer
const shortFit=s=>{if(HH>=852||sheet(s))return;const over=()=>s.scrollHeight-HH;
 s.querySelectorAll(':scope>svg').forEach(v=>{if(getComputedStyle(v).position=='absolute'&&+v.getAttribute('height')>HH){v.setAttribute('height',HH);v.setAttribute('preserveAspectRatio','xMidYMin slice')}});
 if(over()<=1)return;
 const gap=[...s.children].find(e=>/flex:\s*1 0 388px/.test(e.getAttribute('style')||''));
 if(gap){const d=Math.min(over(),220),f=(447-d)/447,hero=[...s.children].filter(e=>e!==gap&&getComputedStyle(e).position=='absolute'&&e.dataset.name!='Home indicator'&&e.tagName!='svg'&&!e.classList.contains('st'));
  const wide=e=>e.offsetWidth>=393&&getComputedStyle(e).backgroundColor!='rgba(0, 0, 0, 0)';
  gap.style.flex='none';gap.style.height=(388-d)+'px';hero.forEach(e=>{if(wide(e))e.style.height=Math.round(e.offsetHeight*f)+'px';else{e.style.transformOrigin=(196.5-e.offsetLeft)+'px '+(-e.offsetTop)+'px';e.style.transform=`scale(${f})`}})}
 if(over()<=1)return;
 const gi=s.querySelector('[data-name="Gallery image"]');if(gi){gi.style.height=Math.max(260,gi.offsetHeight-over())+'px';if(over()<=1)return}
 const col=[...s.children].find(e=>e.matches('.c.f')&&e.querySelector('[data-name=Input]'));if(col){col.style.gap='10px';col.style.paddingBottom='28px';if(over()<=1)return}
 const ft=s.querySelector(':scope>[data-name="Section footer"],:scope>div>[data-name="Section footer"]');if(!ft)return;const P=ft.parentElement,body=ft.previousElementSibling;if(!body||getComputedStyle(body).position=='absolute')return;
 if(P!==s){P.style.minHeight='0';P.style.overflow='hidden'}s.style.overflowY='hidden';body.style.flex='1 1 auto';body.style.minHeight='0';body.classList.add('scy')};
const app=a=>{A=a;forget();hist=[];pend=null;signIn(a,'guest');show(START[a],'fa')};
const setHeight=h=>{h=Math.round(h);if(h==HH)return;HH=h;if(req&&V.firstElementChild)show(req,'')};
addEventListener('pagehide',persist);
const sync=e=>{if(e.key!==SKEY||!e.newValue)return;try{const d=JSON.parse(e.newValue);if(d&&d.st&&d.by=='admin'){St[A]={...St[A],...d.st};if(req)show(req,'');say(d.note||'The Spacely review team updated your account. Demo only.')}}catch{}};addEventListener('storage',sync);
A=opts.app;forget();hist=[];pend=null;{const d=restore();if(d&&d.u&&d.st&&typeof d.st=='object'){U[A]=d.u;St[A]={...(d.u=='full'?full:none)[A](),...d.st}}else signIn(A,'guest')}
show(START[A],'fa');
if(opts.debug)window.__spacely={get F(){return F},set F(v){F=v},hits,CAT,go:n=>jump(n,1),S,U,St,say,get cur(){return cur},get req(){return req},get hist(){return[...hist]},get an(){return move.last},back};
return{
 back:()=>{const c=cur,h=hist.length;back();return cur!=c||hist.length!=h},
 setHeight,
 reset:()=>{try{localStorage.removeItem(SKEY)}catch{}app(A)},
 destroy:()=>{clearTimeout(tm);move.id++;removeEventListener('pagehide',persist);removeEventListener('storage',sync);V.replaceChildren();O.replaceChildren();if(window.__spacely)delete window.__spacely},
 get current(){return cur}};

}
