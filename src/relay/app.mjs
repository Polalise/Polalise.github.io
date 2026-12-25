import {fields,cases,metrics,profileUrl} from './data.mjs'
export function mount(){
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const range=i=>String(i).padStart(2,'0')
const sheet=$('#sheet'),home=$('#show'),see=$('#see'),content=$('#main-content')
let headline=$('#lead').textContent,scene,selected=0,off=false
const key=c=>fields[c.field][1]
const cards=list=>list.map(c=>'<a class="case" href="#case/'+c.id+'"><small>'+key(c)+'</small><strong>'+c.title+'</strong><span>'+c.summary+'</span><b>↗</b></a>').join('')
const stat=c=>'<a href="#case/'+c.id+'"><strong>'+c.metric+'</strong><span>'+c.condition+'</span><b>상세 보기 ↗</b></a>'
const heading=(n,title,lead)=>'<div class="eyebrow">'+n+'</div><h1 tabindex="-1">'+title+'<em>.</em></h1><p class="deck">'+lead+'</p>'
const icons=['M5 7h14v12H5z M12 7V3 M9 12v2 M15 12v2 M2 11v4 M22 11v4','M4 4h16v14H4z M6 8h12 M11 12l4 9 1-4 4-1z','M4 4h16v6H4z M4 14h16v6H4z M7 7h1 M7 17h1','M3 4h18v16H3z M3 9h18 M9 9v11','M5 5l14 3-6 11z M5 5l8 8 6-5 M13 13v6']
$('#fields').innerHTML=fields.map(([id,name],i)=>'<button data-i="'+(i+1)+'"><small>'+range(i+1)+'</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+name+'<span>↗</span></button>').join('')
const choices=[$('#overview'),...all('#fields button')]
const labels=['KEYCAPS','SESSION MONITOR','WORKFLOW','API SERVER','INTERFACE','QUERY ENGINE']
function fallback(){
 off=true;delete $('#stage').dataset.ready;$('#controls').hidden=true;$('#model').hidden=true
 $('#caption').textContent=range(selected)+' / '+labels[selected]+' · 정적 이미지'
 $('#help').textContent='정적 이미지 · ← → 분야 선택'
 if(document.activeElement===$('#model'))see.focus({preventScroll:true})
 if(document.activeElement===$('#model'))see.focus({preventScroll:true})
}
function syncPalette(el){
 // A cancelled compositor animation can retain the prior inherited palette in an embedded browser.
 if(getComputedStyle(el).getPropertyValue('--ink')!==getComputedStyle(document.body).getPropertyValue('--ink')){
  el.style.isolation=el.style.isolation==='isolate'?'auto':'isolate'
 }
}
function choose(n,focus=false){
 $('.intro').getAnimations().forEach(animation=>animation.cancel())
 selected=n
 const f=fields[n-1],id=f?.[0]||'home',model=f?.[2]||0
 document.body.dataset.field=id
 $('#title').innerHTML=(f?f[1]:'RPA &amp; AI<br>Automation<br>Developer')+'<em>.</em>'
 $('#meta').textContent=f?range(n)+' / '+f[4]:'유병현 · Portfolio'
 $('#lead').textContent=f?f[3]:headline
 const list=cases.filter(c=>c.field===n-1)
 see.href='#case/'+(list[0]?.id||'agent')
 see.innerHTML=(f?list[0].title:'Agent 대표 사례')+' 보기 <span>↗</span>'
 $('#all').href=list.length>1?'#case/'+list[1].id:'#work'
 $('#all').textContent=list.length>1?list[1].title+' →':'전체 작업 →'
 $('#highlights').innerHTML=f?'<h2>'+f[1]+' 사례</h2>'+cards(list):'<h2>검증 결과</h2><div class="metrics">'+metrics.map(stat).join('')+'</div>'
 choices.forEach((el,i)=>el.setAttribute('aria-pressed',n===i))
 $('#poster').src='/media/portfolio/scene-'+model+'.webp'
 $('#poster').alt=labels[n]
 document.title=(f?f[1]:'RPA & AI Automation Developer')+' | 유병현'
 $('#caption').textContent=range(n)+' / '+labels[n]+(off?' · 정적 이미지':'')
 if(!off&&!scene&&$('#start3d').hidden)$('#caption').textContent+=' · 불러오는 중'
 if(!off&&scene)try{scene(model)}catch(e){console.warn(e);fallback()}
 history.replaceState({...history.state,selected:n},'',fieldURL(id))
 motion($('.intro'));if(off||!$('#start3d').hidden)motion($('#poster'))

 if(focus)see.focus({preventScroll:true})
}
choices.forEach((el,i)=>el.onclick=()=>{if(i!==selected)choose(i,true);else see.focus({preventScroll:true});if(see.getBoundingClientRect().top<0)see.scrollIntoView({block:'center'})})
window.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.repeat&&['Enter','Escape'].includes(e.key)){e.preventDefault();return}
 if(home.hidden && e.target.matches("input, select"))return
 if(home.hidden){if(e.key==='Escape')back();return}
 if(e.key==='Enter'&&choices.indexOf(e.target)===selected){e.preventDefault();if(!e.repeat)see.click();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const k=choices.indexOf(document.activeElement)
  e.preventDefault();const n=((k<0?selected:k)+(e.key==='ArrowRight'?1:5))%6
  choose(n);choices[n].focus({preventScroll:true})
 }
})
const demos={
 agent:['세션 관제',['입력 대기','실패'],['세션 A · 사용자 응답 필요','세션 B · 실패 원인 확인'],['진행 범위를 선택하면 작업을 이어갑니다.','검사 단계가 중단됐습니다. 입력을 확인한 뒤 재시도합니다.']],
 avas:['조회 계획 비교',['기존 조회','인덱스 적용'],['전체 행에서 A-03 찾기','색인에서 A-03 찾기'],['A-01 → A-02 → A-03 · 조건이 맞는 행을 확인합니다.','색인 → A-03 · 같은 결과를 반환하는지 대조합니다.']],
 haja:['검수 상태와 노출',['검수 전','검수 완료'],['DB · 검수 대기','DB · 공개 가능'],['목록 API · 조회 결과 없음','목록 API · 검수한 항목 1건 표시']],
 cert:['인증 조회와 출력',['일치','미등록'],['문서 번호 C-01','문서 번호 C-02'],['인증 정보 확인 완료 · 출력 전 미리보기를 확인하세요.','조회 결과가 없습니다. 문서 번호를 다시 선택하세요.']],
 map:['선적 위치 탐색',['출발','경유','도착'],['항구 A','항구 B','항구 C'],['선적 완료 · 출발지 확인','이동 중 · 경유지 확인','도착 완료 · 목적지 확인']],
 search:['자연어를 조회 조건으로',['누수 문의','정보 부족'],['“욕실에 물이 새요”','“이것 좀 찾아주세요”'],['장소 = 욕실 · 유형 = 누수 → 조건에 맞는 항목 1건','검색 조건 없음 → 장소나 증상을 다시 질문합니다.']],
 econ:['질문 분류 비교',['개선 전','개선 후'],['직접 작성한 동일 75문항','직접 작성한 동일 75문항'],['분류 정확도 41.3% · 약 10개 중 4개','분류 정확도 80.0% · 약 10개 중 8개']]
}
function sample(c){
 const m=c.metric?'<strong class="measure">'+c.metric+'</strong><p>'+c.condition+'</p>':''
 if(c.id==='rpa')return '<small>가상 업무 · 합성 데이터 · 실제 운영 사례 아님</small><h2>반납 목록 대조</h2><p>도서 번호가 비었거나 앞서 나온 번호라면 확인 대상으로 분리합니다.</p><label>입력 조건<select id="batch"><option>정상</option><option>중복·누락</option><option>빈 목록</option><option>읽기 실패</option></select></label><div id="rows"></div><button id="apply" class="cta">결과 확인 →</button><p id="result" role="status"></p><button id="review" hidden>예외 검토 완료</button>'
 const [title,tabs]=demos[c.id]
 return m+'<small>'+(c.id==='econ'?'평가 기록 · 재학습 없이 결과 비교':'합성 예시 · 동작 원리')+'</small><h2>'+title+'</h2><div class="switch">'+tabs.map((t,i)=>'<button data-state="'+i+'">'+t+'</button>').join('')+'</div><div id="result" role="status"></div><button class="cta" id="jump"></button>'
}
function activate(c){
 const out=$('#result'),jump=$('#jump')
 const show=html=>{out.innerHTML=html;motion(out)}
 if(c.id!=='rpa'){
  const [title,tabs,inputs,answers]=demos[c.id]
  function change(i,k=0){
   remember({tab:i,step:k})
   all('[data-state]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
   const visual=c.id==='map'?'<svg class="route" viewBox="0 0 300 90" aria-hidden="true"><path d="M20 65L150 22L280 56" fill="none" stroke="currentColor" stroke-dasharray="6 4"/>'+[65,22,56].map((y,j)=>'<circle cx="'+(20+j*130)+'" cy="'+y+'" r="'+(j===i?11:5)+'"/>').join('')+'</svg>':c.id==='econ'?'<meter aria-label="분류 정확도" max="100" value="'+(i?80:41.3)+'"></meter>':''
   show(inputs[i]+visual+(k?'<p>'+(c.id==='agent'?'가상 세션 '+(i?'B':'A')+' / ':'')+answers[i]+'</p>':'')+(k===2?'<p>'+(i?'재시도 완료':'선택한 범위로 재개')+'</p>':''))
   const preview=c.id==='cert'&&!i&&k
   jump.textContent=preview?'문서 미리보기':c.id==='agent'&&k===1?(i?'다시 시도':'범위 확정'):k?'처음부터':({agent:'해당 세션 보기 ↗',avas:'조회 경로 확인',haja:'목록 요청',cert:'조회하기',map:'상태 확인',search:'조건 확인',econ:'평가 결과 확인'})[c.id]
   jump.onclick=()=>preview?openDialog($('#preview')):change(i,k===0?1:k===1&&c.id==='agent'?2:0)
  }
  all('[data-state]').forEach((el,i)=>el.onclick=()=>change(i))
  change(history.state?.tab||0,history.state?.step||0);return
 }
 const batches=[['BK-12','BK-18','BK-21'],['BK-12','BK-12','','BK-21'],[],[]]
 const batch=$('#batch'),apply=$('#apply'),review=$('#review')
 let timer
 function fill(i,done=false,checked=false){
  clearTimeout(timer);remember({batch:i,done,checked});batch.selectedIndex=i
  const data=batches[i],seen=new Set()
  $('#rows').innerHTML=data.map((s,j)=>{const mark=!s?'누락':seen.has(s)?'중복':'정상';if(s)seen.add(s);return '<div>'+range(j+1)+'　'+(s||'-')+(done?'<strong>'+mark+'</strong>':'')+'</div>'}).join('')||(i===3?'목록을 읽지 못했습니다. 정상 목록으로 재시도하세요.':'확인할 행이 없습니다.')
  apply.disabled=i===2;apply.textContent=i===3?'정상 목록으로 재시도':done?'초기화':'결과 확인 →'
  review.hidden=i!==1||!done||checked
  show(done?'입력 '+data.length+'건 = 정상 '+seen.size+'건 + 예외 '+(data.length-seen.size)+'건'+(checked?' · 확인 완료':''):'')
  review.onclick=()=>{fill(i,true,true);apply.focus()}
  apply.onclick=()=>{
   if(done)return fill(i)
   if(apply.getAttribute('aria-busy')==='true')return
   apply.setAttribute('aria-busy','true');show('목록을 대조하고 있습니다…')
   timer=setTimeout(()=>{if(out.isConnected){apply.removeAttribute('aria-busy');fill(i===3?0:i,true)}},300)
  }
 }
 batch.onchange=()=>{apply.removeAttribute('aria-busy');fill(batch.selectedIndex)}
 fill(history.state?.batch||0,history.state?.done,history.state?.checked)
}
function catalogue(){
 const input=$('#query'),list=$('#catalogue'),count=$('#count')
 input.value=history.state?.q||''
 function update(i){
  const q=input.value.trim().toLowerCase()
  remember({q:input.value,filter:i})
  all('[data-filter]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  list.querySelectorAll('.case').forEach((el,j)=>el.hidden=!!((i&&cases[j].field!==i-1)||!el.textContent.toLowerCase().includes(q)))
  const n=list.querySelectorAll('.case:not([hidden])').length
  count.textContent=n?'총 '+n+'건':'조건에 맞는 사례가 없습니다.'
  motion(list)
 }
 all('[data-filter]').forEach((el,i)=>el.onclick=()=>update(i))
 input.oninput=()=>update(history.state?.filter||0)
 $('#clear').onclick=()=>{input.value='';update(0);input.focus()}
 update(history.state?.filter||0)
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function motion(el,exit=false){
 el.getAnimations().forEach(a=>a.cancel())
 syncPalette(el)
 if(reduced.matches)return
 const transition=el.animate([{opacity:el.tagName==='DIALOG'?.88:.68,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:exit?125:310,direction:exit?'reverse':'normal',easing:'cubic-bezier(.22,.7,.2,1)'})
 transition.addEventListener('finish',()=>{if(el.isConnected)syncPalette(el)},{once:true})
 return transition
}
const remember=data=>history.replaceState({...history.state,...data},'')
function openDialog(d){d.showModal();motion(d)}
function closeDialog(d){
 const a=motion(d,true)
 if(a)a.onfinish=()=>d.close()
 else d.close()
}

function detail(c){
 const link=c.url==='#example'?'<a href="#example" id="localSource">'+c.source+' ↓</a>':'<a href="'+c.url+'" target="_blank" rel="noopener">'+c.source+' ↗ (새 창)</a>'
 sheet.innerHTML='<button data-back>← 돌아가기</button>'+heading(key(c)+' / '+c.tag,c.title,c.summary)+'<div class="shortcuts"><button id="try">시연하기 ↓</button><button id="proof">검증 근거 ↓</button></div><div class="detail"><article>'+[c.problem,c.role,c.reason,c.result,link+(c.limit?'<p>'+c.limit+'</p>':'')].map((t,i)=>'<section><h2>'+range(i+1)+'　'+['문제','본인 기여','선택 이유','검증 결과','근거 링크'][i]+'</h2><div>'+t+'</div></section>').join('')+'</article><aside tabindex="-1" id="example">'+sample(c)+'</aside></div><div class="archives"><a href="#work">전체 사례 보기</a><a href="#case/'+cases[(cases.indexOf(c)+1)%cases.length].id+'">다음 사례 · '+cases[(cases.indexOf(c)+1)%cases.length].title+' →</a></div>'
 activate(c)
 const go=node=>{node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'start'});motion(node)}
 $('#try').onclick=()=>go($('#example'))
 $('#proof').onclick=()=>go($('.detail article section:last-child'))
 if($('#localSource'))$('#localSource').onclick=e=>{e.preventDefault();$('#example').focus()}
}
function page(id){
 const intro='<button data-back>← 돌아가기</button>'
 if(id==='work')sheet.innerHTML=intro+heading('01 / Work','Work','개발 세션 관제와 업무 자동화부터 웹과 AI까지, 직접 판단한 내용과 검증 방법을 모았습니다.')+'<h2>대표 사례</h2>'+cards([cases[0],cases[1],cases[4]])+'<h2>전체 사례</h2><div id="filters" class="switch">'+['전체',...fields.map(f=>f[1])].map((t,i)=>'<button data-filter="'+i+'">'+t+'</button>').join('')+'</div><div class="search"><input id="query" type="search" aria-label="사례 검색" placeholder="제목 또는 설명 검색"><button id="clear">초기화</button><small role="status" id="count"></small></div><div id="catalogue">'+cards(cases)+'</div><a class="next" href="/projects/">프로젝트 기록 전체 보기 →</a>'
 else if(id==='about')sheet.innerHTML=intro+heading('02 / About','유병현','업무를 먼저 분석하고, 사람이 판단할 지점과 자동화할 단계를 나눕니다.')+'<h2>경력과 프로젝트</h2><p class="career">웹 개발 실무에서 인증 조회와 문서 출력, 선적 지도와 SQL 조회를 맡았습니다. 팀 프로젝트 HajaCheck에서는 DB 설계와 API, 자연어 검색을 연결했습니다. 경제 질의응답 프로젝트에서는 직접 만든 문항으로 질문 분류를 평가했습니다.</p>'+cards([cases[4],cases[2],cases[3],cases[7]])+'<h2>How I Work</h2><ol class="how">'+['업무 분석','요구사항','설계','구현','검증','완료 판단'].map((s,i)=>'<li><small>'+range(i+1)+'</small>'+s+'<p>'+['반복과 예외를 구분합니다.','필요한 입력과 결과를 정합니다.','사람이 판단할 단계를 남깁니다.','단계별 처리를 연결합니다.','정상과 예외를 대조합니다.','처음 정한 조건을 확인합니다.'][i]+'</p></li>').join('')+'</ol><a class="next" href="#contact">Contact →</a>'
 else if(id==='contact')sheet.innerHTML=intro+heading('03 / Contact','Contact','공개 프로젝트의 코드와 기록은 GitHub에서 확인할 수 있습니다.')+'<a class="cta" href="'+profileUrl+'" target="_blank" rel="noopener">GitHub · Polalise ↗ (새 창)</a><h2>대표 저장소</h2>'+[cases[0],cases[3],cases[7]].map(c=>'<a class="repo" href="'+c.url+'" target="_blank" rel="noopener">'+c.source+' ↗ (새 창)</a>').join('')
 else sheet.innerHTML=heading('404 / Not found','404','찾는 사례가 없습니다.')+'<a class="cta" href="#home">홈으로 →</a>'
}
const fieldURL=id=>id==='home'?'/':'#'+id
function back(){if(history.state?.inside)history.back();else{history.replaceState({},'','/');render()}}
function render(){
 for(const node of [sheet,$('.intro')])node.getAnimations().forEach(a=>a.cancel())
 const id=location.hash==='#main-content'?(history.state?.route||'home'):location.hash.slice(1)||'home',c=cases.find(c=>'case/'+c.id===id)
 const n=fields.findIndex(f=>f[0]===id)+1
 const isHome=id==='home'||n>0
 document.body.dataset.field='home';home.hidden=!isHome;sheet.hidden=isHome
 all('nav a').forEach(a=>{if(a.hash==='#'+(isHome?'home':c?'work':id))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 if(c)document.body.dataset.field=fields[c.field][0]
 remember({route:id})
 if(isHome){sheet.innerHTML='';choose(n)}
 else if(c)detail(c)
 else page(id)
 if(!isHome)motion(sheet)
 if($('[data-back]'))$('[data-back]').onclick=back
 document.title=(isHome?(n?fields[n-1][1]:'RPA & AI Automation Developer'):sheet.querySelector('h1').innerText)+' | 유병현'

 if(id==='work')catalogue()
 const saved=history.state
 const target=saved?.menu?$('#menu'):saved?.index!=null?all('main a,main button,nav a,footer a,.brand')[saved.index]:null
 ;(target||sheet.querySelector('h1')||content).focus({preventScroll:true})
 window.scrollTo(0,saved?.top||0)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(a?.classList.contains('skip')){e.preventDefault();content.focus();return}
 if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 if(a.getClientRects().length===0)return
 if(a.hash==='#'+(location.hash.slice(1)||'home')){if($('#directory').open)$('#directory').close();content.focus();window.scrollTo(0,0);return}
 const menu=!!a.closest('dialog');if(menu)$('#directory').close()
 const index=all('main a,main button,nav a,footer a,.brand').indexOf(a)
 history.replaceState({...history.state,menu,index:index<0?null:index,top:scrollY},'')
 history.pushState({inside:true},'',a.hash)
 render()
})
history.scrollRestoration='manual';window.onpopstate=()=>{for(const d of all('dialog[open]'))d.close();render()}
$('#menu').onclick=()=>openDialog($('#directory'))
$('#links').innerHTML=[['home','Home'],...fields,['work','Work'],['about','About'],['contact','Contact']].map(([id,label],i)=>'<a href="#'+id+'"><small>'+range(i+1)+'</small>'+label+'</a>').join('')
$('#printDoc').onclick=()=>window.print()
for(const d of all('dialog')){
 d.oncancel=e=>{e.preventDefault();closeDialog(d)}
 const close=d.querySelector('[data-close]')
 if(close)close.onclick=()=>closeDialog(d)
}
try{if(document.documentElement.dataset.theme==='dark'){document.body.setAttribute('data-dark','');$('#theme').setAttribute('aria-pressed','true')}}catch{}
$('#theme').onclick=()=>{const dark=document.body.toggleAttribute('data-dark');syncPalette(home.hidden?sheet:$('.intro'));$('#theme').setAttribute('aria-pressed',dark);document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('portfolio-theme',dark?'dark':'light')}catch{}}
render()
const launch=$('#start3d')
let started=false
function start3d(){
 if(started)return
 started=true
 launch.hidden=true
 $('#controls').hidden=false
 $('#caption').textContent=range(selected)+' / '+labels[selected]+' · 불러오는 중'
 if(!window.WebGL2RenderingContext||!$('#model').getContext('webgl2',{alpha:true,antialias:true}))fallback()
else import('./models.mjs').then(m=>{scene=m.stage($('#model'),fallback);scene(fields[selected-1]?.[2]||0);if(!off)$('#caption').textContent=range(selected)+' / '+labels[selected]}).catch(e=>{console.warn(e);fallback()})

}
if(matchMedia('(pointer:coarse)').matches&&!reduced.matches){
 $('#controls').hidden=true
 launch.hidden=false
 $('#caption').textContent=range(selected)+' / '+labels[selected]
 $('#help').textContent='분야 선택 후 사례 보기'
 motion($('#poster'))
 launch.onclick=()=>{start3d();if(!off){$('#model').focus({preventScroll:true});$('#help').textContent='드래그로 회전 · 분야 선택'}}
 $('#model').onclick=()=>{if(!started)launch.click()}
 $('#model').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();launch.click()}}
}else start3d()

}
