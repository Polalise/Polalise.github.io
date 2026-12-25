import html from '../edition.html?raw'
import styles from './edition.css?raw'
import POSTERS from './posters.json'
const host=document.querySelector('portfolio-view')
const shadow=host.attachShadow({mode:'open'})
shadow.innerHTML='<style>'+styles+'</style><div class="surface">'+html+'</div>'
const $=s=>shadow.querySelector(s),icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
import folio from './content.json'
const data=folio.data,seq=[0,5,1,2,3,4]
const tabs=['rpa','front','back','query','agent'],reduce=matchMedia('(prefers-reduced-motion: reduce)'),root=$('.surface'),modal=$('#modal')
let current=0,paused=reduce.matches,changeVisual,resetVisual
$('#tabs').innerHTML=tabs.map((v,i)=>'<button aria-label="'+data[i+1][0]+'" data-tab="'+(i+1)+'"><span class="num">0'+(i+1)+'</span><span class="tabLabel">'+icon(v)+data[i+1][0]+'</span><span class="jump">'+icon('up')+'</span></button>').join('')
seq.slice(1).forEach((id,k)=>{const el=$('[data-tab="'+id+'"]');el.querySelector('.num').textContent='0'+(k+1);$('#tabs').append(el)})
let detail=false, respondVisual
const route=(i,inside)=>'#'+data[i][0].toLowerCase()+(inside?'/'+folio.entries[i][5]:'')
const chapters={},pages={},journal=$('#journal')
let journalMode=''
const linkTo=(id,label=data[id][0])=>'<a href="'+route(id,true)+(chapters[id]?'/deep':'')+'">'+label+' ↗</a>'
const buttons=items=>items.map((s,n)=>'<button data-step="'+n+'">'+s+'</button>').join('')
function interactive(box,labels,draw){
 box.innerHTML='<div class="switches">'+buttons(labels)+'</div><div class="answer" role="status"></div>'
 const group=box.querySelector('.switches'),answer=box.querySelector('.answer')
 function update(n){[...group.children].forEach((el,i)=>el.setAttribute('aria-pressed',i===n));answer.innerHTML=draw(n)}
 group.onclick=e=>{if(e.target.matches('button'))update(+e.target.dataset.step)}
 update(0)
}
chapters[3]={
 title:'검수 전 하자는 어디까지 보여야 할까',lead:'같은 하자를 두고 DB와 서버, 화면이 서로 다른 상태를 읽었습니다. 검수 전 항목이 목록에 노출되고, 상태를 줄이자 과거 이력이 깨졌습니다.',
 decision:'8인 팀에서 DB 기초 설계와 하자 관리·통계, DB와 API 계약을 맡았습니다. 조치대기를 검수확정에 합치고 기존 요청과 이력을 읽을 수 있도록 변경을 7개 PR로 나눴습니다.',
 map:'계층별 변경 순서',steps:{'PostgreSQL':'Flyway로 이전 상태 행을 먼저 바꾼 뒤 허용하는 상태를 4개로 줄였습니다.','Spring Boot':'DB와 API가 같은 상태를 해석하도록 응답 필드와 테스트를 맞췄습니다.','AI 서버':'상태 정의를 맞췄습니다. 자연어 검색은 모델이 의도를 추출하고 서버가 날짜와 수치 조건을 정규화합니다.','React':'목록과 통계에는 현재 상태를 쓰고 과거 활동에는 이전 상태명을 읽는 호환 처리를 적용했습니다.'},
 mount(box){let n=-1
 box.innerHTML='<div class="switches">'+buttons(['하자 등록','검수 확정','조치 시작','조치 완료','초기화'])+'</div><div class="answer" role="status"></div>'
 const all=box.querySelectorAll('button')
 function draw(){
 all.forEach((b,i)=>b.disabled=i!==4&&i!==n+1)
 box.lastChild.innerHTML=n<0?'점검 024 · 하자를 등록해 두 목록을 비교하세요.':'점검 024 · <b>'+['검수대기','검수확정','조치중','조치완료'][n]+'</b><br>이전 목록　표시<br>변경 후　'+(n?'표시':'검수 전이므로 제외')+'<br>과거 활동　조치대기 기록 유지'
 }
 all.forEach((b,i)=>b.onclick=()=>{n=i===4?-1:i;draw();all[n+1].focus()});draw()
 },
 proof:'서비스 중단 없이 전환했고 이전 활동 표시 오류에는 회귀 테스트를 추가했습니다. 탐지와 보고서 품질은 팀의 결과입니다. 시연은 목록 노출 규칙만 재구성합니다.',
 source:folio.stories[3].slice(folio.stories[3].lastIndexOf('<p>'))
}
chapters[5]={
 title:'두 검토자가 같은 문서를 읽었을까',lead:'검토를 나누면 반례를 더 살필 수 있지만 원문이 바뀌면 앞선 의견의 근거도 달라집니다.',
 decision:'기능 후보 중 자동 검토 회의를 선택해 Codex에 구현을 맡겼습니다. Codex가 제안하고 구현한 두 단계는 검토 관점을 나누고 최종 판단은 사람에게 남깁니다.',
 map:'작업 분배와 교차 검토',steps:{'작업자':'원문과 완료 기준을 준비합니다.','검토 1':'요구사항과 완료 기준을 확인하고 원문 버전을 기록합니다.','검토 2':'동일 원문인지 확인한 뒤 반례와 대안을 찾습니다.','승인자':'두 의견을 확인해 작업을 마칠지 판단합니다.'},
 mount(box){
 let v=1,review=1,cross=0,approved=false
 box.innerHTML='<div class="switches">'+buttons(['원문 수정','다시 검토','교차 검토','사람이 승인','초기화'])+'</div><div class="answer" role="status"></div>'
 const bs=box.querySelectorAll('button')
 function draw(){
 bs[3].disabled=approved||cross!==v
 box.lastChild.innerHTML='원문 v'+v+' · 첫 검토 v'+review+'<br>'+(v!==review?'변경 감지 · 다음 호출과 이전 의견 채택 차단':approved?'사람이 v'+v+' 승인':cross===v?'반례 검토 완료 · 사람의 승인 대기':'첫 검토 완료 · 교차 검토 대기')
 }
 bs.forEach((b,i)=>b.onclick=()=>{if(!i){v++;approved=false}if(i===1){review=v;cross=0;approved=false}if(i===2&&review===v)cross=v;if(i===3)approved=true;if(i===4){v=review=1;cross=0;approved=false}draw()});draw()
 },
 proof:'첫 검토 직후 원문을 바꾼 시험에서 다음 호출과 채택이 차단됐습니다. 별도 운영 관제에서는 제가 계획 검증과 반영 범위를 정하고 관제 에이전트가 집계 이상을 발견했습니다. 작업 에이전트가 예외 규칙을 복원하고 전후 비교와 복구를 시험했습니다. 아래 저장소는 검토 프로젝트의 근거입니다.',
 source:folio.stories[5].slice(folio.stories[5].lastIndexOf('<p>'))
}
chapters[1]={
 title:'취소된 예약이 아래로 이동했다',lead:'같은 좌표에 취소 표시가 남아도 처음 요청한 예약인지 알 수 없었습니다.',
 decision:'저는 화면 불일치를 보고하고 카드 크기가 변해도 시간 눈금과 상단 정보로 대상을 찾는 방식을 채택했습니다. Codex가 구현과 로컬 시험을 맡았고 현장 재시험 성공 보고 뒤 제가 정규 버전을 확정했습니다.',
 map:'재식별 경로',steps:{'요청':'14시 기획 회의 취소 요청','이동':'자료 검토가 위로 올라오고 기획 회의는 아래로 이동합니다.','재탐색':'14시 범위에서 기획 회의가 정확히 한 건일 때만 취소 표시를 확인합니다.'},
 mount(box){
 box.innerHTML='<div id="cardsDemo"></div><h3>실행 기록 · 회의실 저장 실패</h3><div id="logDemo"></div><h3>엑셀 시각 변환 · 하루의 비율</h3><div id="timeDemo"></div>'
 interactive($('#cardsDemo'),['이전 좌표','같은 시간대','두 건 일치'],n=>['① 자료 검토 ← 잘못 읽은 카드<br>② 기획 회의 · 취소됨','① 자료 검토<br>② 기획 회의 ← 대상 일치 · 취소 확인','① 기획 회의<br>② 기획 회의<br>대상 불명확 · 판정 보류'][n])
 interactive($('#logDemo'),['실행 01','실행 02'],n=>'① 회의실 선택 → ② 시간 입력 → ③ 저장 → ④ 응답 대기<div class="errorMock">오류 화면 · '+(n?'나래실 16시':'하늘실 10시')+'<br>저장할 수 없습니다. 오류 0'+(n+1)+'</div>')
 interactive($('#timeDemo'),['전체','오후만'],n=>[.375,.5,.625].filter(t=>!n||t>=.5).map(t=>t+' → '+String(t*24).padStart(2,'0')+':00').join(' / '))
 },
 proof:'실행 기록은 제가 기능을 설계하고 Codex와 Orca에 코드 작성을 주로 맡겼습니다. 정상과 실패를 직접 시험해 실행별 동작과 오류 화면 보존을 확인했습니다. 시간 변환은 설명용이며 실제 예약을 취소하지 않습니다.',
 source:'<button class="run" id="openTrace">기록 방식 전후 대조 ↗</button>'
}
const mountRpa=chapters[1].mount
chapters[1].mount=box=>{mountRpa(box);$('#openTrace').onclick=()=>show('trace')}
chapters[2]={
 title:'조회한 업체와 출력할 업체를 맞추는 법',lead:'엑셀과 별도 사이트에 있던 인증 현황과 업체 정보를 React와 MUI 화면에 모아 FineReport 인증서 출력까지 연결했습니다.',
 decision:'조회한 내용을 문서에 다시 입력하는 단계를 줄였습니다. 아래 컴포넌트와 예외 처리는 공개용으로 다시 설계했습니다. 돌아가기를 누르면 기존 인증 관리 시연을 이어갈 수 있습니다.',
 map:'재구성한 상태 흐름',steps:{'검색과 필터':'업체명과 상태를 동시에 적용합니다. 결과가 없으면 선택과 출력을 비웁니다.','선택과 상세':'선택한 업체가 결과에 남으면 유지하고, 없으면 첫 행으로 갱신합니다.','API 오류':'모의 오류에서는 검색 조건만 남겨 재시도합니다. 오래된 미리보기는 닫습니다.','인쇄':'유효한 업체만 미리 볼 수 있습니다. 사용자가 인쇄를 누르면 선택한 합성 인증서만 인쇄 영역에 남습니다.'},
 mount(box){
 box.innerHTML='<h3>이 페이지의 Three.js 장면</h3><div class="switches">'+buttons(['회전 +30°','색상 전환','재생 / 정지','대체 이미지','초기화'])+'</div><div id="sceneState" class="answer" role="status">드래그하거나 회전 버튼을 눌러 보세요.</div>'
 const scene=$('#visual')
 box.append(scene)
 const poster=new Image();poster.src=POSTERS[2];poster.alt='컨트롤 정적 이미지';poster.id='stillScene';poster.hidden=true;box.append(poster)
 let tint=false
 const keys=box.querySelectorAll('.switches button')
 keys.forEach((b,i)=>b.onclick=()=>{
 if(i===0){targetY+=Math.PI/6;dirty=true}
 if(i===1)tint=!tint
 if(i===2)$('#motion').click()
 if(i===3)poster.hidden=!poster.hidden
 if(i===4){resetVisual();tint=false;poster.hidden=true}
 scene.hidden=!poster.hidden
 keys[0].disabled=keys[2].disabled=!poster.hidden
 keys[3].textContent=poster.hidden?'대체 이미지':'장면 복원'
 scene.style.filter=poster.style.filter=tint?'hue-rotate(210deg)':''
 $('#sceneState').textContent=poster.hidden?(root.dataset.render==='webgl'?'WebGL':'대체 렌더링')+(paused?' · 정지':' · 재생'):'정적 이미지 표시 중'
 })
 journal.cleanup=()=>{scene.hidden=false;scene.style.filter='';$('#lab').before(scene);resetVisual()}
 },
 proof:'저는 분야별 3D와 업무 시연 방향을 정했고 Codex가 구현과 브라우저 검사를 맡았습니다. 좁은 화면은 세로로 전환하고 Tab과 Enter로 조작합니다. WebGL을 사용할 수 없으면 대체 이미지로 표시합니다.',
 source:'<a href="#frontend/cert">인증 관리 시연으로 ↗</a>'
}
chapters[4]={
 title:'차량과 화물을 연결한 뒤 남는 행',lead:'AVAS 선적 현황에서 차량과 화물 정보가 늦게 표시됐습니다. 조회 구조를 바꾸면서 같은 데이터가 반환되는지를 살폈습니다.',
 decision:'서브쿼리 중심 조회를 다중 조인으로 바꾸고 인덱스를 적용했습니다. 실제 테이블을 공개하지 않고 차량 번호와 화물 키의 관계를 합성 데이터로 재구성했습니다.',
 map:'Query Playground',steps:{'차량':'차량 ID와 화물 키를 읽습니다. 한 차량의 중복 행은 집계를 부풀릴 수 있습니다.','화물':'키 1은 부품, 2는 장비입니다. 키가 없거나 다른 값이면 미분류로 남습니다.','연결':'차량을 기준으로 화물 키를 연결합니다. 원본 6행과 정제 후 집계를 비교하세요.'},
 mount(box){
 box.innerHTML='<label>화물 <select id="cargoType"><option>전체</option><option>부품</option><option>장비</option><option>미분류</option></select></label><h3>제외할 행 선택</h3><div class="switches">'+buttons(['중복','키 누락','형식 오류'])+'</div><div id="queryResult" aria-live="polite"></div>'
 const rows=[['A01','1'],['A01','1'],['B02','2'],['B03','2'],['C04',''],['D05','x']],toggle=[false,false,false],keys=box.querySelectorAll('button')
 function draw(){
 const selected=$('#cargoType').value
 keys.forEach((b,i)=>b.setAttribute('aria-pressed',toggle[i]))
 const result=rows.map(([id,k],i)=>[id,k||'없음',({'1':'부품','2':'장비'})[k]||'미분류',i===1?0:!k?1:!/^\d+$/.test(k)?2:-1]).filter(r=>!toggle[r[3]]&&(selected==='전체'||r[2]===selected))
 $('#queryResult').innerHTML='<p class="answer">원본 6행 중 '+result.length+'행 표시 · '+(6-result.length)+'행 제외</p>'+['부품','장비','미분류'].map(t=>{let n=result.filter(r=>r[2]===t).length;return '<div class="bar">'+t+'<i style="width:'+n*16+'%"></i>'+n+'건</div>'}).join('')+'<table><thead><tr><th>차량</th><th>키</th><th>화물</th><th>진단</th></tr></thead><tbody>'+result.map(([id,k,t,i])=>'<tr><td>'+id+'</td><td>'+k+'</td><td>'+t+'</td><td>'+(keys[i]?.textContent||'정상')+'</td></tr>').join('')+'</tbody></table>'+(result.length?'':'조건에 맞는 행이 없습니다.')
 }
 keys.forEach((b,i)=>b.onclick=()=>{toggle[i]=!toggle[i];draw()});$('#cargoType').onchange=draw;draw()
 },
 proof:'당시 단일 조회에서 결과 반환까지 약 2.0초에서 1.6초로 줄었습니다. 이 시연은 브라우저에서 행과 건수를 대조하며 실제 DB 실행 계획이나 응답 속도를 측정하지 않습니다.',
 source:'<a href="#query/avas">두 조회 결과 비교 ↗</a>'
}
const archive=[
 ['Agent','YBH_Company','방향 결정 · AI 구현','Codex','자동 검토 회의 선택과 두 검토의 원문 일치 확인',5],
 ['RPA','예약 취소','현장 검증 · AI 구현','RPA · 화면 인식','이동한 예약 재식별과 현장 재시험 결과 확인',1],
 ['Web','인증 업무','실무 구현','React · MUI','한 화면에서 인증 현황과 업체 조회, 인증서 출력',2],
 ['Web','HajaCheck','팀 · 8인','Spring Boot · PostgreSQL','하자 관리·통계와 DB 및 API 계약',3],
 ['Data','AVAS','실무 구현','SQL · JOIN','차량과 화물 조회 구조 변경과 인덱스 적용',4],
 ['Agent','Loop_for_ybh','개인 · AI 협업','Android · DB','삭제 범위와 데이터 보존 확인, 서버 동작 직접 비교','https://github.com/Polalise/Loop_for_ybh'],
 ...[["Web","Advanced_project","팀","React · Node.js","마이페이지와 매물 상세 및 수정 화면, 지도 컴포넌트, Express 라우터와 매물 스키마","/projects/advanced-project/"],["Web","BMI_Calculator","개인","Python · Flask","애플리케이션 구조, 인증, CRUD, 통계, 요청 로그 구현","/projects/bmi-calculator/"],["Data","DeepLearnin_sleep","개인","PyTorch · scikit-learn","문제 재정의, 데이터 파이프라인, 모델 학습과 평가, 추론 도구 구현","/projects/deep-learning-sleep/"],["Data","MachineLearning_oil","개인","Python · pandas","가설 설정, 데이터 가공, 모델 비교와 평가, Streamlit 대시보드 구현","/projects/machine-learning-oil/"],["Data","ML_economics_answers","개인","Python · Streamlit","기획, 데이터 설계, 모델 학습과 평가, 서비스 구현, 배포","/projects/ml-economics-answers/"],["Web","pet_platform_project","팀","Java · Servlet","유기동물과 입양 게시판, 개인 및 사업자 회원 가입, 마이페이지, 공통 레이아웃","/projects/pet-platform-project/"],["Web","PlusHome","팀","React · Spring Boot","초기 프로젝트 구조와 DB 설계, 기업 회원 대시보드와 관리자 기능","/projects/plushome/"],["Web","Project_Final","팀","Java · JSP","마이페이지, 찜, 신고, 거래 목록, 리뷰 기능","/projects/project-final/"]]
]
pages.work={title:'Work',lead:'업무에서 내린 결정과 구현한 기능을 프로젝트별로 살펴보세요.',mount(box){
 box.innerHTML='<div class="switches">'+buttons(['All','Agent','RPA','Web','Data'])+'</div><div class="archive"><div id="indexRows"></div><aside id="peek" aria-live="polite"></aside></div>'
 const rows=$('#indexRows'),peek=$('#peek'),filters=box.querySelectorAll('.switches button')
 function preview(b){
 const [,name,role,tech,desc,to]=archive[b.dataset.row]
 for(const r of rows.children)r.setAttribute('aria-pressed',r===b)
 peek.innerHTML='<h2>'+name+'</h2><p>'+role+' · '+tech+'</p><p>'+desc+'</p>'+(typeof to==='number'?linkTo(to,'심층 사례'):'<a href="'+to+'" target="_blank" rel="noopener">프로젝트 ↗</a>')
 }
 function filter(b){
 filters.forEach(f=>f.setAttribute('aria-pressed',f===b))
 rows.innerHTML=archive.map(([cat,name,role],i)=>b===filters[0]||cat===b.textContent?'<button data-row="'+i+'">'+name+'<small>'+role+'</small></button>':'').join('')
 for(const r of rows.children){
 r.onfocus=()=>preview(r)
 r.onmouseenter=()=>{if(!peek.contains(shadow.activeElement))preview(r)}
 r.onclick=()=>{preview(r);if(innerWidth<801)peek.scrollIntoView({block:'nearest'})}
 }
 preview(rows.firstChild)
 }
 filters.forEach(f=>f.onclick=()=>filter(f));filter(filters[0])
}}
const experience=[
 ['업무 시스템','인증 현황과 업체 정보를 한 화면에 모아 문서 출력까지 연결했습니다.','React · MUI · FineReport',2],
 ['선적 데이터','차량과 화물을 조회하는 SQL을 다중 조인으로 바꾸고 인덱스를 적용했습니다.','SQL · Index',4],
 ['하자 관리','8인 팀에서 DB 기초 설계와 하자 관리·통계, 서비스 간 계약을 맡았습니다.','PostgreSQL · Flyway · Spring Boot',3],
 ['화면 자동화','예약 오인식을 보고하고 재식별 기준을 채택했습니다. Codex가 구현하고 저는 현장 재시험 보고를 확인했습니다.','RPA · 화면 인식',1],
 ['AI 협업','자동 검토 회의를 선택해 Codex에 구현을 맡겼습니다. 최종 채택은 사람이 결정하도록 했습니다.','Codex · 교차 검토',5]
]
const bio='조회한 데이터가 출력물까지 이어지는지, 자동화가 처음 요청한 대상을 처리했는지 확인합니다.'
function evidenceList(){return experience.map(([name,desc,tech,n])=>'<section><h2>'+name+'</h2><div><p>'+desc+'</p>'+linkTo(n,tech)+'</div></section>').join('')}
pages.about={title:'유병현',lead:bio,mount(box){
 box.innerHTML='<section><h2>프로젝트 연혁</h2><div>2022.04 - 06　Project_Final<br>2026.03 - 04　Advanced_project<br>2026.06 - 07　DeepLearnin_sleep<br>2026.07 - 08　HajaCheck</div></section><h2>경력과 프로젝트 · 업무 흐름별</h2>'+evidenceList()+'<section><h2>일하는 방식</h2><div>'+folio.about+'<a href="#work">전체 프로젝트 ↗</a></div></section>'
}}
pages.resume={title:'유병현',lead:bio,mount(box){
 journal.classList.add('cv')
 $('.bookTop span').textContent='PORTFOLIO / RESUME'
 journal.cleanup=()=>journal.classList.remove('cv')
 box.innerHTML='<div class="cvActions"><a id="downloadCV" download="Polalise-Resume-v15.pdf">PDF 다운로드 ↓</a><button class="run" id="resumePrint">인쇄</button></div><h2>업무 경험과 프로젝트</h2>'+evidenceList()+'<section><h2>프로젝트 연혁</h2><p>2022.04 - 06　Project_Final<br>2026.03 - 04　Advanced_project<br>2026.06 - 07　DeepLearnin_sleep<br>2026.07 - 08　HajaCheck</p></section><p>Portfolio　/　polalise.github.io</p>'
 const download=$('#downloadCV')
 import('./summary.json').then(({default:href})=>{download.href=href}).catch(()=>{download.textContent='다운로드를 다시 시도하려면 새로고침하세요'})
 $('#resumePrint').onclick=()=>window.print()
}}
// Integrated navigation and print styles
// CHAPTERS

