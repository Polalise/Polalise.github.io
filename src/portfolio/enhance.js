// Each route is a real document. Let the browser own history, modifier clicks and reloads.
function anchor(button,href){
 const a=document.createElement('a')
 for(const attr of button.attributes)if(attr.name!=='aria-pressed')a.setAttribute(attr.name,attr.value)
 if(button.getAttribute('aria-pressed')==='true')a.setAttribute('aria-current','page')
 a.href=href;a.classList.add('navAction');a.innerHTML=button.innerHTML
 button.replaceWith(a)
}
for(const tab of shadow.querySelectorAll('[data-tab]'))anchor(tab,pathFor(route(+tab.dataset.tab,detail)))
anchor($('#home'),'/')
anchor($('#overview'),'/cases/')
anchor($('#see'),pathFor(route(current||5,true)))
anchor($('#return'),pathFor(route(current,false)))
anchor($('#contact'),'https://github.com/Polalise')
function resolveLinks(){
 for(const item of shadow.querySelectorAll('button[data-open]'))anchor(item,pathFor(route(+item.dataset.open,true)))
 for(const a of shadow.querySelectorAll('a[href^="#"]')){
  a.href=pathFor(a.hash);a.onclick=null
 }
 for(const a of shadow.querySelectorAll('a[target="_blank"]:not([aria-label])'))a.setAttribute('aria-label',a.textContent+' (새 창)')
 for(const a of shadow.querySelectorAll('a[href]')){
  if(a.pathname===location.pathname&&a.origin===location.origin&&!a.dataset.same){
   a.dataset.same='1';a.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();if(modal.open)modal.close()}})
  }
 }
}
resolveLinks()
new MutationObserver(resolveLinks).observe(root,{childList:true,subtree:true})
// Keep the static reading path available without repeating the full introduction.
const notes=host.parentElement.querySelector('.static-notes')
if(notes){
 const summary=document.createElement('summary'),details=document.createElement('details')
 summary.textContent='사례 설명과 관련 링크'
 notes.replaceWith(details);details.append(summary,notes)
}
const nav=host.parentElement.querySelector('nav')
new MutationObserver(()=>{if(nav)nav.inert=modal.open}).observe(modal,{attributes:true,attributeFilter:['open']})
for(const heading of shadow.querySelectorAll('#chapContent h2,#subject'))heading.setAttribute('aria-level','3')
host.dataset.ready='yes'
const remember=()=>{
 const active=shadow.activeElement
 const selector=active?.id?'#'+active.id:active?.dataset.open?'[data-open="'+active.dataset.open+'"]':active?.closest('#peek')?'#peek a':active?.dataset.tab?'[data-tab="'+active.dataset.tab+'"]':null
 history.replaceState({...history.state,portfolio:{selector,y:scrollY,dialog:modal.open?$('#dialogTitle').textContent:'',row:$('#indexRows [aria-pressed=true]')?.dataset.row,filter:$('#chapContent>.switches [aria-pressed=true]')?.dataset.step}},'')
}
window.addEventListener('pagehide',remember)
if(history.state?.portfolio){
 const {selector,y,dialog,row,filter}=history.state.portfolio
 if(filter!=null)$('#chapContent>.switches [data-step="'+filter+'"]')?.click()
 if(row!=null)$('#indexRows [data-row="'+row+'"]')?.focus({preventScroll:true})
 if(dialog==='Work'||dialog==='유병현')show(dialog==='Work'?'work':'about')
 resolveLinks()
 if(selector)$(selector)?.focus({preventScroll:true})
 requestAnimationFrame(()=>scrollTo(0,y))
}
window.addEventListener('keydown',e=>{
 if(e.target!==document.body||e.altKey||e.metaKey||e.ctrlKey||modal.open)return
 if(e.key==='Escape'&&(journalMode||detail)){leaveJournal();return}
 if(journalMode)return
 const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(step||/^[0-5]$/.test(e.key)){
  e.preventDefault()
  const id=step?seq[(seq.indexOf(current)+step+6)%6]:seq[+e.key]
  navigate(id,detail)
 }
})
modal.addEventListener('keydown',e=>{
 if(e.key!=='Tab')return
 const controls=[...modal.querySelectorAll('button,a[href],summary,input,select')].filter(el=>el.getClientRects().length)
 const first=controls[0],last=controls.at(-1)
 if((e.shiftKey&&e.target===first)||(!e.shiftKey&&e.target===last)){e.preventDefault();(e.shiftKey?last:first).focus()}
})
for(const el of shadow.querySelectorAll('svg'))el.setAttribute('aria-hidden','true')

window.addEventListener('beforeprint',()=>{if(!$('#paper').hidden||journalMode==='#resume')host.dataset.print='yes'})
window.addEventListener('afterprint',()=>delete host.dataset.print)
