const [trace, audit]=[["보조 장면 · 같은 단계에서 두 번 실패했다면 무엇을 확인할까?","RPA가 실패했을 때 마지막으로 어떤 동작까지 끝났는지 확인할 수 있도록 테스트 도구의 실행 기록 기능을 설계했습니다. 코드 작성은 대부분 Codex와 Orca에 맡겼습니다. 저는 로컬에서 정상 실행과 실패 상황을 각각 시험해 클릭·입력·대기 순서가 실행별로 기록되는지, 실패한 시점의 화면이 남는지 직접 확인했습니다."],["에이전트 실무 · 실패 목록에 왜 정상 지점까지 보였을까?","운영자가 오류를 바로 알아볼 수 있도록 관제 화면을 개선하는 게 목표였습니다. 저는 구현 전에 어떤 절차로 계획을 검증할지, 운영 환경에 어디까지 반영해도 될지 정했습니다.","정기 검수 중 관제 에이전트가 실패 목록에 이상이 있다는 걸 발견했습니다. 일부 지점에서 수행하지 않는 업무까지 실패로 집계되고 있었습니다. 작업 에이전트는 기존 예외 규칙을 복원해 해당 지점에 적용되지 않는 업무만 집계에서 뺐습니다. 같은 지점에서 다른 업무가 실패했다면 운영자가 계속 확인할 수 있도록 목록에 남겼습니다.","작업 에이전트가 같은 데이터로 수정 전후 결과를 비교하고, 이전 버전으로 되돌리는 절차를 시험했습니다. 운영 화면에 변경 사항을 반영한 뒤에도 에이전트가 실패 필터를 적용해 확인해야 할 항목이 남는지 점검했습니다."]]
function panel(which){
 const [title,...text]=which===0?trace:audit;
 return '<h3 class="pd-title">'+title.split(" · ")[1]+'</h3>'+text.map(t=>'<p>'+t+'</p>').join('')+'<div class="experiment"><div class="expLabel">합성 시연 · '+(which===0?'회의실 신규 예약 / 로컬 시험':'실패 집계 비교')+'</div><div id="controls"></div><div id="outcome" role="status"></div></div>'
}
function setupExtra(which){
 const controls=$('#controls'),out=$('#outcome')
 if(!controls)return
 if(which===0){
 controls.innerHTML='<div role="group" aria-label="실행 선택"><button>첫 번째 실행</button><button>두 번째 실행</button></div><div role="group" aria-label="기록 방식"><button>개선 전</button><button>개선 후</button></div>'
 const buttons=[...controls.querySelectorAll('button')]
 let run=0,after=0
 function draw(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i<2?run===i:after===i-2))
 const place=run?'나래실 · 16시':'하늘실 · 10시'
 out.innerHTML='<div class="recordGrid"><div><small>실행 0'+(run+1)+' · 동작 기록</small><p>'+(after?'회의실 선택 → 시간 입력 → 저장 클릭 → 응답 대기':run?'예약 저장 실패':'중간 동작 누락')+'</p><b>예약 저장 실패</b></div><div><small>오류 화면 · 합성</small>'+(after?'<div class="errorMock"><b>'+place+'</b><p>저장할 수 없습니다.</p><small>오류 0'+(run+1)+'</small></div>':'<p>화면 기록 없음</p>')+'</div></div><p>'+(after?'선택한 실행의 마지막 동작과 오류 화면을 함께 확인할 수 있습니다.':'저장 단계에서 실패했지만 당시 화면은 확인할 수 없습니다.')+'</p>'
 }
 buttons.forEach((b,i)=>b.onclick=()=>{if(i<2)run=i;else after=i-2;draw()});draw()
 }else{
 controls.innerHTML='<button>예외 규칙 적용</button><button>실패만 보기</button>'
 const [apply,filter]=controls.children
 let rule=false,only=false
 const items=[['A','자료 가져오기'],['B','자료 가져오기'],['B','보고서 전송']]
 function draw(){
 apply.setAttribute('aria-pressed',rule);filter.setAttribute('aria-pressed',only)
 const list=items.map(([site,job])=>({site,job,skip:rule&&job==='자료 가져오기'})).filter(x=>!only||!x.skip)
 out.innerHTML='<table><thead><tr><th>지점</th><th>업무</th><th>판정</th></tr></thead><tbody>'+list.map(x=>'<tr><td>'+x.site+'</td><td>'+x.job+'</td><td>'+(x.skip?'미적용 · 집계 제외':'실패')+'</td></tr>').join('')+'</tbody></table><p>'+(rule?'실패 1건 · B의 보고서 전송만 남습니다.':'실패 3건 · 사용하지 않는 업무도 집계됩니다.')+'</p>'
 }
 apply.onclick=()=>{rule=!rule;draw()};filter.onclick=()=>{only=!only;draw()};draw()
 }
}