function pathFor(hash){
 const slug=hash.slice(1)
 if(slug==='overview')return '/'
 return (['work','about','resume'].includes(slug)?'/':'/cases/')+slug+'/'
}
function go(path){
 if(location.pathname!==path)location.assign(path)
}
function leaveJournal(){
 if(document.referrer.startsWith(location.origin+'/')&&history.length>1&&performance.getEntriesByType('navigation')[0]?.type!=='reload')history.back()
 else go(pathFor(route(current,detail)))
}
function addressJournal(hash,init){
 const id=seq.find(n=>n&&chapters[n]&&route(n,true)+'/deep'===hash)
 const page=pages[hash.slice(1)]
 if(!id&&!page)return false
 if(journalMode===hash)return true
 if(modal.open)modal.close()

 if(current!==(id||0)||detail!==!!id||init)render(id||0,!!id,init,null)
 journalMode=hash;journal.hidden=false
 root.classList.add(page?'directory':'reading')
 const item=id?chapters[id]:page
 root.style.setProperty('--chapter',id?['','#183cca','#bd3709','#204df6','#00766e','#516509'][id]:'#204df6')
 host.dataset.title=item.title+' · 유병현'
 const no=seq.indexOf(id)
 journal.innerHTML='<div class="bookTop"><button id="bookBack">← 돌아가기</button><span>'+ (id?'CASE 0'+no+' / '+data[id][0]:'PORTFOLIO / '+hash.slice(1).toUpperCase())+'</span></div><h2 class="heroTitle" id="journalTitle" tabindex="-1">'+item.title+'</h2><p class="deck">'+item.lead+'</p><div id="chapContent"></div><footer class="bookFoot"></footer>'
 $('#bookBack').onclick=leaveJournal
 if(page) $('.bookFoot').innerHTML=['work','about','resume'].filter(k=>pages[k]!==page).map(k=>'<a href="#'+k+'">'+k.toUpperCase()+' ↗</a>').join('')
 if(page)item.mount($('#chapContent'))
 else{
  $('#chapContent').innerHTML='<section><h2>01　판단</h2><p>'+item.decision+'</p></section><section><h2>02　'+item.map+'</h2><div id="mapSteps"></div></section><section><h2>03　합성 시연</h2><div id="trial"></div></section><section><h2>04　검증과 한계</h2><div><p>'+item.proof+'</p>'+item.source+'</div></section>'
  interactive($('#mapSteps'),Object.keys(item.steps),n=>Object.values(item.steps)[n])
  item.mount($('#trial'))
  const art=document.createElement('img')
  art.src=POSTERS[id];art.alt='';art.className='heroArt';journal.insertBefore(art,$('#journalTitle'))
  const next=seq[no%5+1],prev=seq[(no+3)%5+1]
  $('.bookFoot').innerHTML=linkTo(prev,'이전 · '+data[prev][0])+linkTo(next,'다음 · '+data[next][0])
 }
 
 if(history.state?.archiveRow&&page===pages.work){
  const row=$('[data-row="'+history.state.archiveRow+'"]')
  row?.focus({preventScroll:true});scrollTo(0,history.state.archiveY||0)
 }
 return true
}
function navigate(i,inside=false){
 go(pathFor(route(i,!!i&&inside)))
}
function render(i,inside,init,focus){
 $('#explore').hidden=!inside||!chapters[i];if(inside){$('#explore').href=route(i,true)+'/deep';$('#explore').textContent='심층 사례 보기 ↗'}
 const switched=i!==current
 if(modal.open)modal.close()
 current=i;detail=inside
 const s=data[i]
 root.dataset.id=i
 root.classList.toggle('detail',detail)
 $('#paper').hidden=true
 $('#portfolioTech').hidden=!(inside&&i===2)
 $('#act').disabled=false
 $('#act').removeAttribute('aria-expanded')
 $('#act').removeAttribute('aria-controls')
 $('#lab').setAttribute('aria-label',inside&&i===2?'인증 관리 합성 시연':'작동 예시')
 $('#landing').hidden=detail
 for(const id of ['study','lab','signal'])$('#'+id).hidden=!detail
 ;['--bg','--ink','--accent','--on'].forEach((k,j)=>root.style.setProperty(k,(inside&&i===2&&k==='--accent'?('color-mix(in srgb,'+s[8]+' 87%,'+s[7]+')'):(inside?data[0]:s)[j+6])))
 $('#heading').innerHTML=s[1]+'<br>'+s[2]+'<span>.</span>'
 $('#intro').innerHTML=s[3]
 $('#kicker').textContent=i?'0'+seq.indexOf(i)+' / '+s[0]:'유병현 · Portfolio'
 $('#fig').textContent=s[5]
 $('#see').innerHTML=(i?folio.entries[i][4]:s[4])+icon('arrow')
 $('#overview').setAttribute('aria-pressed',!i)
 $('#hint').textContent=detail?'← → 사례 전환 · 숫자 1-5':i===5?'좌우로 빠르게 드래그해 보세요':'드래그로 회전 · 방향키로 분야 전환'
 host.dataset.title=detail?s[4]+' · '+s[10]+' - 유병현':'유병현 - Software Engineer'
 shadow.querySelectorAll('[data-tab]').forEach(el=>{
   const idx=+el.dataset.tab
   el.setAttribute('aria-pressed',idx===i)
   el.setAttribute('aria-label',data[idx][0]+(detail?' · '+data[idx][4]:''))
 })
 if(switched||init)changeVisual?.(i,init)
 $('#trace').hidden=!(inside&&i===1);if(inside)openStudy(i)
 else respondVisual?.(null)
 if(!reduce.matches&&!init)shadow.querySelectorAll(inside?'#study,#lab':'.copy>*').forEach((q,k)=>{
   q.getAnimations().filter(a=>!(a instanceof CSSTransition)).forEach(a=>a.cancel())
   q.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)',delay:k*33,fill:'backwards'})
 })
 if(!init){
   scrollTo(0,0)
   if(focus==='work'&&history.state?.workItem){
     show('work')
     modal.querySelector('[data-open="'+history.state.workItem+'"]').focus()
   }else if(focus){
     const el=focus==='tab'?shadow.querySelector(i?'[data-tab="'+i+'"]':'#overview'):$('#'+focus)
     el?.focus({preventScroll:true})
     if(focus==='tab'&&el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'nearest'})
   }
 }
}
function fromAddress(){
 const hash='#'+host.dataset.route
 if(addressJournal(hash,true))return
 const i=data.findIndex((_,j)=>route(j,false)===hash||j&&route(j,true)===hash)
 render(i,!!i&&route(i,true)===hash,true,null)
}
function show(i){
 if(i==="contact"){window.open("https://github.com/Polalise","_blank","noopener");return}
 if(!isNaN(+i))return navigate(+i,true);
 let title=i==="trace"?"실행 기록 비교":i==="about"?"유병현":i==="story"?data[current][4]:"Work";
 let body=i==="trace"?panel(0):i==="about"?folio.about:i==="story"?folio.stories[current]:[5,1,3,2,4].map((j,k)=>(['<h3>에이전트 업무 자동화</h3>','<details id="audit"><summary>실패 집계 규칙 비교하기</summary>'+panel(1)+'</details><h3>RPA</h3>','<h3>웹 · AI 풀스택</h3>','',''][k])+'<button class="item" data-open="'+j+'"><b>'+data[j][4]+'</b><span>'+folio.entries[j][1]+' ↗</span></button>').join("")+
 '<h3>개인 프로젝트</h3><details><summary>Loop_for_ybh · 삭제 범위와 동기화</summary>'+folio.loop+'<button class="item" id="loop">합성 시연 시작 · 습관 3개 중 2개 삭제</button><p id="state" role="status">앱과 PC　독서 · 산책 · 물 마시기</p><a href="https://github.com/Polalise/Loop_for_ybh" target="_blank" rel="noopener">GitHub ↗</a></details><a class="item" href="/projects/" target="_blank" rel="noopener">경제 질의응답 · 수면 예측 · CPI · PlusHome ↗</a>';
 $("#inner").innerHTML='<div class="meta">POLALISE　/　'+(i==="story"?data[current][0]:i==="trace"?"RPA":i.toUpperCase())+'</div><h2 id="dialogTitle">'+title+'</h2>'+body;
 if(i==='work')$('#inner').insertAdjacentHTML('afterbegin','<a class="chapterLink" href="#work">전체 아카이브 ↗</a>')
 if(i==='about')$('#inner').insertAdjacentHTML('afterbegin','<a class="chapterLink" href="#about">소개와 경력 ↗</a>')
 if(i==='about')$('#inner').insertAdjacentHTML('afterbegin','<a class="chapterLink" href="#resume">웹 이력서 ↗</a>')
 if(i==='trace'||i==='work')setupExtra(i==='trace'?0:1)
 if($("#loop")){let step=0;$("#loop").closest('details').id='loopCase';$("#loop").onclick=()=>{step=(step+1)%3;$("#state").textContent=["앱과 PC　독서 · 산책 · 물 마시기","PC 저장 보류 · 앱에서 산책과 물 마시기가 사라졌습니다. PC에는 3개가 남았습니다.","앱과 PC 모두 복구 완료 · 독서, 산책, 물 마시기"][step];$("#loop").textContent=["습관 3개 중 2개 삭제","양쪽 기록 합치기","처음으로"][step]}}
 if(!modal.open)modal.showModal();modal.scrollTop=0;$("#close").focus()
}
shadow.querySelectorAll('.caseLink[href^="#"]').forEach(link=>link.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 navigate(link.dataset.case==='2'?4:3,true)
})
$('#portfolioTech').onclick=()=>{
 const live=root.dataset.render==='webgl'
 $('#inner').innerHTML='<div class="meta">FRONTEND　/　THREE.JS</div><h2 id="dialogTitle">이 포트폴리오의 3D 화면</h2>'+
 '<h3>방향 결정과 AI 협업</h3><p>저는 흰 여백과 큰 제목, 분야별 3D 장면을 유지하고 실제 업무를 조작해 볼 수 있게 하는 방향을 정했습니다. Codex가 화면과 시연을 구현하고 브라우저에서 동작을 검사했습니다.</p>'+
 '<h3>현재 모드 · '+(live?'WebGL':'대체 이미지')+'</h3><p>Three.js로 만든 컨트롤은 업체 선택과 미리보기 상태에 반응합니다. WebGL을 쓸 수 없으면 같은 장면의 정적 이미지로 전환하고 인증 관리 기능은 유지합니다.</p>'+
 '<h3>반응형과 키보드</h3><p>좁은 화면에서는 3D 장면을 제목과 시연 사이에 놓습니다. Tab으로 검색과 업체 선택을 이동하고 Enter로 실행합니다. 입력란 밖에서 좌우 방향키로 분야를 바꾸고 Esc로 돌아갑니다.</p>'+
 '<button class="item" id="tryScene">'+(live?'3D 회전과 재생 컨트롤로 이동':'대체 이미지 아래 검색창으로 이동')+' →</button>'
 modal.showModal();modal.scrollTop=0;$('#close').focus()
 $('#tryScene').onclick=()=>{modal.close();$(root.dataset.render==='webgl'?'#reset':'#orgSearch').focus()}
}
$('#trace').onclick=()=>show('trace');
$("#allwork").onclick=()=>show("work");$("#read").onclick=()=>show("story");
$('#home').onclick=$('#overview').onclick=()=>navigate(0,false,'home')
$('#return').onclick=()=>navigate(current,false,'see')
for(let k of ['work','about','contact'])$('#'+k).onclick=()=>show(k)
$('#see').onclick=()=>navigate(current||5,true)
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{
 const a=e.target.closest('[data-open]')
 if(a&&!a.href)show(a.dataset.open)
 else if(e.target===modal){
   const r=modal.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
 }
}
$('#tabs').onclick=e=>{
 const a=e.target.closest('[data-tab]')
 if(a&&!a.href)navigate(+a.dataset.tab,detail,detail?'project':'tab')
}
function setPause(v){paused=v;let b=$('#motion');b.title=v?'움직임 재생':'움직임 정지';b.setAttribute('aria-label',b.title);b.innerHTML=icon(v?'play':'pause')}
setPause(paused);$('#motion').onclick=()=>setPause(!paused);reduce.onchange=()=>setPause(reduce.matches)
$('#reset').onclick=()=>resetVisual?.();$('#canvas').ondblclick=()=>resetVisual?.()
modal.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||e.ctrlKey||e.altKey||e.metaKey||e.target!==shadow.getElementById('close'))return
 // Keep focus on Close when the dialog has no other controls.
 if(!shadow.getElementById('inner').querySelector('a[href],button,input,select,textarea,summary,[tabindex],[contenteditable]'))e.preventDefault()
})
shadow.addEventListener('keydown',e=>{
 if(e.target.id==='canvas'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();targetY+=e.key==='ArrowLeft'?-.3:.3;dirty=true;return}
 if(journalMode&&!modal.open){
  if(e.key==='Escape'){e.preventDefault();leaveJournal()}
  return
 }
 if(e.key==='Escape'&&!modal.open&&!$('#paper').hidden){$('#dismissCert').click();return}
 if(e.target.closest('input,select,textarea,[contenteditable=true]')||modal.open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'&&detail){leaveJournal();return}
 const arrow=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 const i=/^[0-5]$/.test(e.key)?seq[+e.key]:arrow?(detail?seq[1+(seq.indexOf(current)-1+arrow+5)%5]:seq[(seq.indexOf(current)+6+arrow)%6]):null
 if(i!==null){
   e.preventDefault()
   navigate(i,detail,e.target.closest('.rail')?'tab':detail&&i?'project':'see')
 }
})


