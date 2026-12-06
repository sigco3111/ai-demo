import { CROSSWALKS, axisName, oppositeAxis } from './geometry.js';
import './style.css';
import { TrafficSimulation } from './simulation.js';
import { TrafficScene } from './scene.js';

const paths={
'dashboard':'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
'signal':'<rect x="7" y="2" width="10" height="17" rx="3"/><circle cx="12" cy="6" r="1"/><circle cx="12" cy="10.5" r="1"/><circle cx="12" cy="15" r="1"/><path d="M12 19v3M8 22h8"/>',
'radar':'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6M8 8a5.7 5.7 0 0 0 8 8M6.5 6.5a8 8 0 0 0 11 11"/><circle cx="9" cy="14" r="1"/>',
'chart':'<path d="M3 3v18h18M7 15l4-5 4 3 5-7"/>',
'sliders':'<path d="M4 6h5m4 0h7M4 12h10m4 0h2M4 18h3m4 0h9"/><circle cx="11" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
'help':'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-1 .5-1.7 1-1.7 2.2M12 17h.01"/>',
'reset':'<path d="M3 11a9 9 0 1 1 2.8 7M3 4v7h7"/>',
'car':'<path d="m4 9 2-5h12l2 5M3 9h18v9H3zM5 18v3m14-3v3M6 13h2m8 0h2"/>',
'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
'route':'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h8a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h6M5 8v7m-3-3 3 3 3-3"/>',
'person':'<circle cx="12" cy="5" r="2.5"/><path d="M8 21v-5H6v-5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5h-2v5M12 15v6"/>',
'pin':'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
'cube':'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
'expand':'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
'mouse':'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
'pause':'<path d="M7 4h3v16H7zm7 0h3v16h-3z"/>',
'play':'<path d="m7 4 13 8-13 8z"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'person-plus':'<circle cx="9" cy="6" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M19 8v6m-3-3h6"/>',
'walk':'<circle cx="14" cy="4" r="2"/><path d="m7 21 3-7m6 7-3-7 1-6-4 1-3 5m7-6 3 5 4 1"/>',
'arrow':'<path d="M4 12h16m-6-6 6 6-6 6"/>',
'spark':'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
'close':'<path d="m6 6 12 12M18 6 6 18"/>',
'top':'<path d="m12 3 9 6-9 6-9-6zM3 13l9 6 9-6M3 17l9 6 9-6"/>',
'tag':'<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7" cy="7" r="1"/>'};
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.dashboard}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const $=id=>document.getElementById(id);
const sim=new TrafficSimulation();let scene;
let paused=false,speed=1,last=performance.now(),lastUi=0,lastEvent=0,toastTimer;
try{scene=new TrafficScene($('scene-container'),sim);$('scene-loading').classList.add('hidden');}
catch(error){$('scene-loading').innerHTML='3D 장면 초기화에 실패했습니다. 브라우저 WebGL 하드웨어 가속을 켜고 새로 고치세요.';console.error(error);}
const duration=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2800);}
function manual(){if(sim.autoDemo){sim.autoDemo=false;toast('수동 모드로 전환했습니다. 신호는 계속 실시간 차량 흐름에 따라 자동 조정됩니다');}}
function highlight(id){const el=$(id);el.scrollIntoView({behavior:'smooth',block:'nearest'});el.classList.remove('highlight');void el.offsetWidth;el.classList.add('highlight');}
function showDialog(title,html){$('dialog-title').textContent=title;$('dialog-body').innerHTML=html;$('info-dialog').showModal();}
$('pause-button').onclick=()=>{paused=!paused;$('pause-button').innerHTML=icon(paused?'play':'pause');$('pause-button').setAttribute('aria-label',paused?'시뮬레이션 재개':'시뮬레이션 일시 정지');updateUI();};
$('speed-button').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('speed-button').textContent=`${speed}×`;toast(`시뮬레이션 속도 ${speed}배`);};
$('auto-button').onclick=()=>{sim.autoDemo=!sim.autoDemo;if(sim.autoDemo){sim.demoStage=-1;paused=false;$('pause-button').innerHTML=icon('pause');$('pause-button').setAttribute('aria-label','시뮬레이션 일시 정지');}toast(sim.autoDemo?'자동 장면 시연을 켰습니다':'자동 시연을 껐습니다. 차량 흐름을 수동으로 조절할 수 있습니다');updateUI();};
$('reset-button').onclick=()=>{sim.reset();paused=false;speed=1;lastEvent=0;$('pause-button').innerHTML=icon('pause');$('pause-button').setAttribute('aria-label','시뮬레이션 일시 정지');$('speed-button').textContent='1×';top=false;$('camera-top').classList.remove('active');scene?.view('iso');updateUI();toast('시뮬레이션을 초기화했습니다. 감지와 적응형 제어를 다시 시작합니다');};
for(const axis of ['ns','ew']){$(`${axis}-demand`).oninput=e=>{manual();sim.setDemand(axis,e.target.value);updateUI();};$(`add-${axis}`).onclick=()=>{manual();sim.addTraffic(axis);updateUI();};}
$('crosswalk-select').onchange=e=>{sim.selectedCrosswalk=Number(e.target.value);updateUI();};
$('cross-button').onclick=()=>{manual();sim.requestPedestrian('button',sim.selectedCrosswalk);updateUI();toast('횡단 요청을 받았습니다. 안전한 전환을 준비하는 중');};
$('detect-button').onclick=()=>{manual();sim.addPedestrian();updateUI();toast('보행자를 추가했습니다. 연석에 가까워지면 자동으로 감지됩니다');};
$('camera-reset').onclick=()=>{top=false;scene?.view('iso');$('camera-top').classList.remove('active');toast('기본 시점으로 돌아갔습니다');};
let top=false;$('camera-top').onclick=()=>{top=!top;scene?.view(top?'top':'iso');$('camera-top').classList.toggle('active',top);};
function toggleSensors(){if(!scene)return;scene.setSensors(!scene.sensorsOn);$('sensor-toggle').classList.toggle('active',scene.sensorsOn);$('sensor-toggle').setAttribute('aria-pressed',String(scene.sensorsOn));toast(scene.sensorsOn?'레이더 스캔, 감지 구역과 차량 추적 상자를 표시했습니다':'감지 시각화를 숨겼습니다');}
$('sensor-toggle').onclick=toggleSensors;$('nav-sensors').onclick=toggleSensors;
$('label-toggle').onclick=()=>{scene?.setLabels(!scene.labelsOn);$('label-toggle').classList.toggle('active',scene?.labelsOn);$('label-toggle').setAttribute('aria-pressed',String(scene?.labelsOn));};
$('fullscreen-button').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('scene-panel').requestFullscreen();}catch{toast('이 브라우저는 전체 화면을 지원하지 않습니다. 마우스 휠로 장면을 확대할 수 있습니다');}};
$('nav-overview').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});top=false;$('camera-top').classList.remove('active');scene?.view('iso');};$('nav-signal').onclick=()=>highlight('signal-card');$('nav-settings').onclick=()=>highlight('demand-card');$('nav-chart').onclick=()=>highlight('insights-panel');
$('help-button').onclick=()=>showDialog('루쉬 알아보기',`<p>브라우저에서 실행되는 교통 시뮬레이션입니다. 차량, 보행자, 레이더 데이터는 모두 로컬 시뮬레이션에서 나오며, 감지·결정·실행 과정이 실시간으로 연동됩니다.</p><ul><li><b>교차로 관찰:</b>마우스 왼쪽 드래그로 회전, 휠로 확대·축소, 오른쪽 드래그로 이동합니다. 도구 모음에서 조감, 감지 레이어, 라벨, 전체 화면을 전환할 수 있습니다.</li><li><b>차량 흐름 조절:</b>방향별 유입 강도를 바꾸거나 「남북 유입 / 동서 유입」을 눌러 차량 6대를 추가합니다. 바꾸면 수동 모드로 들어가고 적응형 배시는 계속 실행됩니다.</li><li><b>보행자 우선:</b>네 횡단보도 중 하나를 먼저 고르세요. 「횡단 신청」은 그 위치의 요청을 제출하고, 보행자 추가 버튼은 그 대기 구역으로 걸어 들어가 자동 감지되는 것을 시뮬레이션합니다. 방향이 다른 요청은 각각 줄을 섭니다.</li><li><b>안전 전환:</b>이 장면은 직진 4차로입니다. 남북 마주 보는 차량이 동시에 통행하고, 동서 마주 보는 차량이 동시에 통행합니다. 보행자와 평행한 직진 차량은 함께 통행할 수 있습니다. 북/남쪽 보행선은 동서 차량 흐름과, 동/서쪽은 남북 차량 흐름과 맞물립니다. 차량이 방향을 바꿀 때만 3초 황색등과 최소 1.5초 전 방향 적색등을 거칩니다. 보행 녹색등은 11초, 비우기는 최소 2초이며, 비우는 동안 평행 차량 흐름은 계속 통행하고 충돌 차량 흐름은 적색등을 유지합니다.</li><li><b>자동 시연:</b>100초 주기로 평상시, 남북 혼잡, 보행자 우선, 동서 혼잡, 균형 통행을 시연합니다. 일시 정지와 1 / 2 / 4배속을 지원합니다.</li></ul><p>배시 공식: 12 + 이 방향 감지 차량 수 × 0.65 + 양방향 차량 수 차이 × 0.85, 녹색등은 9–32초로 제한됩니다. 데이터 패널은 이번 실행의 실제 시뮬레이션 결과를 집계합니다.</p>`);
$('log-button').onclick=()=>showDialog('감지와 결정 로그',`<div class="full-log">${sim.events.map(e=>`<div><small>${duration(e.time)}</small><strong>${e.title}</strong><p>${e.detail}</p></div>`).join('')}</div>`);
$('close-dialog').onclick=()=>$('info-dialog').close();$('info-dialog').addEventListener('click',e=>{if(e.target===$('info-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
let signalDisplayKey = '';
function updateSignalUI() {
  const clock=sim.signalClock,pedClock=sim.pedClock,walk=sim.pedPhase==='WALK',clear=sim.pedPhase==='CLEARANCE';
  const adjustment=sim.isGreen&&sim.timingAdjustment&&sim.time-sim.timingAdjustment.at<2?sim.timingAdjustment.delta:0;
  const key=[sim.phase,sim.activeAxis,clock.seconds,clock.holding,clock.locked,adjustment,sim.pedPhase,sim.pedAxis,pedClock.seconds,pedClock.holding,sim.pedRequested,sim.selectedCrosswalk,sim.requestSource].join('|');
  if(key!==signalDisplayKey){
    signalDisplayKey=key;
    const current=sim.isGreen?'green':sim.phase==='YELLOW'?'yellow':'red';
    $('signal-label').textContent=sim.phaseLabel;
    $('ui-traffic-light').querySelectorAll('i').forEach(el=>el.classList.toggle('lit',el.classList.contains(current)));
    $('countdown').innerHTML=clock.holding?'—':`${clock.seconds}<span>s</span>`;
    $('countdown').dataset.remaining=clock.holding?'holding':String(clock.seconds);
    $('countdown').setAttribute('aria-label',clock.holding?(sim.isGreen?'횡단 보호 중':'교차로가 비워지기를 기다리는 중'):`차량 현재 위상 남은 시간 ${clock.seconds}초`);
    $('countdown').style.color=current==='green'?'#4e886d':current==='yellow'?'#c3a263':'#c58e7e';
    $('signal-phase').textContent=clock.holding?(sim.isGreen?'평행 차량 흐름 통행 · 보행자가 비울 때까지 대기':'차량이 빠져나가기를 기다리는 중 · 전 방향 적색 유지'):sim.isGreen?(walk||clear?'녹색등 남음 · 평행 보행자 동시 통행':clock.locked?'마지막 3초 · 배시 잠김':adjustment?`배시 ${adjustment>0?'연장':'단축'} ${Math.abs(adjustment)}초`:'녹색등 남음 · 적응형 배시'):sim.phase==='YELLOW'?'황색등 남음 · 정지 준비':'방향 전환 전 방향 적색 보호 카운트다운';
    for(const axis of ['ns','ew']){
      const sig=sim.signal(axis);$(`${axis}-dot`).className=`dot ${sig}-dot`;
      $(`${axis}-signal-text`).textContent=({green:'녹색등',yellow:'황색등',red:'적색등'})[sig];
      $(`${axis}-timing`).textContent=sig==='green'||sig==='yellow'?(clock.holding?'횡단 보호':`${clock.seconds} s`):sim.phase==='ALL_RED'?'방향 전환 비우기':walk||clear?'보행자·차량 충돌 · 대기':'통행 대기';
    }
    $('ped-explainer').innerHTML=walk?`${axisName(sim.pedAxis)} 방향 보행자 녹색등 ${pedClock.text}, 횡단보도로 들어갈 수 있습니다.<br/>${axisName(sim.activeAxis)} 직진 차량 흐름 동시 통행, ${axisName(oppositeAxis(sim.activeAxis))} 차량 흐름 적색등.`:clear?`보행 비우기 ${pedClock.text}, 더 이상 들어가지 마세요.<br/>${axisName(sim.activeAxis)} 직진은 계속 통행하고 충돌 방향은 적색등을 유지합니다.`:sim.pedRequested?`횡단 요청 접수 · 방향 순서대로 배정합니다.<br/>평행 직진 차량 흐름은 계속 통행하고 충돌 차량 흐름만 멈춥니다.`:'횡단 위치를 고른 뒤 신청하거나 보행자를 추가하세요.<br/>보행 신호는 횡단 방향과 평행 차량 흐름에 연동됩니다.';
  }
  for(const cw of CROSSWALKS){
    const state=sim.crosswalkSignal(cw.id),row=$(`crosswalk-status-${cw.id}`),waiting=sim.pedestrians.filter(p=>p.crosswalk===cw.id&&(p.state==='waiting'||p.state==='approach')).length;
    row.dataset.signal=state;row.querySelector('b').textContent=state==='walk'?`녹색등 ${pedClock.text}`:state==='clearance'?`비우기 ${pedClock.text}`:waiting?`적색등 · ${waiting}명 대기`:'적색등 대기';
  }
  $('countdown-ring').style.strokeDashoffset=String(213.63*(1-clock.progress));
}

function updateUI(){
  const ns=sim.metrics('ns'),ew=sim.metrics('ew'),walk=sim.pedPhase==='WALK',clear=sim.pedPhase==='CLEARANCE';
  const queuedPeds=sim.pedestrians.filter(p=>p.state==='waiting'||p.state==='approach').length;
  $('wall-clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai',hour12:false});
  $('metric-cars').textContent=sim.cars.filter(c=>c.p>=-42).length;
  $('metric-wait').textContent=sim.waitSamples.length?(sim.waitSamples.reduce((a,b)=>a+b,0)/sim.waitSamples.length).toFixed(1):'0.0';
  $('metric-passed').textContent=sim.totalPassed;$('metric-time').textContent=`이번 실행 ${duration(sim.time)}`;$('metric-peds').textContent=sim.totalCrossed;
  $('metric-ped-note').textContent=walk?'횡단보도 개방 중':queuedPeds?`${queuedPeds}명 횡단 대기`:'대기 구역에 요청 없음';
  updateSignalUI();
  for(const axis of ['ns','ew']) {
    $(`${axis}-demand`).value=sim.demand[axis];
    $(`${axis}-demand`).style.setProperty('--range',`${sim.demand[axis]}%`);
    $(`${axis}-demand-value`).textContent=sim.demand[axis];
  }
  $('decision-note').querySelector('p').textContent=sim.pedRequested?`보행자 우선 요청 접수 · ${Math.floor(sim.pedWait)}초 대기`:walk?`${axisName(sim.pedAxis)} 보행 녹색등 · ${axisName(sim.activeAxis)} 직진 병행 통행`:clear?`보행자 비우는 중 · ${axisName(sim.activeAxis)} 직진 계속 통행`:sim.phase==='YELLOW'?'황색등 전환 · 곧 전 방향 적색 보호 진입':sim.phase==='ALL_RED'?'전 방향 적색 유지 · 교차로 안 차량이 빠져나가기를 기다리는 중':`이번 녹색등 총 ${Math.round(sim.phaseDuration)}초 · 남북 ${ns.count}대 / 동서 ${ew.count}대`;
  $('ped-status').innerHTML=`<i></i>${walk?'병행 통행':clear?'횡단 비우기':sim.pedRequested?'요청 줄 서는 중':queuedPeds?'접근 중':'감지 대기'}`;

  $('crosswalk-select').value=String(sim.selectedCrosswalk);
  $('cross-button').disabled=sim.pedestrians.some(p=>p.crosswalk===sim.selectedCrosswalk&&p.state==='waiting');
  $('auto-button').classList.toggle('on',sim.autoDemo);$('auto-button').setAttribute('aria-pressed',String(sim.autoDemo));
  $('demo-title').textContent=paused?'시뮬레이션 일시 정지됨':sim.autoDemo?'자동 시연 중':'수동 탐색 중';
  const stages=['평상시 운영 · 적응형 교통 관찰','남북 혼잡 · 녹색등 동적 연장','보행자 우선 · 미리 안전 전환','동서 혼잡 · 신호 재분배','보행자 감지 · 자동 횡단 신청','균형 통행 · 배시 지속 최적화'];
  $('demo-stage').textContent=sim.autoDemo?(stages[sim.demoStage]||stages[0]):'신호 적응형 운영 · 차량 흐름 자유 조절';$('demo-progress-fill').style.width=`${sim.time%100}%`;
  $('ns-live-count').textContent=ns.count;$('ew-live-count').textContent=ew.count;
  const history=sim.history,max=Math.max(12,...history.flatMap(h=>[h.ns,h.ew]));
  const chart=axis=>history.map((h,i)=>`${i===0?'M':'L'}${(59-history.length+1+i)/59*600},${64-h[axis]/max*55}`).join(' ');
  const nsPath=chart('ns');$('chart-ns').setAttribute('d',nsPath);$('chart-ew').setAttribute('d',chart('ew'));$('chart-area').setAttribute('d',nsPath?`${nsPath} L600,72 L${(60-history.length)/59*600},72 Z`:'');
  $('spark-cars').setAttribute('d',history.slice(-10).map((h,i)=>`${i?'L':'M'}${i*8.8},${30-(h.ns+h.ew)/(max*2)*26}`).join(' '));
  if(sim.events[0]?.id!==lastEvent){lastEvent=sim.events[0]?.id;$('event-list').innerHTML=sim.events.slice(0,3).map(e=>`<div class="event-item"><i class="event-dot ${e.kind}"></i><span class="event-text" title="${e.detail}">${e.title}</span><span class="event-time">${duration(e.time)}</span></div>`).join('');}
}
// Ignore time spent in a hidden tab, but catch up all elapsed time after a slow visible frame.
document.addEventListener('visibilitychange',()=>{last=performance.now();});
function frame(now) {
  const dt=Math.max(0,(now-last)/1000);last=now;
  if(!paused && !document.hidden)sim.tick(dt*speed);
  updateSignalUI();scene?.update(dt);
  if(now-lastUi>180){updateUI();lastUi=now;}
  requestAnimationFrame(frame);
}
updateUI();requestAnimationFrame(frame);
window.__traffic={sim,get scene(){return scene;},get paused(){return paused;},get speed(){return speed;}};
