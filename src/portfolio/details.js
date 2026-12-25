const qt=$, Sn=data
function openStudy(i){J0(i)}
var signalLevel=null;
function J0(i){
 const p=folio.entries[i],s=Sn[i];
 qt("#read").textContent="구현과 검증 읽기 ↗";
 shadow.querySelectorAll(".caseLink").forEach(link=>link.hidden=Number(link.dataset.case)!==i);
 qt("#return span").textContent=s[0];qt("#caseNo").textContent="0"+seq.indexOf(i);
 qt("#project").textContent=s[4];qt("#subject").textContent=p[1];qt("#tools").textContent=p[2];qt("#demoTitle").textContent=p[3];
 qt("#problem").textContent=["","취소한 카드가 이동하자 다른 예약이 그 자리에 올라왔습니다. 저는 같은 시간대에서 카드 상단 정보가 한 건만 일치할 때 취소 여부를 확인하도록 정했습니다.","엑셀과 별도 사이트에 흩어진 인증 현황과 업체 정보를 한곳에 모았습니다. 조회한 정보를 다시 입력하지 않고 FineReport에서 인증서를 출력하도록 연결했습니다.","DB와 두 서버, 화면이 하자 상태를 다르게 해석했습니다. 저는 조치대기를 검수확정에 통합하고, 과거 이력에는 당시 상태명을 남겼습니다.","선적 현황 조회를 서브쿼리에서 다중 조인으로 바꾸고 인덱스를 적용했습니다. 당시 단일 조회에서 결과 반환까지 약 2.0초가 걸리던 작업이 약 1.6초로 줄었습니다.","저는 자동 검토 회의를 선택하고 Codex에 구현을 맡겼습니다. 첫 검토 뒤 원문을 바꾸자 두 번째 호출과 이전 의견 채택이 모두 멈췄습니다."][i];
 if(i===2){qt("#read").textContent="업무 전후 비교와 기술 상세 ↗";openCertificates();return}
 let k=i===3?1:0,recheck=false;
 const variants=[[],["이전 위치","같은 시간대","일치 없음","두 건 일치"],[],["이전 5단계","현재 4단계"],["서브쿼리","조인 + 인덱스"],["원문 유지","원문 변경"]];
 const sample=qt("#sample"),act=qt("#act");
 qt("#lab .deskHead span").textContent="합성 시연";
 qt("#feedback").setAttribute("aria-atomic","true");
 function show(){
 const row=(a,b)=>'<div class="pair"><span>'+a+'</span><b>'+b+'</b></div>';
 const choices=(label,list,value,key="example")=>'<div class="choices" role="group" aria-label="'+label+'">'+list.map((x,n)=>'<button type="button" data-'+key+'="'+n+'" aria-pressed="'+(n===value)+'">'+x+'</button>').join("")+'</div>';
 let body,msg,action,signal=variants[i][k];
 if(i===1){
 const cards=["자료 검토",...Array([1,1,0,2][k]).fill("기획 회의")];
 const read=k?cards.filter(x=>x==="기획 회의"):cards.slice(0,1);
 body=row("취소 요청 1회","기획 회의 · 14시")+row("취소 후 순서",cards.join(" → "))+row("읽은 카드",read.length?read.join(" · ")+" · 취소됨":"일치하는 카드 없음");
 msg=["이름 불일치 · 자료 검토는 이미 취소된 예약입니다. 기획 회의의 결과는 알 수 없습니다.","한 건 일치 · 아래로 이동한 기획 회의의 취소를 확인했습니다.","확인 보류 · 같은 시간대에 기획 회의가 없습니다.","확인 보류 · 같은 이름이 두 건이라 대상을 구분할 수 없습니다."][k];
 action=k===1?"이전 위치 확인":k?"한 건 일치 보기":"같은 시간대에서 찾기";
 }
 if(i===3){
 const visible=!k||recheck;
 const legacy=["검수대기","검수확정","조치대기","조치중","조치완료"];
 const phases=k?legacy.filter(name=>name!=="조치대기"):legacy;
 const past=legacy[2];
 const historyLabel=phases.includes(past)?past:past+" · 이전 기록";
 const flow=phases.map((name,n)=>n===Number(recheck)?"<strong>"+name+"</strong>":name).join("<i>→</i>");
 body='<div class="flow">'+flow+'</div><dl class="record">'+
   '<div><dt>하자 목록</dt><dd>'+(visible?"점검 024 표시":"목록에서 제외")+'</dd></div>'+
   '<div><dt>과거 이력</dt><dd>'+historyLabel+'</dd></div></dl>';
 signal="DB → API → 화면";
 msg=recheck?"검수를 마친 점검 024가 목록에 표시됩니다.":k?"검수 전에는 숨기고 이전 조치대기 기록은 보존합니다.":"검수 전인데도 점검 024가 목록에 보입니다.";
 action=recheck?"검수 전으로":"검수 확정";
 }
 if(i===4){
 const cars=[["A01",2],["B02",1]],cargo=[[1,"부품"],[2,"장비"]],index=new Map(cargo);
 const results=[n=>cargo.find(([key])=>key===n)[1],n=>index.get(n)].map(find=>cars.map(([id,n])=>id+" · "+find(n)));
 const joined=results[k];
 body=row("차량 → 화물 키","A01 → 2 · B02 → 1")+row("화물 목록","1 부품 · 2 장비")+row(k?"키로 연결":"차량별로 검색",joined.join(" / "));
 msg=results[0].every((v,n)=>v===results[1][n])?"두 방식 모두 같은 두 건을 반환합니다. 속도는 측정하지 않습니다.":"조회 결과가 다릅니다.";
 action=k?"서브쿼리 보기":"조인으로 연결";
 }
 if(i===5){
 const reviewed=recheck?"초과":"이상",currentRule=k?"초과":"이상";
 const changed=reviewed!==currentRule;
 body=row(recheck?"다시 검토한 기준":"첫 검토 기준","10만 원 "+reviewed+"이면 승인")+row("현재 승인 기준","10만 원 "+currentRule+"이면 승인")+row("두 번째 검토",changed?"호출 차단":"정확히 10만 원이면 승인 "+(k?"불필요":"필요"));
 msg=changed?"문서 변경 · 이전 의견은 채택하지 않습니다. 변경본으로 다시 검토하세요.":(recheck?"변경본 재검토 완료":"원문 일치")+" · 최종 채택은 사람이 결정합니다.";
 action=k?(recheck?"원문 복원":"변경본 재검토"):"원문 변경하기";
 if(recheck)signal="변경본 재검토";
 }
 sample.innerHTML=choices(["","확인 조건","교육 과정","상태 체계","조회 방식","첫 검토 후 문서"][i],variants[i],k)+body;
 qt("#feedback").textContent=msg;act.textContent=action;qt("#signal span").textContent=signal;
 signalLevel=[null,k===1?2:1,0,recheck?2:1,k,recheck?3:k+1][i];respondVisual?.(signalLevel);
 }
 qt("#restart").onclick=()=>{k=i===3?1:0;recheck=false;show()};
 act.onclick=()=>{
 if(i===3)recheck=!recheck;

 else if(i===5&&k&&!recheck)recheck=true;
 else {k=k===1?0:1;recheck=false}
 show();
 };
 sample.onclick=e=>{
 const b=e.target.closest("[data-example]");
 if(!b)return;
 k=+b.dataset.example;
 if(i!==3)recheck=false;
 show();qt('#sample [data-example="'+k+'"]').focus({preventScroll:true});
 };
 show();
}


