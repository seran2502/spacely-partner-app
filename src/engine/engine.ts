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
const F0=()=>({type:'',place:'',area:0,cap:0,max:0,now:0,must:[]});
let F=F0(),D=F0(),SORT='Best match',GAL={k:'A',i:0},REC=REC0(),QRY='',ETAB='New',PAST=0;
const hits=f=>Object.entries(CAT).filter(([k,c])=>(!f.type||c.t==f.type)&&(!f.place||c.a==f.place)&&c.v>=f.area&&(!f.cap||c.v<=f.cap)&&(!f.max||c.r<=f.max)&&(!f.now||c.when=='now')&&f.must.every(m=>c.fac.includes(m))).map(([k])=>k);
const sorted=f=>{const a=hits(f),c=CAT;if(SORT=='Lowest rent')a.sort((x,y)=>c[x].r-c[y].r);if(SORT=='Largest space')a.sort((x,y)=>c[y].v-c[x].v);if(SORT=='Available soonest')a.sort((x,y)=>(c[x].when!='now')-(c[y].when!='now')||c[x].when.localeCompare(c[y].when));return a};
const chips=f=>[f.type&&[f.type,{type:''}],f.place&&[f.place,{place:''}],f.area&&f.cap?[f.area.toLocaleString('en-US')+' to '+sz(f.cap),{area:0,cap:0}]:f.area?[f.area.toLocaleString('en-US')+'+ sq. ft.',{area:0}]:f.cap&&['Up to '+sz(f.cap),{cap:0}],f.max&&['Up to '+money(f.max),{max:0}],f.now&&['Available now',{now:0}],...f.must.map(m=>[X.fa[m],{must:f.must.filter(x=>x!=m)}])].filter(Boolean);
const plural={Warehouse:'Warehouses',Storage:'Storage',Office:'Offices',Parking:'Parking','Industrial shed':'Sheds',Commercial:'Commercial'};
const title=f=>(f.type?plural[f.type]+' in ':'All of ')+(f.place||'Chennai');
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
// ---------------- fill a page with live content, before it is laid out
const adapt=(s,n)=>{const id=s.id;
 if(A=='s'){
  if(/Search_Results|No_Results|Loading|Sort_Sheet/.test(id)){const root=id=='Sort_Sheet'?s.children[0]:s,cs=chips(F);root.querySelector('.in b').textContent=title(F);const cn=N(root,'Count');if(cn)cs.length?cn.textContent=cs.length:cn.remove();const ch=N(root,'Applied filters');
   if(ch){if(!cs.length)ch.remove();else{ch.innerHTML=cs.map(c=>tagHtml(c[0],1,1)).join('')+(cs.length>1?'<b style="text-decoration:underline;font-size:15px;line-height:44px;font-weight:600;white-space:nowrap;padding:0 4px">Clear all</b>':'');ch.classList.add('hs')}}
   const l=N(root,'Results');if(l){l.innerHTML=sorted(F).map(k=>CAT[k].card).join('')+'<span class="sm" style="text-align:center">Images are samples, not real listings.</span>';N(root,'Result count').textContent=spaces(hits(F).length);N(root,'Sort').querySelector('b').textContent=SORT}
   if(id=='No_Results'){const e=N(s,'Empty state');e.querySelector('h1').nextElementSibling.textContent=cs.length>1?'Nothing fits all '+cs.length+' filters yet. Try one of these.':'Nothing fits this filter yet.';N(s,'Suggestions').replaceChildren()}}
  if(id=='Sort_Sheet')s.querySelectorAll('[data-name=Option]').forEach(o=>{const on=norm(o.textContent)==SORT,r=N(o,'Radio');o.firstElementChild.style.fontWeight=on?600:400;r.style.border=on?'7px solid #FF5B37':'1.5px solid #7A756E'});
  if(id=='Home_Main'){const v=Object.entries(St.s.vis).map(([k,v])=>({k,...v,d:+v.t.match(/\d+/)[0]})).sort((a,b)=>(a.s!='conf')-(b.s!='conf')||a.d-b.d)[0],c=N(s,'Next up');if(v){const m=v.t.match(/(\w+) (\d+) Dec, (.*)/);c.dataset.k=v.k;c.dataset.s=v.s;const d=c.firstElementChild.children;d[0].textContent=m[1];d[1].textContent=m[2];c.querySelector('.f b').textContent=(v.s=='sug'?'New time for ':'Visit ')+CAT[v.k].a;c.querySelector('.sm').textContent=m[3]+' with '+CAT[v.k].b;c.querySelector('.bd').outerHTML=v.s=='conf'?badge('ok','Confirmed'):v.s=='sug'?badge('info','Needs your answer','cal'):badge('warn','Requested')}}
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
  all('[data-name="Size card"]').forEach((c,i)=>tap(c,()=>search([{cap:1000},{area:1000,cap:2500},{area:2500}][i]),norm(c.textContent)+' sq. ft.'));const x=N(mod,'Next up');if(x)tap(x,()=>go(x.dataset.s=='conf'?'Visit_Details'+KEY[x.dataset.k]:'My_Visits'),norm(x.textContent))
  const p=lnk('Ambattur, Chennai');tap(p.parentElement,()=>search({place:'Ambattur'}),'Spaces in Ambattur')}
 if(/Search_Results|No_Results/.test(n)){const redo=f=>{F={...F,...f};scr.sSearch_Results=0;const k=hits(F).length;show(k?'Search_Results':'No_Results','fa');say(k?spaces(k)+' found.':'No spaces match.')};const ch=N(mod,'Applied filters'),cs=chips(F);
  if(ch){[...ch.querySelectorAll('[data-name=Tag]')].forEach((t,i)=>tap(t,()=>redo(cs[i][1]),'Remove filter: '+cs[i][0]));tap(lnk('Clear all'),()=>redo(F0()),'Clear all filters')}
  const so=N(mod,'Sort');if(so)tap(so,()=>go('Sort_Sheet'),'Sort: '+SORT);
  if(n=='No_Results'){const box=N(mod,'Suggestions'),opt=[];for(const[l,f]of cs){const g={...F,...f};if(f.max===0){const h=hits(g);if(h.length){const m=Math.ceil(Math.min(...h.map(k=>CAT[k].r))/5000)*5000;opt.push([{max:m},'Rent up to '+money(m),hits({...F,max:m}).length])}}else{const c=hits(g).length;if(c)opt.push([f,f.type===''?'Any type':f.place===''?'All of Chennai':'area'in f||'cap'in f?'Any size':f.now===0?'Any date':'Without '+l.toLowerCase(),c])}}
   opt.sort((a,b)=>b[2]-a[2]);const mk=(t,k,f)=>{const d=document.createElement('div');d.className='b '+k;d.innerHTML='<span>'+t+'</span>';box.append(d);tap(d,()=>redo(f))};opt.slice(0,2).forEach(([f,t,c],i)=>mk(t+' · '+spaces(c),i?'sec':'pri',f));mk('Clear all filters',opt.length?'sec':'pri',F0())}}
 if(n=='Sort_Sheet')all('[data-name=Option]').forEach(o=>{const t=norm(o.textContent);tap(o,()=>{SORT=t;scr.sSearch_Results=0;back();say('Sorted by '+t.toLowerCase()+'.')},t,'radio');o.setAttribute('aria-checked',t==SORT)});
 if(n=='Search_Filters'){D={...F,must:[...F.must]};const g=all('[data-name="Filter group"]'),b=all('.b').pop(),v=k=>mod.querySelector(`[data-val=${k}]`),pt=(t,on)=>{t.style.background=on?'#FFF3EC':'#fff';t.style.borderColor=on?'#FF5B37':'#7A756E';t.setAttribute('aria-pressed',on)},ty=[...g[0].querySelectorAll('[data-name=Tag]')],mu=[...g[4].querySelectorAll('[data-name=Tag]')],sg=[...g[3].querySelectorAll('.sg span')],mk=['dock','power','cctv','park'];
  const up=()=>{const k=hits(D).length;b.firstElementChild.textContent=k?'Show '+spaces(k):'No match · see options';b.setAttribute('aria-live','polite');v('area').textContent=D.area?(D.cap?D.area.toLocaleString('en-US')+' to '+sz(D.cap):sz(D.area)):D.cap?'Up to '+sz(D.cap):'Any size';v('max').textContent=D.max?money(D.max)+' a month':'Any rent';ty.forEach(t=>pt(t,norm(t.textContent)==(D.type||'Any')));mu.forEach((t,i)=>pt(t,D.must.includes(mk[i])));sg.forEach((x,i)=>{x.classList.toggle('on',i==D.now);x.setAttribute('aria-pressed',i==D.now)})};
  const s1=slider(all('[data-for=area]')[0],5000,250,()=>D.area,x=>{D.area=x;if(D.cap&&x>=D.cap)D.cap=0;up()},x=>x?sz(x):'Any size'),s2=slider(all('[data-for=max]')[0],80000,5000,()=>D.max||80000,x=>{D.max=x>=80000?0:Math.max(5000,x);up()},x=>x>=80000?'Any rent':money(x)+' a month');
  ty.forEach(t=>tap(t,()=>{const x=norm(t.textContent);D.type=x=='Any'?'':x;up()}));mu.forEach((t,i)=>tap(t,()=>{const a=D.must,j=a.indexOf(mk[i]);j<0?a.push(mk[i]):a.splice(j,1);up()}));sg.forEach((x,i)=>tap(x,()=>{D.now=i;up()}));tap(btn('Reset'),()=>{D=F0();s1();s2();up();say('Filters reset.')});tap(b,()=>search(D));up()}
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
 if(/^Enquiry_Form/.test(n)){const c=CAT[keyOf(n)],tg=all('[data-name=Tag]');tg.forEach(t=>tap(t,()=>tg.forEach(x=>{const on=x===t;x.style.background=on?'#FFF3EC':'#fff';x.style.borderColor=on?'#FF5B37':'#7A756E';x.setAttribute('aria-pressed',on)}),norm(t.textContent)));const b=btn('Send enquiry');tap(b,()=>{const a=numOf(val('How much space'));if(!a)return fieldErr('How much space','Enter how much space you need.');if(a>c.v)return fieldErr('How much space','Only '+sz(c.v)+' is free. Enter '+c.v.toLocaleString('en-US')+' or less.');spin(b,ACT['~enq'])})}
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
const full={s:()=>({saved:['A','R','G'],enq:{A:{b:'wait',d:'18 Dec'},G:{b:'booked',d:'16 Dec'},R:{b:'replied',d:'17 Dec'}},vis:{R:{s:'sug',t:'Sat 26 Dec, 11:30 AM'},A:{s:'req',t:'Tue 22 Dec, 10:00 AM'},G:{s:'conf',t:'Wed 23 Dec, 2:00 PM'}},read:[],flash:'',way:'mail'}),
 p:()=>({priya:'pending',pt:'Tue 22 Dec, 10:00 AM',divya:'confirmed',dt:'Mon 21 Dec, 4:00 PM',karthik:'new',avail:1,rate:1,read:[],resumed:0,padi:0,job:'',way:'mail'})};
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
  if((n=='Saved_Spaces'&&!t.saved.length)||(n=='My_Enquiries'&&!Object.keys(t.enq).length)||(n=='My_Visits'&&!Object.keys(t.vis).length))return'Activity_Empty';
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
  if(id=='My_Enquiries')s.querySelectorAll('[data-name="Feed item"]').forEach(c=>{const k=norm(c.querySelector('b').textContent)[0],e=t.enq[k];if(!e)return c.remove();c.querySelector('.bd').outerHTML={wait:badge('warn','Waiting for reply'),booked:badge('ok','Visit booked'),asked:badge('warn','Visit requested'),replied:badge('info','Replied')}[e.b];const l=c.querySelector('.sm');l.textContent=(e.b=='replied'?'':'Sent to ')+CAT[k].b+' · '+e.d});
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
 '~enq':e=>{const n=cur,k=keyOf(n);St.s.enq[k]={b:St.s.enq[k]?.b=='booked'?'booked':'wait',d:'Today'};hist=hist.filter(x=>!/Enquiry_Form/.test(x));show('Enquiry_Success'+KEY[k],'fa')},
 '~req':e=>{const k=keyOf(cur),t=ACT.when;St.s.vis[k]={s:'req',t};if(St.s.enq[k])St.s.enq[k].b='asked';St.s.flash=k;go('My_Visits')},
 '~cancelv':()=>{const k=keyOf(cur);delete St.s.vis[k];if(St.s.enq[k])St.s.enq[k].b='replied';go('My_Visits');say('Visit cancelled. '+WHO[k]+' has been told.')},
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
Account_Main:[['Personal information','!Opens your name, email and phone.'],['Password','!Opens change password.'],['Notification settings','!Opens notification settings.'],['Language','!Opens the language list.'],['Help','!Opens help topics.'],['Terms and privacy','!Opens the terms.'],['Have space to share?','~app'],['Log out','Log_Out']],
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
Partner_Profile_Main:[['Business information','!Opens your business details.'],['Verification','!Opens document upload.'],['Password','!Opens change password.'],['Notification settings','!Opens notification settings.'],['Language','!Opens the language list.'],['Help','!Opens help topics.'],['Terms and privacy','!Opens the terms.'],['Log out','Partner_Log_Out']],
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
  else if(eq('filter'))tap(b,()=>go('Search_Filters'),chips(F).length?'Filters, '+chips(F).length+' applied':'Filters');else if(eq('bell'))tap(b,()=>need('updates',()=>go('Notifications'))||go(A=='s'?'Notifications':'Partner_Notifications'),unread()?'Notifications, '+unread()+' unread':'Notifications');else if(eq('phone'))tap(b,()=>need('contact')||say('This starts a phone call.'),'Call');else if(eq('chat'))tap(b,()=>need('contact')||say('This opens WhatsApp.'),'Message');else if(eq('share'))tap(b,()=>say('This opens the share menu.'),'Share')});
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
 const cal=one('[data-name="Date picker"]')[0];if(cal){let d=/Suggest/.test(n)?23:22,h='10:00 AM';const days=[...cal.querySelectorAll('div')].filter(e=>/^\d+$/.test(norm(e.textContent))&&e.style.borderRadius=='19px'),WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],tl=one('.lb').find(e=>/^Time on/.test(e.textContent)),btn=one('.b').pop();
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
const show=(n,an)=>{clearTimeout(tm);settle();if(an=='up'&&document.activeElement?.dataset.go)opener=nameOf(document.activeElement);const old=V.querySelector('section'),was=req;if(old)scr[A+was]=old.querySelector('.sc')?.scrollTop||0;req=n;if(pend&&!AUTH.test(n))pend=null;cur=pick(n);if(old)old.remove();V.innerHTML=S[A][cur]+'<div id="to" role="status"></div>';const s=V.firstElementChild,ov=sheet(s);s.style.height=s.style.minHeight=HH+'px';if(HH<852&&!ov)s.style.overflowY='auto';pre(s,n);apply(s,n);adapt(s,n);fit(s);shortFit(s);wire(s);if(an=='bw'&&old&&(sheet(old)||old.id=='Search_Filters'))an='dn';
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
A=opts.app;forget();hist=[];pend=null;{const d=restore();if(d&&d.u&&d.st&&typeof d.st=='object'){U[A]=d.u;St[A]={...(d.u=='full'?full:none)[A](),...d.st}}else signIn(A,'guest')}
show(START[A],'fa');
if(opts.debug)window.__spacely={get F(){return F},set F(v){F=v},hits,CAT,go:n=>jump(n,1),S,U,St,say,get cur(){return cur},get req(){return req},get hist(){return[...hist]},get an(){return move.last},back};
return{
 back:()=>{const c=cur,h=hist.length;back();return cur!=c||hist.length!=h},
 setHeight,
 reset:()=>{try{localStorage.removeItem(SKEY)}catch{}app(A)},
 destroy:()=>{clearTimeout(tm);move.id++;removeEventListener('pagehide',persist);V.replaceChildren();O.replaceChildren();if(window.__spacely)delete window.__spacely},
 get current(){return cur}};

}
