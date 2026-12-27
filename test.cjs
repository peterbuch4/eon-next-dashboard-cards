const fs=require('fs'),assert=require('assert')
global.window=global
global.HTMLElement=class{attachShadow(){return this.shadowRoot={querySelector(){return null}}}}
global.customElements=new Map()
customElements.define=customElements.set
for(const [id,type] of [['a','account'],['r','rewards']])global[id]={setConfig(c){const el=new(customElements.get('eon-next-'+type))();global[id]=el;el.setConfig(c)}}
global.document={querySelector:()=>({firstChild:{}})}
eval(fs.readFileSync('preview.html','utf8').split('<script>')[1].split('</script>')[0])
assert(a.shadowRoot.innerHTML.includes('£386.42'))
assert(r.shadowRoot.innerHTML.includes('£3.00'))
week();assert(r.shadowRoot.innerHTML.includes('£4.00'))
account();assert(a.shadowRoot.innerHTML.includes('In debit'))
customElements.clear()
require('./eon-next-dashboard-cards.js')
const RealDate=Date
global.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['2026-12-26T11:00Z']))}}
const card=new(customElements.get('eon-next-rewards'))()
for(const [n,value] of [0,0,2,3,4].entries()){
card.setConfig({charge_dates:[21,22,23,26].slice(0,n).map(d=>'2026-12-'+d)})
assert(card.shadowRoot.innerHTML.includes('£'+value+'.00'))
}
console.log('passed')
assert(card.shadowRoot.innerHTML.includes('This month'))
const acc=new(customElements.get('eon-next-account'))()
for(const values of [[290.15,342.6,392.45,430,415,386.42],[0],[-54,-54],[-25,10],[2.01,2.03],Array.from({length:12},(_,i)=>i*10)]){
 acc.setConfig({history:values.map(balance=>({month:'Jan',balance}))})
 const html=acc.shadowRoot.innerHTML
 assert(!/NaN|Infinity/.test(html))
 assert(html.includes('>£'))
 if(values.length>1)assert(html.includes('<polygon'))
}
const Account=customElements.get('eon-next-account')
const id='sensor.e_on_current_account_balance'
const data={state:'50',attributes:{unit_of_measurement:'GBP'}}
const states={[id]:data,'sensor.e_on_latest_statement_closing_balance':data,'sensor.octopus_account_balance':data,'sensor.eon_balance_pence':{attributes:{unit_of_measurement:'p'}}}
assert.equal(Account.getStubConfig({states}).balance_entity,id)
assert(!Account.getStubConfig({states:{...states,'sensor.eon_next_account_2_balance':data}}).balance_entity)
global.CustomEvent=class{constructor(type,options){this.detail=options.detail}}
for(const key of ['account','rewards']){
 const el=new(customElements.get('eon-next-'+key+'-editor'))()
 const cfg={type:'custom:eon-next-'+key,history:[{month:'Jul',balance:40}],other:'retained'}
 el.setConfig(cfg);el.hass={states}
 el.dispatchEvent=e=>assert.equal(e.detail.config.other,'retained')
 const root=el.shadowRoot
 if(key==='account'){
  assert(root.innerHTML.includes('Use '+id))
  root.onclick({target:{dataset:{use:'balance_entity',id}}})
  assert.equal(el.c.balance_entity,id)
  root.onclick({target:{dataset:{add:'history'}}})
  assert.equal(el.c.history.length,2)
  assert.equal(cfg.history.length,1)
 }else{
  root.onchange({target:{dataset:{key:'charge_dates'},value:'2026-12-21, 2026-12-23',closest:()=>null}})
  assert.equal(el.c.charge_dates.length,2)
 }
}
console.log('editor and matching passed')