function openCertificates(){
 const orgs=[
  {name:'한빛정밀',state:'유효',type:'품질 관리',code:'SIM-024',date:'2027.06.30'},
  {name:'나래기술',state:'유효',type:'환경 관리',code:'SIM-037',date:'2027.09.30'},
  {name:'다온소재',state:'심사 중',type:'품질 관리',code:'SIM-052'},
  {name:'새봄산업',state:'만료',type:'환경 관리',code:'SIM-018',date:'2026.03.31'}
 ]
 const sample=$('#sample'),act=$('#act'),paper=$('#paper')
 $('#lab .deskHead span').textContent='합성 데이터'
 $('#feedback').setAttribute('aria-atomic','true')
 sample.innerHTML='<div class="findOrg"><input id="orgSearch" type="search" aria-label="가상 업체명 검색" placeholder="업체명 검색" autocomplete="off"><select id="orgFilter" aria-label="인증 상태"><option value="">전체 상태</option><option>유효</option><option>심사 중</option><option>만료</option></select></div>'+
 '<div class="orgGrid"><div id="orgList" role="group" aria-label="업체 목록"></div><div id="orgDetail"></div></div><button id="apiTest">조회 오류 재현</button>'
 const search=$('#orgSearch'),filter=$('#orgFilter'),list=$('#orgList'),info=$('#orgDetail'),test=$('#apiTest')
 let selected=0,failed=false
 act.setAttribute('aria-controls','paper')
 function closePaper(){
  paper.hidden=true;act.setAttribute('aria-expanded','false')
  $('#paperOrg').textContent=$('#paperInfo').textContent=''
  act.textContent='인증서 미리보기'
 }
 function draw(){
  closePaper()
  const matches=orgs.map((x,i)=>i).filter(i=>!failed&&orgs[i].name.includes(search.value.trim())&&(!filter.value||orgs[i].state===filter.value))
  if(!matches.includes(selected))selected=matches[0]
  const org=orgs[selected],valid=org?.state==='유효'
  list.innerHTML=matches.map(i=>'<button data-person="'+i+'" aria-pressed="'+(i===selected)+'">'+orgs[i].name+'<span>'+orgs[i].state+'</span></button>').join('')
  const empty=failed?'조회 오류 · 모의 API 응답 실패':'검색 결과가 없습니다.'
  info.innerHTML=org?'<small>'+org.code+'</small><strong>'+org.name+'</strong>'+org.type+' 인증<br>'+(org.date?'만료일 '+org.date:'심사 완료 전'):'<strong>'+empty+'</strong>'
  test.textContent=failed?'다시 조회':'조회 오류 재현'
  act.disabled=!valid
  $('#feedback').textContent=org?org.name+' · '+(valid?'유효한 인증서입니다.':org.state==='만료'?'기간이 만료되어 출력할 수 없습니다.':'심사 완료 후 출력할 수 있습니다.'):failed?'조건을 유지했습니다. 다시 조회해 주세요.':'업체명이나 상태를 바꿔 주세요.'
  $('#signal span').textContent=org?org.name+' · '+org.state:'선택 없음'
  signalLevel=org?selected%3:0;respondVisual?.(signalLevel)
 }
 search.oninput=filter.onchange=draw
 test.onclick=()=>{failed=!failed;draw()}
 sample.onclick=e=>{
  const target=e.target.closest('[data-person]')
  if(!target)return
  selected=+target.dataset.person;draw();list.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 $('#restart').onclick=()=>{search.value=filter.value='';selected=0;failed=false;draw()}
 $('#dismissCert').onclick=()=>{draw();act.focus()}
 act.onclick=()=>{
  if(!paper.hidden){$('#dismissCert').click();return}
  const org=orgs[selected]
  if(org?.state!=='유효'||failed)return
  $('#paperOrg').textContent=org.name
  $('#paperInfo').textContent=org.type+' 인증 · '+org.code+' · 유효기간 '+org.date+'까지'
  paper.hidden=false;act.setAttribute('aria-expanded','true');act.textContent='미리보기 닫기'
  signalLevel=3;respondVisual?.(3)
  $('#paperHeading').focus();paper.scrollIntoView({block:'nearest'})
 }
 $('#printCert').onclick=()=>{if(!paper.hidden&&!failed&&orgs[selected]?.state==='유효')window.print()}
 draw()
}

fromAddress(true)
