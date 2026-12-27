/* E.ON Next community cards 0.2.0 */
(()=>{
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number=x=>x==null||!String(x).trim()||!Number.isFinite(+x)?null:+x
const gbp=x=>x==null?'—':x.toLocaleString('en-GB',{style:'currency',currency:'GBP'})
const day=86400000
const iso=t=>new Date(t).toISOString().slice(0,10)
const date=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})
const style=`
:host{display:block;container-type:inline-size}
ha-card{display:block;background:#101122;color:#ffffff;font:500 clamp(12px,3.5cqw,15px)/1.45 system-ui;padding:4.4%;border-radius:22px;border:1px solid #38394f;box-shadow:none}
header,section,footer,summary{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
header{justify-content:flex-start;font-size:1.43em;font-weight:750;letter-spacing:-.035em;margin-bottom:16px}
i{background:#ff4822;border-radius:12px;width:2em;height:2em;display:grid;place-items:center;color:white;font-style:normal}
svg{width:100%;display:block}i svg{width:65%}
article{padding:14px;border-radius:15px;background:#1b1c30;border:1px solid #ffffff1a;margin-bottom:12px}
.hero{background:linear-gradient(110deg,#29203d,#201b32)}
strong{font-size:2.42em;letter-spacing:-.04em;color:#99ffcf}strong.minus{color:#ffad9c}
em{font-style:normal;background:#ffffff21;padding:4px 10px;border-radius:24px;font-size:.86em}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
b{display:block;font-size:1.45em;margin-top:4px;overflow-wrap:anywhere}
small{font-size:.9em;color:#d1d5e5}
summary,select{cursor:pointer;font-weight:650}
select{background:#1b1c30;color:white;padding:5px;border:1px solid #555970;border-radius:7px;font-size:.92em}
summary:after{content:'＋';color:#ff886e}details[open] summary:after{content:'−'}
footer,details section{padding:10px 0;border-top:1px solid #ffffff25}
.days{display:flex;justify-content:space-between;margin:20px 0;text-align:center}
.days span:before{content:'–';display:grid;place-items:center;border-radius:50%;border:1px solid #73778e;width:1.94em;height:1.94em;margin:0 auto 5px}
.days .on:before{content:'✓';background:#99ffcf;color:#36164a;font-weight:bold}
p{margin:10px 0 0;border-left:3px solid #ff4822;padding-left:10px}
details{padding-top:8px}summary{padding-bottom:8px}
`
function graph(rows){
 if(!rows.length)return '<p>Add monthly balances to show the trend.</p>'
 const vals=rows.map(r=>r[1]), lo=Math.min(...vals), hi=Math.max(...vals)
 const raw=Math.max(.01,(hi-lo)/3),base=10**Math.floor(Math.log10(raw))
 const step=[1,2,2.5,5,10].map(k=>k*base).find(k=>k>=raw && k>=.01-1e-10 && Math.abs(k*100-Math.round(k*100))<1e-6)||base*10
 const bottom=lo===hi?lo-1:Math.floor(lo/step)*step
 const tick=lo===hi?1:step
 const count=lo===hi?2:Math.max(1,Math.ceil((hi-bottom)/tick-1e-9))
 const labels=Array.from({length:count+1},(_,j)=>{
  const n=Math.round((bottom+j*tick)*100)/100
  return Number.isInteger(n)?'£'+n.toLocaleString('en-GB'):gbp(n)
 })
 const left=Math.max(48,Math.max(...labels.map(s=>s.length))*6.5+15)
 const yAt=v=>99-82*(v-bottom)/(tick*count)
 const pts=vals.map((v,i)=>[rows.length===1?(left+303)/2:left+i*(303-left)/(rows.length-1),yAt(v)])
 const grid=labels.map((s,j)=>{
  const y=99-82*j/count
  return `<path d="M${left} ${y}H309" stroke="#ffffff25"/><text x="${left-10}" y="${y+4}" text-anchor="end" fill="#d1d5e5" font-size="11">${s}</text>`
 }).join('')
 const area=pts.length>1?`<polygon points="${pts[0][0]},99 ${pts.join(' ')} 303,99" fill="url(#mintArea)"/>`:''
 return `<svg viewBox="0 0 324 132" role="img" aria-label="Monthly account balances in pounds"><defs><linearGradient id="mintArea" x2="0%" y2="100%"><stop stop-color="#99ffcf" stop-opacity=".23"/><stop offset="100%" stop-color="#99ffcf" stop-opacity=".02"/></linearGradient></defs>${grid}${area}<polyline fill="none" stroke="#99ffcf" stroke-width="3" points="${pts.join(' ')}"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#99ffcf"><title>${esc(rows[i][0])} · ${gbp(vals[i])}</title></circle>${rows.length<=6||i%2? `<text x="${x}" y="123" text-anchor="middle" fill="white" font-size="12">${esc(rows[i][0].slice(0,3))}</text>`:''}`).join('')}</svg>`
}
function candidates(h,kind){
 return Object.entries(h?.states||{}).filter(([id,s])=>{
  const a=s.attributes||{}, label=(id+' '+(a.friendly_name||'')).toLowerCase().replace(/[._-]+/g,' ')
  if(!id.startsWith('sensor.')||!['GBP','£'].includes(a.unit_of_measurement))return false
  if(!/\be ?on\b/.test(label)&&!['eon_next','eon_next_fork'].includes(h?.entities?.[id]?.platform))return false
  return kind==='balance'?/\bbalance\b/.test(label)&&!/(opening|closing|statement|previous|starting|ending|forecast|projected)/.test(label):/latest direct debit amount/.test(label)
 }).map(([id])=>id)
}
function editorFor(rewards){
 return class extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'})}
 set hass(h){const first=!this.h;this.h=h;if(first)this.draw()}
 setConfig(c){if(JSON.stringify(c)===JSON.stringify(this.c))return;this.c={...c};this.draw()}
 save(k,v,redraw=false){
  const config={...this.c}
  if(v===''||v==null)delete config[k];else config[k]=v
  this.c=config
  if(redraw)this.draw()
  this.dispatchEvent(new CustomEvent('config-changed',{detail:{config},bubbles:true,composed:true}))
 }
 draw(){
  const c=this.c;if(!c)return
  const root=this.shadowRoot
  const field=(k,label,t='text',v=c[k])=>`<label>${label}<input data-key="${k}" type="${t}" ${t==='number'?'step="0.01"':''} value="${esc(v??'')}" ${k.endsWith('_entity')?'list="entities"':''}></label>`
  const choices=(k,label)=>{
   const ids=candidates(this.h,k)
   return field(k+'_entity',label)+ids.map(id=>`<button data-use="${k}_entity" data-id="${esc(id)}">Use ${esc(id)}</button>`).join('')
  }
  const rows=(k,title,cols)=>`<h4>${title}</h4>${(c[k]||[]).map((row,i)=>`<div data-row="${i}" data-list="${k}">${cols.map(([key,label,t])=>field(key,label,t,row[key]??'')).join('')}<button data-del="${i}" data-list="${k}" aria-label="Remove row ${i+1}">×</button></div>`).join('')}<button data-add="${k}">+ Add entry</button>`
  root.innerHTML=`<style>:host{display:block;padding:8px}label{display:block;margin:10px 0;font-size:13px;flex:1;min-width:0}input,button{display:block;font:inherit;color:inherit;background:var(--card-background-color,transparent);padding:9px;border:1px solid #888;border-radius:8px;box-sizing:border-box}input{width:100%;margin-top:4px}button{cursor:pointer;margin:5px 0;overflow-wrap:anywhere;max-width:100%}div{display:flex;align-items:center;gap:5px}h4{margin-bottom:4px}</style>
  <p>Entity values override manual entries. Clear the entity field to return to manual data.</p>
  ${rewards?
  field('charge_dates_entity','Qualifying dates helper')+
  field('charge_dates','Qualifying start dates (YYYY-MM-DD, comma separated)','text',Array.isArray(c.charge_dates)?c.charge_dates.join(', '):c.charge_dates)+
  rows('reward_history','Confirmed rewards',[['week','Monday','date'],['amount','Amount (£)','number']]):
  choices('balance','Balance entity (£, positive credit)')+field('balance','Manual balance (£)','number')+
  choices('monthly_dd','Monthly Direct Debit entity (£)')+
  '<small>Only use the last debit if it matches your recurring payment.</small>'+
  field('monthly_dd','Manual Direct Debit (£)','number')+field('next_payment_entity','Next payment date entity')+field('next_payment','Manual next payment date')+
  rows('history','Monthly balances · oldest first',[['month','Month'],['balance','Balance (£)','number']])+
  rows('transactions','Transactions · newest first',[['date','Date'],['description','Description'],['amount','Amount (£)','number']])}
  <datalist id="entities">${Object.keys(this.h?.states||{}).filter(id=>/^(sensor|input_number|input_text|input_datetime)\./.test(id)).map(id=>`<option value="${esc(id)}"></option>`).join('')}</datalist>`
  root.onchange=e=>{
   const el=e.target,k=el.dataset.key,box=el.closest('[data-row]')
   if(!k)return
   let v=el.type==='number'?number(el.value):el.value.trim()
   if(k==='charge_dates')v=v.split(',').map(x=>x.trim()).filter(Boolean)
   if(box){const {list,row}=box.dataset;this.save(list,this.c[list].map((r,i)=>i===+row?{...r,[k]:v}:r))}
   else this.save(k,v)
  }
  root.onclick=e=>{
   const d=e.target.dataset
   if(d.use)this.save(d.use,d.id,true)
   if(d.add)this.save(d.add,[...(this.c[d.add]||[]),{}],true)
   if(d.del!=null)this.save(d.list,this.c[d.list].filter((_,i)=>i!==+d.del),true)
  }
 }
 }
}
for(const rewards of [false,true]){
 const type=rewards?'eon-next-rewards':'eon-next-account',name='E.ON Next '+(rewards?'Rewards':'Account')
 if(customElements.get(type))continue
 const editor=type+'-editor'
 if(!customElements.get(editor))customElements.define(editor,editorFor(rewards))
 customElements.define(type,class extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this.period=6}
 static getConfigElement(){return document.createElement(editor)}
 static getStubConfig(h){
  if(rewards)return {reward_history:[]}
  const ids=candidates(h,'balance')
  return ids.length===1?{balance_entity:ids[0],history:[]}:{history:[]}
 }
 getCardSize(){return 9}
 setConfig(c){this.c=c;this.last=null;this.render()}
 set hass(h){this.h=h;this.render()}
 render(){
 const c=this.c;if(!c)return
 const read=k=>{
  const id=c[k+'_entity']
  if(!id)return c[k]
  const state=this.h?.states?.[id]?.state
  return ['unknown','unavailable'].includes(state)?null:state
 }
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date())
 const key=JSON.stringify([today,...Object.keys(c).filter(k=>k.endsWith('_entity')).map(k=>read(k.slice(0,-7)))])
 if(key===this.last)return
 this.last=key
 const root=this.shadowRoot,opened=root.querySelector('details')?.open
 const tile=(label,value)=>`<article><small>${label}</small><b>${gbp(value)}</b></article>`
 const hero=(label,v,tag)=>`<article class="hero">${label}<section><strong class="${v<0?'minus':''}">${gbp(v)}</strong><em>${tag}</em></section></article>`
 const list=(label,rows)=>`<details ${opened?'open':''}><summary>${label}</summary>${rows.length?rows.map(([l,v])=>`<section>${esc(l)}<span>${gbp(v)}</span></section>`).join(''):'No entries yet'}</details>`
 let content
 if(!rewards){
 const balance=number(read('balance')),dd=number(read('monthly_dd')),next=read('next_payment')
 const rows=(c.history||[]).map(r=>[String(r.month||''),number(r.balance)]).filter(r=>r[1]!=null)
 content=hero('Account balance',balance,balance==null?'No data':balance<0?'In debit':balance?'In credit':'Settled')+
 `<div class="grid">${tile('Monthly Direct Debit',dd)}${tile('Annual projection',dd==null?null:dd*12)}</div>
 <article><section>Balance history<select aria-label="History period">${[3,6,12].map(n=>`<option value="${n}" ${n===this.period?'selected':''}>${n} months</option>`).join('')}</select></section><div id="chart">${graph(rows.slice(-this.period))}</div></article>
 <footer>Next payment<span>${esc(next||'—')} · ${gbp(dd)}</span></footer>`+
 list('Transactions',(c.transactions||[]).map(r=>[(r.date||'')+' · '+(r.description||''),number(r.amount)]))
 this.chartRows=rows
 }else{
 const now=Date.parse(today), monday=now-((new Date(now).getUTCDay()+6)%7)*day
 const dates=read('charge_dates'),valid=Array.isArray(dates)||typeof dates==='string'&&/^\d{4}-\d\d-\d\d(,\s*\d{4}-\d\d-\d\d)*$/.test(dates)
 const set=new Set(Array.isArray(dates)?dates:String(dates).split(/,\s*/))
 const hits=Array.from({length:7},(_,i)=>monday+i*day<=now&&set.has(iso(monday+i*day)))
 const n=hits.filter(Boolean).length,weekend=hits[5]||hits[6]
 const amount=!valid?null:n<2?0:n===2?2:weekend?4:3
 const history=(c.reward_history||[]).filter(r=>number(r.amount)!=null&&/^\d{4}-\d\d-\d\d$/.test(r.week)).sort((a,b)=>b.week.localeCompare(a.week))
 const month=history.filter(r=>r.week.startsWith(today.slice(0,7)))
 content=hero('Estimated weekly reward',amount,'Smart charging')+
 `<div class="grid">${tile('Last week',number(history.find(r=>r.week===iso(monday-7*day))?.amount))}${tile('This month',month.length?month.reduce((s,r)=>s+Number(r.amount),0):null)}</div>
 <article><section>Qualifying charge days<small>${date(monday)} – ${date(monday+6*day)}</small></section>
 <div class="days">${'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map((d,i)=>`<span class="${hits[i]?'on':''}">${d}</span>`).join('')}</div>
 <p>${!valid?'Add qualifying charge dates.':amount===4?'Top weekly tier reached.':amount===3?'A qualifying weekend charge takes you to £4.':amount===2?'A third qualifying day earns £3, or £4 including a weekend day.':'Two qualifying days earn £2.'}</p></article>`+
 list('Reward history',history.map(r=>['Week of '+r.week,+r.amount]).concat(history.length?[['Total recorded',history.reduce((s,r)=>s+Number(r.amount),0)]]:[]))
 }
 root.innerHTML=`<style>${style}</style><ha-card><header><i><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"><path d="${rewards?'M13 2 4 14h7l-1 8 10-13h-8z':'M3 7h18v13H3V7l14-4v4M21 11h-6v5h6'}"/></svg></i>${name}</header>${content}</ha-card>`
 const select=root.querySelector('select')
 if(select)select.onchange=()=>{this.period=+select.value;root.querySelector('#chart').innerHTML=graph(this.chartRows.slice(-this.period))}
 }
 })
 ;(window.customCards??=[]).push({type,name,description:rewards?'Next Drive Pledge Connected weekly estimates':'Balance, payments and history'})
}
})()
