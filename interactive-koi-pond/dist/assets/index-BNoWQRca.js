var vl=Object.defineProperty;var _l=(i,t,e)=>t in i?vl(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var G=(i,t,e)=>_l(i,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))n(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(r){if(r.ep)return;r.ep=!0;const s=e(r);fetch(r.href,s)}})();class xl{constructor(){G(this,"ctx",null);G(this,"masterGain",null);G(this,"swimGain",null);G(this,"swimFilter",null);G(this,"rainGain",null);G(this,"rainBrightGain",null);G(this,"whirlGain",null);G(this,"whirlFilter",null);G(this,"noiseBuffer",null);G(this,"enabled",!1);G(this,"suspendTimer",null);G(this,"lastDropTime",0);G(this,"pentatonicNotes",[587.33,659.25,739.99,880,987.77,1174.66,1318.51,1479.98]);G(this,"handleVisibilityChange",()=>{!this.ctx||!this.masterGain||(document.hidden?this.ctx.state==="running"&&this.fadeOutAndSuspend(.18):this.enabled&&(this.suspendTimer!==null&&(window.clearTimeout(this.suspendTimer),this.suspendTimer=null),this.ctx.resume().then(()=>{if(!this.ctx||!this.masterGain||!this.enabled||document.hidden)return;const t=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(t),this.masterGain.gain.setValueAtTime(1e-4,t),this.masterGain.gain.linearRampToValueAtTime(.85,t+.35)}).catch(()=>{})))});document.addEventListener("visibilitychange",this.handleVisibilityChange)}isEnabled(){return this.enabled}ensureContext(){if(this.ctx)return!0;const t=window.AudioContext||window.webkitAudioContext;if(!t)return!1;const e=new t;this.ctx=e;const n=e.createGain();n.gain.setValueAtTime(1e-4,e.currentTime),n.connect(e.destination),this.masterGain=n;const r=e.sampleRate,s=r*3,a=e.createBuffer(2,s,r),o=e.createBuffer(2,s,r);for(let R=0;R<2;R++){const b=a.getChannelData(R),x=o.getChannelData(R);let P=0,N=0,F=0,V=0,X=0,W=0,$=0;for(let H=0;H<s;H++){const tt=Math.random()*2-1;b[H]=tt,P=.99886*P+tt*.0555179,N=.99332*N+tt*.0750759,F=.969*F+tt*.153852,V=.8665*V+tt*.3104856,X=.55*X+tt*.5329522,W=-.7616*W-tt*.016898,x[H]=(P+N+F+V+X+W+$+tt*.5362)*.065,$=tt*.115926}}this.noiseBuffer=a;const c=e.createBufferSource();c.buffer=o,c.loop=!0;const h=e.createBiquadFilter();h.type="bandpass",h.frequency.value=340,h.Q.value=.85;const u=e.createOscillator();u.frequency.value=.24;const d=e.createGain();d.gain.value=110,u.connect(d),d.connect(h.frequency),u.start();const l=e.createGain();l.gain.value=0,c.connect(h),h.connect(l),l.connect(n),c.start(),this.swimFilter=h,this.swimGain=l;const p=e.createBufferSource();p.buffer=o,p.loop=!0;const g=e.createBiquadFilter();g.type="lowpass",g.frequency.value=1850;const _=e.createGain();_.gain.value=0,p.connect(g),g.connect(_),_.connect(n),p.start();const m=e.createBufferSource();m.buffer=a,m.loop=!0;const f=e.createBiquadFilter();f.type="bandpass",f.frequency.value=3600,f.Q.value=.7;const M=e.createGain();M.gain.value=0,m.connect(f),f.connect(M),M.connect(n),m.start(),this.rainGain=_,this.rainBrightGain=M;const S=e.createBufferSource();S.buffer=o,S.loop=!0;const v=e.createBiquadFilter();v.type="bandpass",v.frequency.value=360,v.Q.value=1.6;const C=e.createOscillator();C.frequency.value=.62;const w=e.createGain();w.gain.value=175,C.connect(w),w.connect(v.frequency),C.start();const T=e.createGain();return T.gain.value=0,S.connect(v),v.connect(T),T.connect(n),S.start(),this.whirlFilter=v,this.whirlGain=T,!0}async setEnabled(t){if(this.enabled=t,this.suspendTimer!==null&&(window.clearTimeout(this.suspendTimer),this.suspendTimer=null),t){if(!this.ensureContext()||!this.ctx||!this.masterGain)return this.enabled=!1,!1;this.ctx.state==="suspended"&&await this.ctx.resume();const e=this.ctx.currentTime;return this.masterGain.gain.cancelScheduledValues(e),this.masterGain.gain.setValueAtTime(Math.max(1e-4,this.masterGain.gain.value),e),this.masterGain.gain.linearRampToValueAtTime(.85,e+.34),this.playMusicalDrop(.55),!0}else return this.fadeOutAndSuspend(.38),!1}async toggle(){return this.setEnabled(!this.enabled)}fadeOutAndSuspend(t){if(!this.ctx||!this.masterGain)return;this.suspendTimer!==null&&(window.clearTimeout(this.suspendTimer),this.suspendTimer=null);const n=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(n),this.masterGain.gain.setValueAtTime(Math.max(1e-4,this.masterGain.gain.value),n),this.masterGain.gain.exponentialRampToValueAtTime(1e-4,n+t),this.suspendTimer=window.setTimeout(()=>{this.suspendTimer=null,this.ctx&&(!this.enabled||document.hidden)&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})},Math.round(t*1e3)+45)}updateAmbience(t,e,n,r){if(!this.enabled||!this.ctx||this.ctx.state!=="running")return;const s=this.ctx.currentTime;if(this.swimGain&&this.swimFilter){const o=.028+Math.min(1,e/18)*(.045+Math.min(.05,t*.025));this.swimGain.gain.setTargetAtTime(o,s,.25),this.swimFilter.frequency.setTargetAtTime(280+Math.min(260,t*95),s,.3)}this.rainGain&&this.rainBrightGain&&(this.rainGain.gain.setTargetAtTime(n*.28,s,.22),this.rainBrightGain.gain.setTargetAtTime(n*.048,s,.22)),this.whirlGain&&this.whirlFilter&&(this.whirlGain.gain.setTargetAtTime(r*.26,s,.24),this.whirlFilter.Q.setTargetAtTime(1.2+r*1.1,s,.25))}playSplash(t=1){if(!this.enabled||!this.ctx||!this.masterGain||!this.noiseBuffer||document.hidden)return;const e=this.ctx,n=e.currentTime,r=Math.max(.45,Math.min(1.35,t)),s=e.createOscillator(),a=e.createGain();s.type="sine";const o=135+Math.random()*45;s.frequency.setValueAtTime(o,n),s.frequency.exponentialRampToValueAtTime(o*2.45,n+.13),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.24*r,n+.015),a.gain.exponentialRampToValueAtTime(1e-4,n+.22),s.connect(a),a.connect(this.masterGain),s.start(n),s.stop(n+.24);const c=e.createBufferSource();c.buffer=this.noiseBuffer;const h=e.createBiquadFilter();h.type="bandpass",h.Q.value=1.1,h.frequency.setValueAtTime(1950,n),h.frequency.exponentialRampToValueAtTime(620,n+.42);const u=e.createGain();u.gain.setValueAtTime(1e-4,n),u.gain.linearRampToValueAtTime(.24*r,n+.022),u.gain.exponentialRampToValueAtTime(1e-4,n+.46),c.connect(h),h.connect(u),u.connect(this.masterGain),c.start(n,Math.random()*1.5,.5);const d=3;for(let l=0;l<d;l++){const p=.16+l*.085+Math.random()*.06;this.scheduleWaterDropChime(n+p,.38*r,!0)}}playMusicalDrop(t=.5){if(!this.enabled||!this.ctx||!this.masterGain||document.hidden)return;const e=this.ctx.currentTime;e-this.lastDropTime<.075||(this.lastDropTime=e,this.scheduleWaterDropChime(e,Math.min(.85,Math.max(.2,t)),!0))}playRainDrop(){if(!this.enabled||!this.ctx||!this.masterGain||document.hidden)return;const t=this.ctx.currentTime;t-this.lastDropTime<.14||(this.lastDropTime=t,this.scheduleWaterDropChime(t,.16+Math.random()*.12,Math.random()<.55))}scheduleWaterDropChime(t,e,n){if(!this.ctx||!this.masterGain)return;const r=this.ctx,s=n?this.pentatonicNotes[Math.floor(Math.random()*this.pentatonicNotes.length)]:720+Math.random()*680,a=r.createOscillator();a.type="sine",a.frequency.setValueAtTime(s*.84,t),a.frequency.exponentialRampToValueAtTime(s,t+.028),a.frequency.exponentialRampToValueAtTime(s*1.015,t+.24);const o=r.createOscillator();o.type="triangle",o.frequency.setValueAtTime(s*2,t);const c=r.createGain();c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(.022*e,t+.008),c.gain.exponentialRampToValueAtTime(1e-4,t+.11);const h=r.createGain();h.gain.setValueAtTime(1e-4,t),h.gain.linearRampToValueAtTime(.11*e,t+.009),h.gain.exponentialRampToValueAtTime(1e-4,t+(n?.55:.18)),a.connect(h),o.connect(c),c.connect(h),h.connect(this.masterGain),a.start(t),o.start(t),a.stop(t+.6),o.stop(t+.15)}dispose(){document.removeEventListener("visibilitychange",this.handleVisibilityChange),this.suspendTimer!==null&&window.clearTimeout(this.suspendTimer),this.ctx&&(this.ctx.close().catch(()=>{}),this.ctx=null)}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ta="172",Ml=0,Sa=1,Sl=2,Lo=1,yl=2,sn=3,yn=0,Re=1,qe=2,Mn=0,ai=1,Mr=2,ya=3,ba=4,bl=5,Un=100,El=101,wl=102,Tl=103,Al=104,Cl=200,Rl=201,Pl=202,Dl=203,us=204,ds=205,Ll=206,Ul=207,Il=208,Fl=209,Nl=210,Ol=211,Bl=212,zl=213,Hl=214,fs=0,ps=1,ms=2,ci=3,gs=4,vs=5,_s=6,xs=7,Uo=0,kl=1,Gl=2,Sn=0,Vl=1,Wl=2,Xl=3,Io=4,ql=5,Yl=6,Zl=7,Fo=300,hi=301,ui=302,Ms=303,Ss=304,Rr=306,Fn=1e3,an=1001,ys=1002,Fe=1003,$l=1004,zi=1005,Ae=1006,Fr=1007,Nn=1008,Ke=1009,No=1010,Oo=1011,Ui=1012,ea=1013,On=1014,Ze=1015,gi=1016,na=1017,ia=1018,di=1020,Bo=35902,zo=1021,Ho=1022,Ce=1023,ko=1024,Go=1025,oi=1026,fi=1027,ra=1028,sa=1029,Vo=1030,aa=1031,oa=1033,pr=33776,mr=33777,gr=33778,vr=33779,bs=35840,Es=35841,ws=35842,Ts=35843,As=36196,Cs=37492,Rs=37496,Ps=37808,Ds=37809,Ls=37810,Us=37811,Is=37812,Fs=37813,Ns=37814,Os=37815,Bs=37816,zs=37817,Hs=37818,ks=37819,Gs=37820,Vs=37821,_r=36492,Ws=36494,Xs=36495,Wo=36283,qs=36284,Ys=36285,Zs=36286,Kl=3200,jl=3201,Jl=0,Ql=1,_n="",we="srgb",pi="srgb-linear",Sr="linear",Qt="srgb",kn=7680,Ea=519,tc=512,ec=513,nc=514,Xo=515,ic=516,rc=517,sc=518,ac=519,wa=35044,Nr=35048,Ta="300 es",on=2e3,yr=2001;class vi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const r=n.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}}const _e=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Aa=1234567;const Di=Math.PI/180,Ii=180/Math.PI;function _i(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(_e[i&255]+_e[i>>8&255]+_e[i>>16&255]+_e[i>>24&255]+"-"+_e[t&255]+_e[t>>8&255]+"-"+_e[t>>16&15|64]+_e[t>>24&255]+"-"+_e[e&63|128]+_e[e>>8&255]+"-"+_e[e>>16&255]+_e[e>>24&255]+_e[n&255]+_e[n>>8&255]+_e[n>>16&255]+_e[n>>24&255]).toLowerCase()}function zt(i,t,e){return Math.max(t,Math.min(e,i))}function la(i,t){return(i%t+t)%t}function oc(i,t,e,n,r){return n+(i-t)*(r-n)/(e-t)}function lc(i,t,e){return i!==t?(e-i)/(t-i):0}function Li(i,t,e){return(1-e)*i+e*t}function cc(i,t,e,n){return Li(i,t,1-Math.exp(-e*n))}function hc(i,t=1){return t-Math.abs(la(i,t*2)-t)}function uc(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function dc(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function fc(i,t){return i+Math.floor(Math.random()*(t-i+1))}function pc(i,t){return i+Math.random()*(t-i)}function mc(i){return i*(.5-Math.random())}function gc(i){i!==void 0&&(Aa=i);let t=Aa+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function vc(i){return i*Di}function _c(i){return i*Ii}function xc(i){return(i&i-1)===0&&i!==0}function Mc(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Sc(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function yc(i,t,e,n,r){const s=Math.cos,a=Math.sin,o=s(e/2),c=a(e/2),h=s((t+n)/2),u=a((t+n)/2),d=s((t-n)/2),l=a((t-n)/2),p=s((n-t)/2),g=a((n-t)/2);switch(r){case"XYX":i.set(o*u,c*d,c*l,o*h);break;case"YZY":i.set(c*l,o*u,c*d,o*h);break;case"ZXZ":i.set(c*d,c*l,o*u,o*h);break;case"XZX":i.set(o*u,c*g,c*p,o*h);break;case"YXY":i.set(c*p,o*u,c*g,o*h);break;case"ZYZ":i.set(c*g,c*p,o*u,o*h);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function ii(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function be(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const qt={DEG2RAD:Di,RAD2DEG:Ii,generateUUID:_i,clamp:zt,euclideanModulo:la,mapLinear:oc,inverseLerp:lc,lerp:Li,damp:cc,pingpong:hc,smoothstep:uc,smootherstep:dc,randInt:fc,randFloat:pc,randFloatSpread:mc,seededRandom:gc,degToRad:vc,radToDeg:_c,isPowerOfTwo:xc,ceilPowerOfTwo:Mc,floorPowerOfTwo:Sc,setQuaternionFromProperEuler:yc,normalize:be,denormalize:ii};class Ht{constructor(t=0,e=0){Ht.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6],this.y=r[1]*e+r[4]*n+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*n-a*r+t.x,this.y=s*r+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ut{constructor(t,e,n,r,s,a,o,c,h){Ut.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,a,o,c,h)}set(t,e,n,r,s,a,o,c,h){const u=this.elements;return u[0]=t,u[1]=r,u[2]=o,u[3]=e,u[4]=s,u[5]=c,u[6]=n,u[7]=a,u[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,r=e.elements,s=this.elements,a=n[0],o=n[3],c=n[6],h=n[1],u=n[4],d=n[7],l=n[2],p=n[5],g=n[8],_=r[0],m=r[3],f=r[6],M=r[1],S=r[4],v=r[7],C=r[2],w=r[5],T=r[8];return s[0]=a*_+o*M+c*C,s[3]=a*m+o*S+c*w,s[6]=a*f+o*v+c*T,s[1]=h*_+u*M+d*C,s[4]=h*m+u*S+d*w,s[7]=h*f+u*v+d*T,s[2]=l*_+p*M+g*C,s[5]=l*m+p*S+g*w,s[8]=l*f+p*v+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],h=t[7],u=t[8];return e*a*u-e*o*h-n*s*u+n*o*c+r*s*h-r*a*c}invert(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],h=t[7],u=t[8],d=u*a-o*h,l=o*c-u*s,p=h*s-a*c,g=e*d+n*l+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=d*_,t[1]=(r*h-u*n)*_,t[2]=(o*n-r*a)*_,t[3]=l*_,t[4]=(u*e-r*c)*_,t[5]=(r*s-o*e)*_,t[6]=p*_,t[7]=(n*c-h*e)*_,t[8]=(a*e-n*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,r,s,a,o){const c=Math.cos(s),h=Math.sin(s);return this.set(n*c,n*h,-n*(c*a+h*o)+a+t,-r*h,r*c,-r*(-h*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Or.makeScale(t,e)),this}rotate(t){return this.premultiply(Or.makeRotation(-t)),this}translate(t,e){return this.premultiply(Or.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let r=0;r<9;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Or=new Ut;function qo(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function br(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function bc(){const i=br("canvas");return i.style.display="block",i}const Ca={};function ri(i){i in Ca||(Ca[i]=!0,console.warn(i))}function Ec(i,t,e){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}function wc(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Tc(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Ra=new Ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pa=new Ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ac(){const i={enabled:!0,workingColorSpace:pi,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===Qt&&(r.r=ln(r.r),r.g=ln(r.g),r.b=ln(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Qt&&(r.r=li(r.r),r.g=li(r.g),r.b=li(r.b))),r},fromWorkingColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},toWorkingColorSpace:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===_n?Sr:this.spaces[r].transfer},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[pi]:{primaries:t,whitePoint:n,transfer:Sr,toXYZ:Ra,fromXYZ:Pa,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:we},outputColorSpaceConfig:{drawingBufferColorSpace:we}},[we]:{primaries:t,whitePoint:n,transfer:Qt,toXYZ:Ra,fromXYZ:Pa,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:we}}}),i}const Zt=Ac();function ln(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function li(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Gn;class Cc{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Gn===void 0&&(Gn=br("canvas")),Gn.width=t.width,Gn.height=t.height;const n=Gn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Gn}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=br("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const r=n.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=ln(s[a]/255)*255;return n.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ln(e[n]/255)*255):e[n]=ln(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Rc=0;class Yo{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Rc++}),this.uuid=_i(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(Br(r[a].image)):s.push(Br(r[a]))}else s=Br(r);n.url=s}return e||(t.images[this.uuid]=n),n}}function Br(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Cc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Pc=0;class Se extends vi{constructor(t=Se.DEFAULT_IMAGE,e=Se.DEFAULT_MAPPING,n=an,r=an,s=Ae,a=Nn,o=Ce,c=Ke,h=Se.DEFAULT_ANISOTROPY,u=_n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Pc++}),this.uuid=_i(),this.name="",this.source=new Yo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ht(0,0),this.repeat=new Ht(1,1),this.center=new Ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ut,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fo)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Fn:t.x=t.x-Math.floor(t.x);break;case an:t.x=t.x<0?0:1;break;case ys:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Fn:t.y=t.y-Math.floor(t.y);break;case an:t.y=t.y<0?0:1;break;case ys:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Se.DEFAULT_IMAGE=null;Se.DEFAULT_MAPPING=Fo;Se.DEFAULT_ANISOTROPY=1;class re{constructor(t=0,e=0,n=0,r=1){re.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,r){return this.x=t,this.y=e,this.z=n,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*n+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*n+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*n+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,r,s;const c=t.elements,h=c[0],u=c[4],d=c[8],l=c[1],p=c[5],g=c[9],_=c[2],m=c[6],f=c[10];if(Math.abs(u-l)<.01&&Math.abs(d-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+l)<.1&&Math.abs(d+_)<.1&&Math.abs(g+m)<.1&&Math.abs(h+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(h+1)/2,v=(p+1)/2,C=(f+1)/2,w=(u+l)/4,T=(d+_)/4,R=(g+m)/4;return S>v&&S>C?S<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(S),r=w/n,s=T/n):v>C?v<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(v),n=w/r,s=R/r):C<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(C),n=T/s,r=R/s),this.set(n,r,s,e),this}let M=Math.sqrt((m-g)*(m-g)+(d-_)*(d-_)+(l-u)*(l-u));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(d-_)/M,this.z=(l-u)/M,this.w=Math.acos((h+p+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this.w=zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this.w=zt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Dc extends vi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new re(0,0,t,e),this.scissorTest=!1,this.viewport=new re(0,0,t,e);const r={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ae,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const s=new Se(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,r=t.textures.length;n<r;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;const e=Object.assign({},t.texture.image);return this.texture.source=new Yo(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class bn extends Dc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Zo extends Se{constructor(t=null,e=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=an,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Lc extends Se{constructor(t=null,e=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=an,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Fi{constructor(t=0,e=0,n=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=r}static slerpFlat(t,e,n,r,s,a,o){let c=n[r+0],h=n[r+1],u=n[r+2],d=n[r+3];const l=s[a+0],p=s[a+1],g=s[a+2],_=s[a+3];if(o===0){t[e+0]=c,t[e+1]=h,t[e+2]=u,t[e+3]=d;return}if(o===1){t[e+0]=l,t[e+1]=p,t[e+2]=g,t[e+3]=_;return}if(d!==_||c!==l||h!==p||u!==g){let m=1-o;const f=c*l+h*p+u*g+d*_,M=f>=0?1:-1,S=1-f*f;if(S>Number.EPSILON){const C=Math.sqrt(S),w=Math.atan2(C,f*M);m=Math.sin(m*w)/C,o=Math.sin(o*w)/C}const v=o*M;if(c=c*m+l*v,h=h*m+p*v,u=u*m+g*v,d=d*m+_*v,m===1-o){const C=1/Math.sqrt(c*c+h*h+u*u+d*d);c*=C,h*=C,u*=C,d*=C}}t[e]=c,t[e+1]=h,t[e+2]=u,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,r,s,a){const o=n[r],c=n[r+1],h=n[r+2],u=n[r+3],d=s[a],l=s[a+1],p=s[a+2],g=s[a+3];return t[e]=o*g+u*d+c*p-h*l,t[e+1]=c*g+u*l+h*d-o*p,t[e+2]=h*g+u*p+o*l-c*d,t[e+3]=u*g-o*d-c*l-h*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,r){return this._x=t,this._y=e,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,c=Math.sin,h=o(n/2),u=o(r/2),d=o(s/2),l=c(n/2),p=c(r/2),g=c(s/2);switch(a){case"XYZ":this._x=l*u*d+h*p*g,this._y=h*p*d-l*u*g,this._z=h*u*g+l*p*d,this._w=h*u*d-l*p*g;break;case"YXZ":this._x=l*u*d+h*p*g,this._y=h*p*d-l*u*g,this._z=h*u*g-l*p*d,this._w=h*u*d+l*p*g;break;case"ZXY":this._x=l*u*d-h*p*g,this._y=h*p*d+l*u*g,this._z=h*u*g+l*p*d,this._w=h*u*d-l*p*g;break;case"ZYX":this._x=l*u*d-h*p*g,this._y=h*p*d+l*u*g,this._z=h*u*g-l*p*d,this._w=h*u*d+l*p*g;break;case"YZX":this._x=l*u*d+h*p*g,this._y=h*p*d+l*u*g,this._z=h*u*g-l*p*d,this._w=h*u*d-l*p*g;break;case"XZY":this._x=l*u*d-h*p*g,this._y=h*p*d-l*u*g,this._z=h*u*g+l*p*d,this._w=h*u*d+l*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,r=Math.sin(n);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],r=e[4],s=e[8],a=e[1],o=e[5],c=e[9],h=e[2],u=e[6],d=e[10],l=n+o+d;if(l>0){const p=.5/Math.sqrt(l+1);this._w=.25/p,this._x=(u-c)*p,this._y=(s-h)*p,this._z=(a-r)*p}else if(n>o&&n>d){const p=2*Math.sqrt(1+n-o-d);this._w=(u-c)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+h)/p}else if(o>d){const p=2*Math.sqrt(1+o-n-d);this._w=(s-h)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(c+u)/p}else{const p=2*Math.sqrt(1+d-n-o);this._w=(a-r)/p,this._x=(s+h)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(zt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const r=Math.min(1,e/n);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,r=t._y,s=t._z,a=t._w,o=e._x,c=e._y,h=e._z,u=e._w;return this._x=n*u+a*o+r*h-s*c,this._y=r*u+a*c+s*o-n*h,this._z=s*u+a*h+n*c-r*o,this._w=a*u-n*o-r*c-s*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,r=this._y,s=this._z,a=this._w;let o=a*t._w+n*t._x+r*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=r,this._z=s,this;const c=1-o*o;if(c<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*r+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}const h=Math.sqrt(c),u=Math.atan2(h,o),d=Math.sin((1-e)*u)/h,l=Math.sin(e*u)/h;return this._w=a*d+this._w*l,this._x=n*d+this._x*l,this._y=r*d+this._y*l,this._z=s*d+this._z*l,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class O{constructor(t=0,e=0,n=0){O.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Da.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Da.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*r,this.y=s[1]*e+s[4]*n+s[7]*r,this.z=s[2]*e+s[5]*n+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*n+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*n+s[10]*r+s[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,r=this.z,s=t.x,a=t.y,o=t.z,c=t.w,h=2*(a*r-o*n),u=2*(o*e-s*r),d=2*(s*n-a*e);return this.x=e+c*h+a*d-o*u,this.y=n+c*u+o*h-s*d,this.z=r+c*d+s*u-a*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*r,this.y=s[1]*e+s[5]*n+s[9]*r,this.z=s[2]*e+s[6]*n+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,r=t.y,s=t.z,a=e.x,o=e.y,c=e.z;return this.x=r*c-s*o,this.y=s*a-n*c,this.z=n*o-r*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zr.copy(this).projectOnVector(t),this.sub(zr)}reflect(t){return this.sub(zr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,r=this.z-t.z;return e*e+n*n+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const r=Math.sin(e)*t;return this.x=r*Math.sin(n),this.y=Math.cos(e)*t,this.z=r*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const zr=new O,Da=new Fi;class Bn{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ve.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ve.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Ve.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Ve):Ve.fromBufferAttribute(s,a),Ve.applyMatrix4(t.matrixWorld),this.expandByPoint(Ve);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Hi.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Hi.copy(n.boundingBox)),Hi.applyMatrix4(t.matrixWorld),this.union(Hi)}const r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ve),Ve.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(yi),ki.subVectors(this.max,yi),Vn.subVectors(t.a,yi),Wn.subVectors(t.b,yi),Xn.subVectors(t.c,yi),un.subVectors(Wn,Vn),dn.subVectors(Xn,Wn),Tn.subVectors(Vn,Xn);let e=[0,-un.z,un.y,0,-dn.z,dn.y,0,-Tn.z,Tn.y,un.z,0,-un.x,dn.z,0,-dn.x,Tn.z,0,-Tn.x,-un.y,un.x,0,-dn.y,dn.x,0,-Tn.y,Tn.x,0];return!Hr(e,Vn,Wn,Xn,ki)||(e=[1,0,0,0,1,0,0,0,1],!Hr(e,Vn,Wn,Xn,ki))?!1:(Gi.crossVectors(un,dn),e=[Gi.x,Gi.y,Gi.z],Hr(e,Vn,Wn,Xn,ki))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ve).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ve).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Je[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Je[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Je[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Je[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Je[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Je[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Je[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Je[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Je),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Je=[new O,new O,new O,new O,new O,new O,new O,new O],Ve=new O,Hi=new Bn,Vn=new O,Wn=new O,Xn=new O,un=new O,dn=new O,Tn=new O,yi=new O,ki=new O,Gi=new O,An=new O;function Hr(i,t,e,n,r){for(let s=0,a=i.length-3;s<=a;s+=3){An.fromArray(i,s);const o=r.x*Math.abs(An.x)+r.y*Math.abs(An.y)+r.z*Math.abs(An.z),c=t.dot(An),h=e.dot(An),u=n.dot(An);if(Math.max(-Math.max(c,h,u),Math.min(c,h,u))>o)return!1}return!0}const Uc=new Bn,bi=new O,kr=new O;class zn{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Uc.setFromPoints(t).getCenter(n);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;bi.subVectors(t,this.center);const e=bi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),r=(n-this.radius)*.5;this.center.addScaledVector(bi,r/n),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(kr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(bi.copy(t.center).add(kr)),this.expandByPoint(bi.copy(t.center).sub(kr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Qe=new O,Gr=new O,Vi=new O,fn=new O,Vr=new O,Wi=new O,Wr=new O;class Pr{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Qe)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Qe.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Qe.copy(this.origin).addScaledVector(this.direction,e),Qe.distanceToSquared(t))}distanceSqToSegment(t,e,n,r){Gr.copy(t).add(e).multiplyScalar(.5),Vi.copy(e).sub(t).normalize(),fn.copy(this.origin).sub(Gr);const s=t.distanceTo(e)*.5,a=-this.direction.dot(Vi),o=fn.dot(this.direction),c=-fn.dot(Vi),h=fn.lengthSq(),u=Math.abs(1-a*a);let d,l,p,g;if(u>0)if(d=a*c-o,l=a*o-c,g=s*u,d>=0)if(l>=-g)if(l<=g){const _=1/u;d*=_,l*=_,p=d*(d+a*l+2*o)+l*(a*d+l+2*c)+h}else l=s,d=Math.max(0,-(a*l+o)),p=-d*d+l*(l+2*c)+h;else l=-s,d=Math.max(0,-(a*l+o)),p=-d*d+l*(l+2*c)+h;else l<=-g?(d=Math.max(0,-(-a*s+o)),l=d>0?-s:Math.min(Math.max(-s,-c),s),p=-d*d+l*(l+2*c)+h):l<=g?(d=0,l=Math.min(Math.max(-s,-c),s),p=l*(l+2*c)+h):(d=Math.max(0,-(a*s+o)),l=d>0?s:Math.min(Math.max(-s,-c),s),p=-d*d+l*(l+2*c)+h);else l=a>0?-s:s,d=Math.max(0,-(a*l+o)),p=-d*d+l*(l+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,d),r&&r.copy(Gr).addScaledVector(Vi,l),p}intersectSphere(t,e){Qe.subVectors(t.center,this.origin);const n=Qe.dot(this.direction),r=Qe.dot(Qe)-n*n,s=t.radius*t.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,r,s,a,o,c;const h=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,l=this.origin;return h>=0?(n=(t.min.x-l.x)*h,r=(t.max.x-l.x)*h):(n=(t.max.x-l.x)*h,r=(t.min.x-l.x)*h),u>=0?(s=(t.min.y-l.y)*u,a=(t.max.y-l.y)*u):(s=(t.max.y-l.y)*u,a=(t.min.y-l.y)*u),n>a||s>r||((s>n||isNaN(n))&&(n=s),(a<r||isNaN(r))&&(r=a),d>=0?(o=(t.min.z-l.z)*d,c=(t.max.z-l.z)*d):(o=(t.max.z-l.z)*d,c=(t.min.z-l.z)*d),n>c||o>r)||((o>n||n!==n)&&(n=o),(c<r||r!==r)&&(r=c),r<0)?null:this.at(n>=0?n:r,e)}intersectsBox(t){return this.intersectBox(t,Qe)!==null}intersectTriangle(t,e,n,r,s){Vr.subVectors(e,t),Wi.subVectors(n,t),Wr.crossVectors(Vr,Wi);let a=this.direction.dot(Wr),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fn.subVectors(this.origin,t);const c=o*this.direction.dot(Wi.crossVectors(fn,Wi));if(c<0)return null;const h=o*this.direction.dot(Vr.cross(fn));if(h<0||c+h>a)return null;const u=-o*fn.dot(Wr);return u<0?null:this.at(u/a,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ee{constructor(t,e,n,r,s,a,o,c,h,u,d,l,p,g,_,m){ee.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,a,o,c,h,u,d,l,p,g,_,m)}set(t,e,n,r,s,a,o,c,h,u,d,l,p,g,_,m){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=r,f[1]=s,f[5]=a,f[9]=o,f[13]=c,f[2]=h,f[6]=u,f[10]=d,f[14]=l,f[3]=p,f[7]=g,f[11]=_,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ee().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,r=1/qn.setFromMatrixColumn(t,0).length(),s=1/qn.setFromMatrixColumn(t,1).length(),a=1/qn.setFromMatrixColumn(t,2).length();return e[0]=n[0]*r,e[1]=n[1]*r,e[2]=n[2]*r,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,r=t.y,s=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(r),h=Math.sin(r),u=Math.cos(s),d=Math.sin(s);if(t.order==="XYZ"){const l=a*u,p=a*d,g=o*u,_=o*d;e[0]=c*u,e[4]=-c*d,e[8]=h,e[1]=p+g*h,e[5]=l-_*h,e[9]=-o*c,e[2]=_-l*h,e[6]=g+p*h,e[10]=a*c}else if(t.order==="YXZ"){const l=c*u,p=c*d,g=h*u,_=h*d;e[0]=l+_*o,e[4]=g*o-p,e[8]=a*h,e[1]=a*d,e[5]=a*u,e[9]=-o,e[2]=p*o-g,e[6]=_+l*o,e[10]=a*c}else if(t.order==="ZXY"){const l=c*u,p=c*d,g=h*u,_=h*d;e[0]=l-_*o,e[4]=-a*d,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*u,e[9]=_-l*o,e[2]=-a*h,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const l=a*u,p=a*d,g=o*u,_=o*d;e[0]=c*u,e[4]=g*h-p,e[8]=l*h+_,e[1]=c*d,e[5]=_*h+l,e[9]=p*h-g,e[2]=-h,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const l=a*c,p=a*h,g=o*c,_=o*h;e[0]=c*u,e[4]=_-l*d,e[8]=g*d+p,e[1]=d,e[5]=a*u,e[9]=-o*u,e[2]=-h*u,e[6]=p*d+g,e[10]=l-_*d}else if(t.order==="XZY"){const l=a*c,p=a*h,g=o*c,_=o*h;e[0]=c*u,e[4]=-d,e[8]=h*u,e[1]=l*d+_,e[5]=a*u,e[9]=p*d-g,e[2]=g*d-p,e[6]=o*u,e[10]=_*d+l}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ic,t,Fc)}lookAt(t,e,n){const r=this.elements;return Ue.subVectors(t,e),Ue.lengthSq()===0&&(Ue.z=1),Ue.normalize(),pn.crossVectors(n,Ue),pn.lengthSq()===0&&(Math.abs(n.z)===1?Ue.x+=1e-4:Ue.z+=1e-4,Ue.normalize(),pn.crossVectors(n,Ue)),pn.normalize(),Xi.crossVectors(Ue,pn),r[0]=pn.x,r[4]=Xi.x,r[8]=Ue.x,r[1]=pn.y,r[5]=Xi.y,r[9]=Ue.y,r[2]=pn.z,r[6]=Xi.z,r[10]=Ue.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,r=e.elements,s=this.elements,a=n[0],o=n[4],c=n[8],h=n[12],u=n[1],d=n[5],l=n[9],p=n[13],g=n[2],_=n[6],m=n[10],f=n[14],M=n[3],S=n[7],v=n[11],C=n[15],w=r[0],T=r[4],R=r[8],b=r[12],x=r[1],P=r[5],N=r[9],F=r[13],V=r[2],X=r[6],W=r[10],$=r[14],H=r[3],tt=r[7],J=r[11],at=r[15];return s[0]=a*w+o*x+c*V+h*H,s[4]=a*T+o*P+c*X+h*tt,s[8]=a*R+o*N+c*W+h*J,s[12]=a*b+o*F+c*$+h*at,s[1]=u*w+d*x+l*V+p*H,s[5]=u*T+d*P+l*X+p*tt,s[9]=u*R+d*N+l*W+p*J,s[13]=u*b+d*F+l*$+p*at,s[2]=g*w+_*x+m*V+f*H,s[6]=g*T+_*P+m*X+f*tt,s[10]=g*R+_*N+m*W+f*J,s[14]=g*b+_*F+m*$+f*at,s[3]=M*w+S*x+v*V+C*H,s[7]=M*T+S*P+v*X+C*tt,s[11]=M*R+S*N+v*W+C*J,s[15]=M*b+S*F+v*$+C*at,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],r=t[8],s=t[12],a=t[1],o=t[5],c=t[9],h=t[13],u=t[2],d=t[6],l=t[10],p=t[14],g=t[3],_=t[7],m=t[11],f=t[15];return g*(+s*c*d-r*h*d-s*o*l+n*h*l+r*o*p-n*c*p)+_*(+e*c*p-e*h*l+s*a*l-r*a*p+r*h*u-s*c*u)+m*(+e*h*d-e*o*p-s*a*d+n*a*p+s*o*u-n*h*u)+f*(-r*o*u-e*c*d+e*o*l+r*a*d-n*a*l+n*c*u)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],h=t[7],u=t[8],d=t[9],l=t[10],p=t[11],g=t[12],_=t[13],m=t[14],f=t[15],M=d*m*h-_*l*h+_*c*p-o*m*p-d*c*f+o*l*f,S=g*l*h-u*m*h-g*c*p+a*m*p+u*c*f-a*l*f,v=u*_*h-g*d*h+g*o*p-a*_*p-u*o*f+a*d*f,C=g*d*c-u*_*c-g*o*l+a*_*l+u*o*m-a*d*m,w=e*M+n*S+r*v+s*C;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/w;return t[0]=M*T,t[1]=(_*l*s-d*m*s-_*r*p+n*m*p+d*r*f-n*l*f)*T,t[2]=(o*m*s-_*c*s+_*r*h-n*m*h-o*r*f+n*c*f)*T,t[3]=(d*c*s-o*l*s-d*r*h+n*l*h+o*r*p-n*c*p)*T,t[4]=S*T,t[5]=(u*m*s-g*l*s+g*r*p-e*m*p-u*r*f+e*l*f)*T,t[6]=(g*c*s-a*m*s-g*r*h+e*m*h+a*r*f-e*c*f)*T,t[7]=(a*l*s-u*c*s+u*r*h-e*l*h-a*r*p+e*c*p)*T,t[8]=v*T,t[9]=(g*d*s-u*_*s-g*n*p+e*_*p+u*n*f-e*d*f)*T,t[10]=(a*_*s-g*o*s+g*n*h-e*_*h-a*n*f+e*o*f)*T,t[11]=(u*o*s-a*d*s-u*n*h+e*d*h+a*n*p-e*o*p)*T,t[12]=C*T,t[13]=(u*_*r-g*d*r+g*n*l-e*_*l-u*n*m+e*d*m)*T,t[14]=(g*o*r-a*_*r-g*n*c+e*_*c+a*n*m-e*o*m)*T,t[15]=(a*d*r-u*o*r+u*n*c-e*d*c-a*n*l+e*o*l)*T,this}scale(t){const e=this.elements,n=t.x,r=t.y,s=t.z;return e[0]*=n,e[4]*=r,e[8]*=s,e[1]*=n,e[5]*=r,e[9]*=s,e[2]*=n,e[6]*=r,e[10]*=s,e[3]*=n,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,r))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),r=Math.sin(e),s=1-n,a=t.x,o=t.y,c=t.z,h=s*a,u=s*o;return this.set(h*a+n,h*o-r*c,h*c+r*o,0,h*o+r*c,u*o+n,u*c-r*a,0,h*c-r*o,u*c+r*a,s*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,r,s,a){return this.set(1,n,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,n){const r=this.elements,s=e._x,a=e._y,o=e._z,c=e._w,h=s+s,u=a+a,d=o+o,l=s*h,p=s*u,g=s*d,_=a*u,m=a*d,f=o*d,M=c*h,S=c*u,v=c*d,C=n.x,w=n.y,T=n.z;return r[0]=(1-(_+f))*C,r[1]=(p+v)*C,r[2]=(g-S)*C,r[3]=0,r[4]=(p-v)*w,r[5]=(1-(l+f))*w,r[6]=(m+M)*w,r[7]=0,r[8]=(g+S)*T,r[9]=(m-M)*T,r[10]=(1-(l+_))*T,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,n){const r=this.elements;let s=qn.set(r[0],r[1],r[2]).length();const a=qn.set(r[4],r[5],r[6]).length(),o=qn.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],We.copy(this);const h=1/s,u=1/a,d=1/o;return We.elements[0]*=h,We.elements[1]*=h,We.elements[2]*=h,We.elements[4]*=u,We.elements[5]*=u,We.elements[6]*=u,We.elements[8]*=d,We.elements[9]*=d,We.elements[10]*=d,e.setFromRotationMatrix(We),n.x=s,n.y=a,n.z=o,this}makePerspective(t,e,n,r,s,a,o=on){const c=this.elements,h=2*s/(e-t),u=2*s/(n-r),d=(e+t)/(e-t),l=(n+r)/(n-r);let p,g;if(o===on)p=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===yr)p=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=l,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,r,s,a,o=on){const c=this.elements,h=1/(e-t),u=1/(n-r),d=1/(a-s),l=(e+t)*h,p=(n+r)*u;let g,_;if(o===on)g=(a+s)*d,_=-2*d;else if(o===yr)g=s*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*h,c[4]=0,c[8]=0,c[12]=-l,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let r=0;r<16;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const qn=new O,We=new ee,Ic=new O(0,0,0),Fc=new O(1,1,1),pn=new O,Xi=new O,Ue=new O,La=new ee,Ua=new Fi;class hn{constructor(t=0,e=0,n=0,r=hn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,r=this._order){return this._x=t,this._y=e,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const r=t.elements,s=r[0],a=r[4],o=r[8],c=r[1],h=r[5],u=r[9],d=r[2],l=r[6],p=r[10];switch(e){case"XYZ":this._y=Math.asin(zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(l,h),this._z=0);break;case"YXZ":this._x=Math.asin(-zt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(zt(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-zt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(l,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(zt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,h),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(l,h),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return La.makeRotationFromQuaternion(t),this.setFromRotationMatrix(La,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ua.setFromEuler(this),this.setFromQuaternion(Ua,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}hn.DEFAULT_ORDER="XYZ";class ca{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Nc=0;const Ia=new O,Yn=new Fi,tn=new ee,qi=new O,Ei=new O,Oc=new O,Bc=new Fi,Fa=new O(1,0,0),Na=new O(0,1,0),Oa=new O(0,0,1),Ba={type:"added"},zc={type:"removed"},Zn={type:"childadded",child:null},Xr={type:"childremoved",child:null};class me extends vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Nc++}),this.uuid=_i(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=me.DEFAULT_UP.clone();const t=new O,e=new hn,n=new Fi,r=new O(1,1,1);function s(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ee},normalMatrix:{value:new Ut}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=me.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ca,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Yn.setFromAxisAngle(t,e),this.quaternion.multiply(Yn),this}rotateOnWorldAxis(t,e){return Yn.setFromAxisAngle(t,e),this.quaternion.premultiply(Yn),this}rotateX(t){return this.rotateOnAxis(Fa,t)}rotateY(t){return this.rotateOnAxis(Na,t)}rotateZ(t){return this.rotateOnAxis(Oa,t)}translateOnAxis(t,e){return Ia.copy(t).applyQuaternion(this.quaternion),this.position.add(Ia.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Fa,t)}translateY(t){return this.translateOnAxis(Na,t)}translateZ(t){return this.translateOnAxis(Oa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(tn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?qi.copy(t):qi.set(t,e,n);const r=this.parent;this.updateWorldMatrix(!0,!1),Ei.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?tn.lookAt(Ei,qi,this.up):tn.lookAt(qi,Ei,this.up),this.quaternion.setFromRotationMatrix(tn),r&&(tn.extractRotation(r.matrixWorld),Yn.setFromRotationMatrix(tn),this.quaternion.premultiply(Yn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ba),Zn.child=t,this.dispatchEvent(Zn),Zn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(zc),Xr.child=t,this.dispatchEvent(Xr),Xr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),tn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),tn.multiply(t.parent.matrixWorld)),t.applyMatrix4(tn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ba),Zn.child=t,this.dispatchEvent(Zn),Zn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,r=this.children.length;n<r;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ei,t,Oc),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ei,Bc,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let h=0,u=c.length;h<u;h++){const d=c[h];s(t.shapes,d)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(s(t.materials,this.material[c]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];r.animations.push(s(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),h=a(t.textures),u=a(t.images),d=a(t.shapes),l=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),u.length>0&&(n.images=u),d.length>0&&(n.shapes=d),l.length>0&&(n.skeletons=l),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=r,n;function a(o){const c=[];for(const h in o){const u=o[h];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const r=t.children[n];this.add(r.clone())}return this}}me.DEFAULT_UP=new O(0,1,0);me.DEFAULT_MATRIX_AUTO_UPDATE=!0;me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Xe=new O,en=new O,qr=new O,nn=new O,$n=new O,Kn=new O,za=new O,Yr=new O,Zr=new O,$r=new O,Kr=new re,jr=new re,Jr=new re;class Ye{constructor(t=new O,e=new O,n=new O){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,r){r.subVectors(n,e),Xe.subVectors(t,e),r.cross(Xe);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,n,r,s){Xe.subVectors(r,e),en.subVectors(n,e),qr.subVectors(t,e);const a=Xe.dot(Xe),o=Xe.dot(en),c=Xe.dot(qr),h=en.dot(en),u=en.dot(qr),d=a*h-o*o;if(d===0)return s.set(0,0,0),null;const l=1/d,p=(h*c-o*u)*l,g=(a*u-o*c)*l;return s.set(1-p-g,g,p)}static containsPoint(t,e,n,r){return this.getBarycoord(t,e,n,r,nn)===null?!1:nn.x>=0&&nn.y>=0&&nn.x+nn.y<=1}static getInterpolation(t,e,n,r,s,a,o,c){return this.getBarycoord(t,e,n,r,nn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,nn.x),c.addScaledVector(a,nn.y),c.addScaledVector(o,nn.z),c)}static getInterpolatedAttribute(t,e,n,r,s,a){return Kr.setScalar(0),jr.setScalar(0),Jr.setScalar(0),Kr.fromBufferAttribute(t,e),jr.fromBufferAttribute(t,n),Jr.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(Kr,s.x),a.addScaledVector(jr,s.y),a.addScaledVector(Jr,s.z),a}static isFrontFacing(t,e,n,r){return Xe.subVectors(n,e),en.subVectors(t,e),Xe.cross(en).dot(r)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,r){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,n,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Xe.subVectors(this.c,this.b),en.subVectors(this.a,this.b),Xe.cross(en).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ye.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ye.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,r,s){return Ye.getInterpolation(t,this.a,this.b,this.c,e,n,r,s)}containsPoint(t){return Ye.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ye.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,r=this.b,s=this.c;let a,o;$n.subVectors(r,n),Kn.subVectors(s,n),Yr.subVectors(t,n);const c=$n.dot(Yr),h=Kn.dot(Yr);if(c<=0&&h<=0)return e.copy(n);Zr.subVectors(t,r);const u=$n.dot(Zr),d=Kn.dot(Zr);if(u>=0&&d<=u)return e.copy(r);const l=c*d-u*h;if(l<=0&&c>=0&&u<=0)return a=c/(c-u),e.copy(n).addScaledVector($n,a);$r.subVectors(t,s);const p=$n.dot($r),g=Kn.dot($r);if(g>=0&&p<=g)return e.copy(s);const _=p*h-c*g;if(_<=0&&h>=0&&g<=0)return o=h/(h-g),e.copy(n).addScaledVector(Kn,o);const m=u*g-p*d;if(m<=0&&d-u>=0&&p-g>=0)return za.subVectors(s,r),o=(d-u)/(d-u+(p-g)),e.copy(r).addScaledVector(za,o);const f=1/(m+_+l);return a=_*f,o=l*f,e.copy(n).addScaledVector($n,a).addScaledVector(Kn,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const $o={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mn={h:0,s:0,l:0},Yi={h:0,s:0,l:0};function Qr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Pt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=we){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Zt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,r=Zt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Zt.toWorkingColorSpace(this,r),this}setHSL(t,e,n,r=Zt.workingColorSpace){if(t=la(t,1),e=zt(e,0,1),n=zt(n,0,1),e===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+e):n+e-n*e,a=2*n-s;this.r=Qr(a,s,t+1/3),this.g=Qr(a,s,t),this.b=Qr(a,s,t-1/3)}return Zt.toWorkingColorSpace(this,r),this}setStyle(t,e=we){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=we){const n=$o[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ln(t.r),this.g=ln(t.g),this.b=ln(t.b),this}copyLinearToSRGB(t){return this.r=li(t.r),this.g=li(t.g),this.b=li(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=we){return Zt.fromWorkingColorSpace(xe.copy(this),t),Math.round(zt(xe.r*255,0,255))*65536+Math.round(zt(xe.g*255,0,255))*256+Math.round(zt(xe.b*255,0,255))}getHexString(t=we){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Zt.workingColorSpace){Zt.fromWorkingColorSpace(xe.copy(this),e);const n=xe.r,r=xe.g,s=xe.b,a=Math.max(n,r,s),o=Math.min(n,r,s);let c,h;const u=(o+a)/2;if(o===a)c=0,h=0;else{const d=a-o;switch(h=u<=.5?d/(a+o):d/(2-a-o),a){case n:c=(r-s)/d+(r<s?6:0);break;case r:c=(s-n)/d+2;break;case s:c=(n-r)/d+4;break}c/=6}return t.h=c,t.s=h,t.l=u,t}getRGB(t,e=Zt.workingColorSpace){return Zt.fromWorkingColorSpace(xe.copy(this),e),t.r=xe.r,t.g=xe.g,t.b=xe.b,t}getStyle(t=we){Zt.fromWorkingColorSpace(xe.copy(this),t);const e=xe.r,n=xe.g,r=xe.b;return t!==we?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(t,e,n){return this.getHSL(mn),this.setHSL(mn.h+t,mn.s+e,mn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(mn),t.getHSL(Yi);const n=Li(mn.h,Yi.h,e),r=Li(mn.s,Yi.s,e),s=Li(mn.l,Yi.l,e);return this.setHSL(n,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*r,this.g=s[1]*e+s[4]*n+s[7]*r,this.b=s[2]*e+s[5]*n+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const xe=new Pt;Pt.NAMES=$o;let Hc=0;class xi extends vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Hc++}),this.uuid=_i(),this.name="",this.type="Material",this.blending=ai,this.side=yn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=us,this.blendDst=ds,this.blendEquation=Un,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Pt(0,0,0),this.blendAlpha=0,this.depthFunc=ci,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ea,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=kn,this.stencilZFail=kn,this.stencilZPass=kn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ai&&(n.blending=this.blending),this.side!==yn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==us&&(n.blendSrc=this.blendSrc),this.blendDst!==ds&&(n.blendDst=this.blendDst),this.blendEquation!==Un&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ci&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ea&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==kn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==kn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==kn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(e){const s=r(t.textures),a=r(t.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const r=e.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class ha extends xi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=Uo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Zi=kc();function kc(){const i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),r=new Uint32Array(512);for(let c=0;c<256;++c){const h=c-127;h<-27?(n[c]=0,n[c|256]=32768,r[c]=24,r[c|256]=24):h<-14?(n[c]=1024>>-h-14,n[c|256]=1024>>-h-14|32768,r[c]=-h-1,r[c|256]=-h-1):h<=15?(n[c]=h+15<<10,n[c|256]=h+15<<10|32768,r[c]=13,r[c|256]=13):h<128?(n[c]=31744,n[c|256]=64512,r[c]=24,r[c|256]=24):(n[c]=31744,n[c|256]=64512,r[c]=13,r[c|256]=13)}const s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let c=1;c<1024;++c){let h=c<<13,u=0;for(;(h&8388608)===0;)h<<=1,u-=8388608;h&=-8388609,u+=947912704,s[c]=h|u}for(let c=1024;c<2048;++c)s[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)a[c]=c<<23;a[31]=1199570944,a[32]=2147483648;for(let c=33;c<63;++c)a[c]=2147483648+(c-32<<23);a[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(o[c]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:r,mantissaTable:s,exponentTable:a,offsetTable:o}}function Gc(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=zt(i,-65504,65504),Zi.floatView[0]=i;const t=Zi.uint32View[0],e=t>>23&511;return Zi.baseTable[e]+((t&8388607)>>Zi.shiftTable[e])}const Vc={toHalfFloat:Gc},ce=new O,$i=new Ht;class Pe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=wa,this.updateRanges=[],this.gpuType=Ze,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[n+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$i.fromBufferAttribute(this,e),$i.applyMatrix3(t),this.setXY(e,$i.x,$i.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.applyMatrix3(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.applyMatrix4(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.applyNormalMatrix(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.transformDirection(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ii(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=be(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ii(e,this.array)),e}setX(t,e){return this.normalized&&(e=be(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ii(e,this.array)),e}setY(t,e){return this.normalized&&(e=be(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ii(e,this.array)),e}setZ(t,e){return this.normalized&&(e=be(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ii(e,this.array)),e}setW(t,e){return this.normalized&&(e=be(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=be(e,this.array),n=be(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,r){return t*=this.itemSize,this.normalized&&(e=be(e,this.array),n=be(n,this.array),r=be(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this}setXYZW(t,e,n,r,s){return t*=this.itemSize,this.normalized&&(e=be(e,this.array),n=be(n,this.array),r=be(r,this.array),s=be(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==wa&&(t.usage=this.usage),t}}class Ko extends Pe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class jo extends Pe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class he extends Pe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Wc=0;const ze=new ee,ts=new me,jn=new O,Ie=new Bn,wi=new Bn,fe=new O;class De extends vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wc++}),this.uuid=_i(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(qo(t)?jo:Ko)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Ut().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ze.makeRotationFromQuaternion(t),this.applyMatrix4(ze),this}rotateX(t){return ze.makeRotationX(t),this.applyMatrix4(ze),this}rotateY(t){return ze.makeRotationY(t),this.applyMatrix4(ze),this}rotateZ(t){return ze.makeRotationZ(t),this.applyMatrix4(ze),this}translate(t,e,n){return ze.makeTranslation(t,e,n),this.applyMatrix4(ze),this}scale(t,e,n){return ze.makeScale(t,e,n),this.applyMatrix4(ze),this}lookAt(t){return ts.lookAt(t),ts.updateMatrix(),this.applyMatrix4(ts.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(jn).negate(),this.translate(jn.x,jn.y,jn.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let r=0,s=t.length;r<s;r++){const a=t[r];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new he(n,3))}else{const n=Math.min(t.length,e.count);for(let r=0;r<n;r++){const s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Bn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){const s=e[n];Ie.setFromBufferAttribute(s),this.morphTargetsRelative?(fe.addVectors(this.boundingBox.min,Ie.min),this.boundingBox.expandByPoint(fe),fe.addVectors(this.boundingBox.max,Ie.max),this.boundingBox.expandByPoint(fe)):(this.boundingBox.expandByPoint(Ie.min),this.boundingBox.expandByPoint(Ie.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){const n=this.boundingSphere.center;if(Ie.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){const o=e[s];wi.setFromBufferAttribute(o),this.morphTargetsRelative?(fe.addVectors(Ie.min,wi.min),Ie.expandByPoint(fe),fe.addVectors(Ie.max,wi.max),Ie.expandByPoint(fe)):(Ie.expandByPoint(wi.min),Ie.expandByPoint(wi.max))}Ie.getCenter(n);let r=0;for(let s=0,a=t.count;s<a;s++)fe.fromBufferAttribute(t,s),r=Math.max(r,n.distanceToSquared(fe));if(e)for(let s=0,a=e.length;s<a;s++){const o=e[s],c=this.morphTargetsRelative;for(let h=0,u=o.count;h<u;h++)fe.fromBufferAttribute(o,h),c&&(jn.fromBufferAttribute(t,h),fe.add(jn)),r=Math.max(r,n.distanceToSquared(fe))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Pe(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let R=0;R<n.count;R++)o[R]=new O,c[R]=new O;const h=new O,u=new O,d=new O,l=new Ht,p=new Ht,g=new Ht,_=new O,m=new O;function f(R,b,x){h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,b),d.fromBufferAttribute(n,x),l.fromBufferAttribute(s,R),p.fromBufferAttribute(s,b),g.fromBufferAttribute(s,x),u.sub(h),d.sub(h),p.sub(l),g.sub(l);const P=1/(p.x*g.y-g.x*p.y);isFinite(P)&&(_.copy(u).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(P),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(P),o[R].add(_),o[b].add(_),o[x].add(_),c[R].add(m),c[b].add(m),c[x].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let R=0,b=M.length;R<b;++R){const x=M[R],P=x.start,N=x.count;for(let F=P,V=P+N;F<V;F+=3)f(t.getX(F+0),t.getX(F+1),t.getX(F+2))}const S=new O,v=new O,C=new O,w=new O;function T(R){C.fromBufferAttribute(r,R),w.copy(C);const b=o[R];S.copy(b),S.sub(C.multiplyScalar(C.dot(b))).normalize(),v.crossVectors(w,b);const P=v.dot(c[R])<0?-1:1;a.setXYZW(R,S.x,S.y,S.z,P)}for(let R=0,b=M.length;R<b;++R){const x=M[R],P=x.start,N=x.count;for(let F=P,V=P+N;F<V;F+=3)T(t.getX(F+0)),T(t.getX(F+1)),T(t.getX(F+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Pe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let l=0,p=n.count;l<p;l++)n.setXYZ(l,0,0,0);const r=new O,s=new O,a=new O,o=new O,c=new O,h=new O,u=new O,d=new O;if(t)for(let l=0,p=t.count;l<p;l+=3){const g=t.getX(l+0),_=t.getX(l+1),m=t.getX(l+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,_),a.fromBufferAttribute(e,m),u.subVectors(a,s),d.subVectors(r,s),u.cross(d),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,_),h.fromBufferAttribute(n,m),o.add(u),c.add(u),h.add(u),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,h.x,h.y,h.z)}else for(let l=0,p=e.count;l<p;l+=3)r.fromBufferAttribute(e,l+0),s.fromBufferAttribute(e,l+1),a.fromBufferAttribute(e,l+2),u.subVectors(a,s),d.subVectors(r,s),u.cross(d),n.setXYZ(l+0,u.x,u.y,u.z),n.setXYZ(l+1,u.x,u.y,u.z),n.setXYZ(l+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)fe.fromBufferAttribute(t,e),fe.normalize(),t.setXYZ(e,fe.x,fe.y,fe.z)}toNonIndexed(){function t(o,c){const h=o.array,u=o.itemSize,d=o.normalized,l=new h.constructor(c.length*u);let p=0,g=0;for(let _=0,m=c.length;_<m;_++){o.isInterleavedBufferAttribute?p=c[_]*o.data.stride+o.offset:p=c[_]*u;for(let f=0;f<u;f++)l[g++]=h[p++]}return new Pe(l,u,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new De,n=this.index.array,r=this.attributes;for(const o in r){const c=r[o],h=t(c,n);e.setAttribute(o,h)}const s=this.morphAttributes;for(const o in s){const c=[],h=s[o];for(let u=0,d=h.length;u<d;u++){const l=h[u],p=t(l,n);c.push(p)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const h=a[o];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const h in c)c[h]!==void 0&&(t[h]=c[h]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const h=n[c];t.data.attributes[c]=h.toJSON(t.data)}const r={};let s=!1;for(const c in this.morphAttributes){const h=this.morphAttributes[c],u=[];for(let d=0,l=h.length;d<l;d++){const p=h[d];u.push(p.toJSON(t.data))}u.length>0&&(r[c]=u,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const r=t.attributes;for(const h in r){const u=r[h];this.setAttribute(h,u.clone(e))}const s=t.morphAttributes;for(const h in s){const u=[],d=s[h];for(let l=0,p=d.length;l<p;l++)u.push(d[l].clone(e));this.morphAttributes[h]=u}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let h=0,u=a.length;h<u;h++){const d=a[h];this.addGroup(d.start,d.count,d.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ha=new ee,Cn=new Pr,Ki=new zn,ka=new O,ji=new O,Ji=new O,Qi=new O,es=new O,tr=new O,Ga=new O,er=new O;class Me extends me{constructor(t=new De,e=new ha){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){const n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(s&&o){tr.set(0,0,0);for(let c=0,h=s.length;c<h;c++){const u=o[c],d=s[c];u!==0&&(es.fromBufferAttribute(d,t),a?tr.addScaledVector(es,u):tr.addScaledVector(es.sub(e),u))}e.add(tr)}return e}raycast(t,e){const n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ki.copy(n.boundingSphere),Ki.applyMatrix4(s),Cn.copy(t.ray).recast(t.near),!(Ki.containsPoint(Cn.origin)===!1&&(Cn.intersectSphere(Ki,ka)===null||Cn.origin.distanceToSquared(ka)>(t.far-t.near)**2))&&(Ha.copy(s).invert(),Cn.copy(t.ray).applyMatrix4(Ha),!(n.boundingBox!==null&&Cn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Cn)))}_computeIntersections(t,e,n){let r;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,h=s.attributes.uv,u=s.attributes.uv1,d=s.attributes.normal,l=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=l.length;g<_;g++){const m=l[g],f=a[m.materialIndex],M=Math.max(m.start,p.start),S=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let v=M,C=S;v<C;v+=3){const w=o.getX(v),T=o.getX(v+1),R=o.getX(v+2);r=nr(this,f,t,n,h,u,d,w,T,R),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let m=g,f=_;m<f;m+=3){const M=o.getX(m),S=o.getX(m+1),v=o.getX(m+2);r=nr(this,a,t,n,h,u,d,M,S,v),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,_=l.length;g<_;g++){const m=l[g],f=a[m.materialIndex],M=Math.max(m.start,p.start),S=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let v=M,C=S;v<C;v+=3){const w=v,T=v+1,R=v+2;r=nr(this,f,t,n,h,u,d,w,T,R),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let m=g,f=_;m<f;m+=3){const M=m,S=m+1,v=m+2;r=nr(this,a,t,n,h,u,d,M,S,v),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}}}function Xc(i,t,e,n,r,s,a,o){let c;if(t.side===Re?c=n.intersectTriangle(a,s,r,!0,o):c=n.intersectTriangle(r,s,a,t.side===yn,o),c===null)return null;er.copy(o),er.applyMatrix4(i.matrixWorld);const h=e.ray.origin.distanceTo(er);return h<e.near||h>e.far?null:{distance:h,point:er.clone(),object:i}}function nr(i,t,e,n,r,s,a,o,c,h){i.getVertexPosition(o,ji),i.getVertexPosition(c,Ji),i.getVertexPosition(h,Qi);const u=Xc(i,t,e,n,ji,Ji,Qi,Ga);if(u){const d=new O;Ye.getBarycoord(Ga,ji,Ji,Qi,d),r&&(u.uv=Ye.getInterpolatedAttribute(r,o,c,h,d,new Ht)),s&&(u.uv1=Ye.getInterpolatedAttribute(s,o,c,h,d,new Ht)),a&&(u.normal=Ye.getInterpolatedAttribute(a,o,c,h,d,new O),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const l={a:o,b:c,c:h,normal:new O,materialIndex:0};Ye.getNormal(ji,Ji,Qi,l.normal),u.face=l,u.barycoord=d}return u}class Ni extends De{constructor(t=1,e=1,n=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const c=[],h=[],u=[],d=[];let l=0,p=0;g("z","y","x",-1,-1,n,e,t,a,s,0),g("z","y","x",1,-1,n,e,-t,a,s,1),g("x","z","y",1,1,t,n,e,r,a,2),g("x","z","y",1,-1,t,n,-e,r,a,3),g("x","y","z",1,-1,t,e,n,r,s,4),g("x","y","z",-1,-1,t,e,-n,r,s,5),this.setIndex(c),this.setAttribute("position",new he(h,3)),this.setAttribute("normal",new he(u,3)),this.setAttribute("uv",new he(d,2));function g(_,m,f,M,S,v,C,w,T,R,b){const x=v/T,P=C/R,N=v/2,F=C/2,V=w/2,X=T+1,W=R+1;let $=0,H=0;const tt=new O;for(let J=0;J<W;J++){const at=J*P-F;for(let St=0;St<X;St++){const Nt=St*x-N;tt[_]=Nt*M,tt[m]=at*S,tt[f]=V,h.push(tt.x,tt.y,tt.z),tt[_]=0,tt[m]=0,tt[f]=w>0?1:-1,u.push(tt.x,tt.y,tt.z),d.push(St/T),d.push(1-J/R),$+=1}}for(let J=0;J<R;J++)for(let at=0;at<T;at++){const St=l+at+X*J,Nt=l+at+X*(J+1),Y=l+(at+1)+X*(J+1),nt=l+(at+1)+X*J;c.push(St,Nt,nt),c.push(Nt,Y,nt),H+=6}o.addGroup(p,H,b),p+=H,l+=$}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ni(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function mi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const r=i[e][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=r.clone():Array.isArray(r)?t[e][n]=r.slice():t[e][n]=r}}return t}function Ee(i){const t={};for(let e=0;e<i.length;e++){const n=mi(i[e]);for(const r in n)t[r]=n[r]}return t}function qc(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Jo(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Zt.workingColorSpace}const Yc={clone:mi,merge:Ee};var Zc=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$c=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class pe extends xi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Zc,this.fragmentShader=$c,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=mi(t.uniforms),this.uniformsGroups=qc(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Qo extends me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=on}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const gn=new O,Va=new Ht,Wa=new Ht;class He extends Qo{constructor(t=50,e=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ii*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Di*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ii*2*Math.atan(Math.tan(Di*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gn.x,gn.y).multiplyScalar(-t/gn.z),gn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gn.x,gn.y).multiplyScalar(-t/gn.z)}getViewSize(t,e){return this.getViewBounds(t,Va,Wa),e.subVectors(Wa,Va)}setViewOffset(t,e,n,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Di*.5*this.fov)/this.zoom,n=2*e,r=this.aspect*n,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,h=a.fullHeight;s+=a.offsetX*r/c,e-=a.offsetY*n/h,r*=a.width/c,n*=a.height/h}const o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Jn=-90,Qn=1;class Kc extends me{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new He(Jn,Qn,t,e);r.layers=this.layers,this.add(r);const s=new He(Jn,Qn,t,e);s.layers=this.layers,this.add(s);const a=new He(Jn,Qn,t,e);a.layers=this.layers,this.add(a);const o=new He(Jn,Qn,t,e);o.layers=this.layers,this.add(o);const c=new He(Jn,Qn,t,e);c.layers=this.layers,this.add(c);const h=new He(Jn,Qn,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,r,s,a,o,c]=e;for(const h of e)this.remove(h);if(t===on)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===yr)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,h,u]=this.children,d=t.getRenderTarget(),l=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,r),t.render(e,s),t.setRenderTarget(n,1,r),t.render(e,a),t.setRenderTarget(n,2,r),t.render(e,o),t.setRenderTarget(n,3,r),t.render(e,c),t.setRenderTarget(n,4,r),t.render(e,h),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,r),t.render(e,u),t.setRenderTarget(d,l,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class tl extends Se{constructor(t,e,n,r,s,a,o,c,h,u){t=t!==void 0?t:[],e=e!==void 0?e:hi,super(t,e,n,r,s,a,o,c,h,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class jc extends bn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},r=[n,n,n,n,n,n];this.texture=new tl(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ae}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ni(5,5,5),s=new pe({name:"CubemapFromEquirect",uniforms:mi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Re,blending:Mn});s.uniforms.tEquirect.value=e;const a=new Me(r,s),o=e.minFilter;return e.minFilter===Nn&&(e.minFilter=Ae),new Kc(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,r){const s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,r);t.setRenderTarget(s)}}class Xa extends me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hn,this.environmentIntensity=1,this.environmentRotation=new hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class $s extends Se{constructor(t=null,e=1,n=1,r,s,a,o,c,h=Fe,u=Fe,d,l){super(null,a,o,c,h,u,r,s,d,l),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Er extends Pe{constructor(t,e,n,r=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ti=new ee,qa=new ee,ir=[],Ya=new Bn,Jc=new ee,Ti=new Me,Ai=new zn;class wr extends Me{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Er(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,Jc)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Bn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ti),Ya.copy(t.boundingBox).applyMatrix4(ti),this.boundingBox.union(Ya)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new zn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ti),Ai.copy(t.boundingSphere).applyMatrix4(ti),this.boundingSphere.union(Ai)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,a=t*s+1;for(let o=0;o<n.length;o++)n[o]=r[a+o]}raycast(t,e){const n=this.matrixWorld,r=this.count;if(Ti.geometry=this.geometry,Ti.material=this.material,Ti.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ai.copy(this.boundingSphere),Ai.applyMatrix4(n),t.ray.intersectsSphere(Ai)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,ti),qa.multiplyMatrices(n,ti),Ti.matrixWorld=qa,Ti.raycast(t,ir);for(let a=0,o=ir.length;a<o;a++){const c=ir[a];c.instanceId=s,c.object=this,e.push(c)}ir.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Er(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new $s(new Float32Array(r*this.count),r,this.count,ra,Ze));const s=this.morphTexture.source.data.data;let a=0;for(let h=0;h<n.length;h++)a+=n[h];const o=this.geometry.morphTargetsRelative?1:1-a,c=r*t;s[c]=o,s.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}const ns=new O,Qc=new O,th=new Ut;class vn{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,r){return this.normal.set(t,e,n),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const r=ns.subVectors(n,e).cross(Qc.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(ns),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||th.getNormalMatrix(t),r=this.coplanarPoint(ns).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Rn=new zn,rr=new O;class el{constructor(t=new vn,e=new vn,n=new vn,r=new vn,s=new vn,a=new vn){this.planes=[t,e,n,r,s,a]}set(t,e,n,r,s,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=on){const n=this.planes,r=t.elements,s=r[0],a=r[1],o=r[2],c=r[3],h=r[4],u=r[5],d=r[6],l=r[7],p=r[8],g=r[9],_=r[10],m=r[11],f=r[12],M=r[13],S=r[14],v=r[15];if(n[0].setComponents(c-s,l-h,m-p,v-f).normalize(),n[1].setComponents(c+s,l+h,m+p,v+f).normalize(),n[2].setComponents(c+a,l+u,m+g,v+M).normalize(),n[3].setComponents(c-a,l-u,m-g,v-M).normalize(),n[4].setComponents(c-o,l-d,m-_,v-S).normalize(),e===on)n[5].setComponents(c+o,l+d,m+_,v+S).normalize();else if(e===yr)n[5].setComponents(o,d,_,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Rn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Rn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Rn)}intersectsSprite(t){return Rn.center.set(0,0,0),Rn.radius=.7071067811865476,Rn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Rn)}intersectsSphere(t){const e=this.planes,n=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const r=e[n];if(rr.x=r.normal.x>0?t.max.x:t.min.x,rr.y=r.normal.y>0?t.max.y:t.min.y,rr.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(rr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class nl extends xi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Pt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Tr=new O,Ar=new O,Za=new ee,Ci=new Pr,sr=new zn,is=new O,$a=new O;class eh extends me{constructor(t=new De,e=new nl){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let r=1,s=e.count;r<s;r++)Tr.fromBufferAttribute(e,r-1),Ar.fromBufferAttribute(e,r),n[r]=n[r-1],n[r]+=Tr.distanceTo(Ar);t.setAttribute("lineDistance",new he(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sr.copy(n.boundingSphere),sr.applyMatrix4(r),sr.radius+=s,t.ray.intersectsSphere(sr)===!1)return;Za.copy(r).invert(),Ci.copy(t.ray).applyMatrix4(Za);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=this.isLineSegments?2:1,u=n.index,l=n.attributes.position;if(u!==null){const p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let _=p,m=g-1;_<m;_+=h){const f=u.getX(_),M=u.getX(_+1),S=ar(this,t,Ci,c,f,M);S&&e.push(S)}if(this.isLineLoop){const _=u.getX(g-1),m=u.getX(p),f=ar(this,t,Ci,c,_,m);f&&e.push(f)}}else{const p=Math.max(0,a.start),g=Math.min(l.count,a.start+a.count);for(let _=p,m=g-1;_<m;_+=h){const f=ar(this,t,Ci,c,_,_+1);f&&e.push(f)}if(this.isLineLoop){const _=ar(this,t,Ci,c,g-1,p);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function ar(i,t,e,n,r,s){const a=i.geometry.attributes.position;if(Tr.fromBufferAttribute(a,r),Ar.fromBufferAttribute(a,s),e.distanceSqToSegment(Tr,Ar,is,$a)>n)return;is.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(is);if(!(c<t.near||c>t.far))return{distance:c,point:$a.clone().applyMatrix4(i.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:i}}const Ka=new O,ja=new O;class nh extends eh{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let r=0,s=e.count;r<s;r+=2)Ka.fromBufferAttribute(e,r),ja.fromBufferAttribute(e,r+1),n[r]=r===0?0:n[r-1],n[r+1]=n[r]+Ka.distanceTo(ja);t.setAttribute("lineDistance",new he(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class ih extends xi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ja=new ee,Ks=new Pr,or=new zn,lr=new O;class rh extends me{constructor(t=new De,e=new ih){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),or.copy(n.boundingSphere),or.applyMatrix4(r),or.radius+=s,t.ray.intersectsSphere(or)===!1)return;Ja.copy(r).invert(),Ks.copy(t.ray).applyMatrix4(Ja);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=n.index,d=n.attributes.position;if(h!==null){const l=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let g=l,_=p;g<_;g++){const m=h.getX(g);lr.fromBufferAttribute(d,m),Qa(lr,m,c,r,t,e,this)}}else{const l=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let g=l,_=p;g<_;g++)lr.fromBufferAttribute(d,g),Qa(lr,g,c,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function Qa(i,t,e,n,r,s,a){const o=Ks.distanceSqToPoint(i);if(o<e){const c=new O;Ks.closestPointToPoint(i,c),c.applyMatrix4(n);const h=r.ray.origin.distanceTo(c);if(h<r.near||h>r.far)return;s.push({distance:h,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class xn extends me{constructor(){super(),this.isGroup=!0,this.type="Group"}}class js extends Se{constructor(t,e,n,r,s,a,o,c,h){super(t,e,n,r,s,a,o,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}}class il extends Se{constructor(t,e,n,r,s,a,o,c,h,u=oi){if(u!==oi&&u!==fi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===oi&&(n=On),n===void 0&&u===fi&&(n=di),super(null,r,s,a,o,c,u,n,h),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Fe,this.minFilter=c!==void 0?c:Fe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class ua extends De{constructor(t=[],e=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:r};const s=[],a=[];o(r),h(n),u(),this.setAttribute("position",new he(s,3)),this.setAttribute("normal",new he(s.slice(),3)),this.setAttribute("uv",new he(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const S=new O,v=new O,C=new O;for(let w=0;w<e.length;w+=3)p(e[w+0],S),p(e[w+1],v),p(e[w+2],C),c(S,v,C,M)}function c(M,S,v,C){const w=C+1,T=[];for(let R=0;R<=w;R++){T[R]=[];const b=M.clone().lerp(v,R/w),x=S.clone().lerp(v,R/w),P=w-R;for(let N=0;N<=P;N++)N===0&&R===w?T[R][N]=b:T[R][N]=b.clone().lerp(x,N/P)}for(let R=0;R<w;R++)for(let b=0;b<2*(w-R)-1;b++){const x=Math.floor(b/2);b%2===0?(l(T[R][x+1]),l(T[R+1][x]),l(T[R][x])):(l(T[R][x+1]),l(T[R+1][x+1]),l(T[R+1][x]))}}function h(M){const S=new O;for(let v=0;v<s.length;v+=3)S.x=s[v+0],S.y=s[v+1],S.z=s[v+2],S.normalize().multiplyScalar(M),s[v+0]=S.x,s[v+1]=S.y,s[v+2]=S.z}function u(){const M=new O;for(let S=0;S<s.length;S+=3){M.x=s[S+0],M.y=s[S+1],M.z=s[S+2];const v=m(M)/2/Math.PI+.5,C=f(M)/Math.PI+.5;a.push(v,1-C)}g(),d()}function d(){for(let M=0;M<a.length;M+=6){const S=a[M+0],v=a[M+2],C=a[M+4],w=Math.max(S,v,C),T=Math.min(S,v,C);w>.9&&T<.1&&(S<.2&&(a[M+0]+=1),v<.2&&(a[M+2]+=1),C<.2&&(a[M+4]+=1))}}function l(M){s.push(M.x,M.y,M.z)}function p(M,S){const v=M*3;S.x=t[v+0],S.y=t[v+1],S.z=t[v+2]}function g(){const M=new O,S=new O,v=new O,C=new O,w=new Ht,T=new Ht,R=new Ht;for(let b=0,x=0;b<s.length;b+=9,x+=6){M.set(s[b+0],s[b+1],s[b+2]),S.set(s[b+3],s[b+4],s[b+5]),v.set(s[b+6],s[b+7],s[b+8]),w.set(a[x+0],a[x+1]),T.set(a[x+2],a[x+3]),R.set(a[x+4],a[x+5]),C.copy(M).add(S).add(v).divideScalar(3);const P=m(C);_(w,x+0,M,P),_(T,x+2,S,P),_(R,x+4,v,P)}}function _(M,S,v,C){C<0&&M.x===1&&(a[S]=M.x-1),v.x===0&&v.z===0&&(a[S]=C/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function f(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ua(t.vertices,t.indices,t.radius,t.details)}}class da extends ua{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new da(t.radius,t.detail)}}class cn extends De{constructor(t=1,e=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:r};const s=t/2,a=e/2,o=Math.floor(n),c=Math.floor(r),h=o+1,u=c+1,d=t/o,l=e/c,p=[],g=[],_=[],m=[];for(let f=0;f<u;f++){const M=f*l-a;for(let S=0;S<h;S++){const v=S*d-s;g.push(v,-M,0),_.push(0,0,1),m.push(S/o),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let M=0;M<o;M++){const S=M+h*f,v=M+h*(f+1),C=M+1+h*(f+1),w=M+1+h*f;p.push(S,v,w),p.push(v,C,w)}this.setIndex(p),this.setAttribute("position",new he(g,3)),this.setAttribute("normal",new he(_,3)),this.setAttribute("uv",new he(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cn(t.width,t.height,t.widthSegments,t.heightSegments)}}class Dr extends De{constructor(t=1,e=32,n=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let h=0;const u=[],d=new O,l=new O,p=[],g=[],_=[],m=[];for(let f=0;f<=n;f++){const M=[],S=f/n;let v=0;f===0&&a===0?v=.5/e:f===n&&c===Math.PI&&(v=-.5/e);for(let C=0;C<=e;C++){const w=C/e;d.x=-t*Math.cos(r+w*s)*Math.sin(a+S*o),d.y=t*Math.cos(a+S*o),d.z=t*Math.sin(r+w*s)*Math.sin(a+S*o),g.push(d.x,d.y,d.z),l.copy(d).normalize(),_.push(l.x,l.y,l.z),m.push(w+v,1-S),M.push(h++)}u.push(M)}for(let f=0;f<n;f++)for(let M=0;M<e;M++){const S=u[f][M+1],v=u[f][M],C=u[f+1][M],w=u[f+1][M+1];(f!==0||a>0)&&p.push(S,v,w),(f!==n-1||c<Math.PI)&&p.push(v,C,w)}this.setIndex(p),this.setAttribute("position",new he(g,3)),this.setAttribute("normal",new he(_,3)),this.setAttribute("uv",new he(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Dr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class sh extends xi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Kl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class ah extends xi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class oh extends Qo{constructor(t=-1,e=1,n=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=n-t,a=n+t,o=r+e,c=r-e;if(this.view!==null&&this.view.enabled){const h=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=h*this.view.offsetX,a=s+h*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class lh extends He{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}const to=new ee;class ch{constructor(t,e,n=0,r=1/0){this.ray=new Pr(t,e),this.near=n,this.far=r,this.camera=null,this.layers=new ca,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return to.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(to),this}intersectObject(t,e=!0,n=[]){return Js(t,this,n,e),n.sort(eo),n}intersectObjects(t,e=!0,n=[]){for(let r=0,s=t.length;r<s;r++)Js(t[r],this,n,e);return n.sort(eo),n}}function eo(i,t){return i.distance-t.distance}function Js(i,t,e,n){let r=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(r=!1),r===!0&&n===!0){const s=i.children;for(let a=0,o=s.length;a<o;a++)Js(s[a],t,e,!0)}}function no(i,t,e,n){const r=hh(n);switch(e){case zo:return i*t;case ko:return i*t;case Go:return i*t*2;case ra:return i*t/r.components*r.byteLength;case sa:return i*t/r.components*r.byteLength;case Vo:return i*t*2/r.components*r.byteLength;case aa:return i*t*2/r.components*r.byteLength;case Ho:return i*t*3/r.components*r.byteLength;case Ce:return i*t*4/r.components*r.byteLength;case oa:return i*t*4/r.components*r.byteLength;case pr:case mr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case gr:case vr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Es:case Ts:return Math.max(i,16)*Math.max(t,8)/4;case bs:case ws:return Math.max(i,8)*Math.max(t,8)/2;case As:case Cs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Rs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ps:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ds:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ls:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Us:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Is:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Fs:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Ns:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Os:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Bs:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case zs:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Hs:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ks:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Gs:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Vs:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case _r:case Ws:case Xs:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Wo:case qs:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ys:case Zs:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function hh(i){switch(i){case Ke:case No:return{byteLength:1,components:1};case Ui:case Oo:case gi:return{byteLength:2,components:1};case na:case ia:return{byteLength:2,components:4};case On:case ea:case Ze:return{byteLength:4,components:1};case Bo:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ta}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ta);/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function rl(){let i=null,t=!1,e=null,n=null;function r(s,a){e(s,a),n=i.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(r),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){i=s}}}function uh(i){const t=new WeakMap;function e(o,c){const h=o.array,u=o.usage,d=h.byteLength,l=i.createBuffer();i.bindBuffer(c,l),i.bufferData(c,h,u),o.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(h instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:l,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,c,h){const u=c.array,d=c.updateRanges;if(i.bindBuffer(h,o),d.length===0)i.bufferSubData(h,0,u);else{d.sort((p,g)=>p.start-g.start);let l=0;for(let p=1;p<d.length;p++){const g=d[l],_=d[p];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++l,d[l]=_)}d.length=l+1;for(let p=0,g=d.length;p<g;p++){const _=d[p];i.bufferSubData(h,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const h=t.get(o);if(h===void 0)t.set(o,e(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,o,c),h.version=o.version}}return{get:r,remove:s,update:a}}var dh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,fh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ph=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_h=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,xh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Sh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Eh=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,wh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Th=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Ah=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ch=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Rh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ph=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Dh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Lh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Uh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ih=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Fh=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Nh=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Oh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Bh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,zh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Hh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,kh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gh="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vh=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Xh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,qh=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Yh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Zh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$h=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Kh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Jh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qh=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,tu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,eu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nu=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,iu=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,ru=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,su=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,au=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ou=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lu=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cu=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,hu=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,uu=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,du=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,fu=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,pu=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mu=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gu=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vu=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,_u=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Mu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Su=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bu=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Eu=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wu=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Tu=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Au=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Cu=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ru=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Pu=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Du=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Uu=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Iu=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Fu=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nu=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ou=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Bu=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,zu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hu=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ku=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Gu=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Vu=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yu=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Zu=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,$u=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ku=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ju=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ju=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Qu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,td=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ed=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,nd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,id=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,rd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,sd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ad=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,od=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ld=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,cd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,hd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const ud=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,md=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,_d=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,xd=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Md=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Sd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ed=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Td=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ad=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Pd=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ld=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ud=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Id=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fd=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Nd=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Od=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bd=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zd=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Hd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kd=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gd=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Vd=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Wd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ft={alphahash_fragment:dh,alphahash_pars_fragment:fh,alphamap_fragment:ph,alphamap_pars_fragment:mh,alphatest_fragment:gh,alphatest_pars_fragment:vh,aomap_fragment:_h,aomap_pars_fragment:xh,batching_pars_vertex:Mh,batching_vertex:Sh,begin_vertex:yh,beginnormal_vertex:bh,bsdfs:Eh,iridescence_fragment:wh,bumpmap_pars_fragment:Th,clipping_planes_fragment:Ah,clipping_planes_pars_fragment:Ch,clipping_planes_pars_vertex:Rh,clipping_planes_vertex:Ph,color_fragment:Dh,color_pars_fragment:Lh,color_pars_vertex:Uh,color_vertex:Ih,common:Fh,cube_uv_reflection_fragment:Nh,defaultnormal_vertex:Oh,displacementmap_pars_vertex:Bh,displacementmap_vertex:zh,emissivemap_fragment:Hh,emissivemap_pars_fragment:kh,colorspace_fragment:Gh,colorspace_pars_fragment:Vh,envmap_fragment:Wh,envmap_common_pars_fragment:Xh,envmap_pars_fragment:qh,envmap_pars_vertex:Yh,envmap_physical_pars_fragment:ru,envmap_vertex:Zh,fog_vertex:$h,fog_pars_vertex:Kh,fog_fragment:jh,fog_pars_fragment:Jh,gradientmap_pars_fragment:Qh,lightmap_pars_fragment:tu,lights_lambert_fragment:eu,lights_lambert_pars_fragment:nu,lights_pars_begin:iu,lights_toon_fragment:su,lights_toon_pars_fragment:au,lights_phong_fragment:ou,lights_phong_pars_fragment:lu,lights_physical_fragment:cu,lights_physical_pars_fragment:hu,lights_fragment_begin:uu,lights_fragment_maps:du,lights_fragment_end:fu,logdepthbuf_fragment:pu,logdepthbuf_pars_fragment:mu,logdepthbuf_pars_vertex:gu,logdepthbuf_vertex:vu,map_fragment:_u,map_pars_fragment:xu,map_particle_fragment:Mu,map_particle_pars_fragment:Su,metalnessmap_fragment:yu,metalnessmap_pars_fragment:bu,morphinstance_vertex:Eu,morphcolor_vertex:wu,morphnormal_vertex:Tu,morphtarget_pars_vertex:Au,morphtarget_vertex:Cu,normal_fragment_begin:Ru,normal_fragment_maps:Pu,normal_pars_fragment:Du,normal_pars_vertex:Lu,normal_vertex:Uu,normalmap_pars_fragment:Iu,clearcoat_normal_fragment_begin:Fu,clearcoat_normal_fragment_maps:Nu,clearcoat_pars_fragment:Ou,iridescence_pars_fragment:Bu,opaque_fragment:zu,packing:Hu,premultiplied_alpha_fragment:ku,project_vertex:Gu,dithering_fragment:Vu,dithering_pars_fragment:Wu,roughnessmap_fragment:Xu,roughnessmap_pars_fragment:qu,shadowmap_pars_fragment:Yu,shadowmap_pars_vertex:Zu,shadowmap_vertex:$u,shadowmask_pars_fragment:Ku,skinbase_vertex:ju,skinning_pars_vertex:Ju,skinning_vertex:Qu,skinnormal_vertex:td,specularmap_fragment:ed,specularmap_pars_fragment:nd,tonemapping_fragment:id,tonemapping_pars_fragment:rd,transmission_fragment:sd,transmission_pars_fragment:ad,uv_pars_fragment:od,uv_pars_vertex:ld,uv_vertex:cd,worldpos_vertex:hd,background_vert:ud,background_frag:dd,backgroundCube_vert:fd,backgroundCube_frag:pd,cube_vert:md,cube_frag:gd,depth_vert:vd,depth_frag:_d,distanceRGBA_vert:xd,distanceRGBA_frag:Md,equirect_vert:Sd,equirect_frag:yd,linedashed_vert:bd,linedashed_frag:Ed,meshbasic_vert:wd,meshbasic_frag:Td,meshlambert_vert:Ad,meshlambert_frag:Cd,meshmatcap_vert:Rd,meshmatcap_frag:Pd,meshnormal_vert:Dd,meshnormal_frag:Ld,meshphong_vert:Ud,meshphong_frag:Id,meshphysical_vert:Fd,meshphysical_frag:Nd,meshtoon_vert:Od,meshtoon_frag:Bd,points_vert:zd,points_frag:Hd,shadow_vert:kd,shadow_frag:Gd,sprite_vert:Vd,sprite_frag:Wd},st={common:{diffuse:{value:new Pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ut}},envmap:{envMap:{value:null},envMapRotation:{value:new Ut},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ut},normalScale:{value:new Ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0},uvTransform:{value:new Ut}},sprite:{diffuse:{value:new Pt(16777215)},opacity:{value:1},center:{value:new Ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}}},$e={basic:{uniforms:Ee([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Ft.meshbasic_vert,fragmentShader:Ft.meshbasic_frag},lambert:{uniforms:Ee([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Pt(0)}}]),vertexShader:Ft.meshlambert_vert,fragmentShader:Ft.meshlambert_frag},phong:{uniforms:Ee([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Pt(0)},specular:{value:new Pt(1118481)},shininess:{value:30}}]),vertexShader:Ft.meshphong_vert,fragmentShader:Ft.meshphong_frag},standard:{uniforms:Ee([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new Pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag},toon:{uniforms:Ee([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new Pt(0)}}]),vertexShader:Ft.meshtoon_vert,fragmentShader:Ft.meshtoon_frag},matcap:{uniforms:Ee([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Ft.meshmatcap_vert,fragmentShader:Ft.meshmatcap_frag},points:{uniforms:Ee([st.points,st.fog]),vertexShader:Ft.points_vert,fragmentShader:Ft.points_frag},dashed:{uniforms:Ee([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ft.linedashed_vert,fragmentShader:Ft.linedashed_frag},depth:{uniforms:Ee([st.common,st.displacementmap]),vertexShader:Ft.depth_vert,fragmentShader:Ft.depth_frag},normal:{uniforms:Ee([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Ft.meshnormal_vert,fragmentShader:Ft.meshnormal_frag},sprite:{uniforms:Ee([st.sprite,st.fog]),vertexShader:Ft.sprite_vert,fragmentShader:Ft.sprite_frag},background:{uniforms:{uvTransform:{value:new Ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ft.background_vert,fragmentShader:Ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ut}},vertexShader:Ft.backgroundCube_vert,fragmentShader:Ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ft.cube_vert,fragmentShader:Ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ft.equirect_vert,fragmentShader:Ft.equirect_frag},distanceRGBA:{uniforms:Ee([st.common,st.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ft.distanceRGBA_vert,fragmentShader:Ft.distanceRGBA_frag},shadow:{uniforms:Ee([st.lights,st.fog,{color:{value:new Pt(0)},opacity:{value:1}}]),vertexShader:Ft.shadow_vert,fragmentShader:Ft.shadow_frag}};$e.physical={uniforms:Ee([$e.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ut},clearcoatNormalScale:{value:new Ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ut},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ut},sheen:{value:0},sheenColor:{value:new Pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ut},transmissionSamplerSize:{value:new Ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ut},attenuationDistance:{value:0},attenuationColor:{value:new Pt(0)},specularColor:{value:new Pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ut},anisotropyVector:{value:new Ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ut}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag};const cr={r:0,b:0,g:0},Pn=new hn,Xd=new ee;function qd(i,t,e,n,r,s,a){const o=new Pt(0);let c=s===!0?0:1,h,u,d=null,l=0,p=null;function g(S){let v=S.isScene===!0?S.background:null;return v&&v.isTexture&&(v=(S.backgroundBlurriness>0?e:t).get(v)),v}function _(S){let v=!1;const C=g(S);C===null?f(o,c):C&&C.isColor&&(f(C,1),v=!0);const w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(S,v){const C=g(v);C&&(C.isCubeTexture||C.mapping===Rr)?(u===void 0&&(u=new Me(new Ni(1,1,1),new pe({name:"BackgroundCubeMaterial",uniforms:mi($e.backgroundCube.uniforms),vertexShader:$e.backgroundCube.vertexShader,fragmentShader:$e.backgroundCube.fragmentShader,side:Re,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(w,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),Pn.copy(v.backgroundRotation),Pn.x*=-1,Pn.y*=-1,Pn.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(Pn.y*=-1,Pn.z*=-1),u.material.uniforms.envMap.value=C,u.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Xd.makeRotationFromEuler(Pn)),u.material.toneMapped=Zt.getTransfer(C.colorSpace)!==Qt,(d!==C||l!==C.version||p!==i.toneMapping)&&(u.material.needsUpdate=!0,d=C,l=C.version,p=i.toneMapping),u.layers.enableAll(),S.unshift(u,u.geometry,u.material,0,0,null)):C&&C.isTexture&&(h===void 0&&(h=new Me(new cn(2,2),new pe({name:"BackgroundMaterial",uniforms:mi($e.background.uniforms),vertexShader:$e.background.vertexShader,fragmentShader:$e.background.fragmentShader,side:yn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(h)),h.material.uniforms.t2D.value=C,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.toneMapped=Zt.getTransfer(C.colorSpace)!==Qt,C.matrixAutoUpdate===!0&&C.updateMatrix(),h.material.uniforms.uvTransform.value.copy(C.matrix),(d!==C||l!==C.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,d=C,l=C.version,p=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null))}function f(S,v){S.getRGB(cr,Jo(i)),n.buffers.color.setClear(cr.r,cr.g,cr.b,v,a)}function M(){u!==void 0&&(u.geometry.dispose(),u.material.dispose()),h!==void 0&&(h.geometry.dispose(),h.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(S,v=1){o.set(S),c=v,f(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,f(o,c)},render:_,addToRenderList:m,dispose:M}}function Yd(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=l(null);let s=r,a=!1;function o(x,P,N,F,V){let X=!1;const W=d(F,N,P);s!==W&&(s=W,h(s.object)),X=p(x,F,N,V),X&&g(x,F,N,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(X||a)&&(a=!1,v(x,P,N,F),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function c(){return i.createVertexArray()}function h(x){return i.bindVertexArray(x)}function u(x){return i.deleteVertexArray(x)}function d(x,P,N){const F=N.wireframe===!0;let V=n[x.id];V===void 0&&(V={},n[x.id]=V);let X=V[P.id];X===void 0&&(X={},V[P.id]=X);let W=X[F];return W===void 0&&(W=l(c()),X[F]=W),W}function l(x){const P=[],N=[],F=[];for(let V=0;V<e;V++)P[V]=0,N[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:N,attributeDivisors:F,object:x,attributes:{},index:null}}function p(x,P,N,F){const V=s.attributes,X=P.attributes;let W=0;const $=N.getAttributes();for(const H in $)if($[H].location>=0){const J=V[H];let at=X[H];if(at===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(at=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(at=x.instanceColor)),J===void 0||J.attribute!==at||at&&J.data!==at.data)return!0;W++}return s.attributesNum!==W||s.index!==F}function g(x,P,N,F){const V={},X=P.attributes;let W=0;const $=N.getAttributes();for(const H in $)if($[H].location>=0){let J=X[H];J===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(J=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(J=x.instanceColor));const at={};at.attribute=J,J&&J.data&&(at.data=J.data),V[H]=at,W++}s.attributes=V,s.attributesNum=W,s.index=F}function _(){const x=s.newAttributes;for(let P=0,N=x.length;P<N;P++)x[P]=0}function m(x){f(x,0)}function f(x,P){const N=s.newAttributes,F=s.enabledAttributes,V=s.attributeDivisors;N[x]=1,F[x]===0&&(i.enableVertexAttribArray(x),F[x]=1),V[x]!==P&&(i.vertexAttribDivisor(x,P),V[x]=P)}function M(){const x=s.newAttributes,P=s.enabledAttributes;for(let N=0,F=P.length;N<F;N++)P[N]!==x[N]&&(i.disableVertexAttribArray(N),P[N]=0)}function S(x,P,N,F,V,X,W){W===!0?i.vertexAttribIPointer(x,P,N,V,X):i.vertexAttribPointer(x,P,N,F,V,X)}function v(x,P,N,F){_();const V=F.attributes,X=N.getAttributes(),W=P.defaultAttributeValues;for(const $ in X){const H=X[$];if(H.location>=0){let tt=V[$];if(tt===void 0&&($==="instanceMatrix"&&x.instanceMatrix&&(tt=x.instanceMatrix),$==="instanceColor"&&x.instanceColor&&(tt=x.instanceColor)),tt!==void 0){const J=tt.normalized,at=tt.itemSize,St=t.get(tt);if(St===void 0)continue;const Nt=St.buffer,Y=St.type,nt=St.bytesPerElement,vt=Y===i.INT||Y===i.UNSIGNED_INT||tt.gpuType===ea;if(tt.isInterleavedBufferAttribute){const rt=tt.data,xt=rt.stride,bt=tt.offset;if(rt.isInstancedInterleavedBuffer){for(let Dt=0;Dt<H.locationSize;Dt++)f(H.location+Dt,rt.meshPerAttribute);x.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let Dt=0;Dt<H.locationSize;Dt++)m(H.location+Dt);i.bindBuffer(i.ARRAY_BUFFER,Nt);for(let Dt=0;Dt<H.locationSize;Dt++)S(H.location+Dt,at/H.locationSize,Y,J,xt*nt,(bt+at/H.locationSize*Dt)*nt,vt)}else{if(tt.isInstancedBufferAttribute){for(let rt=0;rt<H.locationSize;rt++)f(H.location+rt,tt.meshPerAttribute);x.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let rt=0;rt<H.locationSize;rt++)m(H.location+rt);i.bindBuffer(i.ARRAY_BUFFER,Nt);for(let rt=0;rt<H.locationSize;rt++)S(H.location+rt,at/H.locationSize,Y,J,at*nt,at/H.locationSize*rt*nt,vt)}}else if(W!==void 0){const J=W[$];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(H.location,J);break;case 3:i.vertexAttrib3fv(H.location,J);break;case 4:i.vertexAttrib4fv(H.location,J);break;default:i.vertexAttrib1fv(H.location,J)}}}}M()}function C(){R();for(const x in n){const P=n[x];for(const N in P){const F=P[N];for(const V in F)u(F[V].object),delete F[V];delete P[N]}delete n[x]}}function w(x){if(n[x.id]===void 0)return;const P=n[x.id];for(const N in P){const F=P[N];for(const V in F)u(F[V].object),delete F[V];delete P[N]}delete n[x.id]}function T(x){for(const P in n){const N=n[P];if(N[x.id]===void 0)continue;const F=N[x.id];for(const V in F)u(F[V].object),delete F[V];delete N[x.id]}}function R(){b(),a=!0,s!==r&&(s=r,h(s.object))}function b(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:R,resetDefaultState:b,dispose:C,releaseStatesOfGeometry:w,releaseStatesOfProgram:T,initAttributes:_,enableAttribute:m,disableUnusedAttributes:M}}function Zd(i,t,e){let n;function r(h){n=h}function s(h,u){i.drawArrays(n,h,u),e.update(u,n,1)}function a(h,u,d){d!==0&&(i.drawArraysInstanced(n,h,u,d),e.update(u,n,d))}function o(h,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,h,0,u,0,d);let p=0;for(let g=0;g<d;g++)p+=u[g];e.update(p,n,1)}function c(h,u,d,l){if(d===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<h.length;g++)a(h[g],u[g],l[g]);else{p.multiDrawArraysInstancedWEBGL(n,h,0,u,0,l,0,d);let g=0;for(let _=0;_<d;_++)g+=u[_]*l[_];e.update(g,n,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function $d(i,t,e,n){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");r=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(T){return!(T!==Ce&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){const R=T===gi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Ke&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Ze&&!R)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=e.precision!==void 0?e.precision:"highp";const u=c(h);u!==h&&(console.warn("THREE.WebGLRenderer:",h,"not supported, using",u,"instead."),h=u);const d=e.logarithmicDepthBuffer===!0,l=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:d,reverseDepthBuffer:l,maxTextures:p,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:v,vertexTextures:C,maxSamples:w}}function Kd(i){const t=this;let e=null,n=0,r=!1,s=!1;const a=new vn,o=new Ut,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,l){const p=d.length!==0||l||n!==0||r;return r=l,n=d.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,l){e=u(d,l,0)},this.setState=function(d,l,p){const g=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,f=i.get(d);if(!r||g===null||g.length===0||s&&!m)s?u(null):h();else{const M=s?0:n,S=M*4;let v=f.clippingState||null;c.value=v,v=u(g,l,S,p);for(let C=0;C!==S;++C)v[C]=e[C];f.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function h(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(d,l,p,g){const _=d!==null?d.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const f=p+_*4,M=l.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<f)&&(m=new Float32Array(f));for(let S=0,v=p;S!==_;++S,v+=4)a.copy(d[S]).applyMatrix4(M,o),a.normal.toArray(m,v),m[v+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function jd(i){let t=new WeakMap;function e(a,o){return o===Ms?a.mapping=hi:o===Ss&&(a.mapping=ui),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Ms||o===Ss)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const h=new jc(c.height);return h.fromEquirectangularTexture(i,a),t.set(a,h),a.addEventListener("dispose",r),e(h.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function s(){t=new WeakMap}return{get:n,dispose:s}}const si=4,io=[.125,.215,.35,.446,.526,.582],In=20,rs=new oh,ro=new Pt;let ss=null,as=0,os=0,ls=!1;const Ln=(1+Math.sqrt(5))/2,ei=1/Ln,so=[new O(-Ln,ei,0),new O(Ln,ei,0),new O(-ei,0,Ln),new O(ei,0,Ln),new O(0,Ln,-ei),new O(0,Ln,ei),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)];class ao{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,r=100){ss=this._renderer.getRenderTarget(),as=this._renderer.getActiveCubeFace(),os=this._renderer.getActiveMipmapLevel(),ls=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,n,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=co(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ss,as,os),this._renderer.xr.enabled=ls,t.scissorTest=!1,hr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===hi||t.mapping===ui?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ss=this._renderer.getRenderTarget(),as=this._renderer.getActiveCubeFace(),os=this._renderer.getActiveMipmapLevel(),ls=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ae,minFilter:Ae,generateMipmaps:!1,type:gi,format:Ce,colorSpace:pi,depthBuffer:!1},r=oo(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=oo(t,e,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Jd(s)),this._blurMaterial=Qd(s,t,e)}return r}_compileMaterial(t){const e=new Me(this._lodPlanes[0],t);this._renderer.compile(e,rs)}_sceneToCubeUV(t,e,n,r){const o=new He(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,l=u.toneMapping;u.getClearColor(ro),u.toneMapping=Sn,u.autoClear=!1;const p=new ha({name:"PMREM.Background",side:Re,depthWrite:!1,depthTest:!1}),g=new Me(new Ni,p);let _=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,_=!0):(p.color.copy(ro),_=!0);for(let f=0;f<6;f++){const M=f%3;M===0?(o.up.set(0,c[f],0),o.lookAt(h[f],0,0)):M===1?(o.up.set(0,0,c[f]),o.lookAt(0,h[f],0)):(o.up.set(0,c[f],0),o.lookAt(0,0,h[f]));const S=this._cubeSize;hr(r,M*S,f>2?S:0,S,S),u.setRenderTarget(r),_&&u.render(g,o),u.render(t,o)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=l,u.autoClear=d,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,r=t.mapping===hi||t.mapping===ui;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=co()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=lo());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new Me(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;const c=this._cubeSize;hr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(a,rs)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=so[(r-s-1)%so.length];this._blur(t,s-1,s,a,o)}e.autoClear=n}_blur(t,e,n,r,s){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,r,"latitudinal",s),this._halfBlur(a,t,n,n,r,"longitudinal",s)}_halfBlur(t,e,n,r,s,a,o){const c=this._renderer,h=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,d=new Me(this._lodPlanes[r],h),l=h.uniforms,p=this._sizeLods[n]-1,g=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*In-1),_=s/g,m=isFinite(s)?1+Math.floor(u*_):In;m>In&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${In}`);const f=[];let M=0;for(let T=0;T<In;++T){const R=T/_,b=Math.exp(-R*R/2);f.push(b),T===0?M+=b:T<m&&(M+=2*b)}for(let T=0;T<f.length;T++)f[T]=f[T]/M;l.envMap.value=t.texture,l.samples.value=m,l.weights.value=f,l.latitudinal.value=a==="latitudinal",o&&(l.poleAxis.value=o);const{_lodMax:S}=this;l.dTheta.value=g,l.mipInt.value=S-n;const v=this._sizeLods[r],C=3*v*(r>S-si?r-S+si:0),w=4*(this._cubeSize-v);hr(e,C,w,3*v,2*v),c.setRenderTarget(e),c.render(d,rs)}}function Jd(i){const t=[],e=[],n=[];let r=i;const s=i-si+1+io.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let c=1/o;a>i-si?c=io[a-i+si-1]:a===0&&(c=0),n.push(c);const h=1/(o-2),u=-h,d=1+h,l=[u,u,d,u,d,d,u,u,d,d,u,d],p=6,g=6,_=3,m=2,f=1,M=new Float32Array(_*g*p),S=new Float32Array(m*g*p),v=new Float32Array(f*g*p);for(let w=0;w<p;w++){const T=w%3*2/3-1,R=w>2?0:-1,b=[T,R,0,T+2/3,R,0,T+2/3,R+1,0,T,R,0,T+2/3,R+1,0,T,R+1,0];M.set(b,_*g*w),S.set(l,m*g*w);const x=[w,w,w,w,w,w];v.set(x,f*g*w)}const C=new De;C.setAttribute("position",new Pe(M,_)),C.setAttribute("uv",new Pe(S,m)),C.setAttribute("faceIndex",new Pe(v,f)),t.push(C),r>si&&r--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function oo(i,t,e){const n=new bn(i,t,e);return n.texture.mapping=Rr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function hr(i,t,e,n,r){i.viewport.set(t,e,n,r),i.scissor.set(t,e,n,r)}function Qd(i,t,e){const n=new Float32Array(In),r=new O(0,1,0);return new pe({name:"SphericalGaussianBlur",defines:{n:In,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:fa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function lo(){return new pe({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function co(){return new pe({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function fa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function tf(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const c=o.mapping,h=c===Ms||c===Ss,u=c===hi||c===ui;if(h||u){let d=t.get(o);const l=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==l)return e===null&&(e=new ao(i)),d=h?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{const p=o.image;return h&&p&&p.height>0||u&&p&&r(p)?(e===null&&(e=new ao(i)),d=h?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",s),d.texture):null}}}return o}function r(o){let c=0;const h=6;for(let u=0;u<h;u++)o[u]!==void 0&&c++;return c===h}function s(o){const c=o.target;c.removeEventListener("dispose",s);const h=t.get(c);h!==void 0&&(t.delete(c),h.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function ef(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return t[n]=r,r}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const r=e(n);return r===null&&ri("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function nf(i,t,e,n){const r={},s=new WeakMap;function a(d){const l=d.target;l.index!==null&&t.remove(l.index);for(const g in l.attributes)t.remove(l.attributes[g]);l.removeEventListener("dispose",a),delete r[l.id];const p=s.get(l);p&&(t.remove(p),s.delete(l)),n.releaseStatesOfGeometry(l),l.isInstancedBufferGeometry===!0&&delete l._maxInstanceCount,e.memory.geometries--}function o(d,l){return r[l.id]===!0||(l.addEventListener("dispose",a),r[l.id]=!0,e.memory.geometries++),l}function c(d){const l=d.attributes;for(const p in l)t.update(l[p],i.ARRAY_BUFFER)}function h(d){const l=[],p=d.index,g=d.attributes.position;let _=0;if(p!==null){const M=p.array;_=p.version;for(let S=0,v=M.length;S<v;S+=3){const C=M[S+0],w=M[S+1],T=M[S+2];l.push(C,w,w,T,T,C)}}else if(g!==void 0){const M=g.array;_=g.version;for(let S=0,v=M.length/3-1;S<v;S+=3){const C=S+0,w=S+1,T=S+2;l.push(C,w,w,T,T,C)}}else return;const m=new(qo(l)?jo:Ko)(l,1);m.version=_;const f=s.get(d);f&&t.remove(f),s.set(d,m)}function u(d){const l=s.get(d);if(l){const p=d.index;p!==null&&l.version<p.version&&h(d)}else h(d);return s.get(d)}return{get:o,update:c,getWireframeAttribute:u}}function rf(i,t,e){let n;function r(l){n=l}let s,a;function o(l){s=l.type,a=l.bytesPerElement}function c(l,p){i.drawElements(n,p,s,l*a),e.update(p,n,1)}function h(l,p,g){g!==0&&(i.drawElementsInstanced(n,p,s,l*a,g),e.update(p,n,g))}function u(l,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,s,l,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];e.update(m,n,1)}function d(l,p,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<l.length;f++)h(l[f]/a,p[f],_[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,s,l,0,_,0,g);let f=0;for(let M=0;M<g;M++)f+=p[M]*_[M];e.update(f,n,1)}}this.setMode=r,this.setIndex=o,this.render=c,this.renderInstances=h,this.renderMultiDraw=u,this.renderMultiDrawInstances=d}function sf(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(s/3);break;case i.LINES:e.lines+=o*(s/2);break;case i.LINE_STRIP:e.lines+=o*(s-1);break;case i.LINE_LOOP:e.lines+=o*s;break;case i.POINTS:e.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:n}}function af(i,t,e){const n=new WeakMap,r=new re;function s(a,o,c){const h=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0;let l=n.get(o);if(l===void 0||l.count!==d){let x=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",x)};var p=x;l!==void 0&&l.texture.dispose();const g=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],S=o.morphAttributes.color||[];let v=0;g===!0&&(v=1),_===!0&&(v=2),m===!0&&(v=3);let C=o.attributes.position.count*v,w=1;C>t.maxTextureSize&&(w=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const T=new Float32Array(C*w*4*d),R=new Zo(T,C,w,d);R.type=Ze,R.needsUpdate=!0;const b=v*4;for(let P=0;P<d;P++){const N=f[P],F=M[P],V=S[P],X=C*w*4*P;for(let W=0;W<N.count;W++){const $=W*b;g===!0&&(r.fromBufferAttribute(N,W),T[X+$+0]=r.x,T[X+$+1]=r.y,T[X+$+2]=r.z,T[X+$+3]=0),_===!0&&(r.fromBufferAttribute(F,W),T[X+$+4]=r.x,T[X+$+5]=r.y,T[X+$+6]=r.z,T[X+$+7]=0),m===!0&&(r.fromBufferAttribute(V,W),T[X+$+8]=r.x,T[X+$+9]=r.y,T[X+$+10]=r.z,T[X+$+11]=V.itemSize===4?r.w:1)}}l={count:d,texture:R,size:new Ht(C,w)},n.set(o,l),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<h.length;m++)g+=h[m];const _=o.morphTargetsRelative?1:1-g;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",h)}c.getUniforms().setValue(i,"morphTargetsTexture",l.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",l.size)}return{update:s}}function of(i,t,e,n){let r=new WeakMap;function s(c){const h=n.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const l=c.skeleton;r.get(l)!==h&&(l.update(),r.set(l,h))}return d}function a(){r=new WeakMap}function o(c){const h=c.target;h.removeEventListener("dispose",o),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:s,dispose:a}}const sl=new Se,ho=new il(1,1),al=new Zo,ol=new Lc,ll=new tl,uo=[],fo=[],po=new Float32Array(16),mo=new Float32Array(9),go=new Float32Array(4);function Mi(i,t,e){const n=i[0];if(n<=0||n>0)return i;const r=t*e;let s=uo[r];if(s===void 0&&(s=new Float32Array(r),uo[r]=s),t!==0){n.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(s,o)}return s}function ue(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function de(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Lr(i,t){let e=fo[t];e===void 0&&(e=new Int32Array(t),fo[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function lf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function cf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2fv(this.addr,t),de(e,t)}}function hf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ue(e,t))return;i.uniform3fv(this.addr,t),de(e,t)}}function uf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4fv(this.addr,t),de(e,t)}}function df(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;go.set(n),i.uniformMatrix2fv(this.addr,!1,go),de(e,n)}}function ff(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;mo.set(n),i.uniformMatrix3fv(this.addr,!1,mo),de(e,n)}}function pf(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;po.set(n),i.uniformMatrix4fv(this.addr,!1,po),de(e,n)}}function mf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function gf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2iv(this.addr,t),de(e,t)}}function vf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ue(e,t))return;i.uniform3iv(this.addr,t),de(e,t)}}function _f(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4iv(this.addr,t),de(e,t)}}function xf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Mf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2uiv(this.addr,t),de(e,t)}}function Sf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ue(e,t))return;i.uniform3uiv(this.addr,t),de(e,t)}}function yf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4uiv(this.addr,t),de(e,t)}}function bf(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(ho.compareFunction=Xo,s=ho):s=sl,e.setTexture2D(t||s,r)}function Ef(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture3D(t||ol,r)}function wf(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTextureCube(t||ll,r)}function Tf(i,t,e){const n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture2DArray(t||al,r)}function Af(i){switch(i){case 5126:return lf;case 35664:return cf;case 35665:return hf;case 35666:return uf;case 35674:return df;case 35675:return ff;case 35676:return pf;case 5124:case 35670:return mf;case 35667:case 35671:return gf;case 35668:case 35672:return vf;case 35669:case 35673:return _f;case 5125:return xf;case 36294:return Mf;case 36295:return Sf;case 36296:return yf;case 35678:case 36198:case 36298:case 36306:case 35682:return bf;case 35679:case 36299:case 36307:return Ef;case 35680:case 36300:case 36308:case 36293:return wf;case 36289:case 36303:case 36311:case 36292:return Tf}}function Cf(i,t){i.uniform1fv(this.addr,t)}function Rf(i,t){const e=Mi(t,this.size,2);i.uniform2fv(this.addr,e)}function Pf(i,t){const e=Mi(t,this.size,3);i.uniform3fv(this.addr,e)}function Df(i,t){const e=Mi(t,this.size,4);i.uniform4fv(this.addr,e)}function Lf(i,t){const e=Mi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Uf(i,t){const e=Mi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function If(i,t){const e=Mi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Ff(i,t){i.uniform1iv(this.addr,t)}function Nf(i,t){i.uniform2iv(this.addr,t)}function Of(i,t){i.uniform3iv(this.addr,t)}function Bf(i,t){i.uniform4iv(this.addr,t)}function zf(i,t){i.uniform1uiv(this.addr,t)}function Hf(i,t){i.uniform2uiv(this.addr,t)}function kf(i,t){i.uniform3uiv(this.addr,t)}function Gf(i,t){i.uniform4uiv(this.addr,t)}function Vf(i,t,e){const n=this.cache,r=t.length,s=Lr(e,r);ue(n,s)||(i.uniform1iv(this.addr,s),de(n,s));for(let a=0;a!==r;++a)e.setTexture2D(t[a]||sl,s[a])}function Wf(i,t,e){const n=this.cache,r=t.length,s=Lr(e,r);ue(n,s)||(i.uniform1iv(this.addr,s),de(n,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||ol,s[a])}function Xf(i,t,e){const n=this.cache,r=t.length,s=Lr(e,r);ue(n,s)||(i.uniform1iv(this.addr,s),de(n,s));for(let a=0;a!==r;++a)e.setTextureCube(t[a]||ll,s[a])}function qf(i,t,e){const n=this.cache,r=t.length,s=Lr(e,r);ue(n,s)||(i.uniform1iv(this.addr,s),de(n,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||al,s[a])}function Yf(i){switch(i){case 5126:return Cf;case 35664:return Rf;case 35665:return Pf;case 35666:return Df;case 35674:return Lf;case 35675:return Uf;case 35676:return If;case 5124:case 35670:return Ff;case 35667:case 35671:return Nf;case 35668:case 35672:return Of;case 35669:case 35673:return Bf;case 5125:return zf;case 36294:return Hf;case 36295:return kf;case 36296:return Gf;case 35678:case 36198:case 36298:case 36306:case 35682:return Vf;case 35679:case 36299:case 36307:return Wf;case 35680:case 36300:case 36308:case 36293:return Xf;case 36289:case 36303:case 36311:case 36292:return qf}}class Zf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Af(e.type)}}class $f{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Yf(e.type)}}class Kf{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(t,e[o.id],n)}}}const cs=/(\w+)(\])?(\[|\.)?/g;function vo(i,t){i.seq.push(t),i.map[t.id]=t}function jf(i,t,e){const n=i.name,r=n.length;for(cs.lastIndex=0;;){const s=cs.exec(n),a=cs.lastIndex;let o=s[1];const c=s[2]==="]",h=s[3];if(c&&(o=o|0),h===void 0||h==="["&&a+2===r){vo(e,h===void 0?new Zf(o,i,t):new $f(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new Kf(o),vo(e,d)),e=d}}}class xr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const s=t.getActiveUniform(e,r),a=t.getUniformLocation(e,s.name);jf(s,a,this)}}setValue(t,e,n,r){const s=this.map[e];s!==void 0&&s.setValue(t,n,r)}setOptional(t,e,n){const r=e[n];r!==void 0&&this.setValue(t,n,r)}static upload(t,e,n,r){for(let s=0,a=e.length;s!==a;++s){const o=e[s],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,r)}}static seqWithValue(t,e){const n=[];for(let r=0,s=t.length;r!==s;++r){const a=t[r];a.id in e&&n.push(a)}return n}}function _o(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Jf=37297;let Qf=0;function tp(i,t){const e=i.split(`
`),n=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const xo=new Ut;function ep(i){Zt._getMatrix(xo,Zt.workingColorSpace,i);const t=`mat3( ${xo.elements.map(e=>e.toFixed(4))} )`;switch(Zt.getTransfer(i)){case Sr:return[t,"LinearTransferOETF"];case Qt:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Mo(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=i.getShaderInfoLog(t).trim();if(n&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+tp(i.getShaderSource(t),a)}else return r}function np(i,t){const e=ep(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ip(i,t){let e;switch(t){case Vl:e="Linear";break;case Wl:e="Reinhard";break;case Xl:e="Cineon";break;case Io:e="ACESFilmic";break;case Yl:e="AgX";break;case Zl:e="Neutral";break;case ql:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ur=new O;function rp(){Zt.getLuminanceCoefficients(ur);const i=ur.x.toFixed(4),t=ur.y.toFixed(4),e=ur.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sp(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Pi).join(`
`)}function ap(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function op(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){const s=i.getActiveAttrib(t,r),a=s.name;let o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Pi(i){return i!==""}function So(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function yo(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const lp=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qs(i){return i.replace(lp,hp)}const cp=new Map;function hp(i,t){let e=Ft[t];if(e===void 0){const n=cp.get(t);if(n!==void 0)e=Ft[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Qs(e)}const up=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bo(i){return i.replace(up,dp)}function dp(i,t,e,n){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Eo(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function fp(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Lo?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===yl?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===sn&&(t="SHADOWMAP_TYPE_VSM"),t}function pp(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case hi:case ui:t="ENVMAP_TYPE_CUBE";break;case Rr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function mp(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ui:t="ENVMAP_MODE_REFRACTION";break}return t}function gp(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Uo:t="ENVMAP_BLENDING_MULTIPLY";break;case kl:t="ENVMAP_BLENDING_MIX";break;case Gl:t="ENVMAP_BLENDING_ADD";break}return t}function vp(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function _p(i,t,e,n){const r=i.getContext(),s=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=fp(e),h=pp(e),u=mp(e),d=gp(e),l=vp(e),p=sp(e),g=ap(s),_=r.createProgram();let m,f,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Pi).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Pi).join(`
`),f.length>0&&(f+=`
`)):(m=[Eo(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Pi).join(`
`),f=[Eo(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMap?"#define "+d:"",l?"#define CUBEUV_TEXEL_WIDTH "+l.texelWidth:"",l?"#define CUBEUV_TEXEL_HEIGHT "+l.texelHeight:"",l?"#define CUBEUV_MAX_MIP "+l.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Sn?"#define TONE_MAPPING":"",e.toneMapping!==Sn?Ft.tonemapping_pars_fragment:"",e.toneMapping!==Sn?ip("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ft.colorspace_pars_fragment,np("linearToOutputTexel",e.outputColorSpace),rp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Pi).join(`
`)),a=Qs(a),a=So(a,e),a=yo(a,e),o=Qs(o),o=So(o,e),o=yo(o,e),a=bo(a),o=bo(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===Ta?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ta?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const S=M+m+a,v=M+f+o,C=_o(r,r.VERTEX_SHADER,S),w=_o(r,r.FRAGMENT_SHADER,v);r.attachShader(_,C),r.attachShader(_,w),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function T(P){if(i.debug.checkShaderErrors){const N=r.getProgramInfoLog(_).trim(),F=r.getShaderInfoLog(C).trim(),V=r.getShaderInfoLog(w).trim();let X=!0,W=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,_,C,w);else{const $=Mo(r,C,"vertex"),H=Mo(r,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+N+`
`+$+`
`+H)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(F===""||V==="")&&(W=!1);W&&(P.diagnostics={runnable:X,programLog:N,vertexShader:{log:F,prefix:m},fragmentShader:{log:V,prefix:f}})}r.deleteShader(C),r.deleteShader(w),R=new xr(r,_),b=op(r,_)}let R;this.getUniforms=function(){return R===void 0&&T(this),R};let b;this.getAttributes=function(){return b===void 0&&T(this),b};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=r.getProgramParameter(_,Jf)),x},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Qf++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=C,this.fragmentShader=w,this}let xp=0;class Mp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Sp(t),e.set(t,n)),n}}class Sp{constructor(t){this.id=xp++,this.code=t,this.usedTimes=0}}function yp(i,t,e,n,r,s,a){const o=new ca,c=new Mp,h=new Set,u=[],d=r.logarithmicDepthBuffer,l=r.vertexTextures;let p=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return h.add(b),b===0?"uv":`uv${b}`}function m(b,x,P,N,F){const V=N.fog,X=F.geometry,W=b.isMeshStandardMaterial?N.environment:null,$=(b.isMeshStandardMaterial?e:t).get(b.envMap||W),H=$&&$.mapping===Rr?$.image.height:null,tt=g[b.type];b.precision!==null&&(p=r.getMaxPrecision(b.precision),p!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));const J=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,at=J!==void 0?J.length:0;let St=0;X.morphAttributes.position!==void 0&&(St=1),X.morphAttributes.normal!==void 0&&(St=2),X.morphAttributes.color!==void 0&&(St=3);let Nt,Y,nt,vt;if(tt){const jt=$e[tt];Nt=jt.vertexShader,Y=jt.fragmentShader}else Nt=b.vertexShader,Y=b.fragmentShader,c.update(b),nt=c.getVertexShaderID(b),vt=c.getFragmentShaderID(b);const rt=i.getRenderTarget(),xt=i.state.buffers.depth.getReversed(),bt=F.isInstancedMesh===!0,Dt=F.isBatchedMesh===!0,Jt=!!b.map,Ot=!!b.matcap,oe=!!$,D=!!b.aoMap,Ne=!!b.lightMap,kt=!!b.bumpMap,Gt=!!b.normalMap,yt=!!b.displacementMap,ne=!!b.emissiveMap,Mt=!!b.metalnessMap,A=!!b.roughnessMap,y=b.anisotropy>0,B=b.clearcoat>0,K=b.dispersion>0,Q=b.iridescence>0,Z=b.sheen>0,_t=b.transmission>0,ct=y&&!!b.anisotropyMap,ft=B&&!!b.clearcoatMap,Wt=B&&!!b.clearcoatNormalMap,it=B&&!!b.clearcoatRoughnessMap,pt=Q&&!!b.iridescenceMap,Tt=Q&&!!b.iridescenceThicknessMap,At=Z&&!!b.sheenColorMap,mt=Z&&!!b.sheenRoughnessMap,Vt=!!b.specularMap,It=!!b.specularColorMap,te=!!b.specularIntensityMap,L=_t&&!!b.transmissionMap,ot=_t&&!!b.thicknessMap,q=!!b.gradientMap,j=!!b.alphaMap,ut=b.alphaTest>0,ht=!!b.alphaHash,Lt=!!b.extensions;let se=Sn;b.toneMapped&&(rt===null||rt.isXRRenderTarget===!0)&&(se=i.toneMapping);const ve={shaderID:tt,shaderType:b.type,shaderName:b.name,vertexShader:Nt,fragmentShader:Y,defines:b.defines,customVertexShaderID:nt,customFragmentShaderID:vt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:Dt,batchingColor:Dt&&F._colorsTexture!==null,instancing:bt,instancingColor:bt&&F.instanceColor!==null,instancingMorph:bt&&F.morphTexture!==null,supportsVertexTextures:l,outputColorSpace:rt===null?i.outputColorSpace:rt.isXRRenderTarget===!0?rt.texture.colorSpace:pi,alphaToCoverage:!!b.alphaToCoverage,map:Jt,matcap:Ot,envMap:oe,envMapMode:oe&&$.mapping,envMapCubeUVHeight:H,aoMap:D,lightMap:Ne,bumpMap:kt,normalMap:Gt,displacementMap:l&&yt,emissiveMap:ne,normalMapObjectSpace:Gt&&b.normalMapType===Ql,normalMapTangentSpace:Gt&&b.normalMapType===Jl,metalnessMap:Mt,roughnessMap:A,anisotropy:y,anisotropyMap:ct,clearcoat:B,clearcoatMap:ft,clearcoatNormalMap:Wt,clearcoatRoughnessMap:it,dispersion:K,iridescence:Q,iridescenceMap:pt,iridescenceThicknessMap:Tt,sheen:Z,sheenColorMap:At,sheenRoughnessMap:mt,specularMap:Vt,specularColorMap:It,specularIntensityMap:te,transmission:_t,transmissionMap:L,thicknessMap:ot,gradientMap:q,opaque:b.transparent===!1&&b.blending===ai&&b.alphaToCoverage===!1,alphaMap:j,alphaTest:ut,alphaHash:ht,combine:b.combine,mapUv:Jt&&_(b.map.channel),aoMapUv:D&&_(b.aoMap.channel),lightMapUv:Ne&&_(b.lightMap.channel),bumpMapUv:kt&&_(b.bumpMap.channel),normalMapUv:Gt&&_(b.normalMap.channel),displacementMapUv:yt&&_(b.displacementMap.channel),emissiveMapUv:ne&&_(b.emissiveMap.channel),metalnessMapUv:Mt&&_(b.metalnessMap.channel),roughnessMapUv:A&&_(b.roughnessMap.channel),anisotropyMapUv:ct&&_(b.anisotropyMap.channel),clearcoatMapUv:ft&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:Wt&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:it&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:Tt&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:At&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:mt&&_(b.sheenRoughnessMap.channel),specularMapUv:Vt&&_(b.specularMap.channel),specularColorMapUv:It&&_(b.specularColorMap.channel),specularIntensityMapUv:te&&_(b.specularIntensityMap.channel),transmissionMapUv:L&&_(b.transmissionMap.channel),thicknessMapUv:ot&&_(b.thicknessMap.channel),alphaMapUv:j&&_(b.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(Gt||y),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!X.attributes.uv&&(Jt||j),fog:!!V,useFog:b.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:xt,skinning:F.isSkinnedMesh===!0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:at,morphTextureStride:St,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:se,decodeVideoTexture:Jt&&b.map.isVideoTexture===!0&&Zt.getTransfer(b.map.colorSpace)===Qt,decodeVideoTextureEmissive:ne&&b.emissiveMap.isVideoTexture===!0&&Zt.getTransfer(b.emissiveMap.colorSpace)===Qt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===qe,flipSided:b.side===Re,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Lt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Lt&&b.extensions.multiDraw===!0||Dt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return ve.vertexUv1s=h.has(1),ve.vertexUv2s=h.has(2),ve.vertexUv3s=h.has(3),h.clear(),ve}function f(b){const x=[];if(b.shaderID?x.push(b.shaderID):(x.push(b.customVertexShaderID),x.push(b.customFragmentShaderID)),b.defines!==void 0)for(const P in b.defines)x.push(P),x.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(M(x,b),S(x,b),x.push(i.outputColorSpace)),x.push(b.customProgramCacheKey),x.join()}function M(b,x){b.push(x.precision),b.push(x.outputColorSpace),b.push(x.envMapMode),b.push(x.envMapCubeUVHeight),b.push(x.mapUv),b.push(x.alphaMapUv),b.push(x.lightMapUv),b.push(x.aoMapUv),b.push(x.bumpMapUv),b.push(x.normalMapUv),b.push(x.displacementMapUv),b.push(x.emissiveMapUv),b.push(x.metalnessMapUv),b.push(x.roughnessMapUv),b.push(x.anisotropyMapUv),b.push(x.clearcoatMapUv),b.push(x.clearcoatNormalMapUv),b.push(x.clearcoatRoughnessMapUv),b.push(x.iridescenceMapUv),b.push(x.iridescenceThicknessMapUv),b.push(x.sheenColorMapUv),b.push(x.sheenRoughnessMapUv),b.push(x.specularMapUv),b.push(x.specularColorMapUv),b.push(x.specularIntensityMapUv),b.push(x.transmissionMapUv),b.push(x.thicknessMapUv),b.push(x.combine),b.push(x.fogExp2),b.push(x.sizeAttenuation),b.push(x.morphTargetsCount),b.push(x.morphAttributeCount),b.push(x.numDirLights),b.push(x.numPointLights),b.push(x.numSpotLights),b.push(x.numSpotLightMaps),b.push(x.numHemiLights),b.push(x.numRectAreaLights),b.push(x.numDirLightShadows),b.push(x.numPointLightShadows),b.push(x.numSpotLightShadows),b.push(x.numSpotLightShadowsWithMaps),b.push(x.numLightProbes),b.push(x.shadowMapType),b.push(x.toneMapping),b.push(x.numClippingPlanes),b.push(x.numClipIntersection),b.push(x.depthPacking)}function S(b,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),b.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reverseDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),b.push(o.mask)}function v(b){const x=g[b.type];let P;if(x){const N=$e[x];P=Yc.clone(N.uniforms)}else P=b.uniforms;return P}function C(b,x){let P;for(let N=0,F=u.length;N<F;N++){const V=u[N];if(V.cacheKey===x){P=V,++P.usedTimes;break}}return P===void 0&&(P=new _p(i,x,b,s),u.push(P)),P}function w(b){if(--b.usedTimes===0){const x=u.indexOf(b);u[x]=u[u.length-1],u.pop(),b.destroy()}}function T(b){c.remove(b)}function R(){c.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:v,acquireProgram:C,releaseProgram:w,releaseShaderCache:T,programs:u,dispose:R}}function bp(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function r(a,o,c){i.get(a)[o]=c}function s(){i=new WeakMap}return{has:t,get:e,remove:n,update:r,dispose:s}}function Ep(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function wo(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function To(){const i=[];let t=0;const e=[],n=[],r=[];function s(){t=0,e.length=0,n.length=0,r.length=0}function a(d,l,p,g,_,m){let f=i[t];return f===void 0?(f={id:d.id,object:d,geometry:l,material:p,groupOrder:g,renderOrder:d.renderOrder,z:_,group:m},i[t]=f):(f.id=d.id,f.object=d,f.geometry=l,f.material=p,f.groupOrder=g,f.renderOrder=d.renderOrder,f.z=_,f.group=m),t++,f}function o(d,l,p,g,_,m){const f=a(d,l,p,g,_,m);p.transmission>0?n.push(f):p.transparent===!0?r.push(f):e.push(f)}function c(d,l,p,g,_,m){const f=a(d,l,p,g,_,m);p.transmission>0?n.unshift(f):p.transparent===!0?r.unshift(f):e.unshift(f)}function h(d,l){e.length>1&&e.sort(d||Ep),n.length>1&&n.sort(l||wo),r.length>1&&r.sort(l||wo)}function u(){for(let d=t,l=i.length;d<l;d++){const p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:r,init:s,push:o,unshift:c,finish:u,sort:h}}function wp(){let i=new WeakMap;function t(n,r){const s=i.get(n);let a;return s===void 0?(a=new To,i.set(n,[a])):r>=s.length?(a=new To,s.push(a)):a=s[r],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Tp(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new O,color:new Pt};break;case"SpotLight":e={position:new O,direction:new O,color:new Pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Pt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Pt,groundColor:new Pt};break;case"RectAreaLight":e={color:new Pt,position:new O,halfWidth:new O,halfHeight:new O};break}return i[t.id]=e,e}}}function Ap(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Cp=0;function Rp(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Pp(i){const t=new Tp,e=Ap(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new O);const r=new O,s=new ee,a=new ee;function o(h){let u=0,d=0,l=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let p=0,g=0,_=0,m=0,f=0,M=0,S=0,v=0,C=0,w=0,T=0;h.sort(Rp);for(let b=0,x=h.length;b<x;b++){const P=h[b],N=P.color,F=P.intensity,V=P.distance,X=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=N.r*F,d+=N.g*F,l+=N.b*F;else if(P.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(P.sh.coefficients[W],F);T++}else if(P.isDirectionalLight){const W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const $=P.shadow,H=e.get(P);H.shadowIntensity=$.intensity,H.shadowBias=$.bias,H.shadowNormalBias=$.normalBias,H.shadowRadius=$.radius,H.shadowMapSize=$.mapSize,n.directionalShadow[p]=H,n.directionalShadowMap[p]=X,n.directionalShadowMatrix[p]=P.shadow.matrix,M++}n.directional[p]=W,p++}else if(P.isSpotLight){const W=t.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(N).multiplyScalar(F),W.distance=V,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,n.spot[_]=W;const $=P.shadow;if(P.map&&(n.spotLightMap[C]=P.map,C++,$.updateMatrices(P),P.castShadow&&w++),n.spotLightMatrix[_]=$.matrix,P.castShadow){const H=e.get(P);H.shadowIntensity=$.intensity,H.shadowBias=$.bias,H.shadowNormalBias=$.normalBias,H.shadowRadius=$.radius,H.shadowMapSize=$.mapSize,n.spotShadow[_]=H,n.spotShadowMap[_]=X,v++}_++}else if(P.isRectAreaLight){const W=t.get(P);W.color.copy(N).multiplyScalar(F),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=W,m++}else if(P.isPointLight){const W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){const $=P.shadow,H=e.get(P);H.shadowIntensity=$.intensity,H.shadowBias=$.bias,H.shadowNormalBias=$.normalBias,H.shadowRadius=$.radius,H.shadowMapSize=$.mapSize,H.shadowCameraNear=$.camera.near,H.shadowCameraFar=$.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=X,n.pointShadowMatrix[g]=P.shadow.matrix,S++}n.point[g]=W,g++}else if(P.isHemisphereLight){const W=t.get(P);W.skyColor.copy(P.color).multiplyScalar(F),W.groundColor.copy(P.groundColor).multiplyScalar(F),n.hemi[f]=W,f++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=st.LTC_FLOAT_1,n.rectAreaLTC2=st.LTC_FLOAT_2):(n.rectAreaLTC1=st.LTC_HALF_1,n.rectAreaLTC2=st.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=d,n.ambient[2]=l;const R=n.hash;(R.directionalLength!==p||R.pointLength!==g||R.spotLength!==_||R.rectAreaLength!==m||R.hemiLength!==f||R.numDirectionalShadows!==M||R.numPointShadows!==S||R.numSpotShadows!==v||R.numSpotMaps!==C||R.numLightProbes!==T)&&(n.directional.length=p,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=v+C-w,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=T,R.directionalLength=p,R.pointLength=g,R.spotLength=_,R.rectAreaLength=m,R.hemiLength=f,R.numDirectionalShadows=M,R.numPointShadows=S,R.numSpotShadows=v,R.numSpotMaps=C,R.numLightProbes=T,n.version=Cp++)}function c(h,u){let d=0,l=0,p=0,g=0,_=0;const m=u.matrixWorldInverse;for(let f=0,M=h.length;f<M;f++){const S=h[f];if(S.isDirectionalLight){const v=n.directional[d];v.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(m),d++}else if(S.isSpotLight){const v=n.spot[p];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(m),p++}else if(S.isRectAreaLight){const v=n.rectArea[g];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(m),a.identity(),s.copy(S.matrixWorld),s.premultiply(m),a.extractRotation(s),v.halfWidth.set(S.width*.5,0,0),v.halfHeight.set(0,S.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(S.isPointLight){const v=n.point[l];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(m),l++}else if(S.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(S.matrixWorld),v.direction.transformDirection(m),_++}}}return{setup:o,setupView:c,state:n}}function Ao(i){const t=new Pp(i),e=[],n=[];function r(u){h.camera=u,e.length=0,n.length=0}function s(u){e.push(u)}function a(u){n.push(u)}function o(){t.setup(e)}function c(u){t.setupView(e,u)}const h={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:h,setupLights:o,setupLightsView:c,pushLight:s,pushShadow:a}}function Dp(i){let t=new WeakMap;function e(r,s=0){const a=t.get(r);let o;return a===void 0?(o=new Ao(i),t.set(r,[o])):s>=a.length?(o=new Ao(i),a.push(o)):o=a[s],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const Lp=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Up=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Ip(i,t,e){let n=new el;const r=new Ht,s=new Ht,a=new re,o=new sh({depthPacking:jl}),c=new ah,h={},u=e.maxTextureSize,d={[yn]:Re,[Re]:yn,[qe]:qe},l=new pe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ht},radius:{value:4}},vertexShader:Lp,fragmentShader:Up}),p=l.clone();p.defines.HORIZONTAL_PASS=1;const g=new De;g.setAttribute("position",new Pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Me(g,l),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Lo;let f=this.type;this.render=function(w,T,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const b=i.getRenderTarget(),x=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),N=i.state;N.setBlending(Mn),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const F=f!==sn&&this.type===sn,V=f===sn&&this.type!==sn;for(let X=0,W=w.length;X<W;X++){const $=w[X],H=$.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;r.copy(H.mapSize);const tt=H.getFrameExtents();if(r.multiply(tt),s.copy(H.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/tt.x),r.x=s.x*tt.x,H.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/tt.y),r.y=s.y*tt.y,H.mapSize.y=s.y)),H.map===null||F===!0||V===!0){const at=this.type!==sn?{minFilter:Fe,magFilter:Fe}:{};H.map!==null&&H.map.dispose(),H.map=new bn(r.x,r.y,at),H.map.texture.name=$.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();const J=H.getViewportCount();for(let at=0;at<J;at++){const St=H.getViewport(at);a.set(s.x*St.x,s.y*St.y,s.x*St.z,s.y*St.w),N.viewport(a),H.updateMatrices($,at),n=H.getFrustum(),v(T,R,H.camera,$,this.type)}H.isPointLightShadow!==!0&&this.type===sn&&M(H,R),H.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(b,x,P)};function M(w,T){const R=t.update(_);l.defines.VSM_SAMPLES!==w.blurSamples&&(l.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,l.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new bn(r.x,r.y)),l.uniforms.shadow_pass.value=w.map.texture,l.uniforms.resolution.value=w.mapSize,l.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(T,null,R,l,_,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(T,null,R,p,_,null)}function S(w,T,R,b){let x=null;const P=R.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)x=P;else if(x=R.isPointLight===!0?c:o,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const N=x.uuid,F=T.uuid;let V=h[N];V===void 0&&(V={},h[N]=V);let X=V[F];X===void 0&&(X=x.clone(),V[F]=X,T.addEventListener("dispose",C)),x=X}if(x.visible=T.visible,x.wireframe=T.wireframe,b===sn?x.side=T.shadowSide!==null?T.shadowSide:T.side:x.side=T.shadowSide!==null?T.shadowSide:d[T.side],x.alphaMap=T.alphaMap,x.alphaTest=T.alphaTest,x.map=T.map,x.clipShadows=T.clipShadows,x.clippingPlanes=T.clippingPlanes,x.clipIntersection=T.clipIntersection,x.displacementMap=T.displacementMap,x.displacementScale=T.displacementScale,x.displacementBias=T.displacementBias,x.wireframeLinewidth=T.wireframeLinewidth,x.linewidth=T.linewidth,R.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const N=i.properties.get(x);N.light=R}return x}function v(w,T,R,b,x){if(w.visible===!1)return;if(w.layers.test(T.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&x===sn)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,w.matrixWorld);const F=t.update(w),V=w.material;if(Array.isArray(V)){const X=F.groups;for(let W=0,$=X.length;W<$;W++){const H=X[W],tt=V[H.materialIndex];if(tt&&tt.visible){const J=S(w,tt,b,x);w.onBeforeShadow(i,w,T,R,F,J,H),i.renderBufferDirect(R,null,F,J,w,H),w.onAfterShadow(i,w,T,R,F,J,H)}}}else if(V.visible){const X=S(w,V,b,x);w.onBeforeShadow(i,w,T,R,F,X,null),i.renderBufferDirect(R,null,F,X,w,null),w.onAfterShadow(i,w,T,R,F,X,null)}}const N=w.children;for(let F=0,V=N.length;F<V;F++)v(N[F],T,R,b,x)}function C(w){w.target.removeEventListener("dispose",C);for(const R in h){const b=h[R],x=w.target.uuid;x in b&&(b[x].dispose(),delete b[x])}}}const Fp={[fs]:ps,[ms]:_s,[gs]:xs,[ci]:vs,[ps]:fs,[_s]:ms,[xs]:gs,[vs]:ci};function Np(i,t){function e(){let L=!1;const ot=new re;let q=null;const j=new re(0,0,0,0);return{setMask:function(ut){q!==ut&&!L&&(i.colorMask(ut,ut,ut,ut),q=ut)},setLocked:function(ut){L=ut},setClear:function(ut,ht,Lt,se,ve){ve===!0&&(ut*=se,ht*=se,Lt*=se),ot.set(ut,ht,Lt,se),j.equals(ot)===!1&&(i.clearColor(ut,ht,Lt,se),j.copy(ot))},reset:function(){L=!1,q=null,j.set(-1,0,0,0)}}}function n(){let L=!1,ot=!1,q=null,j=null,ut=null;return{setReversed:function(ht){if(ot!==ht){const Lt=t.get("EXT_clip_control");ot?Lt.clipControlEXT(Lt.LOWER_LEFT_EXT,Lt.ZERO_TO_ONE_EXT):Lt.clipControlEXT(Lt.LOWER_LEFT_EXT,Lt.NEGATIVE_ONE_TO_ONE_EXT);const se=ut;ut=null,this.setClear(se)}ot=ht},getReversed:function(){return ot},setTest:function(ht){ht?rt(i.DEPTH_TEST):xt(i.DEPTH_TEST)},setMask:function(ht){q!==ht&&!L&&(i.depthMask(ht),q=ht)},setFunc:function(ht){if(ot&&(ht=Fp[ht]),j!==ht){switch(ht){case fs:i.depthFunc(i.NEVER);break;case ps:i.depthFunc(i.ALWAYS);break;case ms:i.depthFunc(i.LESS);break;case ci:i.depthFunc(i.LEQUAL);break;case gs:i.depthFunc(i.EQUAL);break;case vs:i.depthFunc(i.GEQUAL);break;case _s:i.depthFunc(i.GREATER);break;case xs:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}j=ht}},setLocked:function(ht){L=ht},setClear:function(ht){ut!==ht&&(ot&&(ht=1-ht),i.clearDepth(ht),ut=ht)},reset:function(){L=!1,q=null,j=null,ut=null,ot=!1}}}function r(){let L=!1,ot=null,q=null,j=null,ut=null,ht=null,Lt=null,se=null,ve=null;return{setTest:function(jt){L||(jt?rt(i.STENCIL_TEST):xt(i.STENCIL_TEST))},setMask:function(jt){ot!==jt&&!L&&(i.stencilMask(jt),ot=jt)},setFunc:function(jt,ke,je){(q!==jt||j!==ke||ut!==je)&&(i.stencilFunc(jt,ke,je),q=jt,j=ke,ut=je)},setOp:function(jt,ke,je){(ht!==jt||Lt!==ke||se!==je)&&(i.stencilOp(jt,ke,je),ht=jt,Lt=ke,se=je)},setLocked:function(jt){L=jt},setClear:function(jt){ve!==jt&&(i.clearStencil(jt),ve=jt)},reset:function(){L=!1,ot=null,q=null,j=null,ut=null,ht=null,Lt=null,se=null,ve=null}}}const s=new e,a=new n,o=new r,c=new WeakMap,h=new WeakMap;let u={},d={},l=new WeakMap,p=[],g=null,_=!1,m=null,f=null,M=null,S=null,v=null,C=null,w=null,T=new Pt(0,0,0),R=0,b=!1,x=null,P=null,N=null,F=null,V=null;const X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,$=0;const H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(H)[1]),W=$>=1):H.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),W=$>=2);let tt=null,J={};const at=i.getParameter(i.SCISSOR_BOX),St=i.getParameter(i.VIEWPORT),Nt=new re().fromArray(at),Y=new re().fromArray(St);function nt(L,ot,q,j){const ut=new Uint8Array(4),ht=i.createTexture();i.bindTexture(L,ht),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Lt=0;Lt<q;Lt++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(ot,0,i.RGBA,1,1,j,0,i.RGBA,i.UNSIGNED_BYTE,ut):i.texImage2D(ot+Lt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ut);return ht}const vt={};vt[i.TEXTURE_2D]=nt(i.TEXTURE_2D,i.TEXTURE_2D,1),vt[i.TEXTURE_CUBE_MAP]=nt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),vt[i.TEXTURE_2D_ARRAY]=nt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),vt[i.TEXTURE_3D]=nt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),rt(i.DEPTH_TEST),a.setFunc(ci),kt(!1),Gt(Sa),rt(i.CULL_FACE),D(Mn);function rt(L){u[L]!==!0&&(i.enable(L),u[L]=!0)}function xt(L){u[L]!==!1&&(i.disable(L),u[L]=!1)}function bt(L,ot){return d[L]!==ot?(i.bindFramebuffer(L,ot),d[L]=ot,L===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ot),L===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ot),!0):!1}function Dt(L,ot){let q=p,j=!1;if(L){q=l.get(ot),q===void 0&&(q=[],l.set(ot,q));const ut=L.textures;if(q.length!==ut.length||q[0]!==i.COLOR_ATTACHMENT0){for(let ht=0,Lt=ut.length;ht<Lt;ht++)q[ht]=i.COLOR_ATTACHMENT0+ht;q.length=ut.length,j=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,j=!0);j&&i.drawBuffers(q)}function Jt(L){return g!==L?(i.useProgram(L),g=L,!0):!1}const Ot={[Un]:i.FUNC_ADD,[El]:i.FUNC_SUBTRACT,[wl]:i.FUNC_REVERSE_SUBTRACT};Ot[Tl]=i.MIN,Ot[Al]=i.MAX;const oe={[Cl]:i.ZERO,[Rl]:i.ONE,[Pl]:i.SRC_COLOR,[us]:i.SRC_ALPHA,[Nl]:i.SRC_ALPHA_SATURATE,[Il]:i.DST_COLOR,[Ll]:i.DST_ALPHA,[Dl]:i.ONE_MINUS_SRC_COLOR,[ds]:i.ONE_MINUS_SRC_ALPHA,[Fl]:i.ONE_MINUS_DST_COLOR,[Ul]:i.ONE_MINUS_DST_ALPHA,[Ol]:i.CONSTANT_COLOR,[Bl]:i.ONE_MINUS_CONSTANT_COLOR,[zl]:i.CONSTANT_ALPHA,[Hl]:i.ONE_MINUS_CONSTANT_ALPHA};function D(L,ot,q,j,ut,ht,Lt,se,ve,jt){if(L===Mn){_===!0&&(xt(i.BLEND),_=!1);return}if(_===!1&&(rt(i.BLEND),_=!0),L!==bl){if(L!==m||jt!==b){if((f!==Un||v!==Un)&&(i.blendEquation(i.FUNC_ADD),f=Un,v=Un),jt)switch(L){case ai:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mr:i.blendFunc(i.ONE,i.ONE);break;case ya:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ba:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case ai:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mr:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case ya:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ba:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}M=null,S=null,C=null,w=null,T.set(0,0,0),R=0,m=L,b=jt}return}ut=ut||ot,ht=ht||q,Lt=Lt||j,(ot!==f||ut!==v)&&(i.blendEquationSeparate(Ot[ot],Ot[ut]),f=ot,v=ut),(q!==M||j!==S||ht!==C||Lt!==w)&&(i.blendFuncSeparate(oe[q],oe[j],oe[ht],oe[Lt]),M=q,S=j,C=ht,w=Lt),(se.equals(T)===!1||ve!==R)&&(i.blendColor(se.r,se.g,se.b,ve),T.copy(se),R=ve),m=L,b=!1}function Ne(L,ot){L.side===qe?xt(i.CULL_FACE):rt(i.CULL_FACE);let q=L.side===Re;ot&&(q=!q),kt(q),L.blending===ai&&L.transparent===!1?D(Mn):D(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),s.setMask(L.colorWrite);const j=L.stencilWrite;o.setTest(j),j&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),ne(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?rt(i.SAMPLE_ALPHA_TO_COVERAGE):xt(i.SAMPLE_ALPHA_TO_COVERAGE)}function kt(L){x!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),x=L)}function Gt(L){L!==Ml?(rt(i.CULL_FACE),L!==P&&(L===Sa?i.cullFace(i.BACK):L===Sl?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):xt(i.CULL_FACE),P=L}function yt(L){L!==N&&(W&&i.lineWidth(L),N=L)}function ne(L,ot,q){L?(rt(i.POLYGON_OFFSET_FILL),(F!==ot||V!==q)&&(i.polygonOffset(ot,q),F=ot,V=q)):xt(i.POLYGON_OFFSET_FILL)}function Mt(L){L?rt(i.SCISSOR_TEST):xt(i.SCISSOR_TEST)}function A(L){L===void 0&&(L=i.TEXTURE0+X-1),tt!==L&&(i.activeTexture(L),tt=L)}function y(L,ot,q){q===void 0&&(tt===null?q=i.TEXTURE0+X-1:q=tt);let j=J[q];j===void 0&&(j={type:void 0,texture:void 0},J[q]=j),(j.type!==L||j.texture!==ot)&&(tt!==q&&(i.activeTexture(q),tt=q),i.bindTexture(L,ot||vt[L]),j.type=L,j.texture=ot)}function B(){const L=J[tt];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function K(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Q(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function _t(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ct(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ft(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Wt(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function it(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pt(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function At(L){Nt.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Nt.copy(L))}function mt(L){Y.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),Y.copy(L))}function Vt(L,ot){let q=h.get(ot);q===void 0&&(q=new WeakMap,h.set(ot,q));let j=q.get(L);j===void 0&&(j=i.getUniformBlockIndex(ot,L.name),q.set(L,j))}function It(L,ot){const j=h.get(ot).get(L);c.get(ot)!==j&&(i.uniformBlockBinding(ot,j,L.__bindingPointIndex),c.set(ot,j))}function te(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},tt=null,J={},d={},l=new WeakMap,p=[],g=null,_=!1,m=null,f=null,M=null,S=null,v=null,C=null,w=null,T=new Pt(0,0,0),R=0,b=!1,x=null,P=null,N=null,F=null,V=null,Nt.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:rt,disable:xt,bindFramebuffer:bt,drawBuffers:Dt,useProgram:Jt,setBlending:D,setMaterial:Ne,setFlipSided:kt,setCullFace:Gt,setLineWidth:yt,setPolygonOffset:ne,setScissorTest:Mt,activeTexture:A,bindTexture:y,unbindTexture:B,compressedTexImage2D:K,compressedTexImage3D:Q,texImage2D:pt,texImage3D:Tt,updateUBOMapping:Vt,uniformBlockBinding:It,texStorage2D:Wt,texStorage3D:it,texSubImage2D:Z,texSubImage3D:_t,compressedTexSubImage2D:ct,compressedTexSubImage3D:ft,scissor:At,viewport:mt,reset:te}}function Op(i,t,e,n,r,s,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new Ht,u=new WeakMap;let d;const l=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,y){return p?new OffscreenCanvas(A,y):br("canvas")}function _(A,y,B){let K=1;const Q=Mt(A);if((Q.width>B||Q.height>B)&&(K=B/Math.max(Q.width,Q.height)),K<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const Z=Math.floor(K*Q.width),_t=Math.floor(K*Q.height);d===void 0&&(d=g(Z,_t));const ct=y?g(Z,_t):d;return ct.width=Z,ct.height=_t,ct.getContext("2d").drawImage(A,0,0,Z,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+Z+"x"+_t+")."),ct}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function m(A){return A.generateMipmaps}function f(A){i.generateMipmap(A)}function M(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(A,y,B,K,Q=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Z=y;if(y===i.RED&&(B===i.FLOAT&&(Z=i.R32F),B===i.HALF_FLOAT&&(Z=i.R16F),B===i.UNSIGNED_BYTE&&(Z=i.R8)),y===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.R8UI),B===i.UNSIGNED_SHORT&&(Z=i.R16UI),B===i.UNSIGNED_INT&&(Z=i.R32UI),B===i.BYTE&&(Z=i.R8I),B===i.SHORT&&(Z=i.R16I),B===i.INT&&(Z=i.R32I)),y===i.RG&&(B===i.FLOAT&&(Z=i.RG32F),B===i.HALF_FLOAT&&(Z=i.RG16F),B===i.UNSIGNED_BYTE&&(Z=i.RG8)),y===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RG8UI),B===i.UNSIGNED_SHORT&&(Z=i.RG16UI),B===i.UNSIGNED_INT&&(Z=i.RG32UI),B===i.BYTE&&(Z=i.RG8I),B===i.SHORT&&(Z=i.RG16I),B===i.INT&&(Z=i.RG32I)),y===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),B===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),B===i.UNSIGNED_INT&&(Z=i.RGB32UI),B===i.BYTE&&(Z=i.RGB8I),B===i.SHORT&&(Z=i.RGB16I),B===i.INT&&(Z=i.RGB32I)),y===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),B===i.UNSIGNED_INT&&(Z=i.RGBA32UI),B===i.BYTE&&(Z=i.RGBA8I),B===i.SHORT&&(Z=i.RGBA16I),B===i.INT&&(Z=i.RGBA32I)),y===i.RGB&&B===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),y===i.RGBA){const _t=Q?Sr:Zt.getTransfer(K);B===i.FLOAT&&(Z=i.RGBA32F),B===i.HALF_FLOAT&&(Z=i.RGBA16F),B===i.UNSIGNED_BYTE&&(Z=_t===Qt?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function v(A,y){let B;return A?y===null||y===On||y===di?B=i.DEPTH24_STENCIL8:y===Ze?B=i.DEPTH32F_STENCIL8:y===Ui&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===On||y===di?B=i.DEPTH_COMPONENT24:y===Ze?B=i.DEPTH_COMPONENT32F:y===Ui&&(B=i.DEPTH_COMPONENT16),B}function C(A,y){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==Fe&&A.minFilter!==Ae?Math.log2(Math.max(y.width,y.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?y.mipmaps.length:1}function w(A){const y=A.target;y.removeEventListener("dispose",w),R(y),y.isVideoTexture&&u.delete(y)}function T(A){const y=A.target;y.removeEventListener("dispose",T),x(y)}function R(A){const y=n.get(A);if(y.__webglInit===void 0)return;const B=A.source,K=l.get(B);if(K){const Q=K[y.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&b(A),Object.keys(K).length===0&&l.delete(B)}n.remove(A)}function b(A){const y=n.get(A);i.deleteTexture(y.__webglTexture);const B=A.source,K=l.get(B);delete K[y.__cacheKey],a.memory.textures--}function x(A){const y=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(y.__webglFramebuffer[K]))for(let Q=0;Q<y.__webglFramebuffer[K].length;Q++)i.deleteFramebuffer(y.__webglFramebuffer[K][Q]);else i.deleteFramebuffer(y.__webglFramebuffer[K]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[K])}else{if(Array.isArray(y.__webglFramebuffer))for(let K=0;K<y.__webglFramebuffer.length;K++)i.deleteFramebuffer(y.__webglFramebuffer[K]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let K=0;K<y.__webglColorRenderbuffer.length;K++)y.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[K]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const B=A.textures;for(let K=0,Q=B.length;K<Q;K++){const Z=n.get(B[K]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),a.memory.textures--),n.remove(B[K])}n.remove(A)}let P=0;function N(){P=0}function F(){const A=P;return A>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+r.maxTextures),P+=1,A}function V(A){const y=[];return y.push(A.wrapS),y.push(A.wrapT),y.push(A.wrapR||0),y.push(A.magFilter),y.push(A.minFilter),y.push(A.anisotropy),y.push(A.internalFormat),y.push(A.format),y.push(A.type),y.push(A.generateMipmaps),y.push(A.premultiplyAlpha),y.push(A.flipY),y.push(A.unpackAlignment),y.push(A.colorSpace),y.join()}function X(A,y){const B=n.get(A);if(A.isVideoTexture&&yt(A),A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){const K=A.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(B,A,y);return}}e.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+y)}function W(A,y){const B=n.get(A);if(A.version>0&&B.__version!==A.version){Y(B,A,y);return}e.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+y)}function $(A,y){const B=n.get(A);if(A.version>0&&B.__version!==A.version){Y(B,A,y);return}e.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+y)}function H(A,y){const B=n.get(A);if(A.version>0&&B.__version!==A.version){nt(B,A,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+y)}const tt={[Fn]:i.REPEAT,[an]:i.CLAMP_TO_EDGE,[ys]:i.MIRRORED_REPEAT},J={[Fe]:i.NEAREST,[$l]:i.NEAREST_MIPMAP_NEAREST,[zi]:i.NEAREST_MIPMAP_LINEAR,[Ae]:i.LINEAR,[Fr]:i.LINEAR_MIPMAP_NEAREST,[Nn]:i.LINEAR_MIPMAP_LINEAR},at={[tc]:i.NEVER,[ac]:i.ALWAYS,[ec]:i.LESS,[Xo]:i.LEQUAL,[nc]:i.EQUAL,[sc]:i.GEQUAL,[ic]:i.GREATER,[rc]:i.NOTEQUAL};function St(A,y){if(y.type===Ze&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===Ae||y.magFilter===Fr||y.magFilter===zi||y.magFilter===Nn||y.minFilter===Ae||y.minFilter===Fr||y.minFilter===zi||y.minFilter===Nn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,tt[y.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,tt[y.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,tt[y.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,J[y.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,J[y.minFilter]),y.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,at[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Fe||y.minFilter!==zi&&y.minFilter!==Nn||y.type===Ze&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const B=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,r.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function Nt(A,y){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,y.addEventListener("dispose",w));const K=y.source;let Q=l.get(K);Q===void 0&&(Q={},l.set(K,Q));const Z=V(y);if(Z!==A.__cacheKey){Q[Z]===void 0&&(Q[Z]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Q[Z].usedTimes++;const _t=Q[A.__cacheKey];_t!==void 0&&(Q[A.__cacheKey].usedTimes--,_t.usedTimes===0&&b(y)),A.__cacheKey=Z,A.__webglTexture=Q[Z].texture}return B}function Y(A,y,B){let K=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(K=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(K=i.TEXTURE_3D);const Q=Nt(A,y),Z=y.source;e.bindTexture(K,A.__webglTexture,i.TEXTURE0+B);const _t=n.get(Z);if(Z.version!==_t.__version||Q===!0){e.activeTexture(i.TEXTURE0+B);const ct=Zt.getPrimaries(Zt.workingColorSpace),ft=y.colorSpace===_n?null:Zt.getPrimaries(y.colorSpace),Wt=y.colorSpace===_n||ct===ft?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Wt);let it=_(y.image,!1,r.maxTextureSize);it=ne(y,it);const pt=s.convert(y.format,y.colorSpace),Tt=s.convert(y.type);let At=S(y.internalFormat,pt,Tt,y.colorSpace,y.isVideoTexture);St(K,y);let mt;const Vt=y.mipmaps,It=y.isVideoTexture!==!0,te=_t.__version===void 0||Q===!0,L=Z.dataReady,ot=C(y,it);if(y.isDepthTexture)At=v(y.format===fi,y.type),te&&(It?e.texStorage2D(i.TEXTURE_2D,1,At,it.width,it.height):e.texImage2D(i.TEXTURE_2D,0,At,it.width,it.height,0,pt,Tt,null));else if(y.isDataTexture)if(Vt.length>0){It&&te&&e.texStorage2D(i.TEXTURE_2D,ot,At,Vt[0].width,Vt[0].height);for(let q=0,j=Vt.length;q<j;q++)mt=Vt[q],It?L&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,Tt,mt.data):e.texImage2D(i.TEXTURE_2D,q,At,mt.width,mt.height,0,pt,Tt,mt.data);y.generateMipmaps=!1}else It?(te&&e.texStorage2D(i.TEXTURE_2D,ot,At,it.width,it.height),L&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,it.width,it.height,pt,Tt,it.data)):e.texImage2D(i.TEXTURE_2D,0,At,it.width,it.height,0,pt,Tt,it.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){It&&te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,At,Vt[0].width,Vt[0].height,it.depth);for(let q=0,j=Vt.length;q<j;q++)if(mt=Vt[q],y.format!==Ce)if(pt!==null)if(It){if(L)if(y.layerUpdates.size>0){const ut=no(mt.width,mt.height,y.format,y.type);for(const ht of y.layerUpdates){const Lt=mt.data.subarray(ht*ut/mt.data.BYTES_PER_ELEMENT,(ht+1)*ut/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,ht,mt.width,mt.height,1,pt,Lt)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,mt.width,mt.height,it.depth,pt,mt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,At,mt.width,mt.height,it.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else It?L&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,mt.width,mt.height,it.depth,pt,Tt,mt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,At,mt.width,mt.height,it.depth,0,pt,Tt,mt.data)}else{It&&te&&e.texStorage2D(i.TEXTURE_2D,ot,At,Vt[0].width,Vt[0].height);for(let q=0,j=Vt.length;q<j;q++)mt=Vt[q],y.format!==Ce?pt!==null?It?L&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(i.TEXTURE_2D,q,At,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):It?L&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,Tt,mt.data):e.texImage2D(i.TEXTURE_2D,q,At,mt.width,mt.height,0,pt,Tt,mt.data)}else if(y.isDataArrayTexture)if(It){if(te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,At,it.width,it.height,it.depth),L)if(y.layerUpdates.size>0){const q=no(it.width,it.height,y.format,y.type);for(const j of y.layerUpdates){const ut=it.data.subarray(j*q/it.data.BYTES_PER_ELEMENT,(j+1)*q/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,j,it.width,it.height,1,pt,Tt,ut)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,pt,Tt,it.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,At,it.width,it.height,it.depth,0,pt,Tt,it.data);else if(y.isData3DTexture)It?(te&&e.texStorage3D(i.TEXTURE_3D,ot,At,it.width,it.height,it.depth),L&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,pt,Tt,it.data)):e.texImage3D(i.TEXTURE_3D,0,At,it.width,it.height,it.depth,0,pt,Tt,it.data);else if(y.isFramebufferTexture){if(te)if(It)e.texStorage2D(i.TEXTURE_2D,ot,At,it.width,it.height);else{let q=it.width,j=it.height;for(let ut=0;ut<ot;ut++)e.texImage2D(i.TEXTURE_2D,ut,At,q,j,0,pt,Tt,null),q>>=1,j>>=1}}else if(Vt.length>0){if(It&&te){const q=Mt(Vt[0]);e.texStorage2D(i.TEXTURE_2D,ot,At,q.width,q.height)}for(let q=0,j=Vt.length;q<j;q++)mt=Vt[q],It?L&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,pt,Tt,mt):e.texImage2D(i.TEXTURE_2D,q,At,pt,Tt,mt);y.generateMipmaps=!1}else if(It){if(te){const q=Mt(it);e.texStorage2D(i.TEXTURE_2D,ot,At,q.width,q.height)}L&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Tt,it)}else e.texImage2D(i.TEXTURE_2D,0,At,pt,Tt,it);m(y)&&f(K),_t.__version=Z.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function nt(A,y,B){if(y.image.length!==6)return;const K=Nt(A,y),Q=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+B);const Z=n.get(Q);if(Q.version!==Z.__version||K===!0){e.activeTexture(i.TEXTURE0+B);const _t=Zt.getPrimaries(Zt.workingColorSpace),ct=y.colorSpace===_n?null:Zt.getPrimaries(y.colorSpace),ft=y.colorSpace===_n||_t===ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ft);const Wt=y.isCompressedTexture||y.image[0].isCompressedTexture,it=y.image[0]&&y.image[0].isDataTexture,pt=[];for(let j=0;j<6;j++)!Wt&&!it?pt[j]=_(y.image[j],!0,r.maxCubemapSize):pt[j]=it?y.image[j].image:y.image[j],pt[j]=ne(y,pt[j]);const Tt=pt[0],At=s.convert(y.format,y.colorSpace),mt=s.convert(y.type),Vt=S(y.internalFormat,At,mt,y.colorSpace),It=y.isVideoTexture!==!0,te=Z.__version===void 0||K===!0,L=Q.dataReady;let ot=C(y,Tt);St(i.TEXTURE_CUBE_MAP,y);let q;if(Wt){It&&te&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ot,Vt,Tt.width,Tt.height);for(let j=0;j<6;j++){q=pt[j].mipmaps;for(let ut=0;ut<q.length;ut++){const ht=q[ut];y.format!==Ce?At!==null?It?L&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,0,0,ht.width,ht.height,At,ht.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,Vt,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):It?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,0,0,ht.width,ht.height,At,mt,ht.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,Vt,ht.width,ht.height,0,At,mt,ht.data)}}}else{if(q=y.mipmaps,It&&te){q.length>0&&ot++;const j=Mt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ot,Vt,j.width,j.height)}for(let j=0;j<6;j++)if(it){It?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,pt[j].width,pt[j].height,At,mt,pt[j].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Vt,pt[j].width,pt[j].height,0,At,mt,pt[j].data);for(let ut=0;ut<q.length;ut++){const Lt=q[ut].image[j].image;It?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,0,0,Lt.width,Lt.height,At,mt,Lt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,Vt,Lt.width,Lt.height,0,At,mt,Lt.data)}}else{It?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,At,mt,pt[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Vt,At,mt,pt[j]);for(let ut=0;ut<q.length;ut++){const ht=q[ut];It?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,0,0,At,mt,ht.image[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,Vt,At,mt,ht.image[j])}}}m(y)&&f(i.TEXTURE_CUBE_MAP),Z.__version=Q.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function vt(A,y,B,K,Q,Z){const _t=s.convert(B.format,B.colorSpace),ct=s.convert(B.type),ft=S(B.internalFormat,_t,ct,B.colorSpace),Wt=n.get(y),it=n.get(B);if(it.__renderTarget=y,!Wt.__hasExternalTextures){const pt=Math.max(1,y.width>>Z),Tt=Math.max(1,y.height>>Z);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,Z,ft,pt,Tt,y.depth,0,_t,ct,null):e.texImage2D(Q,Z,ft,pt,Tt,0,_t,ct,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),Gt(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,K,Q,it.__webglTexture,0,kt(y)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,K,Q,it.__webglTexture,Z),e.bindFramebuffer(i.FRAMEBUFFER,null)}function rt(A,y,B){if(i.bindRenderbuffer(i.RENDERBUFFER,A),y.depthBuffer){const K=y.depthTexture,Q=K&&K.isDepthTexture?K.type:null,Z=v(y.stencilBuffer,Q),_t=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=kt(y);Gt(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ct,Z,y.width,y.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ct,Z,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,Z,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,A)}else{const K=y.textures;for(let Q=0;Q<K.length;Q++){const Z=K[Q],_t=s.convert(Z.format,Z.colorSpace),ct=s.convert(Z.type),ft=S(Z.internalFormat,_t,ct,Z.colorSpace),Wt=kt(y);B&&Gt(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Wt,ft,y.width,y.height):Gt(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Wt,ft,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,ft,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function xt(A,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,A),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(y.depthTexture);K.__renderTarget=y,(!K.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),X(y.depthTexture,0);const Q=K.__webglTexture,Z=kt(y);if(y.depthTexture.format===oi)Gt(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(y.depthTexture.format===fi)Gt(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function bt(A){const y=n.get(A),B=A.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==A.depthTexture){const K=A.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),K){const Q=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,K.removeEventListener("dispose",Q)};K.addEventListener("dispose",Q),y.__depthDisposeCallback=Q}y.__boundDepthTexture=K}if(A.depthTexture&&!y.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");xt(y.__webglFramebuffer,A)}else if(B){y.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[K]),y.__webglDepthbuffer[K]===void 0)y.__webglDepthbuffer[K]=i.createRenderbuffer(),rt(y.__webglDepthbuffer[K],A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=y.__webglDepthbuffer[K];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),rt(y.__webglDepthbuffer,A,!1);else{const K=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,Q)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Dt(A,y,B){const K=n.get(A);y!==void 0&&vt(K.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&bt(A)}function Jt(A){const y=A.texture,B=n.get(A),K=n.get(y);A.addEventListener("dispose",T);const Q=A.textures,Z=A.isWebGLCubeRenderTarget===!0,_t=Q.length>1;if(_t||(K.__webglTexture===void 0&&(K.__webglTexture=i.createTexture()),K.__version=y.version,a.memory.textures++),Z){B.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(y.mipmaps&&y.mipmaps.length>0){B.__webglFramebuffer[ct]=[];for(let ft=0;ft<y.mipmaps.length;ft++)B.__webglFramebuffer[ct][ft]=i.createFramebuffer()}else B.__webglFramebuffer[ct]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){B.__webglFramebuffer=[];for(let ct=0;ct<y.mipmaps.length;ct++)B.__webglFramebuffer[ct]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(_t)for(let ct=0,ft=Q.length;ct<ft;ct++){const Wt=n.get(Q[ct]);Wt.__webglTexture===void 0&&(Wt.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&Gt(A)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let ct=0;ct<Q.length;ct++){const ft=Q[ct];B.__webglColorRenderbuffer[ct]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[ct]);const Wt=s.convert(ft.format,ft.colorSpace),it=s.convert(ft.type),pt=S(ft.internalFormat,Wt,it,ft.colorSpace,A.isXRRenderTarget===!0),Tt=kt(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Tt,pt,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.RENDERBUFFER,B.__webglColorRenderbuffer[ct])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),rt(B.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture),St(i.TEXTURE_CUBE_MAP,y);for(let ct=0;ct<6;ct++)if(y.mipmaps&&y.mipmaps.length>0)for(let ft=0;ft<y.mipmaps.length;ft++)vt(B.__webglFramebuffer[ct][ft],A,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ct,ft);else vt(B.__webglFramebuffer[ct],A,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);m(y)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let ct=0,ft=Q.length;ct<ft;ct++){const Wt=Q[ct],it=n.get(Wt);e.bindTexture(i.TEXTURE_2D,it.__webglTexture),St(i.TEXTURE_2D,Wt),vt(B.__webglFramebuffer,A,Wt,i.COLOR_ATTACHMENT0+ct,i.TEXTURE_2D,0),m(Wt)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let ct=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ct=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ct,K.__webglTexture),St(ct,y),y.mipmaps&&y.mipmaps.length>0)for(let ft=0;ft<y.mipmaps.length;ft++)vt(B.__webglFramebuffer[ft],A,y,i.COLOR_ATTACHMENT0,ct,ft);else vt(B.__webglFramebuffer,A,y,i.COLOR_ATTACHMENT0,ct,0);m(y)&&f(ct),e.unbindTexture()}A.depthBuffer&&bt(A)}function Ot(A){const y=A.textures;for(let B=0,K=y.length;B<K;B++){const Q=y[B];if(m(Q)){const Z=M(A),_t=n.get(Q).__webglTexture;e.bindTexture(Z,_t),f(Z),e.unbindTexture()}}}const oe=[],D=[];function Ne(A){if(A.samples>0){if(Gt(A)===!1){const y=A.textures,B=A.width,K=A.height;let Q=i.COLOR_BUFFER_BIT;const Z=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(A),ct=y.length>1;if(ct)for(let ft=0;ft<y.length;ft++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let ft=0;ft<y.length;ft++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),ct){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);const Wt=n.get(y[ft]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Wt,0)}i.blitFramebuffer(0,0,B,K,0,0,B,K,Q,i.NEAREST),c===!0&&(oe.length=0,D.length=0,oe.push(i.COLOR_ATTACHMENT0+ft),A.depthBuffer&&A.resolveDepthBuffer===!1&&(oe.push(Z),D.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,D)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,oe))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ct)for(let ft=0;ft<y.length;ft++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);const Wt=n.get(y[ft]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,Wt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){const y=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function kt(A){return Math.min(r.maxSamples,A.samples)}function Gt(A){const y=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function yt(A){const y=a.render.frame;u.get(A)!==y&&(u.set(A,y),A.update())}function ne(A,y){const B=A.colorSpace,K=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==pi&&B!==_n&&(Zt.getTransfer(B)===Qt?(K!==Ce||Q!==Ke)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),y}function Mt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(h.width=A.naturalWidth||A.width,h.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(h.width=A.displayWidth,h.height=A.displayHeight):(h.width=A.width,h.height=A.height),h}this.allocateTextureUnit=F,this.resetTextureUnits=N,this.setTexture2D=X,this.setTexture2DArray=W,this.setTexture3D=$,this.setTextureCube=H,this.rebindTextures=Dt,this.setupRenderTarget=Jt,this.updateRenderTargetMipmap=Ot,this.updateMultisampleRenderTarget=Ne,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=vt,this.useMultisampledRTT=Gt}function Bp(i,t){function e(n,r=_n){let s;const a=Zt.getTransfer(r);if(n===Ke)return i.UNSIGNED_BYTE;if(n===na)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ia)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Bo)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===No)return i.BYTE;if(n===Oo)return i.SHORT;if(n===Ui)return i.UNSIGNED_SHORT;if(n===ea)return i.INT;if(n===On)return i.UNSIGNED_INT;if(n===Ze)return i.FLOAT;if(n===gi)return i.HALF_FLOAT;if(n===zo)return i.ALPHA;if(n===Ho)return i.RGB;if(n===Ce)return i.RGBA;if(n===ko)return i.LUMINANCE;if(n===Go)return i.LUMINANCE_ALPHA;if(n===oi)return i.DEPTH_COMPONENT;if(n===fi)return i.DEPTH_STENCIL;if(n===ra)return i.RED;if(n===sa)return i.RED_INTEGER;if(n===Vo)return i.RG;if(n===aa)return i.RG_INTEGER;if(n===oa)return i.RGBA_INTEGER;if(n===pr||n===mr||n===gr||n===vr)if(a===Qt)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===pr)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===gr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===vr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===pr)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===gr)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===vr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===bs||n===Es||n===ws||n===Ts)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===bs)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Es)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ws)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ts)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===As||n===Cs||n===Rs)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===As||n===Cs)return a===Qt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Rs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ps||n===Ds||n===Ls||n===Us||n===Is||n===Fs||n===Ns||n===Os||n===Bs||n===zs||n===Hs||n===ks||n===Gs||n===Vs)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Ps)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ds)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ls)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Us)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Is)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ns)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Os)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Bs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===zs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Hs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ks)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Gs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Vs)return a===Qt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===_r||n===Ws||n===Xs)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===_r)return a===Qt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ws)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Xs)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Wo||n===qs||n===Ys||n===Zs)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===_r)return s.COMPRESSED_RED_RGTC1_EXT;if(n===qs)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ys)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Zs)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===di?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const zp={type:"move"};class hs{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let r=null,s=null,a=null;const o=this._targetRay,c=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){a=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),f=this._getHandJoint(h,_);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}const u=h.joints["index-finger-tip"],d=h.joints["thumb-tip"],l=u.position.distanceTo(d.position),p=.02,g=.005;h.inputState.pinching&&l>p+g?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&l<=p-g&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(zp)))}return o!==null&&(o.visible=r!==null),c!==null&&(c.visible=s!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new xn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Hp=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,kp=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Gp{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const r=new Se,s=t.properties.get(r);s.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new pe({vertexShader:Hp,fragmentShader:kp,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Me(new cn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Vp extends vi{constructor(t,e){super();const n=this;let r=null,s=1,a=null,o="local-floor",c=1,h=null,u=null,d=null,l=null,p=null,g=null;const _=new Gp,m=e.getContextAttributes();let f=null,M=null;const S=[],v=[],C=new Ht;let w=null;const T=new He;T.viewport=new re;const R=new He;R.viewport=new re;const b=[T,R],x=new lh;let P=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let nt=S[Y];return nt===void 0&&(nt=new hs,S[Y]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(Y){let nt=S[Y];return nt===void 0&&(nt=new hs,S[Y]=nt),nt.getGripSpace()},this.getHand=function(Y){let nt=S[Y];return nt===void 0&&(nt=new hs,S[Y]=nt),nt.getHandSpace()};function F(Y){const nt=v.indexOf(Y.inputSource);if(nt===-1)return;const vt=S[nt];vt!==void 0&&(vt.update(Y.inputSource,Y.frame,h||a),vt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function V(){r.removeEventListener("select",F),r.removeEventListener("selectstart",F),r.removeEventListener("selectend",F),r.removeEventListener("squeeze",F),r.removeEventListener("squeezestart",F),r.removeEventListener("squeezeend",F),r.removeEventListener("end",V),r.removeEventListener("inputsourceschange",X);for(let Y=0;Y<S.length;Y++){const nt=v[Y];nt!==null&&(v[Y]=null,S[Y].disconnect(nt))}P=null,N=null,_.reset(),t.setRenderTarget(f),p=null,l=null,d=null,r=null,M=null,Nt.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){s=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function(Y){h=Y},this.getBaseLayer=function(){return l!==null?l:p},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(Y){if(r=Y,r!==null){if(f=t.getRenderTarget(),r.addEventListener("select",F),r.addEventListener("selectstart",F),r.addEventListener("selectend",F),r.addEventListener("squeeze",F),r.addEventListener("squeezestart",F),r.addEventListener("squeezeend",F),r.addEventListener("end",V),r.addEventListener("inputsourceschange",X),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(C),r.enabledFeatures!==void 0&&r.enabledFeatures.includes("layers")){let vt=null,rt=null,xt=null;m.depth&&(xt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,vt=m.stencil?fi:oi,rt=m.stencil?di:On);const bt={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:s};d=new XRWebGLBinding(r,e),l=d.createProjectionLayer(bt),r.updateRenderState({layers:[l]}),t.setPixelRatio(1),t.setSize(l.textureWidth,l.textureHeight,!1),M=new bn(l.textureWidth,l.textureHeight,{format:Ce,type:Ke,depthTexture:new il(l.textureWidth,l.textureHeight,rt,void 0,void 0,void 0,void 0,void 0,void 0,vt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:l.ignoreDepthValues===!1})}else{const vt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,e,vt),r.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new bn(p.framebufferWidth,p.framebufferHeight,{format:Ce,type:Ke,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}M.isXRRenderTarget=!0,this.setFoveation(c),h=null,a=await r.requestReferenceSpace(o),Nt.setContext(r),Nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function X(Y){for(let nt=0;nt<Y.removed.length;nt++){const vt=Y.removed[nt],rt=v.indexOf(vt);rt>=0&&(v[rt]=null,S[rt].disconnect(vt))}for(let nt=0;nt<Y.added.length;nt++){const vt=Y.added[nt];let rt=v.indexOf(vt);if(rt===-1){for(let bt=0;bt<S.length;bt++)if(bt>=v.length){v.push(vt),rt=bt;break}else if(v[bt]===null){v[bt]=vt,rt=bt;break}if(rt===-1)break}const xt=S[rt];xt&&xt.connect(vt)}}const W=new O,$=new O;function H(Y,nt,vt){W.setFromMatrixPosition(nt.matrixWorld),$.setFromMatrixPosition(vt.matrixWorld);const rt=W.distanceTo($),xt=nt.projectionMatrix.elements,bt=vt.projectionMatrix.elements,Dt=xt[14]/(xt[10]-1),Jt=xt[14]/(xt[10]+1),Ot=(xt[9]+1)/xt[5],oe=(xt[9]-1)/xt[5],D=(xt[8]-1)/xt[0],Ne=(bt[8]+1)/bt[0],kt=Dt*D,Gt=Dt*Ne,yt=rt/(-D+Ne),ne=yt*-D;if(nt.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(ne),Y.translateZ(yt),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),xt[10]===-1)Y.projectionMatrix.copy(nt.projectionMatrix),Y.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{const Mt=Dt+yt,A=Jt+yt,y=kt-ne,B=Gt+(rt-ne),K=Ot*Jt/A*Mt,Q=oe*Jt/A*Mt;Y.projectionMatrix.makePerspective(y,B,K,Q,Mt,A),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function tt(Y,nt){nt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(nt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(r===null)return;let nt=Y.near,vt=Y.far;_.texture!==null&&(_.depthNear>0&&(nt=_.depthNear),_.depthFar>0&&(vt=_.depthFar)),x.near=R.near=T.near=nt,x.far=R.far=T.far=vt,(P!==x.near||N!==x.far)&&(r.updateRenderState({depthNear:x.near,depthFar:x.far}),P=x.near,N=x.far),T.layers.mask=Y.layers.mask|2,R.layers.mask=Y.layers.mask|4,x.layers.mask=T.layers.mask|R.layers.mask;const rt=Y.parent,xt=x.cameras;tt(x,rt);for(let bt=0;bt<xt.length;bt++)tt(xt[bt],rt);xt.length===2?H(x,T,R):x.projectionMatrix.copy(T.projectionMatrix),J(Y,x,rt)};function J(Y,nt,vt){vt===null?Y.matrix.copy(nt.matrixWorld):(Y.matrix.copy(vt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(nt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(nt.projectionMatrix),Y.projectionMatrixInverse.copy(nt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Ii*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(l===null&&p===null))return c},this.setFoveation=function(Y){c=Y,l!==null&&(l.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(x)};let at=null;function St(Y,nt){if(u=nt.getViewerPose(h||a),g=nt,u!==null){const vt=u.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let rt=!1;vt.length!==x.cameras.length&&(x.cameras.length=0,rt=!0);for(let bt=0;bt<vt.length;bt++){const Dt=vt[bt];let Jt=null;if(p!==null)Jt=p.getViewport(Dt);else{const oe=d.getViewSubImage(l,Dt);Jt=oe.viewport,bt===0&&(t.setRenderTargetTextures(M,oe.colorTexture,l.ignoreDepthValues?void 0:oe.depthStencilTexture),t.setRenderTarget(M))}let Ot=b[bt];Ot===void 0&&(Ot=new He,Ot.layers.enable(bt),Ot.viewport=new re,b[bt]=Ot),Ot.matrix.fromArray(Dt.transform.matrix),Ot.matrix.decompose(Ot.position,Ot.quaternion,Ot.scale),Ot.projectionMatrix.fromArray(Dt.projectionMatrix),Ot.projectionMatrixInverse.copy(Ot.projectionMatrix).invert(),Ot.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),bt===0&&(x.matrix.copy(Ot.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),rt===!0&&x.cameras.push(Ot)}const xt=r.enabledFeatures;if(xt&&xt.includes("depth-sensing")){const bt=d.getDepthInformation(vt[0]);bt&&bt.isValid&&bt.texture&&_.init(t,bt,r.renderState)}}for(let vt=0;vt<S.length;vt++){const rt=v[vt],xt=S[vt];rt!==null&&xt!==void 0&&xt.update(rt,nt,h||a)}at&&at(Y,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),g=null}const Nt=new rl;Nt.setAnimationLoop(St),this.setAnimationLoop=function(Y){at=Y},this.dispose=function(){}}}const Dn=new hn,Wp=new ee;function Xp(i,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Jo(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function r(m,f,M,S,v){f.isMeshBasicMaterial||f.isMeshLambertMaterial?s(m,f):f.isMeshToonMaterial?(s(m,f),d(m,f)):f.isMeshPhongMaterial?(s(m,f),u(m,f)):f.isMeshStandardMaterial?(s(m,f),l(m,f),f.isMeshPhysicalMaterial&&p(m,f,v)):f.isMeshMatcapMaterial?(s(m,f),g(m,f)):f.isMeshDepthMaterial?s(m,f):f.isMeshDistanceMaterial?(s(m,f),_(m,f)):f.isMeshNormalMaterial?s(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?c(m,f,M,S):f.isSpriteMaterial?h(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Re&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Re&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);const M=t.get(f),S=M.envMap,v=M.envMapRotation;S&&(m.envMap.value=S,Dn.copy(v),Dn.x*=-1,Dn.y*=-1,Dn.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Dn.y*=-1,Dn.z*=-1),m.envMapRotation.value.setFromMatrix4(Wp.makeRotationFromEuler(Dn)),m.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,M,S){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*M,m.scale.value=S*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function u(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function d(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function l(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,M){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Re&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function _(m,f){const M=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function qp(i,t,e,n){let r={},s={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,S){const v=S.program;n.uniformBlockBinding(M,v)}function h(M,S){let v=r[M.id];v===void 0&&(g(M),v=u(M),r[M.id]=v,M.addEventListener("dispose",m));const C=S.program;n.updateUBOMapping(M,C);const w=t.render.frame;s[M.id]!==w&&(l(M),s[M.id]=w)}function u(M){const S=d();M.__bindingPointIndex=S;const v=i.createBuffer(),C=M.__size,w=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,C,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,v),v}function d(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function l(M){const S=r[M.id],v=M.uniforms,C=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let w=0,T=v.length;w<T;w++){const R=Array.isArray(v[w])?v[w]:[v[w]];for(let b=0,x=R.length;b<x;b++){const P=R[b];if(p(P,w,b,C)===!0){const N=P.__offset,F=Array.isArray(P.value)?P.value:[P.value];let V=0;for(let X=0;X<F.length;X++){const W=F[X],$=_(W);typeof W=="number"||typeof W=="boolean"?(P.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,N+V,P.__data)):W.isMatrix3?(P.__data[0]=W.elements[0],P.__data[1]=W.elements[1],P.__data[2]=W.elements[2],P.__data[3]=0,P.__data[4]=W.elements[3],P.__data[5]=W.elements[4],P.__data[6]=W.elements[5],P.__data[7]=0,P.__data[8]=W.elements[6],P.__data[9]=W.elements[7],P.__data[10]=W.elements[8],P.__data[11]=0):(W.toArray(P.__data,V),V+=$.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(M,S,v,C){const w=M.value,T=S+"_"+v;if(C[T]===void 0)return typeof w=="number"||typeof w=="boolean"?C[T]=w:C[T]=w.clone(),!0;{const R=C[T];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return C[T]=w,!0}else if(R.equals(w)===!1)return R.copy(w),!0}return!1}function g(M){const S=M.uniforms;let v=0;const C=16;for(let T=0,R=S.length;T<R;T++){const b=Array.isArray(S[T])?S[T]:[S[T]];for(let x=0,P=b.length;x<P;x++){const N=b[x],F=Array.isArray(N.value)?N.value:[N.value];for(let V=0,X=F.length;V<X;V++){const W=F[V],$=_(W),H=v%C,tt=H%$.boundary,J=H+tt;v+=tt,J!==0&&C-J<$.storage&&(v+=C-J),N.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=v,v+=$.storage}}}const w=v%C;return w>0&&(v+=C-w),M.__size=v,M.__cache={},this}function _(M){const S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),S}function m(M){const S=M.target;S.removeEventListener("dispose",m);const v=a.indexOf(S.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(r[S.id]),delete r[S.id],delete s[S.id]}function f(){for(const M in r)i.deleteBuffer(r[M]);a=[],r={},s={}}return{bind:c,update:h,dispose:f}}class Yp{constructor(t={}){const{canvas:e=bc(),context:n=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:l=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,f=null;const M=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=we,this.toneMapping=Sn,this.toneMappingExposure=1;const v=this;let C=!1,w=0,T=0,R=null,b=-1,x=null;const P=new re,N=new re;let F=null;const V=new Pt(0);let X=0,W=e.width,$=e.height,H=1,tt=null,J=null;const at=new re(0,0,W,$),St=new re(0,0,W,$);let Nt=!1;const Y=new el;let nt=!1,vt=!1;this.transmissionResolutionScale=1;const rt=new ee,xt=new ee,bt=new O,Dt=new re,Jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ot=!1;function oe(){return R===null?H:1}let D=n;function Ne(E,U){return e.getContext(E,U)}try{const E={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ta}`),e.addEventListener("webglcontextlost",j,!1),e.addEventListener("webglcontextrestored",ut,!1),e.addEventListener("webglcontextcreationerror",ht,!1),D===null){const U="webgl2";if(D=Ne(U,E),D===null)throw Ne(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let kt,Gt,yt,ne,Mt,A,y,B,K,Q,Z,_t,ct,ft,Wt,it,pt,Tt,At,mt,Vt,It,te,L;function ot(){kt=new ef(D),kt.init(),It=new Bp(D,kt),Gt=new $d(D,kt,t,It),yt=new Np(D,kt),Gt.reverseDepthBuffer&&l&&yt.buffers.depth.setReversed(!0),ne=new sf(D),Mt=new bp,A=new Op(D,kt,yt,Mt,Gt,It,ne),y=new jd(v),B=new tf(v),K=new uh(D),te=new Yd(D,K),Q=new nf(D,K,ne,te),Z=new of(D,Q,K,ne),At=new af(D,Gt,A),it=new Kd(Mt),_t=new yp(v,y,B,kt,Gt,te,it),ct=new Xp(v,Mt),ft=new wp,Wt=new Dp(kt),Tt=new qd(v,y,B,yt,Z,p,c),pt=new Ip(v,Z,Gt),L=new qp(D,ne,Gt,yt),mt=new Zd(D,kt,ne),Vt=new rf(D,kt,ne),ne.programs=_t.programs,v.capabilities=Gt,v.extensions=kt,v.properties=Mt,v.renderLists=ft,v.shadowMap=pt,v.state=yt,v.info=ne}ot();const q=new Vp(v,D);this.xr=q,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const E=kt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=kt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(E){E!==void 0&&(H=E,this.setSize(W,$,!1))},this.getSize=function(E){return E.set(W,$)},this.setSize=function(E,U,z=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=E,$=U,e.width=Math.floor(E*H),e.height=Math.floor(U*H),z===!0&&(e.style.width=E+"px",e.style.height=U+"px"),this.setViewport(0,0,E,U)},this.getDrawingBufferSize=function(E){return E.set(W*H,$*H).floor()},this.setDrawingBufferSize=function(E,U,z){W=E,$=U,H=z,e.width=Math.floor(E*z),e.height=Math.floor(U*z),this.setViewport(0,0,E,U)},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(at)},this.setViewport=function(E,U,z,k){E.isVector4?at.set(E.x,E.y,E.z,E.w):at.set(E,U,z,k),yt.viewport(P.copy(at).multiplyScalar(H).round())},this.getScissor=function(E){return E.copy(St)},this.setScissor=function(E,U,z,k){E.isVector4?St.set(E.x,E.y,E.z,E.w):St.set(E,U,z,k),yt.scissor(N.copy(St).multiplyScalar(H).round())},this.getScissorTest=function(){return Nt},this.setScissorTest=function(E){yt.setScissorTest(Nt=E)},this.setOpaqueSort=function(E){tt=E},this.setTransparentSort=function(E){J=E},this.getClearColor=function(E){return E.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor.apply(Tt,arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha.apply(Tt,arguments)},this.clear=function(E=!0,U=!0,z=!0){let k=0;if(E){let I=!1;if(R!==null){const et=R.texture.format;I=et===oa||et===aa||et===sa}if(I){const et=R.texture.type,lt=et===Ke||et===On||et===Ui||et===di||et===na||et===ia,dt=Tt.getClearColor(),gt=Tt.getClearAlpha(),Ct=dt.r,Rt=dt.g,Et=dt.b;lt?(g[0]=Ct,g[1]=Rt,g[2]=Et,g[3]=gt,D.clearBufferuiv(D.COLOR,0,g)):(_[0]=Ct,_[1]=Rt,_[2]=Et,_[3]=gt,D.clearBufferiv(D.COLOR,0,_))}else k|=D.COLOR_BUFFER_BIT}U&&(k|=D.DEPTH_BUFFER_BIT),z&&(k|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",j,!1),e.removeEventListener("webglcontextrestored",ut,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),Tt.dispose(),ft.dispose(),Wt.dispose(),Mt.dispose(),y.dispose(),B.dispose(),Z.dispose(),te.dispose(),L.dispose(),_t.dispose(),q.dispose(),q.removeEventListener("sessionstart",pa),q.removeEventListener("sessionend",ma),En.stop()};function j(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function ut(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const E=ne.autoReset,U=pt.enabled,z=pt.autoUpdate,k=pt.needsUpdate,I=pt.type;ot(),ne.autoReset=E,pt.enabled=U,pt.autoUpdate=z,pt.needsUpdate=k,pt.type=I}function ht(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Lt(E){const U=E.target;U.removeEventListener("dispose",Lt),se(U)}function se(E){ve(E),Mt.remove(E)}function ve(E){const U=Mt.get(E).programs;U!==void 0&&(U.forEach(function(z){_t.releaseProgram(z)}),E.isShaderMaterial&&_t.releaseShaderCache(E))}this.renderBufferDirect=function(E,U,z,k,I,et){U===null&&(U=Jt);const lt=I.isMesh&&I.matrixWorld.determinant()<0,dt=ul(E,U,z,k,I);yt.setMaterial(k,lt);let gt=z.index,Ct=1;if(k.wireframe===!0){if(gt=Q.getWireframeAttribute(z),gt===void 0)return;Ct=2}const Rt=z.drawRange,Et=z.attributes.position;let Xt=Rt.start*Ct,$t=(Rt.start+Rt.count)*Ct;et!==null&&(Xt=Math.max(Xt,et.start*Ct),$t=Math.min($t,(et.start+et.count)*Ct)),gt!==null?(Xt=Math.max(Xt,0),$t=Math.min($t,gt.count)):Et!=null&&(Xt=Math.max(Xt,0),$t=Math.min($t,Et.count));const le=$t-Xt;if(le<0||le===1/0)return;te.setup(I,k,dt,z,gt);let ae,Yt=mt;if(gt!==null&&(ae=K.get(gt),Yt=Vt,Yt.setIndex(ae)),I.isMesh)k.wireframe===!0?(yt.setLineWidth(k.wireframeLinewidth*oe()),Yt.setMode(D.LINES)):Yt.setMode(D.TRIANGLES);else if(I.isLine){let wt=k.linewidth;wt===void 0&&(wt=1),yt.setLineWidth(wt*oe()),I.isLineSegments?Yt.setMode(D.LINES):I.isLineLoop?Yt.setMode(D.LINE_LOOP):Yt.setMode(D.LINE_STRIP)}else I.isPoints?Yt.setMode(D.POINTS):I.isSprite&&Yt.setMode(D.TRIANGLES);if(I.isBatchedMesh)if(I._multiDrawInstances!==null)Yt.renderMultiDrawInstances(I._multiDrawStarts,I._multiDrawCounts,I._multiDrawCount,I._multiDrawInstances);else if(kt.get("WEBGL_multi_draw"))Yt.renderMultiDraw(I._multiDrawStarts,I._multiDrawCounts,I._multiDrawCount);else{const wt=I._multiDrawStarts,ge=I._multiDrawCounts,Kt=I._multiDrawCount,Ge=gt?K.get(gt).bytesPerElement:1,Hn=Mt.get(k).currentProgram.getUniforms();for(let Le=0;Le<Kt;Le++)Hn.setValue(D,"_gl_DrawID",Le),Yt.render(wt[Le]/Ge,ge[Le])}else if(I.isInstancedMesh)Yt.renderInstances(Xt,le,I.count);else if(z.isInstancedBufferGeometry){const wt=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,ge=Math.min(z.instanceCount,wt);Yt.renderInstances(Xt,le,ge)}else Yt.render(Xt,le)};function jt(E,U,z){E.transparent===!0&&E.side===qe&&E.forceSinglePass===!1?(E.side=Re,E.needsUpdate=!0,Bi(E,U,z),E.side=yn,E.needsUpdate=!0,Bi(E,U,z),E.side=qe):Bi(E,U,z)}this.compile=function(E,U,z=null){z===null&&(z=E),f=Wt.get(z),f.init(U),S.push(f),z.traverseVisible(function(I){I.isLight&&I.layers.test(U.layers)&&(f.pushLight(I),I.castShadow&&f.pushShadow(I))}),E!==z&&E.traverseVisible(function(I){I.isLight&&I.layers.test(U.layers)&&(f.pushLight(I),I.castShadow&&f.pushShadow(I))}),f.setupLights();const k=new Set;return E.traverse(function(I){if(!(I.isMesh||I.isPoints||I.isLine||I.isSprite))return;const et=I.material;if(et)if(Array.isArray(et))for(let lt=0;lt<et.length;lt++){const dt=et[lt];jt(dt,z,I),k.add(dt)}else jt(et,z,I),k.add(et)}),S.pop(),f=null,k},this.compileAsync=function(E,U,z=null){const k=this.compile(E,U,z);return new Promise(I=>{function et(){if(k.forEach(function(lt){Mt.get(lt).currentProgram.isReady()&&k.delete(lt)}),k.size===0){I(E);return}setTimeout(et,10)}kt.get("KHR_parallel_shader_compile")!==null?et():setTimeout(et,10)})};let ke=null;function je(E){ke&&ke(E)}function pa(){En.stop()}function ma(){En.start()}const En=new rl;En.setAnimationLoop(je),typeof self<"u"&&En.setContext(self),this.setAnimationLoop=function(E){ke=E,q.setAnimationLoop(E),E===null?En.stop():En.start()},q.addEventListener("sessionstart",pa),q.addEventListener("sessionend",ma),this.render=function(E,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(U),U=q.getCamera()),E.isScene===!0&&E.onBeforeRender(v,E,U,R),f=Wt.get(E,S.length),f.init(U),S.push(f),xt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Y.setFromProjectionMatrix(xt),vt=this.localClippingEnabled,nt=it.init(this.clippingPlanes,vt),m=ft.get(E,M.length),m.init(),M.push(m),q.enabled===!0&&q.isPresenting===!0){const et=v.xr.getDepthSensingMesh();et!==null&&Ur(et,U,-1/0,v.sortObjects)}Ur(E,U,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(tt,J),Ot=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,Ot&&Tt.addToRenderList(m,E),this.info.render.frame++,nt===!0&&it.beginShadows();const z=f.state.shadowsArray;pt.render(z,E,U),nt===!0&&it.endShadows(),this.info.autoReset===!0&&this.info.reset();const k=m.opaque,I=m.transmissive;if(f.setupLights(),U.isArrayCamera){const et=U.cameras;if(I.length>0)for(let lt=0,dt=et.length;lt<dt;lt++){const gt=et[lt];va(k,I,E,gt)}Ot&&Tt.render(E);for(let lt=0,dt=et.length;lt<dt;lt++){const gt=et[lt];ga(m,E,gt,gt.viewport)}}else I.length>0&&va(k,I,E,U),Ot&&Tt.render(E),ga(m,E,U);R!==null&&T===0&&(A.updateMultisampleRenderTarget(R),A.updateRenderTargetMipmap(R)),E.isScene===!0&&E.onAfterRender(v,E,U),te.resetDefaultState(),b=-1,x=null,S.pop(),S.length>0?(f=S[S.length-1],nt===!0&&it.setGlobalState(v.clippingPlanes,f.state.camera)):f=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function Ur(E,U,z,k){if(E.visible===!1)return;if(E.layers.test(U.layers)){if(E.isGroup)z=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(U);else if(E.isLight)f.pushLight(E),E.castShadow&&f.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Y.intersectsSprite(E)){k&&Dt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(xt);const lt=Z.update(E),dt=E.material;dt.visible&&m.push(E,lt,dt,z,Dt.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Y.intersectsObject(E))){const lt=Z.update(E),dt=E.material;if(k&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Dt.copy(E.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),Dt.copy(lt.boundingSphere.center)),Dt.applyMatrix4(E.matrixWorld).applyMatrix4(xt)),Array.isArray(dt)){const gt=lt.groups;for(let Ct=0,Rt=gt.length;Ct<Rt;Ct++){const Et=gt[Ct],Xt=dt[Et.materialIndex];Xt&&Xt.visible&&m.push(E,lt,Xt,z,Dt.z,Et)}}else dt.visible&&m.push(E,lt,dt,z,Dt.z,null)}}const et=E.children;for(let lt=0,dt=et.length;lt<dt;lt++)Ur(et[lt],U,z,k)}function ga(E,U,z,k){const I=E.opaque,et=E.transmissive,lt=E.transparent;f.setupLightsView(z),nt===!0&&it.setGlobalState(v.clippingPlanes,z),k&&yt.viewport(P.copy(k)),I.length>0&&Oi(I,U,z),et.length>0&&Oi(et,U,z),lt.length>0&&Oi(lt,U,z),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function va(E,U,z,k){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[k.id]===void 0&&(f.state.transmissionRenderTarget[k.id]=new bn(1,1,{generateMipmaps:!0,type:kt.has("EXT_color_buffer_half_float")||kt.has("EXT_color_buffer_float")?gi:Ke,minFilter:Nn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Zt.workingColorSpace}));const et=f.state.transmissionRenderTarget[k.id],lt=k.viewport||P;et.setSize(lt.z*v.transmissionResolutionScale,lt.w*v.transmissionResolutionScale);const dt=v.getRenderTarget();v.setRenderTarget(et),v.getClearColor(V),X=v.getClearAlpha(),X<1&&v.setClearColor(16777215,.5),v.clear(),Ot&&Tt.render(z);const gt=v.toneMapping;v.toneMapping=Sn;const Ct=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),f.setupLightsView(k),nt===!0&&it.setGlobalState(v.clippingPlanes,k),Oi(E,z,k),A.updateMultisampleRenderTarget(et),A.updateRenderTargetMipmap(et),kt.has("WEBGL_multisampled_render_to_texture")===!1){let Rt=!1;for(let Et=0,Xt=U.length;Et<Xt;Et++){const $t=U[Et],le=$t.object,ae=$t.geometry,Yt=$t.material,wt=$t.group;if(Yt.side===qe&&le.layers.test(k.layers)){const ge=Yt.side;Yt.side=Re,Yt.needsUpdate=!0,_a(le,z,k,ae,Yt,wt),Yt.side=ge,Yt.needsUpdate=!0,Rt=!0}}Rt===!0&&(A.updateMultisampleRenderTarget(et),A.updateRenderTargetMipmap(et))}v.setRenderTarget(dt),v.setClearColor(V,X),Ct!==void 0&&(k.viewport=Ct),v.toneMapping=gt}function Oi(E,U,z){const k=U.isScene===!0?U.overrideMaterial:null;for(let I=0,et=E.length;I<et;I++){const lt=E[I],dt=lt.object,gt=lt.geometry,Ct=k===null?lt.material:k,Rt=lt.group;dt.layers.test(z.layers)&&_a(dt,U,z,gt,Ct,Rt)}}function _a(E,U,z,k,I,et){E.onBeforeRender(v,U,z,k,I,et),E.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),I.onBeforeRender(v,U,z,k,E,et),I.transparent===!0&&I.side===qe&&I.forceSinglePass===!1?(I.side=Re,I.needsUpdate=!0,v.renderBufferDirect(z,U,k,I,E,et),I.side=yn,I.needsUpdate=!0,v.renderBufferDirect(z,U,k,I,E,et),I.side=qe):v.renderBufferDirect(z,U,k,I,E,et),E.onAfterRender(v,U,z,k,I,et)}function Bi(E,U,z){U.isScene!==!0&&(U=Jt);const k=Mt.get(E),I=f.state.lights,et=f.state.shadowsArray,lt=I.state.version,dt=_t.getParameters(E,I.state,et,U,z),gt=_t.getProgramCacheKey(dt);let Ct=k.programs;k.environment=E.isMeshStandardMaterial?U.environment:null,k.fog=U.fog,k.envMap=(E.isMeshStandardMaterial?B:y).get(E.envMap||k.environment),k.envMapRotation=k.environment!==null&&E.envMap===null?U.environmentRotation:E.envMapRotation,Ct===void 0&&(E.addEventListener("dispose",Lt),Ct=new Map,k.programs=Ct);let Rt=Ct.get(gt);if(Rt!==void 0){if(k.currentProgram===Rt&&k.lightsStateVersion===lt)return Ma(E,dt),Rt}else dt.uniforms=_t.getUniforms(E),E.onBeforeCompile(dt,v),Rt=_t.acquireProgram(dt,gt),Ct.set(gt,Rt),k.uniforms=dt.uniforms;const Et=k.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Et.clippingPlanes=it.uniform),Ma(E,dt),k.needsLights=fl(E),k.lightsStateVersion=lt,k.needsLights&&(Et.ambientLightColor.value=I.state.ambient,Et.lightProbe.value=I.state.probe,Et.directionalLights.value=I.state.directional,Et.directionalLightShadows.value=I.state.directionalShadow,Et.spotLights.value=I.state.spot,Et.spotLightShadows.value=I.state.spotShadow,Et.rectAreaLights.value=I.state.rectArea,Et.ltc_1.value=I.state.rectAreaLTC1,Et.ltc_2.value=I.state.rectAreaLTC2,Et.pointLights.value=I.state.point,Et.pointLightShadows.value=I.state.pointShadow,Et.hemisphereLights.value=I.state.hemi,Et.directionalShadowMap.value=I.state.directionalShadowMap,Et.directionalShadowMatrix.value=I.state.directionalShadowMatrix,Et.spotShadowMap.value=I.state.spotShadowMap,Et.spotLightMatrix.value=I.state.spotLightMatrix,Et.spotLightMap.value=I.state.spotLightMap,Et.pointShadowMap.value=I.state.pointShadowMap,Et.pointShadowMatrix.value=I.state.pointShadowMatrix),k.currentProgram=Rt,k.uniformsList=null,Rt}function xa(E){if(E.uniformsList===null){const U=E.currentProgram.getUniforms();E.uniformsList=xr.seqWithValue(U.seq,E.uniforms)}return E.uniformsList}function Ma(E,U){const z=Mt.get(E);z.outputColorSpace=U.outputColorSpace,z.batching=U.batching,z.batchingColor=U.batchingColor,z.instancing=U.instancing,z.instancingColor=U.instancingColor,z.instancingMorph=U.instancingMorph,z.skinning=U.skinning,z.morphTargets=U.morphTargets,z.morphNormals=U.morphNormals,z.morphColors=U.morphColors,z.morphTargetsCount=U.morphTargetsCount,z.numClippingPlanes=U.numClippingPlanes,z.numIntersection=U.numClipIntersection,z.vertexAlphas=U.vertexAlphas,z.vertexTangents=U.vertexTangents,z.toneMapping=U.toneMapping}function ul(E,U,z,k,I){U.isScene!==!0&&(U=Jt),A.resetTextureUnits();const et=U.fog,lt=k.isMeshStandardMaterial?U.environment:null,dt=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:pi,gt=(k.isMeshStandardMaterial?B:y).get(k.envMap||lt),Ct=k.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Rt=!!z.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Et=!!z.morphAttributes.position,Xt=!!z.morphAttributes.normal,$t=!!z.morphAttributes.color;let le=Sn;k.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(le=v.toneMapping);const ae=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Yt=ae!==void 0?ae.length:0,wt=Mt.get(k),ge=f.state.lights;if(nt===!0&&(vt===!0||E!==x)){const ye=E===x&&k.id===b;it.setState(k,E,ye)}let Kt=!1;k.version===wt.__version?(wt.needsLights&&wt.lightsStateVersion!==ge.state.version||wt.outputColorSpace!==dt||I.isBatchedMesh&&wt.batching===!1||!I.isBatchedMesh&&wt.batching===!0||I.isBatchedMesh&&wt.batchingColor===!0&&I.colorTexture===null||I.isBatchedMesh&&wt.batchingColor===!1&&I.colorTexture!==null||I.isInstancedMesh&&wt.instancing===!1||!I.isInstancedMesh&&wt.instancing===!0||I.isSkinnedMesh&&wt.skinning===!1||!I.isSkinnedMesh&&wt.skinning===!0||I.isInstancedMesh&&wt.instancingColor===!0&&I.instanceColor===null||I.isInstancedMesh&&wt.instancingColor===!1&&I.instanceColor!==null||I.isInstancedMesh&&wt.instancingMorph===!0&&I.morphTexture===null||I.isInstancedMesh&&wt.instancingMorph===!1&&I.morphTexture!==null||wt.envMap!==gt||k.fog===!0&&wt.fog!==et||wt.numClippingPlanes!==void 0&&(wt.numClippingPlanes!==it.numPlanes||wt.numIntersection!==it.numIntersection)||wt.vertexAlphas!==Ct||wt.vertexTangents!==Rt||wt.morphTargets!==Et||wt.morphNormals!==Xt||wt.morphColors!==$t||wt.toneMapping!==le||wt.morphTargetsCount!==Yt)&&(Kt=!0):(Kt=!0,wt.__version=k.version);let Ge=wt.currentProgram;Kt===!0&&(Ge=Bi(k,U,I));let Hn=!1,Le=!1,Si=!1;const ie=Ge.getUniforms(),Oe=wt.uniforms;if(yt.useProgram(Ge.program)&&(Hn=!0,Le=!0,Si=!0),k.id!==b&&(b=k.id,Le=!0),Hn||x!==E){yt.buffers.depth.getReversed()?(rt.copy(E.projectionMatrix),wc(rt),Tc(rt),ie.setValue(D,"projectionMatrix",rt)):ie.setValue(D,"projectionMatrix",E.projectionMatrix),ie.setValue(D,"viewMatrix",E.matrixWorldInverse);const Te=ie.map.cameraPosition;Te!==void 0&&Te.setValue(D,bt.setFromMatrixPosition(E.matrixWorld)),Gt.logarithmicDepthBuffer&&ie.setValue(D,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&ie.setValue(D,"isOrthographic",E.isOrthographicCamera===!0),x!==E&&(x=E,Le=!0,Si=!0)}if(I.isSkinnedMesh){ie.setOptional(D,I,"bindMatrix"),ie.setOptional(D,I,"bindMatrixInverse");const ye=I.skeleton;ye&&(ye.boneTexture===null&&ye.computeBoneTexture(),ie.setValue(D,"boneTexture",ye.boneTexture,A))}I.isBatchedMesh&&(ie.setOptional(D,I,"batchingTexture"),ie.setValue(D,"batchingTexture",I._matricesTexture,A),ie.setOptional(D,I,"batchingIdTexture"),ie.setValue(D,"batchingIdTexture",I._indirectTexture,A),ie.setOptional(D,I,"batchingColorTexture"),I._colorsTexture!==null&&ie.setValue(D,"batchingColorTexture",I._colorsTexture,A));const Be=z.morphAttributes;if((Be.position!==void 0||Be.normal!==void 0||Be.color!==void 0)&&At.update(I,z,Ge),(Le||wt.receiveShadow!==I.receiveShadow)&&(wt.receiveShadow=I.receiveShadow,ie.setValue(D,"receiveShadow",I.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(Oe.envMap.value=gt,Oe.flipEnvMap.value=gt.isCubeTexture&&gt.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&U.environment!==null&&(Oe.envMapIntensity.value=U.environmentIntensity),Le&&(ie.setValue(D,"toneMappingExposure",v.toneMappingExposure),wt.needsLights&&dl(Oe,Si),et&&k.fog===!0&&ct.refreshFogUniforms(Oe,et),ct.refreshMaterialUniforms(Oe,k,H,$,f.state.transmissionRenderTarget[E.id]),xr.upload(D,xa(wt),Oe,A)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(xr.upload(D,xa(wt),Oe,A),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&ie.setValue(D,"center",I.center),ie.setValue(D,"modelViewMatrix",I.modelViewMatrix),ie.setValue(D,"normalMatrix",I.normalMatrix),ie.setValue(D,"modelMatrix",I.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const ye=k.uniformsGroups;for(let Te=0,Ir=ye.length;Te<Ir;Te++){const wn=ye[Te];L.update(wn,Ge),L.bind(wn,Ge)}}return Ge}function dl(E,U){E.ambientLightColor.needsUpdate=U,E.lightProbe.needsUpdate=U,E.directionalLights.needsUpdate=U,E.directionalLightShadows.needsUpdate=U,E.pointLights.needsUpdate=U,E.pointLightShadows.needsUpdate=U,E.spotLights.needsUpdate=U,E.spotLightShadows.needsUpdate=U,E.rectAreaLights.needsUpdate=U,E.hemisphereLights.needsUpdate=U}function fl(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(E,U,z){Mt.get(E.texture).__webglTexture=U,Mt.get(E.depthTexture).__webglTexture=z;const k=Mt.get(E);k.__hasExternalTextures=!0,k.__autoAllocateDepthBuffer=z===void 0,k.__autoAllocateDepthBuffer||kt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,U){const z=Mt.get(E);z.__webglFramebuffer=U,z.__useDefaultFramebuffer=U===void 0};const pl=D.createFramebuffer();this.setRenderTarget=function(E,U=0,z=0){R=E,w=U,T=z;let k=!0,I=null,et=!1,lt=!1;if(E){const gt=Mt.get(E);if(gt.__useDefaultFramebuffer!==void 0)yt.bindFramebuffer(D.FRAMEBUFFER,null),k=!1;else if(gt.__webglFramebuffer===void 0)A.setupRenderTarget(E);else if(gt.__hasExternalTextures)A.rebindTextures(E,Mt.get(E.texture).__webglTexture,Mt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Et=E.depthTexture;if(gt.__boundDepthTexture!==Et){if(Et!==null&&Mt.has(Et)&&(E.width!==Et.image.width||E.height!==Et.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(E)}}const Ct=E.texture;(Ct.isData3DTexture||Ct.isDataArrayTexture||Ct.isCompressedArrayTexture)&&(lt=!0);const Rt=Mt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Rt[U])?I=Rt[U][z]:I=Rt[U],et=!0):E.samples>0&&A.useMultisampledRTT(E)===!1?I=Mt.get(E).__webglMultisampledFramebuffer:Array.isArray(Rt)?I=Rt[z]:I=Rt,P.copy(E.viewport),N.copy(E.scissor),F=E.scissorTest}else P.copy(at).multiplyScalar(H).floor(),N.copy(St).multiplyScalar(H).floor(),F=Nt;if(z!==0&&(I=pl),yt.bindFramebuffer(D.FRAMEBUFFER,I)&&k&&yt.drawBuffers(E,I),yt.viewport(P),yt.scissor(N),yt.setScissorTest(F),et){const gt=Mt.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+U,gt.__webglTexture,z)}else if(lt){const gt=Mt.get(E.texture),Ct=U;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,gt.__webglTexture,z,Ct)}else if(E!==null&&z!==0){const gt=Mt.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,gt.__webglTexture,z)}b=-1},this.readRenderTargetPixels=function(E,U,z,k,I,et,lt){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let dt=Mt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&lt!==void 0&&(dt=dt[lt]),dt){yt.bindFramebuffer(D.FRAMEBUFFER,dt);try{const gt=E.texture,Ct=gt.format,Rt=gt.type;if(!Gt.textureFormatReadable(Ct)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Gt.textureTypeReadable(Rt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=E.width-k&&z>=0&&z<=E.height-I&&D.readPixels(U,z,k,I,It.convert(Ct),It.convert(Rt),et)}finally{const gt=R!==null?Mt.get(R).__webglFramebuffer:null;yt.bindFramebuffer(D.FRAMEBUFFER,gt)}}},this.readRenderTargetPixelsAsync=async function(E,U,z,k,I,et,lt){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let dt=Mt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&lt!==void 0&&(dt=dt[lt]),dt){const gt=E.texture,Ct=gt.format,Rt=gt.type;if(!Gt.textureFormatReadable(Ct))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Gt.textureTypeReadable(Rt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=E.width-k&&z>=0&&z<=E.height-I){yt.bindFramebuffer(D.FRAMEBUFFER,dt);const Et=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Et),D.bufferData(D.PIXEL_PACK_BUFFER,et.byteLength,D.STREAM_READ),D.readPixels(U,z,k,I,It.convert(Ct),It.convert(Rt),0);const Xt=R!==null?Mt.get(R).__webglFramebuffer:null;yt.bindFramebuffer(D.FRAMEBUFFER,Xt);const $t=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Ec(D,$t,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Et),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,et),D.deleteBuffer(Et),D.deleteSync($t),et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,U=null,z=0){E.isTexture!==!0&&(ri("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,E=arguments[1]);const k=Math.pow(2,-z),I=Math.floor(E.image.width*k),et=Math.floor(E.image.height*k),lt=U!==null?U.x:0,dt=U!==null?U.y:0;A.setTexture2D(E,0),D.copyTexSubImage2D(D.TEXTURE_2D,z,0,0,lt,dt,I,et),yt.unbindTexture()};const ml=D.createFramebuffer(),gl=D.createFramebuffer();this.copyTextureToTexture=function(E,U,z=null,k=null,I=0,et=null){E.isTexture!==!0&&(ri("WebGLRenderer: copyTextureToTexture function signature has changed."),k=arguments[0]||null,E=arguments[1],U=arguments[2],et=arguments[3]||0,z=null),et===null&&(I!==0?(ri("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),et=I,I=0):et=0);let lt,dt,gt,Ct,Rt,Et,Xt,$t,le;const ae=E.isCompressedTexture?E.mipmaps[et]:E.image;if(z!==null)lt=z.max.x-z.min.x,dt=z.max.y-z.min.y,gt=z.isBox3?z.max.z-z.min.z:1,Ct=z.min.x,Rt=z.min.y,Et=z.isBox3?z.min.z:0;else{const Be=Math.pow(2,-I);lt=Math.floor(ae.width*Be),dt=Math.floor(ae.height*Be),E.isDataArrayTexture?gt=ae.depth:E.isData3DTexture?gt=Math.floor(ae.depth*Be):gt=1,Ct=0,Rt=0,Et=0}k!==null?(Xt=k.x,$t=k.y,le=k.z):(Xt=0,$t=0,le=0);const Yt=It.convert(U.format),wt=It.convert(U.type);let ge;U.isData3DTexture?(A.setTexture3D(U,0),ge=D.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(A.setTexture2DArray(U,0),ge=D.TEXTURE_2D_ARRAY):(A.setTexture2D(U,0),ge=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,U.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,U.unpackAlignment);const Kt=D.getParameter(D.UNPACK_ROW_LENGTH),Ge=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Hn=D.getParameter(D.UNPACK_SKIP_PIXELS),Le=D.getParameter(D.UNPACK_SKIP_ROWS),Si=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,ae.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ae.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Ct),D.pixelStorei(D.UNPACK_SKIP_ROWS,Rt),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Et);const ie=E.isDataArrayTexture||E.isData3DTexture,Oe=U.isDataArrayTexture||U.isData3DTexture;if(E.isDepthTexture){const Be=Mt.get(E),ye=Mt.get(U),Te=Mt.get(Be.__renderTarget),Ir=Mt.get(ye.__renderTarget);yt.bindFramebuffer(D.READ_FRAMEBUFFER,Te.__webglFramebuffer),yt.bindFramebuffer(D.DRAW_FRAMEBUFFER,Ir.__webglFramebuffer);for(let wn=0;wn<gt;wn++)ie&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Mt.get(E).__webglTexture,I,Et+wn),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Mt.get(U).__webglTexture,et,le+wn)),D.blitFramebuffer(Ct,Rt,lt,dt,Xt,$t,lt,dt,D.DEPTH_BUFFER_BIT,D.NEAREST);yt.bindFramebuffer(D.READ_FRAMEBUFFER,null),yt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(I!==0||E.isRenderTargetTexture||Mt.has(E)){const Be=Mt.get(E),ye=Mt.get(U);yt.bindFramebuffer(D.READ_FRAMEBUFFER,ml),yt.bindFramebuffer(D.DRAW_FRAMEBUFFER,gl);for(let Te=0;Te<gt;Te++)ie?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Be.__webglTexture,I,Et+Te):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Be.__webglTexture,I),Oe?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,ye.__webglTexture,et,le+Te):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,ye.__webglTexture,et),I!==0?D.blitFramebuffer(Ct,Rt,lt,dt,Xt,$t,lt,dt,D.COLOR_BUFFER_BIT,D.NEAREST):Oe?D.copyTexSubImage3D(ge,et,Xt,$t,le+Te,Ct,Rt,lt,dt):D.copyTexSubImage2D(ge,et,Xt,$t,Ct,Rt,lt,dt);yt.bindFramebuffer(D.READ_FRAMEBUFFER,null),yt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else Oe?E.isDataTexture||E.isData3DTexture?D.texSubImage3D(ge,et,Xt,$t,le,lt,dt,gt,Yt,wt,ae.data):U.isCompressedArrayTexture?D.compressedTexSubImage3D(ge,et,Xt,$t,le,lt,dt,gt,Yt,ae.data):D.texSubImage3D(ge,et,Xt,$t,le,lt,dt,gt,Yt,wt,ae):E.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,et,Xt,$t,lt,dt,Yt,wt,ae.data):E.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,et,Xt,$t,ae.width,ae.height,Yt,ae.data):D.texSubImage2D(D.TEXTURE_2D,et,Xt,$t,lt,dt,Yt,wt,ae);D.pixelStorei(D.UNPACK_ROW_LENGTH,Kt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Ge),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Hn),D.pixelStorei(D.UNPACK_SKIP_ROWS,Le),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Si),et===0&&U.generateMipmaps&&D.generateMipmap(ge),yt.unbindTexture()},this.copyTextureToTexture3D=function(E,U,z=null,k=null,I=0){return E.isTexture!==!0&&(ri("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,k=arguments[1]||null,E=arguments[2],U=arguments[3],I=arguments[4]||0),ri('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,U,z,k,I)},this.initRenderTarget=function(E){Mt.get(E).__webglFramebuffer===void 0&&A.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?A.setTextureCube(E,0):E.isData3DTexture?A.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?A.setTexture2DArray(E,0):A.setTexture2D(E,0),yt.unbindTexture()},this.resetState=function(){w=0,T=0,R=null,yt.reset(),te.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return on}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Zt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Zt._getUnpackColorSpace()}}class Zp{constructor(t,e,n){G(this,"gridW",192);G(this,"gridH",192);G(this,"halfWidth",12);G(this,"halfDepth",7);G(this,"curr");G(this,"prev");G(this,"next");G(this,"foam");G(this,"useFloatTexture");G(this,"texFloatData",null);G(this,"texHalfData",null);G(this,"texture");G(this,"accumulator",0);G(this,"fixedDt",1/60);G(this,"elapsedTime",0);G(this,"calmBoost",0);G(this,"whirlpool",{active:!1,x:0,z:0,strength:0,radius:3.1,spinSign:1});const r=t.getContext();this.useFloatTexture=!!r.getExtension("OES_texture_float_linear"),this.resize(e,n)}resize(t,e){this.halfWidth=Math.max(4,t),this.halfDepth=Math.max(4,e);const n=this.halfWidth/this.halfDepth,r=34e3,s=Math.max(112,Math.min(264,Math.round(Math.sqrt(r*n)))),a=Math.max(112,Math.min(264,Math.round(r/s)));if(this.texture&&s===this.gridW&&a===this.gridH)return;const o=this.gridW,c=this.gridH,h=this.curr,u=this.prev,d=this.foam;this.gridW=s,this.gridH=a;const l=s*a;if(this.curr=new Float32Array(l),this.prev=new Float32Array(l),this.next=new Float32Array(l),this.foam=new Float32Array(l),h&&u&&d)for(let p=0;p<a;p++){const g=Math.min(c-1,Math.floor(p/a*c));for(let _=0;_<s;_++){const m=Math.min(o-1,Math.floor(_/s*o)),f=g*o+m,M=p*s+_;this.curr[M]=h[f],this.prev[M]=u[f],this.foam[M]=d[f]}}this.texture&&this.texture.dispose(),this.useFloatTexture?(this.texFloatData=new Float32Array(l*4),this.texHalfData=null,this.texture=new $s(this.texFloatData,s,a,Ce,Ze)):(this.texHalfData=new Uint16Array(l*4),this.texFloatData=null,this.texture=new $s(this.texHalfData,s,a,Ce,gi)),this.texture.magFilter=Ae,this.texture.minFilter=Ae,this.texture.wrapS=an,this.texture.wrapT=an,this.texture.generateMipmaps=!1,this.texture.needsUpdate=!0}worldToGrid(t,e){const n=t/(this.halfWidth*2)+.5,r=e/(this.halfDepth*2)+.5;return{gx:n*(this.gridW-1),gz:r*(this.gridH-1)}}disturb(t,e,n,r,s=0){const{gx:a,gz:o}=this.worldToGrid(t,e),c=(this.gridW-1)/(this.halfWidth*2),h=(this.gridH-1)/(this.halfDepth*2),u=Math.max(1.4,n*c),d=Math.max(1.4,n*h),l=Math.max(2,Math.floor(a-u*2.2)),p=Math.min(this.gridW-3,Math.ceil(a+u*2.2)),g=Math.max(2,Math.floor(o-d*2.2)),_=Math.min(this.gridH-3,Math.ceil(o+d*2.2)),m=1/(u*u),f=1/(d*d);for(let M=g;M<=_;M++){const S=M-o,v=S*S*f,C=M*this.gridW;for(let w=l;w<=p;w++){const T=w-a,R=T*T*m+v;if(R<4.5){const b=Math.exp(-R*1.35),x=C+w;this.curr[x]=Math.max(-1.6,Math.min(1.6,this.curr[x]+r*b)),s>0&&(this.foam[x]=Math.min(1,this.foam[x]+s*b))}}}}disturbSegment(t,e,n,r,s,a,o=.08){const c=n-t,h=r-e,u=Math.hypot(c,h),d=Math.max(.14,s*.42),l=Math.max(1,Math.min(18,Math.ceil(u/d))),p=a/Math.sqrt(l);for(let g=1;g<=l;g++){const _=g/l;this.disturb(t+c*_,e+h*_,s,p,o*.5)}}triggerPlungeSplash(t,e,n=1){this.disturb(t,e,.56*Math.sqrt(n),-.68*n,.92*n);const r=.72*Math.sqrt(n),s=8;for(let a=0;a<s;a++){const o=a/s*Math.PI*2;this.disturb(t+Math.cos(o)*r,e+Math.sin(o)*r,.34,.16*n,.38*n)}}triggerCalm(){this.calmBoost=1,this.whirlpool.active=!1}setWhirlpoolActive(t){this.whirlpool.active=t,t&&(this.calmBoost=0)}moveWhirlpool(t,e){const n=Math.max(1.2,this.halfWidth*.16),r=Math.max(1.2,this.halfDepth*.16),s=this.whirlpool.x,a=this.whirlpool.z;this.whirlpool.x=Math.max(-this.halfWidth+n,Math.min(this.halfWidth-n,t)),this.whirlpool.z=Math.max(-this.halfDepth+r,Math.min(this.halfDepth-r,e)),this.whirlpool.strength>.1&&Math.hypot(this.whirlpool.x-s,this.whirlpool.z-a)>.04&&this.disturbSegment(s,a,this.whirlpool.x,this.whirlpool.z,.65,-.11*this.whirlpool.strength,.16*this.whirlpool.strength)}sampleCurrent(t,e,n){if(n.set(0,0),this.whirlpool.strength<.005)return n;const r=t-this.whirlpool.x,s=e-this.whirlpool.z,a=Math.hypot(r,s),o=this.whirlpool.radius;if(a>o*2.9||a<.001)return n;const c=o*.52,h=this.whirlpool.strength*4.4*(1-Math.exp(-(a*a)/(c*c)))*(c/Math.max(.35,a))*Math.exp(-(a*a)/(o*o*3.6)),u=-s/a*this.whirlpool.spinSign,d=r/a*this.whirlpool.spinSign,l=a<c*.72?.55:-.22*Math.exp(-a/(o*1.5)),p=r/a,g=s/a;return n.set(u*h+p*l*this.whirlpool.strength*1.4,d*h+g*l*this.whirlpool.strength*1.4),n}sampleHeight(t,e){const{gx:n,gz:r}=this.worldToGrid(t,e),s=Math.max(0,Math.min(this.gridW-1,Math.round(n))),a=Math.max(0,Math.min(this.gridH-1,Math.round(r)));let o=this.curr[a*this.gridW+s]*.24;if(this.whirlpool.strength>.005){const c=t-this.whirlpool.x,h=e-this.whirlpool.z,u=c*c+h*h,d=this.whirlpool.radius*.42;o-=this.whirlpool.strength*.48*Math.exp(-u/(2*d*d))}return o}update(t){this.elapsedTime+=t;const e=this.whirlpool.active?1:0;this.whirlpool.strength+=(e-this.whirlpool.strength)*Math.min(1,t*2.8),!this.whirlpool.active&&this.whirlpool.strength<.002&&(this.whirlpool.strength=0),this.calmBoost>0&&(this.calmBoost=Math.max(0,this.calmBoost-t*.42)),this.accumulator=Math.min(this.accumulator+t,this.fixedDt*3);let n=!1;for(;this.accumulator>=this.fixedDt;)this.stepWave(),this.accumulator-=this.fixedDt,n=!0;(n||this.whirlpool.strength>.002)&&this.packTexture()}stepWave(){const t=this.gridW,e=this.gridH,n=this.curr,r=this.prev,s=this.next,a=this.foam,o=.985-this.calmBoost*.055,c=.68;if(this.whirlpool.strength>.02){const u=this.whirlpool.strength,d=this.whirlpool.spinSign,l=3,p=this.elapsedTime*3.6*d;for(let g=0;g<l;g++){const _=p+g*Math.PI*2/l,m=.72,f=1.48;this.disturb(this.whirlpool.x+Math.cos(_)*m,this.whirlpool.z+Math.sin(_)*m,.32,-.028*u,.08*u),this.disturb(this.whirlpool.x+Math.cos(_-.55*d)*f,this.whirlpool.z+Math.sin(_-.55*d)*f,.42,.02*u,.04*u)}}for(let u=1;u<e-1;u++){const d=u*t,l=d-t,p=d+t;for(let g=1;g<t-1;g++){const _=d+g,m=n[_],f=n[_-1]+n[_+1]+n[l+g]+n[p+g],M=n[l+g-1]+n[l+g+1]+n[p+g-1]+n[p+g+1],S=f*.2+M*.05-m;let v=(2*m-r[_]+c*S)*o;v>1.8?v=1.8:v<-1.8&&(v=-1.8),s[_]=v;const C=a[_];a[_]=C>.002?C*(.955-this.calmBoost*.05):0}}const h=6;for(let u=0;u<e;u++){const d=u*t,l=Math.min(u,e-1-u);for(let p=0;p<t;p++){const g=Math.min(l,Math.min(p,t-1-p));if(g<h){const _=g===0?0:.72+g/h*.28;s[d+p]*=_}}}this.prev=n,this.curr=s,this.next=r}packTexture(){const t=this.gridW,e=this.gridH,n=this.curr,r=this.foam,s=this.whirlpool.strength,a=this.whirlpool.x,o=this.whirlpool.z,c=this.whirlpool.radius*.44,h=1/(2*c*c),u=this.whirlpool.spinSign,d=this.elapsedTime*3.8,l=this.halfWidth*2/(t-1),p=this.halfDepth*2/(e-1),g=1/(2*l),_=1/(2*p),m=this.texFloatData,f=this.texHalfData,M=Vc.toHalfFloat;for(let S=0;S<e;S++){const v=S*t,C=Math.max(0,S-1)*t,w=Math.min(e-1,S+1)*t,T=(S/(e-1)-.5)*(this.halfDepth*2);for(let R=0;R<t;R++){const b=v+R,x=Math.max(0,R-1),P=Math.min(t-1,R+1);let N=n[b]*.24,F=(n[v+P]-n[v+x])*.24*g,V=(n[w+R]-n[C+R])*.24*_,X=r[b];if(s>.002){const H=(R/(t-1)-.5)*(this.halfWidth*2)-a,tt=T-o,J=H*H+tt*tt,at=this.whirlpool.radius*this.whirlpool.radius*3.2;if(J<at){const St=Math.exp(-J*h),Nt=-.52*s;N+=Nt*St;const Y=-Nt*St/(c*c);F+=Y*H,V+=Y*tt;const nt=Math.sqrt(J+1e-4),rt=Math.atan2(tt,H)*4*u+nt*3.8-d,xt=Math.exp(-J/(this.whirlpool.radius*this.whirlpool.radius*.65))*Math.min(1,nt*1.4),bt=Math.cos(rt)*.14*s*xt;F+=-tt/nt*bt+H/nt*bt*.45,V+=H/nt*bt+tt/nt*bt*.45;const Dt=Math.pow(Math.max(0,Math.sin(rt)),5)*xt*.34*s,Jt=Math.exp(-Math.pow((nt-.52)/.22,2))*.18*s;X=Math.min(.85,X+Dt+Jt)}}const W=b*4;m?(m[W]=N,m[W+1]=F,m[W+2]=V,m[W+3]=X):f&&(f[W]=M(N),f[W+1]=M(F),f[W+2]=M(V),f[W+3]=M(X))}}this.texture.needsUpdate=!0}dispose(){this.texture.dispose()}}const Cr=[{id:"kohaku",name:"红白",subtitle:"白底绯红",accentColor:"#e4422a"},{id:"showa",name:"昭和",subtitle:"墨红雪白",accentColor:"#d93726"},{id:"golden-ogon",name:"黄金",subtitle:"流光金鳞",accentColor:"#f1bd3f"},{id:"platinum",name:"白金",subtitle:"银辉珠光",accentColor:"#dbe9f2"}];function cl(i){let t=i>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function $p(){const t=document.createElement("canvas");t.width=1024,t.height=1024;const e=t.getContext("2d"),n=document.createElement("canvas");n.width=1024,n.height=1024;const r=n.getContext("2d"),s=cl(41092);e.fillStyle="#5c746c",e.fillRect(0,0,1024,1024),r.fillStyle="#242424",r.fillRect(0,0,1024,1024);for(let u=0;u<420;u++){const d=s()*1024,l=s()*1024,p=24+s()*80,g=s(),_=g<.35?"rgba(116, 142, 130, 0.2)":g<.7?"rgba(70, 92, 86, 0.16)":"rgba(148, 158, 138, 0.16)";for(let m=-1;m<=1;m++)for(let f=-1;f<=1;f++){const M=d+m*1024,S=l+f*1024;if(M+p<0||M-p>1024||S+p<0||S-p>1024)continue;const v=e.createRadialGradient(M,S,0,M,S,p);v.addColorStop(0,_),v.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=v,e.beginPath(),e.arc(M,S,p,0,Math.PI*2),e.fill()}}for(let u=0;u<5500;u++){const d=s()*1024,l=s()*1024,p=1+s()*2.2,g=s()>.5;e.fillStyle=g?"rgba(165, 178, 158, 0.22)":"rgba(22, 32, 30, 0.26)",e.fillRect(d,l,p,p),r.fillStyle=g?"rgba(90,90,90,0.28)":"rgba(15,15,15,0.28)",r.fillRect(d,l,p,p)}const a=[[108,124,120],[126,136,124],[92,108,108],[152,154,138],[114,132,120],[138,132,118],[86,100,102],[160,168,156]],o=(u,d,l,p,g,_,m)=>{const f=[];for(let w=0;w<9;w++){const T=w/9*Math.PI*2,R=1+(s()-.5)*.14*2;f.push([Math.cos(T)*l*R,Math.sin(T)*p*R])}const v=w=>{w.beginPath();const T=(f[8][0]+f[0][0])*.5,R=(f[8][1]+f[0][1])*.5;w.moveTo(T,R);for(let b=0;b<9;b++){const x=f[b],P=f[(b+1)%9],N=(x[0]+P[0])*.5,F=(x[1]+P[1])*.5;w.quadraticCurveTo(x[0],x[1],N,F)}w.closePath()},C=Math.max(l,p)*1.4;for(let w=-1;w<=1;w++)for(let T=-1;T<=1;T++){const R=u+w*1024,b=d+T*1024;if(R+C<0||R-C>1024||b+C<0||b-C>1024)continue;e.save(),e.translate(R,b),e.rotate(g),e.save(),e.translate(l*.1,p*.14),v(e),e.fillStyle="rgba(10, 22, 22, 0.36)",e.fill(),e.restore(),v(e);const x=e.createRadialGradient(-l*.25,-p*.25,Math.min(l,p)*.08,0,0,Math.max(l,p)*1.12),[P,N,F]=_;x.addColorStop(0,`rgb(${Math.min(255,P+32)}, ${Math.min(255,N+34)}, ${Math.min(255,F+28)})`),x.addColorStop(.58,`rgb(${P}, ${N}, ${F})`),x.addColorStop(1,`rgb(${Math.max(0,P-30)}, ${Math.max(0,N-28)}, ${Math.max(0,F-24)})`),e.fillStyle=x,e.fill(),e.strokeStyle="rgba(20, 34, 34, 0.28)",e.lineWidth=1.2,e.stroke(),e.restore(),r.save(),r.translate(R,b),r.rotate(g),v(r);const V=r.createRadialGradient(0,0,0,0,0,Math.max(l,p)),X=Math.round(m);V.addColorStop(0,`rgb(${X}, ${X}, ${X})`),V.addColorStop(.75,`rgb(${Math.round(X*.65)}, ${Math.round(X*.65)}, ${Math.round(X*.65)})`),V.addColorStop(1,"rgb(30, 30, 30)"),r.fillStyle=V,r.fill(),r.restore()}};for(let u=0;u<68;u++){const d=24+s()*34,l=d*(.62+s()*.36),p=a[Math.floor(s()*a.length)];o(s()*1024,s()*1024,d,l,s()*Math.PI*2,p,190+s()*55)}for(let u=0;u<230;u++){const d=11+s()*17,l=d*(.58+s()*.4),p=a[Math.floor(s()*a.length)];o(s()*1024,s()*1024,d,l,s()*Math.PI*2,p,155+s()*65)}for(let u=0;u<480;u++){const d=4.5+s()*8.5,l=d*(.62+s()*.38),p=a[Math.floor(s()*a.length)];o(s()*1024,s()*1024,d,l,s()*Math.PI*2,p,120+s()*55)}const c=new js(t);c.wrapS=Fn,c.wrapT=Fn,c.colorSpace=we,c.anisotropy=8;const h=new js(n);return h.wrapS=Fn,h.wrapT=Fn,h.anisotropy=4,{albedoMap:c,bumpMap:h}}function Bt(i,t,e,n,r,s,a,o,c,h,u=10){const d=t+r*n,l=e+s*n,p=a*n,g=o*n,_=[];for(let M=0;M<u;M++){const S=M/u*Math.PI*2,v=.78+h()*.46;_.push([d+Math.cos(S)*p*v,l+Math.sin(S)*g*v])}i.beginPath();const m=(_[u-1][0]+_[0][0])*.5,f=(_[u-1][1]+_[0][1])*.5;i.moveTo(m,f);for(let M=0;M<u;M++){const S=_[M],v=_[(M+1)%u];i.quadraticCurveTo(S[0],S[1],(S[0]+v[0])*.5,(S[1]+v[1])*.5)}i.closePath(),i.fillStyle=c,i.fill()}function dr(i,t,e,n,r,s,a){i.save(),i.beginPath(),i.rect(t+n*.2,e+n*.06,n*.76,n*.88),i.clip();const o=28,c=20,h=.21,d=(.96-h)*n/o,l=.86*n/c,p=l*.62;for(let g=0;g<o;g++){const m=1-g/o*.28,f=t+h*n+g*d;for(let M=0;M<=c;M++){const S=g%2*(l*.5),v=e+.07*n+M*l+S,C=Math.abs((v-e)/n-.5);if(C>.44)continue;const w=p*m*(1.05-C*.32);if(a&&C<.24){const T=1-C/.24;i.fillStyle=a,i.globalAlpha=.48*T,i.beginPath(),i.arc(f-w*.15,v,w*.55,-Math.PI*.55,Math.PI*.55),i.fill(),i.globalAlpha=1}i.strokeStyle=r,i.lineWidth=Math.max(.8,1.35*m),i.beginPath(),i.arc(f,v,w,-Math.PI*.48,Math.PI*.48),i.stroke(),i.strokeStyle=s,i.lineWidth=Math.max(.6,.95*m),i.beginPath(),i.arc(f-1.1,v,w*.82,-Math.PI*.42,Math.PI*.42),i.stroke()}}i.restore()}function fr(i,t,e,n,r){i.save(),i.strokeStyle=r,i.lineWidth=2;for(const s of[-1,1])i.beginPath(),i.moveTo(t+n*.19,e+n*(.5+s*.14)),i.quadraticCurveTo(t+n*.245,e+n*(.5+s*.26),t+n*.195,e+n*(.5+s*.37)),i.stroke();i.fillStyle=r;for(const s of[-1,1])i.beginPath(),i.ellipse(t+n*.068,e+n*(.5+s*.068),n*.008,n*.0045,s*.25,0,Math.PI*2),i.fill();i.restore()}function Kp(i){const n=document.createElement("canvas");n.width=1024,n.height=1024;const r=n.getContext("2d"),a=cl({kohaku:1011,showa:2027,"golden-ogon":3037,platinum:4049}[i]);for(let c=0;c<4;c++){const h=c%2*512,u=Math.floor(c/2)*512;if(r.save(),r.beginPath(),r.rect(h,u,512,512),r.clip(),i==="kohaku"){const d=r.createLinearGradient(h,u,h,u+512);d.addColorStop(0,"#e5e2db"),d.addColorStop(.24,"#f8f5ef"),d.addColorStop(.5,"#fffdf9"),d.addColorStop(.76,"#f8f5ef"),d.addColorStop(1,"#e5e2db"),r.fillStyle=d,r.fillRect(h,u,512,512);const l=c%2===0?"#de2c18":"#e5381b";c===0?(Bt(r,h,u,512,.14,.5,.085,.15,l,a),Bt(r,h,u,512,.41,.49,.135,.25,l,a),Bt(r,h,u,512,.72,.51,.11,.21,l,a)):c===1?(Bt(r,h,u,512,.115,.5,.068,.115,"#e32717",a,12),Bt(r,h,u,512,.118,.5,.045,.075,"#f03b1e",a,10)):c===2?(Bt(r,h,u,512,.17,.47,.1,.18,l,a),Bt(r,h,u,512,.34,.55,.12,.23,l,a),Bt(r,h,u,512,.53,.45,.125,.22,l,a),Bt(r,h,u,512,.73,.53,.11,.19,l,a)):(Bt(r,h,u,512,.1,.5,.055,.1,"#b91f10",a),Bt(r,h,u,512,.36,.51,.16,.27,l,a),Bt(r,h,u,512,.69,.48,.13,.22,l,a)),dr(r,h,u,512,"rgba(95, 48, 36, 0.22)","rgba(255, 250, 240, 0.38)"),fr(r,h,u,512,"rgba(95, 76, 68, 0.24)")}else if(i==="showa"){const d=r.createLinearGradient(h,u,h,u+512);d.addColorStop(0,"#d8d7d3"),d.addColorStop(.25,"#f5f4f0"),d.addColorStop(.5,"#fbfaf7"),d.addColorStop(.75,"#f5f4f0"),d.addColorStop(1,"#d8d7d3"),r.fillStyle=d,r.fillRect(h,u,512,512);const l="#dc2c1a",p="#14171c";c===0?(Bt(r,h,u,512,.15,.52,.095,.18,l,a),Bt(r,h,u,512,.45,.46,.16,.25,l,a),Bt(r,h,u,512,.74,.52,.11,.18,l,a),Bt(r,h,u,512,.08,.47,.055,.14,p,a),Bt(r,h,u,512,.29,.56,.105,.26,p,a),Bt(r,h,u,512,.59,.43,.11,.25,p,a),Bt(r,h,u,512,.84,.5,.085,.17,p,a)):c===1?(r.fillStyle="#181c22",r.fillRect(h,u,512,512),Bt(r,h,u,512,.26,.48,.13,.24,"#f6f4ef",a),Bt(r,h,u,512,.62,.53,.14,.25,"#f6f4ef",a),Bt(r,h,u,512,.85,.48,.09,.2,"#f6f4ef",a),Bt(r,h,u,512,.13,.5,.09,.19,l,a),Bt(r,h,u,512,.46,.49,.14,.24,l,a),Bt(r,h,u,512,.74,.47,.1,.19,l,a),Bt(r,h,u,512,.18,.57,.06,.16,p,a)):c===2?(Bt(r,h,u,512,.16,.48,.09,.16,l,a),Bt(r,h,u,512,.52,.52,.15,.24,l,a),Bt(r,h,u,512,.78,.48,.09,.18,l,a),Bt(r,h,u,512,.24,.62,.085,.19,p,a),Bt(r,h,u,512,.39,.42,.09,.21,p,a),Bt(r,h,u,512,.68,.57,.085,.21,p,a)):(Bt(r,h,u,512,.25,.5,.18,.27,l,a),Bt(r,h,u,512,.6,.5,.19,.25,l,a),Bt(r,h,u,512,.11,.53,.065,.16,p,a),Bt(r,h,u,512,.42,.44,.115,.26,p,a),Bt(r,h,u,512,.76,.54,.105,.23,p,a)),dr(r,h,u,512,"rgba(18, 22, 26, 0.30)","rgba(255, 252, 245, 0.25)"),fr(r,h,u,512,"rgba(30, 32, 36, 0.30)")}else if(i==="golden-ogon"){const d=r.createLinearGradient(h,u,h,u+512);c===0?(d.addColorStop(0,"#d89b24"),d.addColorStop(.24,"#f5c63f"),d.addColorStop(.5,"#ffe378"),d.addColorStop(.76,"#f5c63f"),d.addColorStop(1,"#d89b24")):c===1?(d.addColorStop(0,"#c27917"),d.addColorStop(.24,"#eda626"),d.addColorStop(.5,"#ffcf54"),d.addColorStop(.76,"#eda626"),d.addColorStop(1,"#c27917")):c===2?(d.addColorStop(0,"#cb8d1e"),d.addColorStop(.24,"#f0be38"),d.addColorStop(.5,"#ffda66"),d.addColorStop(.76,"#f0be38"),d.addColorStop(1,"#cb8d1e")):(d.addColorStop(0,"#dfc04b"),d.addColorStop(.24,"#fae06e"),d.addColorStop(.5,"#fff3a6"),d.addColorStop(.76,"#fae06e"),d.addColorStop(1,"#dfc04b")),r.fillStyle=d,r.fillRect(h,u,512,512);const l=r.createRadialGradient(h+512*.14,u+512*.5,512*.01,h+512*.14,u+512*.5,512*.16);l.addColorStop(0,"rgba(255, 250, 210, 0.55)"),l.addColorStop(1,"rgba(255, 220, 100, 0)"),r.fillStyle=l,r.fillRect(h,u,512,512),dr(r,h,u,512,"rgba(168, 96, 12, 0.36)","rgba(255, 252, 214, 0.62)",c===2?"rgba(138, 72, 8, 0.58)":void 0),fr(r,h,u,512,"rgba(148, 86, 16, 0.32)")}else{const d=r.createLinearGradient(h,u,h,u+512);c===0?(d.addColorStop(0,"#c6d5df"),d.addColorStop(.24,"#eaf2f7"),d.addColorStop(.5,"#ffffff"),d.addColorStop(.76,"#eaf2f7"),d.addColorStop(1,"#c6d5df")):c===1?(d.addColorStop(0,"#beced8"),d.addColorStop(.24,"#e6eff5"),d.addColorStop(.5,"#f9fcff"),d.addColorStop(.76,"#e6eff5"),d.addColorStop(1,"#beced8")):c===2?(d.addColorStop(0,"#d5d8dc"),d.addColorStop(.24,"#f3f5f6"),d.addColorStop(.5,"#fffefa"),d.addColorStop(.76,"#f3f5f6"),d.addColorStop(1,"#d5d8dc")):(d.addColorStop(0,"#bdd3e1"),d.addColorStop(.24,"#e4f1f9"),d.addColorStop(.5,"#f6fbff"),d.addColorStop(.76,"#e4f1f9"),d.addColorStop(1,"#bdd3e1")),r.fillStyle=d,r.fillRect(h,u,512,512);const l=r.createLinearGradient(h,u+512*.35,h,u+512*.65);l.addColorStop(0,"rgba(205, 232, 245, 0)"),l.addColorStop(.5,"rgba(255, 255, 255, 0.5)"),l.addColorStop(1,"rgba(205, 232, 245, 0)"),r.fillStyle=l,r.fillRect(h,u,512,512),dr(r,h,u,512,"rgba(122, 146, 165, 0.34)","rgba(255, 255, 255, 0.78)",c===1?"rgba(104, 126, 142, 0.52)":void 0),fr(r,h,u,512,"rgba(110, 132, 148, 0.28)")}r.restore()}const o=new js(n);return o.colorSpace=we,o.anisotropy=8,o.flipY=!1,o}function jp(){return{positions:[],normals:[],uvs:[],partData:[],indices:[]}}function rn(i,t,e,n,r,s,a,o,c,h,u,d,l){const p=i.positions.length/3;i.positions.push(t,e,n);const g=Math.hypot(r,s,a)||1;return i.normals.push(r/g,s/g,a/g),i.uvs.push(o,c),i.partData.push(h,u,d,l),p}function Co(i){if(i<=0)return .002;if(i>=1)return .036;const t=Math.pow(Math.sin(Math.min(1,i/.28)*Math.PI*.5),.72),e=i<.28?1:Math.pow(1-(i-.28)/.72,1.38);return .032+.232*t*(.14+.86*e)}function Ro(i){if(i<=0)return{top:.004,bottom:.004};const t=Math.pow(Math.sin(Math.min(1,i/.32)*Math.PI*.5),.68),e=i<.32?1:Math.pow(1-(i-.32)/.68,1.18),n=.042+.175*t*(.22+.78*e),r=.036+.145*t*(.2+.8*e);return{top:n,bottom:r}}function Jp(){const i=jp(),t=.86,e=-.68,n=t-e,r=34,s=22,a=[];for(let g=0;g<=r;g++){const _=g/r,m=t-_*n,f=Co(_),{top:M,bottom:S}=Ro(_),v=Math.sin(_*Math.PI)*.025,C=_*.76;a.push(i.positions.length/3);for(let w=0;w<=s;w++){const T=w/s,R=T*Math.PI*2,b=Math.sin(R),x=Math.cos(R),P=x<0,N=-x,F=b,V=N>=0?M:S,X=P?1+.08*Math.pow(Math.sin(R),2):1,W=F*f*X,$=v+N*V,H=F/Math.max(.02,f),tt=N/Math.max(.02,V),J=_<.08?1.6*(1-_/.08):_>.92?-.45:0,at=.01+_*.94;rn(i,W,$,m,H,tt,J,at,T,C,0,0,Math.sign(F))}}for(let g=0;g<r;g++){const _=a[g],m=a[g+1];for(let f=0;f<s;f++){const M=_+f,S=_+f+1,v=m+f+1,C=m+f;i.indices.push(M,C,S),i.indices.push(S,C,v)}}const o=rn(i,0,.005,t+.016,0,.15,1,.005,.5,0,0,0,0);for(let g=0;g<s;g++)i.indices.push(o,a[0]+g,a[0]+g+1);const c=rn(i,0,0,e-.02,0,0,-1,.96,.5,.76,0,0,0),h=a[r];for(let g=0;g<s;g++)i.indices.push(c,h+g+1,h+g);const u=(g,_,m,f,M,S,v,C,w,T)=>{const R=i.positions.length/3;for(let b=0;b<=T;b++){const x=b/T;for(let P=0;P<=w;P++){const N=P/w,F=qt.lerp(m,f,N),V=qt.clamp((t-F)/n,.05,.95),X=Co(V)*.78,W=Math.sin(Math.pow(N,.78)*Math.PI)*.85+Math.sin(N*Math.PI)*.15,$=x*S*(.28+.72*W),H=x*(-v*(.35+.65*N)+Math.sin(N*Math.PI)*.04),tt=_*(X+$),J=F+H,at=Math.sin(x*Math.PI)*.028*(1-N*.6),St=M+at-x*C,Nt=qt.clamp((t-J)/n,.05,.95)*.76;rn(i,tt,St,J,_*.14,.98,.08,x,N,Nt,g,x,_)}}for(let b=0;b<T;b++)for(let x=0;x<w;x++){const P=R+b*(w+1)+x,N=P+1,F=P+(w+1),V=F+1;_>0?(i.indices.push(P,F,N),i.indices.push(N,F,V)):(i.indices.push(P,N,F),i.indices.push(N,V,F))}};u(1,-1,.42,.16,-.055,.44,.28,.045,9,6),u(2,1,.42,.16,-.055,.44,.28,.045,9,6),u(3,-1,-.02,-.22,-.095,.25,.22,.035,6,4),u(4,1,-.02,-.22,-.095,.25,.22,.035,6,4);{const m=i.positions.length/3,f=.24,M=-.44;for(let S=0;S<=5;S++){const v=S/5;for(let C=0;C<=12;C++){const w=C/12,T=qt.lerp(f,M,w),R=qt.clamp((t-T)/n,.1,.92),{top:b}=Ro(R),x=Math.sin(R*Math.PI)*.025,P=Math.pow(Math.sin(Math.pow(w,.62)*Math.PI),.78)*.195,N=x+b*.86+v*P,F=T-v*(.08+w*.12),V=Math.sin(w*Math.PI*1.4)*v*.032,X=R*.76;rn(i,V,N,F,.65,.76,0,v,w,X,5,v,1)}}for(let S=0;S<5;S++)for(let v=0;v<12;v++){const C=m+S*13+v,w=C+1,T=C+13,R=T+1;i.indices.push(C,w,T),i.indices.push(w,R,T)}}{const m=i.positions.length/3,f=e+.03;for(let M=0;M<=10;M++){const S=M/10;for(let v=0;v<=14;v++){const C=v/14,w=C*2-1,T=Math.abs(w),R=.68+.32*Math.pow(T,1.15),b=1-.14*Math.pow(Math.max(0,T-.78)/.22,2),x=.66*R*b,P=f-S*x,N=.068+Math.pow(S,.85)*.24,F=w*N,X=Math.pow(S,1.1)*(.115*Math.sin(w*Math.PI*.85)+.028*w),W=.76+S*.24;rn(i,X,F,P,.45*Math.sign(w||1),.88,-.12,S,C,W,6,S,w)}}for(let M=0;M<10;M++)for(let S=0;S<14;S++){const v=m+M*15+S,C=v+1,w=v+15,T=w+1;i.indices.push(v,w,C),i.indices.push(C,w,T)}}const d=g=>{const M=g*.148,S=.048,v=.615,C=i.positions.length/3;for(let w=0;w<=6;w++){const T=w/6*Math.PI*.62,R=Math.sin(T),b=Math.cos(T);for(let x=0;x<=10;x++){const P=x/10*Math.PI*2,N=new O(b*g*.82+R*Math.cos(P)*.45,b*.46+R*Math.sin(P)*.82,b*.34-R*Math.cos(P)*.5*g).normalize(),F=M+N.x*.036,V=S+N.y*.036*.92,X=v+N.z*.036*1.05;rn(i,F,V,X,N.x,N.y,N.z,w/6,x/10,.11,7,0,g)}}for(let w=0;w<6;w++)for(let T=0;T<10;T++){const R=C+w*11+T,b=R+1,x=R+11,P=x+1;g>0?(i.indices.push(R,b,x),i.indices.push(b,P,x)):(i.indices.push(R,x,b),i.indices.push(b,x,P))}};d(-1),d(1);const l=g=>{const m=i.positions.length/3;for(let f=0;f<=5;f++){const M=f/5,S=.011*(1-M*.78),v=g*(.062+M*.082),C=-.018-M*.022,w=.79-Math.pow(M,1.35)*.115;rn(i,v,C+S,w,0,1,0,M,0,.04,8,M,g),rn(i,v,C-S,w-S*.5,g,.5,.3,M,1,.04,8,M,g)}for(let f=0;f<5;f++){const M=m+f*2,S=M+1,v=M+2,C=M+3;i.indices.push(M,v,S),i.indices.push(S,v,C)}};l(-1),l(1);const p=new De;return p.setAttribute("position",new he(i.positions,3)),p.setAttribute("normal",new he(i.normals,3)),p.setAttribute("uv",new he(i.uvs,2)),p.setAttribute("aPartData",new he(i.partData,4)),p.setIndex(i.indices),p.computeBoundingSphere(),p}const hl=`
attribute vec4 aPartData;   // x: bodyU, y: partId, z: finFactor, w: side
attribute vec4 aSwimParams; // x: swimPhase, y: turnCurve, z: speedNorm, w: variantIndex
attribute vec4 aMotionExtra;// x: finPhase, y: plungePitch, z: plungeArch, w: fadeAlpha

vec3 animateKoiLocal(vec3 pos, vec4 partData, vec4 swim, vec4 extra) {
  float bodyU = partData.x;
  float partId = partData.y;
  float finFactor = partData.z;
  float side = partData.w;

  float swimPhase = swim.x;
  float turnCurve = swim.y;
  float speedNorm = swim.z;

  float finPhase = extra.x;
  float plungePitch = extra.y;
  float plungeArch = extra.z;

  vec3 p = pos;

  // 1. Asymmetric coordinated pectoral & pelvic fin rowing (parts 1..4)
  if (partId > 0.5 && partId < 4.5) {
    float isPelvic = step(2.5, partId);
    float phaseOffset = isPelvic * 1.45 + (side < 0.0 ? 0.35 : 0.0);
    // Outer fin strokes wider during a turn; inner fin tucks gently to pivot
    float turnAsym = 1.0 - side * turnCurve * 0.45;
    float rowAngle =
      sin(finPhase - phaseOffset - finFactor * 0.95) *
      (0.28 + 0.14 * speedNorm) *
      clamp(turnAsym, 0.35, 1.45);
    float liftAngle =
      cos(finPhase - phaseOffset - finFactor * 0.7) * 0.12 * finFactor;

    // Pivot around shoulder attachment
    float pivotZ = mix(0.32, -0.08, isPelvic);
    float pivotX = side * mix(0.18, 0.11, isPelvic);
    vec3 rel = p - vec3(pivotX, -0.06, pivotZ);

    float ca = cos(rowAngle * side * finFactor);
    float sa = sin(rowAngle * side * finFactor);
    float rx = rel.x * ca - rel.z * sa;
    float rz = rel.x * sa + rel.z * ca;

    // Gentle vertical undulation
    rel.x = rx;
    rel.z = rz;
    rel.y += liftAngle * abs(rel.x);
    p = rel + vec3(pivotX, -0.06, pivotZ);
  }

  // 2. Dorsal fin lazy ribbon sway (part 5)
  if (partId > 4.5 && partId < 5.5) {
    float lagWave = sin(swimPhase - bodyU * 4.9 - finFactor * 1.15);
    p.x += lagWave * finFactor * 0.11 * (0.65 + 0.35 * speedNorm);
  }

  // 3. Flowing forked caudal veil tail whip & silk fan feathering (part 6)
  if (partId > 5.5 && partId < 6.5) {
    float tailLag = sin(swimPhase - bodyU * 5.2 - finFactor * 1.65);
    float tailVel = cos(swimPhase - bodyU * 5.2 - finFactor * 1.65);
    float amp = (0.72 + 0.42 * speedNorm);
    // Lateral whip + silky twist of upper/lower lobes so veil flows richly from top-down
    p.x += tailLag * finFactor * 0.16 * amp;
    p.x += side * finFactor * tailVel * 0.11 * amp;
    p.y += sin(swimPhase * 0.5 - finFactor * 1.4) * finFactor * 0.03 * side;
  }

  // 4. Delicate barbels subtle flutter (part 8)
  if (partId > 7.5) {
    p.x += sin(swimPhase * 1.3 + side) * finFactor * 0.015;
    p.z += cos(swimPhase * 1.1) * finFactor * 0.01;
  }

  // 5. Global traveling spine S-wave along full body length
  float waveAmp = (0.018 + pow(bodyU, 1.82) * 0.215) * (0.68 + 0.38 * speedNorm);
  // Keep snout stable while middle & tail undulate gracefully
  float headStabilize = smoothstep(0.0, 0.14, bodyU);
  float spineWave = sin(swimPhase - bodyU * 4.85) * waveAmp * (0.28 + 0.72 * headStabilize);

  // Smooth C-curve bending into turns (real koi curve around corners!)
  float bendWeight = pow(max(0.0, bodyU - 0.12), 1.55);
  float turnBend = turnCurve * bendWeight * 0.74;
  // Subtle compensating head lead into turn
  float headLead = -turnCurve * (1.0 - smoothstep(0.0, 0.26, bodyU)) * 0.075;

  p.x += spineWave + turnBend + headLead;

  // Gentle vertical dive arch when leveling out after splash plunge
  p.y += sin(bodyU * 3.14159) * plungeArch * 0.22;

  // Natural slight banking roll when turning
  float bankAngle = turnCurve * 0.18 * (1.0 - bodyU * 0.4);
  float cb = cos(bankAngle);
  float sb = sin(bankAngle);
  vec2 banked = vec2(p.x * cb - p.y * sb, p.x * sb + p.y * cb);
  p.x = banked.x;
  p.y = banked.y;

  // Nose-down plunge pitch during airborne entry & dive
  if (abs(plungePitch) > 0.001) {
    float cp = cos(plungePitch);
    float sp = sin(plungePitch);
    float ny = p.y * cp - p.z * sp;
    float nz = p.y * sp + p.z * cp;
    p.y = ny;
    p.z = nz;
  }

  return p;
}
`;function Po(i,t,e){const r={kohaku:{finColor:new Pt("#fbf7f1"),finEdgeColor:new Pt("#fffdf9"),metallic:.12,sheen:.42,hasMotoguro:0,irisColor:new Pt("#e8c77a")},showa:{finColor:new Pt("#f4f2ee"),finEdgeColor:new Pt("#ffffff"),metallic:.14,sheen:.45,hasMotoguro:1,irisColor:new Pt("#d8b86a")},"golden-ogon":{finColor:new Pt("#fce284"),finEdgeColor:new Pt("#fff5c7"),metallic:.68,sheen:.85,hasMotoguro:0,irisColor:new Pt("#ffe075")},platinum:{finColor:new Pt("#eef6fb"),finEdgeColor:new Pt("#ffffff"),metallic:.72,sheen:.92,hasMotoguro:0,irisColor:new Pt("#d8ecf8")}}[i];return new pe({transparent:!0,depthWrite:!0,side:qe,uniforms:{uAtlas:{value:t},uTime:e.uTime,uSunDir:e.uSunDir,uWaterMap:e.uWaterMap,uPondHalfSize:e.uPondHalfSize,uRainIntensity:e.uRainIntensity,uRenderPass:e.uRenderPass,uFinColor:{value:r.finColor},uFinEdgeColor:{value:r.finEdgeColor},uMetallic:{value:r.metallic},uSheen:{value:r.sheen},uHasMotoguro:{value:r.hasMotoguro},uIrisColor:{value:r.irisColor}},vertexShader:`
      ${hl}

      varying vec2 vUv;
      varying vec4 vPartData;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vVariant;
      varying float vFade;

      void main() {
        vec3 localPos = animateKoiLocal(position, aPartData, aSwimParams, aMotionExtra);

        // Compute perturbed tangent-approximate normal via slight finite diff along spine
        float eps = 0.025;
        vec3 pAhead = animateKoiLocal(
          position + vec3(0.0, 0.0, eps),
          vec4(max(0.0, aPartData.x - 0.015), aPartData.yzw),
          aSwimParams,
          aMotionExtra
        );
        vec3 spineDir = normalize(pAhead - localPos);
        vec3 animNormal = normal;
        if (aPartData.y < 0.5) {
          // Rotate normal subtly with local spine yaw
          float yaw = atan(spineDir.x, max(0.001, spineDir.z));
          float cy = cos(yaw);
          float sy = sin(yaw);
          animNormal = normalize(vec3(
            normal.x * cy + normal.z * sy,
            normal.y,
            -normal.x * sy + normal.z * cy
          ));
        }

        vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
        mat3 worldNormMat = mat3(modelMatrix) * mat3(instanceMatrix);
        vWorldNormal = normalize(worldNormMat * animNormal);
        vWorldPos = worldPos.xyz;
        vUv = uv;
        vPartData = aPartData;
        vVariant = aSwimParams.w;
        vFade = aMotionExtra.w;

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform sampler2D uAtlas;
      uniform sampler2D uWaterMap;
      uniform vec2 uPondHalfSize;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uRainIntensity;
      uniform float uRenderPass;
      uniform vec3 uFinColor;
      uniform vec3 uFinEdgeColor;
      uniform float uMetallic;
      uniform float uSheen;
      uniform float uHasMotoguro;
      uniform vec3 uIrisColor;

      varying vec2 vUv;
      varying vec4 vPartData;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vVariant;
      varying float vFade;

      // Crisp organic animated underwater caustic pattern projected onto koi backs
      float causticLayer(vec2 p, float t) {
        vec2 a = p * 1.15 + vec2(t * 0.22, -t * 0.16);
        vec2 b = p * 1.62 + vec2(-t * 0.18, t * 0.25);
        float w1 = sin(a.x * 2.4 + sin(a.y * 2.1 + t * 0.8));
        float w2 = sin(b.y * 2.6 + cos(b.x * 2.3 - t * 0.7));
        float w3 = sin((a.x + b.y) * 1.9 - t * 0.65);
        float c = abs(w1 + w2 + w3 * 0.65) / 2.65;
        return pow(clamp(1.0 - c, 0.0, 1.0), 3.4);
      }

      void main() {
        if (vFade < 0.01) discard;

        // Sample dynamic water surface height above this fragment for exact plunge clipping & depth
        vec2 waterUv = vWorldPos.xz / (uPondHalfSize * 2.0) + 0.5;
        vec4 waterSample = texture2D(uWaterMap, clamp(waterUv, 0.002, 0.998));
        float waterY = waterSample.r;

        if (uRenderPass < 0.5) {
          // Underwater pass: clip airborne portion cleanly at the dynamic water surface
          if (vWorldPos.y > waterY + 0.03) discard;
        } else {
          // Above-water plunge pass: clip submerged portion
          if (vWorldPos.y < waterY - 0.015) discard;
        }

        float partId = vPartData.y;
        float finFactor = vPartData.z;

        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        vec3 baseColor = vec3(1.0);
        float alpha = vFade;
        float specPow = 42.0;
        float specStrength = 0.35;

        if (partId < 0.5) {
          // Main body: sample 2x2 variety pattern atlas
          float idx = floor(vVariant + 0.5);
          vec2 tileOrigin = vec2(mod(idx, 2.0), floor(idx * 0.5)) * 0.5;
          vec2 atlasUv = tileOrigin + clamp(vUv, 0.002, 0.998) * 0.5;
          baseColor = texture2D(uAtlas, atlasUv).rgb;

          // Subtle micro-scale specular relief across torso
          float scaleMask = smoothstep(0.18, 0.26, vUv.x) * (1.0 - smoothstep(0.88, 0.96, vUv.x));
          vec2 sc = vec2(vUv.x * 28.0, vUv.y * 22.0);
          sc.y += mod(floor(sc.x), 2.0) * 0.5;
          vec2 cell = fract(sc) - 0.5;
          float scaleDome = clamp(1.0 - dot(cell, cell) * 3.8, 0.0, 1.0);
          N = normalize(N + vec3(cell.x, 0.0, cell.y) * 0.24 * scaleMask);

          // Metallic / pearlescent shimmer on Golden Ogon & Platinum
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);
          baseColor += baseColor * scaleDome * uMetallic * 0.22 * scaleMask;
          baseColor = mix(baseColor, baseColor * 1.16 + vec3(0.08, 0.09, 0.1), fresnel * uMetallic * 0.55);

          specPow = mix(40.0, 96.0, uMetallic);
          specStrength = mix(0.32, 0.95, uSheen);
        } else if (partId < 6.5) {
          // Gossamer translucent fins (pectorals, pelvics, dorsal, flowing caudal veil)
          float rays = sin(vUv.y * 54.0 + sin(vUv.x * 6.0) * 0.6) * 0.5 + 0.5;
          float fineRays = sin(vUv.y * 120.0) * 0.5 + 0.5;
          float rayPattern = mix(rays, fineRays, 0.35);

          baseColor = mix(uFinColor, uFinEdgeColor, finFactor * 0.72);
          baseColor *= 0.92 + 0.14 * rayPattern;

          // Authentic Showa motoguro (ink-black patch at pectoral fin root!)
          if (uHasMotoguro > 0.5 && partId < 2.5) {
            float motoMask = smoothstep(0.48, 0.16, finFactor) * smoothstep(0.9, 0.25, vUv.y);
            baseColor = mix(baseColor, vec3(0.08, 0.09, 0.11), motoMask * 0.88);
          }

          // Delicate translucent tapering toward gossamer outer edge
          float isTail = step(5.5, partId);
          float edgeFade = 1.0 - smoothstep(0.55, 1.0, finFactor) * mix(0.58, 0.48, isTail);
          float chordSoft = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
          alpha *= clamp(edgeFade * (0.35 + 0.65 * chordSoft) * (0.72 + 0.28 * rayPattern), 0.12, 0.94);

          specPow = 28.0;
          specStrength = 0.26 + uMetallic * 0.28;
        } else if (partId < 7.5) {
          // Glossy 3D eyes: crisp ink pupil + metallic iris ring
          float r = vUv.x;
          float pupil = smoothstep(0.46, 0.38, r);
          float irisRim = smoothstep(0.42, 0.58, r) * (1.0 - smoothstep(0.76, 0.94, r));
          baseColor = mix(vec3(0.14, 0.16, 0.18), uIrisColor, irisRim);
          baseColor = mix(baseColor, vec3(0.025, 0.03, 0.038), pupil);
          specPow = 180.0;
          specStrength = 1.15;
        } else {
          // Barbels (whiskers)
          baseColor = uFinColor * 0.92;
          alpha *= 1.0 - finFactor * 0.35;
          specPow = 24.0;
          specStrength = 0.2;
        }

        // Warm sunlit directional + cool turquoise aquatic bounce lighting
        float ndl = max(dot(N, L), 0.0);
        float wrapDiff = max(0.0, (dot(N, L) + 0.35) / 1.35);
        float spec = pow(max(dot(N, H), 0.0), specPow) * specStrength;

        // Bright sunlit turquoise water ambient sky/floor hemisphere fill
        vec3 ambient = mix(vec3(0.24, 0.50, 0.51), vec3(0.72, 0.82, 0.80), N.y * 0.5 + 0.5);
        vec3 sunColor = mix(vec3(1.16, 1.12, 1.00), vec3(0.86, 0.94, 0.98), uRainIntensity * 0.58);

        vec3 color = baseColor * (ambient * 0.64 + sunColor * wrapDiff * 0.86) + sunColor * spec * (0.4 + 0.6 * ndl);

        // Subsurface sunlit glow through thin translucent fins
        if (partId > 0.5 && partId < 6.5) {
          color += baseColor * sunColor * 0.28 * (1.0 - uRainIntensity * 0.42);
        }

        if (uRenderPass < 0.5) {
          // UNDERWATER REALISM: caustics on koi back + Beer-Lambert depth absorption
          float depth = max(0.0, waterY - vWorldPos.y);

          // Shimmering dynamic caustics refracted onto the submerged fish's back
          vec2 caustPos = vWorldPos.xz * 0.62 + waterSample.gb * 0.55;
          float caust = causticLayer(caustPos, uTime * 0.95);
          float caustVis = max(0.0, N.y) * exp(-depth * 0.24) * (1.0 - uRainIntensity * 0.52);
          color += vec3(0.80, 1.0, 0.94) * caust * caustVis * 0.46;

          // Physically-inspired bright crystal turquoise-green Beer-Lambert absorption
          // Deeper fish shift visibly toward luminous teal/emerald and soften slightly in contrast
          vec3 absorption = exp(-depth * vec3(0.175, 0.056, 0.050));
          vec3 waterScatter = mix(vec3(0.135, 0.54, 0.55), vec3(0.088, 0.36, 0.40), uRainIntensity * 0.5);
          float fogAmount = 1.0 - exp(-depth * 0.165);

          color = color * absorption;
          color = mix(color, waterScatter, clamp(fogAmount * 0.48, 0.0, 0.50));
        } else {
          // Above-water wet specular sheen during airborne drop-in
          color += vec3(0.95, 1.0, 1.0) * pow(max(dot(N, H), 0.0), 120.0) * 0.45;
        }

        gl_FragColor = vec4(color, alpha);
      }
    `})}function Qp(i,t){return new pe({transparent:!0,depthWrite:!1,side:qe,uniforms:{uSunDir:i.uSunDir,uRainIntensity:i.uRainIntensity,uFloorY:{value:t}},vertexShader:`
      ${hl}

      uniform vec3 uSunDir;
      uniform float uFloorY;

      varying float vHeightAboveFloor;
      varying float vFade;
      varying float vPartId;

      void main() {
        vec3 localPos = animateKoiLocal(position, aPartData, aSwimParams, aMotionExtra);
        vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);

        float heightAboveFloor = max(0.05, worldPos.y - uFloorY);
        vec3 sun = normalize(uSunDir);
        // Project point along sun ray down to pond floor plane (y = uFloorY + 0.025)
        float tHit = heightAboveFloor / max(0.35, sun.y);
        vec3 shadowPos = vec3(
          worldPos.x - sun.x * tHit,
          uFloorY + 0.03,
          worldPos.z - sun.z * tHit
        );

        // Soft penumbra spread slightly increases when fish is higher above the bed
        vHeightAboveFloor = heightAboveFloor;
        vFade = aMotionExtra.w;
        vPartId = aPartData.y;

        gl_Position = projectionMatrix * viewMatrix * vec4(shadowPos, 1.0);
      }
    `,fragmentShader:`
      uniform float uRainIntensity;

      varying float vHeightAboveFloor;
      varying float vFade;
      varying float vPartId;

      void main() {
        if (vFade < 0.01) discard;
        // Closer to floor -> darker, crisper shadow; higher near surface -> softer, fainter shadow
        float depthCue = clamp(1.0 - vHeightAboveFloor * 0.14, 0.25, 0.92);
        float finLighter = vPartId > 0.5 && vPartId < 6.5 ? 0.42 : 1.0;
        float rainSoft = 1.0 - uRainIntensity * 0.45;
        float alpha = 0.24 * depthCue * finLighter * rainSoft * vFade;
        gl_FragColor = vec4(0.03, 0.17, 0.20, alpha);
      }
    `})}const Ri=48;class tm{constructor(t,e,n,r,s,a){G(this,"underwaterGroup",new xn);G(this,"aboveWaterGroup",new xn);G(this,"shadowGroup",new xn);G(this,"geometry");G(this,"batches",new Map);G(this,"fish",[]);G(this,"nextId",1);G(this,"dummyObj",new me);G(this,"currentVec",new Ht);G(this,"underwaterSharedUniforms");G(this,"aboveWaterSharedUniforms");G(this,"onBubbleSpawn");G(this,"onPlungeSplash");G(this,"callbacks");this.callbacks=r,this.onPlungeSplash=s,this.onBubbleSpawn=a,this.geometry=Jp();const o={value:0},c={value:n.clone().normalize()},h={value:t.texture},u={value:new Ht(t.halfWidth,t.halfDepth)},d={value:0};this.underwaterSharedUniforms={uTime:o,uSunDir:c,uWaterMap:h,uPondHalfSize:u,uRainIntensity:d,uRenderPass:{value:0}},this.aboveWaterSharedUniforms={uTime:o,uSunDir:c,uWaterMap:h,uPondHalfSize:u,uRainIntensity:d,uRenderPass:{value:1}};for(const l of Cr){const p=Kp(l.id),g=Po(l.id,p,this.underwaterSharedUniforms),_=Po(l.id,p,this.aboveWaterSharedUniforms),m=Qp(this.underwaterSharedUniforms,e),f=(C,w)=>{const T=this.geometry.clone(),R=new Er(new Float32Array(w*4),4),b=new Er(new Float32Array(w*4),4);R.setUsage(Nr),b.setUsage(Nr),T.setAttribute("aSwimParams",R),T.setAttribute("aMotionExtra",b);const x=new wr(T,C,w);return x.count=0,x.frustumCulled=!1,x.instanceMatrix.setUsage(Nr),{mesh:x,swimAttr:R,extraAttr:b}},M=f(g,Ri),S=f(_,16),v=f(m,Ri);this.underwaterGroup.add(M.mesh),this.aboveWaterGroup.add(S.mesh),this.shadowGroup.add(v.mesh),this.batches.set(l.id,{variety:l.id,texture:p,underwaterMesh:M.mesh,aboveWaterMesh:S.mesh,shadowMesh:v.mesh,underwaterMat:g,aboveWaterMat:_,shadowMat:m,swimAttrU:M.swimAttr,extraAttrU:M.extraAttr,swimAttrA:S.swimAttr,extraAttrA:S.extraAttr,swimAttrS:v.swimAttr,extraAttrS:v.extraAttr})}}syncWaterResources(t){this.underwaterSharedUniforms.uWaterMap.value=t.texture,this.aboveWaterSharedUniforms.uWaterMap.value=t.texture,this.underwaterSharedUniforms.uPondHalfSize.value.set(t.halfWidth,t.halfDepth),this.aboveWaterSharedUniforms.uPondHalfSize.value.set(t.halfWidth,t.halfDepth)}setRainIntensity(t){this.underwaterSharedUniforms.uRainIntensity.value=t}get activeCount(){let t=0;for(const e of this.fish)e.phase!=="clearing"&&t++;return t}spawnAmbientKoi(t,e){if(this.countVariety(t)>=Ri)return;const n=Math.max(1.8,e.halfWidth*.2),r=Math.max(1.8,e.halfDepth*.2),s=(Math.random()*2-1)*Math.max(1,e.halfWidth-n),a=(Math.random()*2-1)*Math.max(1,e.halfDepth-r),o=Math.random()*Math.PI*2,c=-(.65+Math.random()*1.45),h=.78+Math.random()*.32,u=1.1+Math.random()*.75;this.fish.push({id:this.nextId++,variety:t,variantIndex:Math.floor(Math.random()*4),x:s,y:c,z:a,vx:Math.sin(o)*u,vy:0,vz:Math.cos(o)*u,heading:o,turnRate:0,smoothTurn:0,scale:h,baseSpeed:u,targetSpeed:u,currentSpeed:u,targetDepth:c,wanderAngle:(Math.random()-.5)*.5,wanderTimer:.8+Math.random()*2.5,speedTimer:1.5+Math.random()*3.5,depthTimer:2+Math.random()*4,swimPhase:Math.random()*Math.PI*2,finPhase:Math.random()*Math.PI*2,plungePitch:0,plungeArch:0,fadeAlpha:.01,surfaceRippleCooldown:0,phase:"swimming",phaseTimer:0,splashed:!0}),this.callbacks.onFishCountChange?.(this.activeCount)}dropKoi(t,e,n,r){if(this.countVariety(t)>=Ri){const h=this.fish.find(u=>u.variety===t&&u.phase==="swimming");if(h)h.phase="clearing";else return!1}const s=r??Math.random()*Math.PI*2,a=.76+Math.random()*.34,o=1.15+Math.random()*.75,c=1.85;return this.fish.push({id:this.nextId++,variety:t,variantIndex:Math.floor(Math.random()*4),x:e-Math.sin(s)*.42,y:1.45,z:n-Math.cos(s)*.42,vx:Math.sin(s)*c,vy:-3.2,vz:Math.cos(s)*c,heading:s,turnRate:0,smoothTurn:0,scale:a,baseSpeed:o,targetSpeed:o*1.35,currentSpeed:c,targetDepth:-(.72+Math.random()*1.48),wanderAngle:(Math.random()-.5)*.4,wanderTimer:1.2+Math.random()*2.2,speedTimer:1.8+Math.random()*2.8,depthTimer:2.5+Math.random()*3.5,swimPhase:Math.random()*Math.PI*2,finPhase:Math.random()*Math.PI*2,plungePitch:.72,plungeArch:.2,fadeAlpha:1,surfaceRippleCooldown:.4,phase:"airborne",phaseTimer:0,splashed:!1}),this.callbacks.onFishCountChange?.(this.activeCount),!0}pickOpenDropSpot(t){const e=Math.max(1.8,t.halfWidth*.22),n=Math.max(1.8,t.halfDepth*.26),r=Math.max(1,t.halfWidth-e),s=Math.max(1,t.halfDepth-n);let a=0,o=0,c=-1;for(let h=0;h<12;h++){const u=(Math.random()*2-1)*r,d=(Math.random()*2-1)*s;let l=999;for(const p of this.fish){if(p.phase==="clearing")continue;const g=Math.hypot(p.x-u,p.z-d);g<l&&(l=g)}l>c&&(c=l,a=u,o=d)}return{x:a,z:o}}notifySurfaceTouch(t,e,n){const r=2.4+Math.min(1.6,n*.2);for(const s of this.fish){if(s.phase!=="swimming")continue;const a=s.x-t,o=s.z-e,c=Math.hypot(a,o);if(c<r&&c>.01){const h=(1-c/r)*Math.min(1.4,.35+n*.14);if(n>2.8){const u=Math.atan2(a,o),d=ni(u-s.heading);s.heading+=d*Math.min(.4,h*.22),s.targetSpeed=Math.min(3.4,s.baseSpeed*(1.55+h*.5)),s.targetDepth=Math.max(-2.3,s.targetDepth-.28*h)}else{const u=Math.atan2(-a,-o),d=ni(u-s.heading);s.heading+=d*.045}}}}calmFish(){for(const t of this.fish)t.phase==="swimming"&&(t.targetSpeed=t.baseSpeed*.78)}clearPond(){for(const t of this.fish)t.phase="clearing";this.callbacks.onFishCountChange?.(0)}countVariety(t){let e=0;for(const n of this.fish)n.variety===t&&n.phase!=="clearing"&&e++;return e}update(t,e,n,r,s){this.underwaterSharedUniforms.uTime.value=e,this.aboveWaterSharedUniforms.uTime.value=e,this.setRainIntensity(s);const a=this.fish.length,o=Math.max(2,n.halfWidth-1.15),c=Math.max(2,n.halfDepth-1.15);let h=0,u=0;for(let d=a-1;d>=0;d--){const l=this.fish[d];if(l.phaseTimer+=t,l.phase==="clearing"){l.fadeAlpha=Math.max(0,l.fadeAlpha-t*1.75),l.y-=t*.85,l.x+=Math.sin(l.heading)*l.currentSpeed*t,l.z+=Math.cos(l.heading)*l.currentSpeed*t,l.swimPhase+=t*(4.5+l.currentSpeed*2.6),l.finPhase+=t*3.8,l.fadeAlpha<=.005&&this.fish.splice(d,1);continue}if(l.fadeAlpha<1&&(l.fadeAlpha=Math.min(1,l.fadeAlpha+t*1.4)),l.phase==="airborne"){l.vy-=14.5*t,l.x+=l.vx*t,l.y+=l.vy*t,l.z+=l.vz*t,l.swimPhase+=t*11.5,l.finPhase+=t*6.5,l.plungePitch=qt.lerp(l.plungePitch,.84,Math.min(1,t*6));const J=r.sampleHeight(l.x,l.z);if(!l.splashed&&l.y<=J+.28){l.splashed=!0;const at=l.x+Math.sin(l.heading)*.25,St=l.z+Math.cos(l.heading)*.25,Nt=.85+l.scale*.35;this.onPlungeSplash?.(at,St,Nt)}l.y<=J-.14&&(l.phase="diving",l.phaseTimer=0,l.vy*=.42,l.currentSpeed=l.baseSpeed*1.65);continue}if(l.phase==="diving"){const J=l.targetDepth-l.y;l.vy+=(J*3.8-l.vy*3.4)*t,l.y+=l.vy*t,l.phaseTimer<.75&&Math.random()<t*14&&this.onBubbleSpawn?.(l.x-Math.sin(l.heading)*.35+(Math.random()-.5)*.22,l.y+.08,l.z-Math.cos(l.heading)*.35+(Math.random()-.5)*.22),l.currentSpeed=qt.lerp(l.currentSpeed,l.baseSpeed*1.15,Math.min(1,t*1.8)),l.x+=Math.sin(l.heading)*l.currentSpeed*t,l.z+=Math.cos(l.heading)*l.currentSpeed*t,l.plungePitch=qt.lerp(l.plungePitch,-l.vy*.22,Math.min(1,t*4.5)),l.plungeArch=qt.lerp(l.plungeArch,Math.sin(Math.min(1,l.phaseTimer/1.1)*Math.PI)*.45,Math.min(1,t*6)),l.swimPhase+=t*(4.2+l.currentSpeed*3.4),l.finPhase+=t*(3.2+l.currentSpeed*1.4),l.phaseTimer>1.15&&Math.abs(l.vy)<.25&&(l.phase="swimming",l.phaseTimer=0);continue}if(u++,l.wanderTimer-=t,l.wanderTimer<=0&&(l.wanderTimer=.9+Math.random()*2.6,l.wanderAngle=(Math.random()-.5)*1.35),l.speedTimer-=t,l.speedTimer<=0){l.speedTimer=1.8+Math.random()*4;const J=Math.random();l.targetSpeed=J<.22?l.baseSpeed*.62:J>.82?l.baseSpeed*1.52:l.baseSpeed*(.88+Math.random()*.28)}if(l.depthTimer-=t,l.depthTimer<=0){l.depthTimer=2.6+Math.random()*4.8;const J=s>.25?.35:0;l.targetDepth=-(.52+J+Math.random()*1.62)}const p=Math.sin(l.heading),g=Math.cos(l.heading);let _=Math.sin(l.heading+l.wanderAngle)*.55,m=Math.cos(l.heading+l.wanderAngle)*.55;const f=2.5,M=o-l.x,S=l.x+o,v=c-l.z,C=l.z+c;if(M<f){const J=Math.pow(1-Math.max(0,M)/f,1.8);_-=J*3.8}if(S<f){const J=Math.pow(1-Math.max(0,S)/f,1.8);_+=J*3.8}if(v<f){const J=Math.pow(1-Math.max(0,v)/f,1.8);m-=J*3.8}if(C<f){const J=Math.pow(1-Math.max(0,C)/f,1.8);m+=J*3.8}const w=2.05*l.scale,T=w*w;for(let J=0;J<a;J++){if(d===J)continue;const at=this.fish[J];if(at.phase==="clearing"||at.phase==="airborne")continue;const St=l.x-at.x,Nt=l.z-at.z,Y=St*St+Nt*Nt;if(Y<T&&Y>4e-4){const nt=Math.abs(l.y-at.y),vt=Math.max(.28,1-nt/.95),rt=Math.sqrt(Y),xt=Math.pow(1-rt/w,1.45)*3.85*vt,bt=St/rt,Dt=Nt/rt;_+=bt*xt,m+=Dt*xt;const Jt=(l.scale+at.scale)*.44;if(rt<Jt&&nt<.45){const Ot=(Jt-rt)*1.8*t;l.x+=bt*Ot,l.z+=Dt*Ot}if(rt<w*.62){const Ot=l.id>at.id?.42:-.42;l.targetDepth=qt.clamp(l.targetDepth+Ot*t,-2.45,-.48)}}}r.sampleCurrent(l.x,l.z,this.currentVec);const R=this.currentVec.length();if(R>.05){_+=this.currentVec.x*.95,m+=this.currentVec.y*.95;const J=l.x-r.whirlpool.x,at=l.z-r.whirlpool.z;Math.hypot(J,at)<r.whirlpool.radius*.8&&(l.targetDepth=Math.min(l.targetDepth,-1.15))}let b=0;if(Math.hypot(_,m)>.001){const J=Math.atan2(_,m),at=ni(J-l.heading),St=1.65+Math.min(1.1,R*.35);b=qt.clamp(at*2.1,-St,St)}l.turnRate=qt.lerp(l.turnRate,b,Math.min(1,t*4.5)),l.heading=ni(l.heading+l.turnRate*t),l.smoothTurn=qt.lerp(l.smoothTurn,qt.clamp(l.turnRate*.58,-1,1),Math.min(1,t*5.2));const P=1-Math.min(.28,Math.abs(l.smoothTurn)*.28);l.currentSpeed=qt.lerp(l.currentSpeed,l.targetSpeed*P,Math.min(1,t*2));const N=.72;l.vx=Math.sin(l.heading)*l.currentSpeed+this.currentVec.x*N,l.vz=Math.cos(l.heading)*l.currentSpeed+this.currentVec.y*N,l.x+=l.vx*t,l.z+=l.vz*t;const F=n.halfWidth-.55,V=n.halfDepth-.55;Math.abs(l.x)>F&&(l.x=Math.sign(l.x)*F,l.heading=ni(Math.atan2(-l.x,g))),Math.abs(l.z)>V&&(l.z=Math.sign(l.z)*V,l.heading=ni(Math.atan2(p,-l.z)));const X=r.sampleHeight(l.x,l.z),W=X-.36,$=qt.clamp(l.targetDepth,n.floorY+.55,W),H=l.y;l.y=qt.lerp(l.y,$,Math.min(1,t*1.15)),l.y>W&&(l.y=W),l.vy=(l.y-H)/Math.max(.001,t),l.plungePitch=qt.lerp(l.plungePitch,qt.clamp(-l.vy*.25,-.26,.26),Math.min(1,t*4.5)),l.plungeArch=qt.lerp(l.plungeArch,0,Math.min(1,t*3.5));const tt=l.currentSpeed+Math.abs(l.turnRate)*.38;l.swimPhase+=t*(3.1+tt*3.15),l.finPhase+=t*(2.6+tt*1.45),h+=tt,l.surfaceRippleCooldown-=t,l.y>X-.64&&l.surfaceRippleCooldown<=0&&(l.surfaceRippleCooldown=.24+Math.random()*.14,r.disturb(l.x-Math.sin(l.heading)*.28*l.scale,l.z-Math.cos(l.heading)*.28*l.scale,.34,.024*(.6+l.currentSpeed*.25),0))}this.callbacks.onSwimEnergy?.(u>0?h/u:0,u),this.uploadInstances()}uploadInstances(){const t=new Map,e=new Map;for(const n of Cr)t.set(n.id,0),e.set(n.id,0);for(const n of this.fish){const r=this.batches.get(n.variety);if(!r)continue;this.dummyObj.position.set(n.x,n.y,n.z),this.dummyObj.rotation.set(0,n.heading,0),this.dummyObj.scale.setScalar(n.scale),this.dummyObj.updateMatrix();const s=qt.clamp(n.currentSpeed/1.45,.25,2.3);if(n.y<.72){const a=t.get(n.variety);a<Ri&&(r.underwaterMesh.setMatrixAt(a,this.dummyObj.matrix),r.shadowMesh.setMatrixAt(a,this.dummyObj.matrix),r.swimAttrU.setXYZW(a,n.swimPhase,n.smoothTurn,s,n.variantIndex),r.extraAttrU.setXYZW(a,n.finPhase,n.plungePitch,n.plungeArch,n.fadeAlpha),r.swimAttrS.setXYZW(a,n.swimPhase,n.smoothTurn,s,n.variantIndex),r.extraAttrS.setXYZW(a,n.finPhase,n.plungePitch,n.plungeArch,n.fadeAlpha),t.set(n.variety,a+1))}if(n.y>-.58&&(n.phase==="airborne"||n.phase==="diving"&&n.phaseTimer<.45)){const a=e.get(n.variety);a<16&&(r.aboveWaterMesh.setMatrixAt(a,this.dummyObj.matrix),r.swimAttrA.setXYZW(a,n.swimPhase,n.smoothTurn,s,n.variantIndex),r.extraAttrA.setXYZW(a,n.finPhase,n.plungePitch,n.plungeArch,n.fadeAlpha),e.set(n.variety,a+1))}}for(const n of this.batches.values()){const r=t.get(n.variety)??0,s=e.get(n.variety)??0;n.underwaterMesh.count=r,n.shadowMesh.count=r,n.aboveWaterMesh.count=s,r>0&&(n.underwaterMesh.instanceMatrix.needsUpdate=!0,n.shadowMesh.instanceMatrix.needsUpdate=!0,n.swimAttrU.needsUpdate=!0,n.extraAttrU.needsUpdate=!0,n.swimAttrS.needsUpdate=!0,n.extraAttrS.needsUpdate=!0),s>0&&(n.aboveWaterMesh.instanceMatrix.needsUpdate=!0,n.swimAttrA.needsUpdate=!0,n.extraAttrA.needsUpdate=!0)}}dispose(){this.geometry.dispose();for(const t of this.batches.values())t.texture.dispose(),t.underwaterMesh.geometry.dispose(),t.aboveWaterMesh.geometry.dispose(),t.shadowMesh.geometry.dispose(),t.underwaterMat.dispose(),t.aboveWaterMat.dispose(),t.shadowMat.dispose()}}function ni(i){for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return i}class em{constructor(t,e,n,r,s,a){G(this,"floorMesh");G(this,"floorMaterial");G(this,"waterMesh");G(this,"waterMaterial");G(this,"stonesMesh");G(this,"motesPoints");G(this,"bubblesMesh");G(this,"floorAlbedo");G(this,"floorBump");G(this,"motesCount",130);G(this,"motePositions");G(this,"moteSeeds");G(this,"maxBubbles",96);G(this,"bubbles",[]);G(this,"dummy",new me);G(this,"currentVec",new Ht);G(this,"halfWidth");G(this,"halfDepth");G(this,"floorY");this.halfWidth=n,this.halfDepth=r,this.floorY=s;const{albedoMap:o,bumpMap:c}=$p();this.floorAlbedo=o,this.floorBump=c;const h=new cn(1,1,64,48);h.rotateX(-Math.PI/2),this.floorMaterial=new pe({uniforms:{uAlbedo:{value:this.floorAlbedo},uBump:{value:this.floorBump},uWaterMap:{value:t.texture},uPondHalfSize:{value:new Ht(n,r)},uTime:{value:0},uSunDir:{value:a.clone().normalize()},uFloorY:{value:s},uRainIntensity:{value:0},uWhirlpool:{value:new re(0,0,0,t.whirlpool.radius)}},vertexShader:`
        uniform vec2 uPondHalfSize;
        uniform float uFloorY;

        varying vec3 vWorldPos;
        varying vec2 vPondUv;

        void main() {
          // Subtle sculpted organic pond bed relief (slightly deeper bowl in center)
          vec2 localXZ = position.xz; // [-0.5 .. 0.5]
          vec2 worldXZ = localXZ * uPondHalfSize * 2.4;
          float radial = length(localXZ * 2.0);
          float bowl = smoothstep(0.35, 1.35, radial) * 0.48;
          float micro = sin(worldXZ.x * 0.45) * cos(worldXZ.y * 0.42) * 0.12;
          vec3 worldPos = vec3(worldXZ.x, uFloorY + bowl + micro, worldXZ.y);

          vWorldPos = worldPos;
          vPondUv = worldPos.xz / (uPondHalfSize * 2.0) + 0.5;
          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D uAlbedo;
        uniform sampler2D uBump;
        uniform sampler2D uWaterMap;
        uniform vec2 uPondHalfSize;
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uRainIntensity;
        uniform vec4 uWhirlpool; // x, z, strength, radius

        varying vec3 vWorldPos;
        varying vec2 vPondUv;

        // Smooth procedural hash & Voronoi-style crisp aquatic caustics
        vec2 hash22(vec2 p) {
          p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
          return fract(sin(p) * 43758.5453123);
        }

        // Domain-warped organic liquid caustic network (silky curved sunlit water ribbons!)
        float voronoiCaustic(vec2 x, float t) {
          vec2 warp = vec2(
            sin(x.y * 1.65 + t * 0.68) + 0.5 * cos(x.x * 1.1 - t * 0.52),
            cos(x.x * 1.55 - t * 0.62) + 0.5 * sin(x.y * 1.2 + t * 0.48)
          ) * 0.28;
          vec2 p = x + warp;
          vec2 n = floor(p);
          vec2 f = fract(p);
          float md1 = 8.0;
          float md2 = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 o = hash22(n + g);
              o = 0.5 + 0.43 * sin(t * 0.85 + 6.2831 * o);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md1) {
                md2 = md1;
                md1 = d;
              } else if (d < md2) {
                md2 = d;
              }
            }
          }
          float edge = sqrt(md2) - sqrt(md1);
          return pow(clamp(1.0 - edge * 2.15, 0.0, 1.0), 3.1);
        }

        void main() {
          // Dual-scale seamless pebble sampling eliminates any repeating tile feel
          vec2 uv1 = vWorldPos.xz * 0.16;
          vec2 uv2 = (vWorldPos.xz * 0.075) * mat2(0.8, -0.6, 0.6, 0.8) + vec2(3.1, 1.7);
          vec3 col1 = texture2D(uAlbedo, uv1).rgb;
          vec3 col2 = texture2D(uAlbedo, uv2).rgb;
          vec3 baseStone = mix(col1, col2, 0.34);

          // Pebble normal relief from bump map
          float bC = texture2D(uBump, uv1).r;
          float bX = texture2D(uBump, uv1 + vec2(0.004, 0.0)).r;
          float bZ = texture2D(uBump, uv1 + vec2(0.0, 0.004)).r;
          vec3 stoneN = normalize(vec3((bC - bX) * 2.6, 1.0, (bC - bZ) * 2.6));

          // Sample live interactive water surface above this floor point (offset slightly toward sun!)
          vec3 sun = normalize(uSunDir);
          float depth = max(0.25, -vWorldPos.y);
          vec2 sunOffset = (sun.xz / max(0.45, sun.y)) * depth * 0.42;
          vec2 sampleWorldXZ = vWorldPos.xz + sunOffset;
          vec2 waterUv = clamp(sampleWorldXZ / (uPondHalfSize * 2.0) + 0.5, 0.003, 0.997);
          vec4 waterData = texture2D(uWaterMap, waterUv);
          vec2 slope = waterData.gb / (1.0 + length(waterData.gb) * 0.5);

          // Refract caustic coordinates dynamically using live wave slopes!
          vec2 cPos = sampleWorldXZ * 0.48 + slope * 1.15;
          // Subtle swirling distortion near whirlpool
          if (uWhirlpool.z > 0.01) {
            vec2 dw = sampleWorldXZ - uWhirlpool.xy;
            float rw = length(dw);
            float swirl = exp(-rw * rw / (uWhirlpool.w * uWhirlpool.w * 0.72)) * uWhirlpool.z;
            float ang = swirl * 1.7;
            float cs = cos(ang);
            float sn = sin(ang);
            cPos += mat2(cs, -sn, sn, cs) * dw * 0.24 * swirl;
          }

          // Dual-layer liquid sunlight Voronoi caustics
          float c1 = voronoiCaustic(cPos + vec2(uTime * 0.11, -uTime * 0.08), uTime * 0.9);
          float c2 = voronoiCaustic(cPos * 1.42 - vec2(uTime * 0.13, uTime * 0.10), uTime * 1.15 + 2.4);
          float waveFocus = clamp(length(slope) * 1.15, 0.0, 0.75);
          float causticIntensity = (c1 * 0.62 + c2 * 0.44) * (1.0 + waveFocus * 0.65);
          causticIntensity *= 1.0 - uRainIntensity * 0.65;

          // Warm dappled sunlight shafts filtering through foliage onto the pond bed
          float sunShaft1 = 0.5 + 0.5 * sin(vWorldPos.x * 0.24 + vWorldPos.z * 0.16 + uTime * 0.14);
          float sunShaft2 = 0.5 + 0.5 * cos(vWorldPos.x * 0.15 - vWorldPos.z * 0.28 - uTime * 0.11);
          float dapple = 0.84 + 0.30 * (sunShaft1 * 0.6 + sunShaft2 * 0.4);
          float ndl = max(dot(stoneN, sun), 0.42);

          vec3 sunLight = mix(vec3(1.22, 1.18, 1.04), vec3(0.84, 0.95, 0.98), uRainIntensity * 0.62);
          vec3 litStone = baseStone * (0.86 + 0.92 * ndl * dapple) * sunLight;

          // Luminous sunlit turquoise-gold caustics shimmering brightly across the pebbles
          vec3 causticColor = vec3(0.56, 0.98, 0.90) * 0.86 + vec3(0.36, 0.32, 0.10) * c1;
          litStone += causticColor * causticIntensity * (0.52 + 0.42 * ndl) * dapple;

          // Bright crystal-clear turquoise-green Beer-Lambert underwater depth tinting
          vec3 absorption = exp(-depth * vec3(0.175, 0.056, 0.054));
          vec3 turquoiseScatter = mix(vec3(0.135, 0.55, 0.56), vec3(0.088, 0.36, 0.40), uRainIntensity * 0.5);
          float scatterAmt = 1.0 - exp(-depth * 0.185);

          vec3 color = litStone * absorption;
          color = mix(color, turquoiseScatter, clamp(scatterAmt * 0.48, 0.0, 0.52));

          // Soft natural basin vignette near extreme edges (kept airy and luminous)
          vec2 normEdge = (vPondUv - 0.5) * 2.0;
          float edgeVig = smoothstep(0.78, 1.36, length(normEdge * vec2(0.92, 0.96)));
          color *= 1.0 - edgeVig * 0.18;

          gl_FragColor = vec4(color, 1.0);
        }
      `}),this.floorMesh=new Me(h,this.floorMaterial),this.floorMesh.frustumCulled=!1;const u=new da(1,3),d=u.attributes.position;for(let M=0;M<d.count;M++){const S=d.getX(M),v=d.getY(M),C=d.getZ(M),w=1+.09*Math.sin(S*2.4+C*1.9)*Math.cos(v*2.1)+.04*Math.cos(S*4.5-C*3.8),T=v>0?v*.34:v*.18;d.setXYZ(M,S*w,T*w,C*.84*w)}u.computeVertexNormals();const l=new pe({uniforms:{uAlbedo:{value:this.floorAlbedo},uTime:this.floorMaterial.uniforms.uTime,uSunDir:this.floorMaterial.uniforms.uSunDir,uRainIntensity:this.floorMaterial.uniforms.uRainIntensity},vertexShader:`
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vColorTint;

        void main() {
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          float h = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
          vColorTint = mix(vec3(0.38, 0.46, 0.45), vec3(0.56, 0.61, 0.54), h);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform sampler2D uAlbedo;
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uRainIntensity;

        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vColorTint;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunDir);
          float ndl = max(dot(N, L), 0.30);

          // Procedural mineral river-stone grain sampled smoothly in world space
          vec3 grain = texture2D(uAlbedo, vWorldPos.xz * 0.32).rgb;
          float mottle = 0.5 + 0.5 * sin(vWorldPos.x * 3.8 + sin(vWorldPos.z * 3.2)) * cos(vWorldPos.z * 2.9);
          float moss = smoothstep(0.62, 0.94, N.y) * smoothstep(0.35, 0.85, mottle);

          vec3 base = mix(vColorTint * 0.72 + grain * 0.52, vec3(0.32, 0.50, 0.40), moss * 0.45);

          // Gentle caustic light ribbons rippling across smooth submerged stones
          vec2 cp = vWorldPos.xz * 1.45;
          float c = sin(cp.x + sin(cp.y + uTime * 0.95) * 0.85) * cos(cp.y - cos(cp.x - uTime * 0.8) * 0.85);
          float caust = pow(clamp(1.0 - abs(c), 0.0, 1.0), 4.2) * max(0.0, N.y) * (1.0 - uRainIntensity * 0.65);

          vec3 sunLight = mix(vec3(1.18, 1.15, 1.02), vec3(0.84, 0.94, 0.98), uRainIntensity * 0.62);
          vec3 col = base * (0.72 + 0.86 * ndl) * sunLight + vec3(0.58, 0.98, 0.90) * caust * 0.32;

          float depth = max(0.35, -vWorldPos.y);
          vec3 absorption = exp(-depth * vec3(0.175, 0.056, 0.054));
          vec3 scatter = mix(vec3(0.135, 0.55, 0.56), vec3(0.088, 0.36, 0.40), uRainIntensity * 0.5);
          col = mix(col * absorption, scatter, clamp((1.0 - exp(-depth * 0.185)) * 0.48, 0.0, 0.52));

          gl_FragColor = vec4(col, 1.0);
        }
      `});this.stonesMesh=new wr(u,l,18),this.stonesMesh.frustumCulled=!1,this.layoutSubmergedStones(),this.motePositions=new Float32Array(this.motesCount*3),this.moteSeeds=new Float32Array(this.motesCount*3);for(let M=0;M<this.motesCount;M++)this.motePositions[M*3]=(Math.random()*2-1)*n*1.1,this.motePositions[M*3+1]=-(.35+Math.random()*(Math.abs(s)-.65)),this.motePositions[M*3+2]=(Math.random()*2-1)*r*1.1,this.moteSeeds[M*3]=Math.random()*Math.PI*2,this.moteSeeds[M*3+1]=.6+Math.random()*1.4,this.moteSeeds[M*3+2]=.25+Math.random()*.75;const p=new De;p.setAttribute("position",new Pe(this.motePositions,3)),p.setAttribute("aSeed",new Pe(this.moteSeeds,3));const g=new pe({transparent:!0,depthWrite:!1,blending:Mr,uniforms:{uTime:this.floorMaterial.uniforms.uTime,uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},vertexShader:`
        attribute vec3 aSeed;
        uniform float uTime;
        uniform float uPixelRatio;

        varying float vAlpha;

        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float depthFade = smoothstep(-3.4, -0.3, position.y);
          float twinkle = 0.55 + 0.45 * sin(uTime * aSeed.y + aSeed.x);
          vAlpha = (0.14 + 0.22 * depthFade) * twinkle * aSeed.z;
          gl_PointSize = (18.0 + 18.0 * depthFade) * aSeed.z * uPixelRatio / max(4.0, -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,fragmentShader:`
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = dot(c, c) * 4.0;
          if (r > 1.0) discard;
          float soft = pow(1.0 - r, 2.2);
          gl_FragColor = vec4(0.76, 0.98, 0.92, soft * vAlpha);
        }
      `});this.motesPoints=new rh(p,g),this.motesPoints.frustumCulled=!1;const _=new Dr(1,10,8),m=new pe({transparent:!0,depthWrite:!1,uniforms:{uSunDir:this.floorMaterial.uniforms.uSunDir},vertexShader:`
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform vec3 uSunDir;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.1);
          float spec = pow(max(dot(reflect(-L, N), V), 0.0), 40.0);
          vec3 col = mix(vec3(0.62, 0.96, 0.95), vec3(1.0), spec + rim * 0.45);
          float alpha = clamp(rim * 0.65 + spec * 0.95 + 0.12, 0.0, 0.85);
          gl_FragColor = vec4(col, alpha);
        }
      `});this.bubblesMesh=new wr(_,m,this.maxBubbles),this.bubblesMesh.count=0,this.bubblesMesh.frustumCulled=!1;for(let M=0;M<this.maxBubbles;M++)this.bubbles.push({active:!1,x:0,y:-10,z:0,vy:1,wobblePhase:0,size:.05,life:0});const f=new cn(1,1,140,100);f.rotateX(-Math.PI/2),this.waterMaterial=new pe({transparent:!1,depthWrite:!0,uniforms:{uUnderwaterTex:{value:e},uWaterMap:{value:t.texture},uPondHalfSize:{value:new Ht(n,r)},uTime:{value:0},uSunDir:{value:a.clone().normalize()},uRainIntensity:{value:0},uWhirlpool:{value:new re(0,0,0,t.whirlpool.radius)}},vertexShader:`
        uniform sampler2D uWaterMap;
        uniform vec2 uPondHalfSize;

        varying vec3 vWorldPos;
        varying vec2 vWaterUv;
        varying vec4 vClipPos;
        varying float vSurfaceHeight;

        void main() {
          vec2 worldXZ = position.xz * uPondHalfSize * 2.04;
          vec2 waterUv = clamp(worldXZ / (uPondHalfSize * 2.0) + 0.5, 0.002, 0.998);
          float h = texture2D(uWaterMap, waterUv).r;

          vec3 worldPos = vec3(worldXZ.x, h, worldXZ.y);
          vWorldPos = worldPos;
          vWaterUv = waterUv;
          vSurfaceHeight = h;

          vec4 clipPos = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
          vClipPos = clipPos;
          gl_Position = clipPos;
        }
      `,fragmentShader:`
        uniform sampler2D uUnderwaterTex;
        uniform sampler2D uWaterMap;
        uniform vec2 uPondHalfSize;
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uRainIntensity;
        uniform vec4 uWhirlpool;

        varying vec3 vWorldPos;
        varying vec2 vWaterUv;
        varying vec4 vClipPos;
        varying float vSurfaceHeight;

        // Subtle ambient sunlit breeze capillary micro-ripples
        vec2 ambientMicroSlope(vec2 p, float t) {
          float w1 = sin(p.x * 1.45 + p.y * 0.9 + t * 1.15);
          float w2 = cos(p.x * 0.85 - p.y * 1.65 + t * 0.92);
          float w3 = sin((p.x - p.y) * 2.3 - t * 1.55) * 0.45;
          float dx = cos(p.x * 1.45 + p.y * 0.9 + t * 1.15) * 0.018
                   - sin(p.x * 0.85 - p.y * 1.65 + t * 0.92) * 0.014
                   + cos((p.x - p.y) * 2.3 - t * 1.55) * 0.012;
          float dz = cos(p.x * 1.45 + p.y * 0.9 + t * 1.15) * 0.012
                   + sin(p.x * 0.85 - p.y * 1.65 + t * 0.92) * 0.018
                   - cos((p.x - p.y) * 2.3 - t * 1.55) * 0.012;
          return vec2(dx, dz) * (1.0 + 0.08 * (w1 + w2 + w3));
        }

        // Procedural sunlit courtyard sky + leafy canopy hint for realistic Fresnel reflection
        vec3 sampleSkyCanopy(vec3 R, vec3 sunDir, float rain) {
          float up = clamp(R.y, 0.0, 1.0);
          vec3 zenithClear = vec3(0.58, 0.88, 0.91);
          vec3 horizonClear = vec3(0.86, 0.98, 0.96);
          vec3 skyClear = mix(horizonClear, zenithClear, pow(up, 0.65));

          vec3 skyRain = mix(vec3(0.46, 0.59, 0.63), vec3(0.32, 0.44, 0.49), pow(up, 0.7));
          vec3 sky = mix(skyClear, skyRain, rain * 0.72);

          // Soft sunlit cloud / courtyard canopy dappling
          vec2 domeUv = R.xz / max(0.25, R.y + 0.35);
          float foliage = sin(domeUv.x * 2.4 + uTime * 0.08) * cos(domeUv.y * 2.1 - uTime * 0.06);
          sky = mix(sky, sky * vec3(0.84, 0.95, 0.88), smoothstep(0.2, 0.9, foliage) * 0.18 * (1.0 - rain * 0.5));

          // Soft sun halo glow (refined, never blows out the pond)
          float sunAlign = max(dot(R, sunDir), 0.0);
          sky += vec3(1.0, 0.97, 0.86) * pow(sunAlign, 28.0) * 0.14 * (1.0 - rain * 0.75);
          return sky;
        }

        void main() {
          vec4 sim = texture2D(uWaterMap, vWaterUv);
          // Soft hyperbolic slope compression prevents harsh white clipping when many splashes overlap
          vec2 simSlope = sim.gb / (1.0 + length(sim.gb) * 0.56);
          float foam = sim.a;

          vec2 micro = ambientMicroSlope(vWorldPos.xz, uTime) * (1.0 + uRainIntensity * 0.6);
          vec2 totalSlope = simSlope * 1.18 + micro;

          vec3 N = normalize(vec3(-totalSlope.x, 1.0, -totalSlope.y));
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          vec3 R = reflect(-V, N);

          // Screen UV from clip space
          vec2 screenUv = (vClipPos.xy / vClipPos.w) * 0.5 + 0.5;

          // Physical refraction offset with gentle chromatic dispersion on ripples!
          vec2 refractOffset = N.xz * 0.056;
          vec2 uvR = clamp(screenUv + refractOffset * 1.055, 0.002, 0.998);
          vec2 uvG = clamp(screenUv + refractOffset * 1.000, 0.002, 0.998);
          vec2 uvB = clamp(screenUv + refractOffset * 0.945, 0.002, 0.998);

          vec3 refracted = vec3(
            texture2D(uUnderwaterTex, uvR).r,
            texture2D(uUnderwaterTex, uvG).g,
            texture2D(uUnderwaterTex, uvB).b
          );

          // Clear turquoise-green water sheen & subtle depression darkening inside plunge craters / vortex funnel
          float depression = max(0.0, -vSurfaceHeight);
          refracted *= 1.0 - clamp(depression * 0.36, 0.0, 0.20);
          refracted = mix(refracted, refracted * vec3(0.92, 1.05, 1.03), 0.24);

          // Schlick Fresnel reflection (crystal-clear center, delicate sky-tinted ripple slopes)
          float cosTheta = max(dot(N, V), 0.0);
          float fresnel = 0.028 + 0.42 * pow(1.0 - cosTheta, 4.2);
          float slopeGleam = clamp(length(simSlope) * 0.28, 0.0, 0.24);
          float reflMix = clamp(fresnel + slopeGleam * 0.48, 0.025, 0.44);

          vec3 skyRefl = sampleSkyCanopy(R, L, uRainIntensity);
          vec3 color = mix(refracted, skyRefl, reflMix);

          // Sparkling sunlit diamond glints along tilted ripple crests (controlled, silky, never blown-out)
          vec3 H = normalize(L + V);
          float specBroad = pow(max(dot(N, H), 0.0), 42.0) * 0.085;
          float specSharp = pow(max(dot(N, H), 0.0), 190.0) * 0.58;
          // Delicate turquoise-white crest rim highlight makes ripples read crisply anywhere on the pond
          float rippleRim = pow(clamp(length(simSlope) * 0.82, 0.0, 1.0), 1.75) * 0.13;
          vec3 sunTint = mix(vec3(1.06, 1.02, 0.90), vec3(0.76, 0.89, 0.94), uRainIntensity * 0.65);

          vec3 specTotal = sunTint * (specBroad + specSharp) * (1.0 - uRainIntensity * 0.45);
          // Soft knee clamp on highlights so ripples gleam like liquid glass instead of harsh white rings
          color += specTotal / (vec3(1.0) + specTotal * 0.65);
          color += vec3(0.70, 0.96, 0.94) * rippleRim;

          // Delicate aerated white-aqua foam on active splashes & whirlpool ridges
          if (foam > 0.01) {
            float lace =
              0.62 +
              0.38 * sin(vWorldPos.x * 9.0 + uTime * 3.0) * cos(vWorldPos.z * 9.0 - uTime * 2.5);
            float foamMask = smoothstep(0.10, 0.88, foam * (0.72 + 0.42 * lace));
            vec3 foamCol = mix(vec3(0.80, 0.97, 0.96), vec3(0.96, 1.0, 0.99), foamMask);
            color = mix(color, foamCol, clamp(foamMask * 0.52, 0.0, 0.56));
          }

          gl_FragColor = vec4(color, 1.0);
        }
      `}),this.waterMesh=new Me(f,this.waterMaterial),this.waterMesh.frustumCulled=!1}layoutSubmergedStones(){const t=this.stonesMesh.count;let e=7331;const n=()=>(e=e*16807%2147483647,(e-1)/2147483646);for(let r=0;r<t;r++){const s=r/t*Math.PI*2+(n()-.5)*.28,a=r<14?.84+n()*.24:.62+n()*.22,o=Math.cos(s)*this.halfWidth*a,c=Math.sin(s)*this.halfDepth*a,h=r<14?.52+n()*.68:.32+n()*.36;this.dummy.position.set(o,this.floorY+.04+(r<14?.14:0),c),this.dummy.rotation.set((n()-.5)*.14,n()*Math.PI*2,(n()-.5)*.14),this.dummy.scale.set(h*(.95+n()*.42),h*(.72+n()*.3),h*(.85+n()*.4)),this.dummy.updateMatrix(),this.stonesMesh.setMatrixAt(r,this.dummy.matrix)}this.stonesMesh.instanceMatrix.needsUpdate=!0}resize(t,e,n,r){this.halfWidth=t,this.halfDepth=e,this.floorMaterial.uniforms.uPondHalfSize.value.set(t,e),this.waterMaterial.uniforms.uPondHalfSize.value.set(t,e),this.floorMaterial.uniforms.uWaterMap.value=n.texture,this.waterMaterial.uniforms.uWaterMap.value=n.texture,this.waterMaterial.uniforms.uUnderwaterTex.value=r,this.layoutSubmergedStones()}spawnBubble(t,e,n){for(const r of this.bubbles)if(!r.active){r.active=!0,r.x=t,r.y=e,r.z=n,r.vy=.75+Math.random()*.7,r.wobblePhase=Math.random()*Math.PI*2,r.size=.025+Math.random()*.045,r.life=0;return}}update(t,e,n,r){this.floorMaterial.uniforms.uTime.value=e,this.waterMaterial.uniforms.uTime.value=e,this.floorMaterial.uniforms.uRainIntensity.value=r,this.waterMaterial.uniforms.uRainIntensity.value=r;const s=n.whirlpool;this.floorMaterial.uniforms.uWhirlpool.value.set(s.x,s.z,s.strength,s.radius),this.waterMaterial.uniforms.uWhirlpool.value.set(s.x,s.z,s.strength,s.radius);const a=this.motesPoints.geometry.attributes.position,o=a.array,c=this.halfWidth*1.12,h=this.halfDepth*1.12;for(let d=0;d<this.motesCount;d++){const l=d*3,p=this.moteSeeds[l];let g=o[l],_=o[l+1],m=o[l+2];n.sampleCurrent(g,m,this.currentVec),g+=(Math.sin(e*.25+p)*.09+this.currentVec.x*.65)*t,m+=(Math.cos(e*.22+p*1.3)*.09+this.currentVec.y*.65)*t,_+=Math.sin(e*.35+p*2.1)*.04*t,g>c?g=-c:g<-c&&(g=c),m>h?m=-h:m<-h&&(m=h),o[l]=g,o[l+1]=qt.clamp(_,this.floorY+.35,-.3),o[l+2]=m}a.needsUpdate=!0;let u=0;for(const d of this.bubbles){if(!d.active)continue;d.life+=t,n.sampleCurrent(d.x,d.z,this.currentVec),d.x+=(Math.sin(d.life*7+d.wobblePhase)*.22+this.currentVec.x*.5)*t,d.z+=(Math.cos(d.life*6.2+d.wobblePhase)*.22+this.currentVec.y*.5)*t,d.y+=d.vy*t;const l=n.sampleHeight(d.x,d.z);if(d.y>=l-.04||d.life>3.2){d.active=!1,n.disturb(d.x,d.z,.18,.015,.03);continue}this.dummy.position.set(d.x,d.y,d.z),this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(d.size),this.dummy.updateMatrix(),this.bubblesMesh.setMatrixAt(u,this.dummy.matrix),u++}this.bubblesMesh.count=u,u>0&&(this.bubblesMesh.instanceMatrix.needsUpdate=!0)}dispose(){this.floorMesh.geometry.dispose(),this.floorMaterial.dispose(),this.waterMesh.geometry.dispose(),this.waterMaterial.dispose(),this.stonesMesh.geometry.dispose(),this.stonesMesh.material.dispose(),this.motesPoints.geometry.dispose(),this.motesPoints.material.dispose(),this.bubblesMesh.geometry.dispose(),this.bubblesMesh.material.dispose(),this.floorAlbedo.dispose(),this.floorBump.dispose()}}class nm{constructor(t){G(this,"group",new xn);G(this,"maxDroplets",260);G(this,"droplets",[]);G(this,"dropletMesh");G(this,"maxCrowns",16);G(this,"crowns",[]);G(this,"crownMeshes",[]);G(this,"rainCount",220);G(this,"rainStreaks",[]);G(this,"rainPositions");G(this,"rainLines");G(this,"rainMaterial");G(this,"rainActive",!1);G(this,"rainIntensity",0);G(this,"rainImpactAccum",0);G(this,"whirlpoolOverlay");G(this,"whirlpoolMat");G(this,"whirlpoolHover",0);G(this,"whirlpoolDragging",!1);G(this,"dropTargetMesh");G(this,"dropTargetMat");G(this,"dropTargetVisible",!1);G(this,"dummy",new me);G(this,"callbacks");this.callbacks=t;const e=new Dr(1,8,6),n=new ha({color:15137785,transparent:!0,opacity:.9,depthWrite:!1});this.dropletMesh=new wr(e,n,this.maxDroplets),this.dropletMesh.count=0,this.dropletMesh.frustumCulled=!1,this.group.add(this.dropletMesh);for(let c=0;c<this.maxDroplets;c++)this.droplets.push({active:!1,x:0,y:-10,z:0,vx:0,vy:0,vz:0,size:.05,life:0,maxLife:1,secondaryRipple:!1});const r=new cn(2,2);r.rotateX(-Math.PI/2);for(let c=0;c<this.maxCrowns;c++){const h=new pe({transparent:!0,depthWrite:!1,blending:Mr,uniforms:{uProgress:{value:1},uSeed:{value:c*1.73}},vertexShader:`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,fragmentShader:`
          uniform float uProgress;
          uniform float uSeed;
          varying vec2 vUv;

          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float ang = atan(p.y, p.x);

            // Organic crown petals radiating outward
            float petals = 0.5 + 0.5 * sin(ang * 9.0 + uSeed) * cos(ang * 5.0 - uSeed * 1.7);
            float ringR = 0.22 + uProgress * 0.68;
            float width = mix(0.24, 0.09, uProgress);
            float ring = exp(-pow((r - ringR) / width, 2.0));
            float spray = ring * (0.55 + 0.55 * petals);

            // Secondary inner mist ring
            float innerRing = exp(-pow((r - ringR * 0.52) / 0.11, 2.0)) * (1.0 - uProgress);
            float alpha = (spray + innerRing * 0.55) * pow(1.0 - uProgress, 1.35) * 0.75;

            if (alpha < 0.005) discard;
            gl_FragColor = vec4(0.84, 0.99, 0.97, alpha);
          }
        `}),u=new Me(r,h);u.visible=!1,u.renderOrder=10,this.group.add(u),this.crownMeshes.push(u),this.crowns.push({active:!1,x:0,z:0,age:0,duration:.45,maxRadius:1.4})}this.rainPositions=new Float32Array(this.rainCount*6);for(let c=0;c<this.rainCount;c++)this.rainStreaks.push({x:(Math.random()*2-1)*14,y:Math.random()*14,z:(Math.random()*2-1)*10,speed:17+Math.random()*7,len:.65+Math.random()*.55});const s=new De;s.setAttribute("position",new Pe(this.rainPositions,3)),this.rainMaterial=new nl({color:14284790,transparent:!0,opacity:0,depthWrite:!1}),this.rainLines=new nh(s,this.rainMaterial),this.rainLines.visible=!1,this.rainLines.frustumCulled=!1,this.rainLines.renderOrder=12,this.group.add(this.rainLines);const a=new cn(7.2,7.2);a.rotateX(-Math.PI/2),this.whirlpoolMat=new pe({transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uStrength:{value:0},uHover:{value:0},uDragging:{value:0},uSpin:{value:1}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uStrength;
        uniform float uHover;
        uniform float uDragging;
        uniform float uSpin;
        varying vec2 vUv;

        void main() {
          if (uStrength < 0.005) discard;
          vec2 p = (vUv - 0.5) * 2.0; // -1..+1
          float r = length(p);
          if (r > 1.0) discard;

          float ang = atan(p.y, p.x);

          // Delicate animated logarithmic-like spiral current filaments
          float spiral1 = sin(ang * 3.0 * uSpin + log(max(0.05, r)) * 6.5 - uTime * 3.4);
          float spiral2 = sin(ang * 5.0 * uSpin + r * 11.0 - uTime * 4.2 + 1.4);
          float streak1 = pow(max(0.0, spiral1), 6.0);
          float streak2 = pow(max(0.0, spiral2), 7.0);

          float radialEnv = smoothstep(0.06, 0.24, r) * smoothstep(0.98, 0.34, r);
          float filaments = (streak1 * 0.42 + streak2 * 0.24) * radialEnv;

          // Subtle concentric interactive grab ring right around the vortex core
          float ringR = mix(0.155, 0.175, max(uHover, uDragging));
          float grabRing = exp(-pow((r - ringR) / 0.011, 2.0));
          float dash = 0.55 + 0.45 * sin(ang * 4.0 - uTime * 1.4);
          float handleVis = grabRing * (0.28 + 0.48 * uHover + 0.65 * uDragging) * (0.7 + 0.3 * dash);

          // Tiny calm center eye dot when hovering/dragging
          float eyeDot = smoothstep(0.036, 0.015, r) * (0.18 + 0.45 * max(uHover, uDragging));

          float alpha = (filaments + handleVis + eyeDot) * uStrength;
          vec3 col = mix(vec3(0.74, 0.98, 0.96), vec3(1.0, 1.0, 1.0), clamp(handleVis + eyeDot, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
        }
      `}),this.whirlpoolOverlay=new Me(a,this.whirlpoolMat),this.whirlpoolOverlay.visible=!1,this.whirlpoolOverlay.renderOrder=8,this.group.add(this.whirlpoolOverlay);const o=new cn(2.4,2.4);o.rotateX(-Math.PI/2),this.dropTargetMat=new pe({transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uColor:{value:new Pt("#80f2dc")},uOpacity:{value:0}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;

        void main() {
          if (uOpacity < 0.005) discard;
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float pulse = fract(uTime * 0.95);
          float outerR = 0.28 + pulse * 0.62;
          float outerRing = exp(-pow((r - outerR) / 0.045, 2.0)) * (1.0 - pulse);
          float mainRing = exp(-pow((r - 0.36) / 0.028, 2.0));
          float innerGlow = exp(-r * r * 14.0) * 0.32;

          float alpha = (outerRing * 0.65 + mainRing * 0.88 + innerGlow) * uOpacity;
          vec3 col = mix(uColor, vec3(1.0), mainRing * 0.5);
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
        }
      `}),this.dropTargetMesh=new Me(o,this.dropTargetMat),this.dropTargetMesh.position.y=.05,this.dropTargetMesh.visible=!1,this.dropTargetMesh.renderOrder=15,this.group.add(this.dropTargetMesh)}setRainActive(t){this.rainActive=t}isRainActive(){return this.rainActive}setWhirlpoolInteraction(t,e){this.whirlpoolDragging=e,this.whirlpoolMat.uniforms.uDragging.value=e?1:0,this.whirlpoolHover=t?1:0}setDropTarget(t,e=0,n=0,r="#80f2dc"){this.dropTargetVisible=t,t&&(this.dropTargetMesh.position.set(e,.05,n),this.dropTargetMat.uniforms.uColor.value.set(r),this.dropTargetMesh.visible=!0)}triggerSplash(t,e,n=1){for(let a=0;a<this.maxCrowns;a++)if(!this.crowns[a].active){this.crowns[a].active=!0,this.crowns[a].x=t,this.crowns[a].z=e,this.crowns[a].age=0,this.crowns[a].duration=.42+n*.14,this.crowns[a].maxRadius=1.15+n*.72,this.crownMeshes[a].visible=!0;break}const r=Math.round(24+n*16);let s=0;for(let a=0;a<this.maxDroplets&&s<r;a++){const o=this.droplets[a];if(o.active)continue;const c=s/r*Math.PI*2+(Math.random()-.5)*.45,h=(.75+Math.random()*1.95)*Math.sqrt(n);o.active=!0,o.x=t+Math.cos(c)*(.08+Math.random()*.18),o.y=.06,o.z=e+Math.sin(c)*(.08+Math.random()*.18),o.vx=Math.cos(c)*h,o.vy=(2.6+Math.random()*3.1)*Math.sqrt(n),o.vz=Math.sin(c)*h,o.size=(.028+Math.random()*.042)*Math.sqrt(n),o.life=0,o.maxLife=.65+Math.random()*.45,o.secondaryRipple=s%3===0,s++}}triggerRainMicroSplash(t,e){let n=0;for(let r=0;r<this.maxDroplets&&n<2;r++){const s=this.droplets[r];if(s.active)continue;const a=Math.random()*Math.PI*2;s.active=!0,s.x=t,s.y=.02,s.z=e,s.vx=Math.cos(a)*(.28+Math.random()*.45),s.vy=1.15+Math.random()*.85,s.vz=Math.sin(a)*(.28+Math.random()*.45),s.size=.018+Math.random()*.014,s.life=0,s.maxLife=.25,s.secondaryRipple=!1,n++}}update(t,e,n,r){let s=0;for(const d of this.droplets){if(!d.active)continue;if(d.life+=t,d.vy-=14.8*t,d.x+=d.vx*t,d.y+=d.vy*t,d.z+=d.vz*t,d.y<=0&&d.vy<0){d.secondaryRipple&&r.disturb(d.x,d.z,.22,-.042,.05),d.active=!1;continue}if(d.life>d.maxLife){d.active=!1;continue}const l=1+Math.min(1.4,Math.abs(d.vy)*.16);this.dummy.position.set(d.x,d.y,d.z),this.dummy.rotation.set(0,0,0),this.dummy.scale.set(d.size,d.size*l,d.size),this.dummy.updateMatrix(),this.dropletMesh.setMatrixAt(s,this.dummy.matrix),s++}this.dropletMesh.count=s,s>0&&(this.dropletMesh.instanceMatrix.needsUpdate=!0);for(let d=0;d<this.maxCrowns;d++){const l=this.crowns[d];if(!l.active)continue;l.age+=t;const p=l.age/l.duration;if(p>=1){l.active=!1,this.crownMeshes[d].visible=!1;continue}const g=this.crownMeshes[d],_=g.material;_.uniforms.uProgress.value=p;const m=l.maxRadius*(.45+.55*Math.sqrt(p));g.position.set(l.x,.04+Math.sin(p*Math.PI)*.06,l.z),g.scale.set(m,1,m)}const a=this.rainActive?1:0;if(this.rainIntensity+=(a-this.rainIntensity)*Math.min(1,t*2.4),!this.rainActive&&this.rainIntensity<.004&&(this.rainIntensity=0),this.rainIntensity>.005){this.rainLines.visible=!0,this.rainMaterial.opacity=this.rainIntensity*.58;const d=1.6,l=.7,p=this.rainLines.geometry.attributes.position,g=p.array,_=n.halfWidth*1.15,m=n.halfDepth*1.15;for(let S=0;S<this.rainCount;S++){const v=this.rainStreaks[S];v.x+=d*t,v.z+=l*t,v.y-=v.speed*t,v.y<-.2&&(v.y=10+Math.random()*6,v.x=(Math.random()*2-1)*_,v.z=(Math.random()*2-1)*m);const C=S*6;g[C]=v.x,g[C+1]=v.y,g[C+2]=v.z,g[C+3]=v.x-d*.032*v.len,g[C+4]=v.y+v.len,g[C+5]=v.z-l*.032*v.len}p.needsUpdate=!0;const f=34*this.rainIntensity;this.rainImpactAccum+=t*f;let M=!1;for(;this.rainImpactAccum>=1;){this.rainImpactAccum-=1;const S=(Math.random()*2-1)*n.halfWidth*.96,v=(Math.random()*2-1)*n.halfDepth*.96,C=.055+Math.random()*.065;r.disturb(S,v,.24,-C,.08),Math.random()<.35&&this.triggerRainMicroSplash(S,v),!M&&Math.random()<.16&&(this.callbacks.onRainDrop?.(),M=!0)}}else this.rainLines.visible=!1;const o=r.whirlpool;if(o.strength>.005){this.whirlpoolOverlay.visible=!0;const d=r.sampleHeight(o.x,o.z);this.whirlpoolOverlay.position.set(o.x,d+.06,o.z);const l=o.radius/3.1;this.whirlpoolOverlay.scale.set(l,1,l),this.whirlpoolMat.uniforms.uTime.value=e,this.whirlpoolMat.uniforms.uStrength.value=o.strength,this.whirlpoolMat.uniforms.uSpin.value=o.spinSign;const p=this.whirlpoolMat.uniforms.uHover.value;this.whirlpoolMat.uniforms.uHover.value=p+(this.whirlpoolHover-p)*Math.min(1,t*10),this.whirlpoolMat.uniforms.uDragging.value=this.whirlpoolDragging?1:0}else this.whirlpoolOverlay.visible=!1;this.dropTargetMat.uniforms.uTime.value=e;const c=this.dropTargetMat.uniforms.uOpacity.value,h=this.dropTargetVisible?1:0,u=c+(h-c)*Math.min(1,t*14);this.dropTargetMat.uniforms.uOpacity.value=u,u<.01&&!this.dropTargetVisible&&(this.dropTargetMesh.visible=!1)}dispose(){this.dropletMesh.geometry.dispose(),this.dropletMesh.material.dispose();for(const t of this.crownMeshes)t.material.dispose();this.crownMeshes[0]&&this.crownMeshes[0].geometry.dispose(),this.rainLines.geometry.dispose(),this.rainMaterial.dispose(),this.whirlpoolOverlay.geometry.dispose(),this.whirlpoolMat.dispose(),this.dropTargetMesh.geometry.dispose(),this.dropTargetMat.dispose()}}class im{constructor(t,e={}){G(this,"canvas");G(this,"renderer");G(this,"camera");G(this,"underwaterScene",new Xa);G(this,"surfaceScene",new Xa);G(this,"underwaterRT");G(this,"waterSim");G(this,"environment");G(this,"koiSystem");G(this,"weather");G(this,"callbacks");G(this,"sunDir",new O(.72,.58,-.44).normalize());G(this,"bounds",{halfWidth:11,halfDepth:6.5,floorY:-3.4,waterY:0});G(this,"raycaster",new ch);G(this,"waterPlane",new vn(new O(0,1,0),0));G(this,"ndc",new Ht);G(this,"hitPoint",new O);G(this,"activePointerId",null);G(this,"isDraggingWhirlpool",!1);G(this,"lastWaterPos",null);G(this,"lastPointerTime",0);G(this,"rippleSoundCooldown",0);G(this,"rafId",0);G(this,"lastFrameTime",0);G(this,"elapsed",0);G(this,"disposed",!1);G(this,"handleResize",()=>{const t=window.innerWidth,e=window.innerHeight;this.updateCameraAndBounds(t,e),this.underwaterRT.dispose(),this.underwaterRT=this.createUnderwaterRT(t,e),this.waterSim.resize(this.bounds.halfWidth*1.08,this.bounds.halfDepth*1.08),this.environment.resize(this.bounds.halfWidth*1.08,this.bounds.halfDepth*1.08,this.waterSim,this.underwaterRT.texture),this.koiSystem.syncWaterResources(this.waterSim),this.waterSim.moveWhirlpool(this.waterSim.whirlpool.x,this.waterSim.whirlpool.z)});G(this,"handlePointerDown",t=>{if(t.button!==0&&t.pointerType==="mouse")return;const e=this.clientToWaterPoint(t.clientX,t.clientY);if(e){if(this.activePointerId=t.pointerId,this.canvas.setPointerCapture(t.pointerId),this.lastPointerTime=performance.now(),this.isOverWhirlpoolHandle(e)){this.isDraggingWhirlpool=!0,this.weather.setWhirlpoolInteraction(!0,!0),this.canvas.style.cursor="grabbing",this.waterSim.moveWhirlpool(e.x,e.z),this.lastWaterPos=e;return}this.isDraggingWhirlpool=!1,this.lastWaterPos=e,this.waterSim.disturb(e.x,e.z,.44,-.26,.14),this.koiSystem.notifySurfaceTouch(e.x,e.z,1.4),this.callbacks.onWaterRipple?.(.7,!0),this.rippleSoundCooldown=.16}});G(this,"handlePointerMove",t=>{const e=this.clientToWaterPoint(t.clientX,t.clientY);if(!e)return;if(this.activePointerId===null){const s=this.isOverWhirlpoolHandle(e);this.weather.setWhirlpoolInteraction(s,!1),this.canvas.style.cursor=s?"grab":"default";return}if(t.pointerId!==this.activePointerId)return;if(this.isDraggingWhirlpool){this.waterSim.moveWhirlpool(e.x,e.z),this.lastWaterPos=e;return}const n=performance.now(),r=Math.max(.004,(n-this.lastPointerTime)/1e3);if(this.lastPointerTime=n,this.lastWaterPos){const s=Math.hypot(e.x-this.lastWaterPos.x,e.z-this.lastWaterPos.z);if(s>.025){const a=s/r,o=-qt.clamp(.11+a*.015,.11,.34),c=qt.clamp(.32+a*.012,.32,.56);this.waterSim.disturbSegment(this.lastWaterPos.x,this.lastWaterPos.z,e.x,e.z,c,o,qt.clamp(a*.018,.03,.22)),this.koiSystem.notifySurfaceTouch(e.x,e.z,a),this.rippleSoundCooldown<=0&&s>.16&&(this.callbacks.onWaterRipple?.(qt.clamp(a/14,.2,.9),!0),this.rippleSoundCooldown=.14+Math.random()*.08),this.lastWaterPos=e}}else this.lastWaterPos=e});G(this,"handlePointerUp",t=>{t.pointerId===this.activePointerId&&(this.activePointerId=null,this.lastWaterPos=null,this.isDraggingWhirlpool&&(this.isDraggingWhirlpool=!1,this.weather.setWhirlpoolInteraction(!1,!1),this.canvas.style.cursor="default"))});G(this,"loop",t=>{if(this.disposed)return;this.rafId=requestAnimationFrame(this.loop);const e=(t-this.lastFrameTime)/1e3;if(this.lastFrameTime=t,document.hidden)return;const n=Math.min(.05,Math.max(.001,e));this.elapsed+=n,this.rippleSoundCooldown>0&&(this.rippleSoundCooldown-=n),this.waterSim.update(n),this.weather.update(n,this.elapsed,this.bounds,this.waterSim),this.koiSystem.update(n,this.elapsed,this.bounds,this.waterSim,this.weather.rainIntensity),this.environment.update(n,this.elapsed,this.waterSim,this.weather.rainIntensity),this.renderer.setRenderTarget(this.underwaterRT),this.renderer.clear(),this.renderer.render(this.underwaterScene,this.camera),this.renderer.setRenderTarget(null),this.renderer.render(this.surfaceScene,this.camera)});this.canvas=t,this.callbacks=e,this.renderer=new Yp({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputColorSpace=we,this.renderer.toneMapping=Io,this.renderer.toneMappingExposure=1.24,this.camera=new He(38,1,.5,80),this.updateCameraAndBounds(window.innerWidth,window.innerHeight),this.underwaterRT=this.createUnderwaterRT(window.innerWidth,window.innerHeight),this.waterSim=new Zp(this.renderer,this.bounds.halfWidth*1.08,this.bounds.halfDepth*1.08),this.environment=new em(this.waterSim,this.underwaterRT.texture,this.bounds.halfWidth*1.08,this.bounds.halfDepth*1.08,this.bounds.floorY,this.sunDir),this.weather=new nm(this.callbacks),this.koiSystem=new tm(this.waterSim,this.bounds.floorY,this.sunDir,this.callbacks,(n,r,s)=>{this.waterSim.triggerPlungeSplash(n,r,s),this.weather.triggerSplash(n,r,s),this.callbacks.onSplash?.(s,n,r)},(n,r,s)=>{this.environment.spawnBubble(n,r,s)}),this.underwaterScene.background=new Pt("#145a63"),this.underwaterScene.add(this.environment.floorMesh),this.underwaterScene.add(this.environment.stonesMesh),this.underwaterScene.add(this.koiSystem.shadowGroup),this.underwaterScene.add(this.koiSystem.underwaterGroup),this.underwaterScene.add(this.environment.motesPoints),this.underwaterScene.add(this.environment.bubblesMesh),this.surfaceScene.add(this.environment.waterMesh),this.surfaceScene.add(this.koiSystem.aboveWaterGroup),this.surfaceScene.add(this.weather.group),this.seedInitialSchool(),this.bindEvents(),this.lastFrameTime=performance.now(),this.rafId=requestAnimationFrame(this.loop)}createUnderwaterRT(t,e){const n=Math.min(window.devicePixelRatio||1,2),r=Math.max(1,Math.floor(t*n)),s=Math.max(1,Math.floor(e*n));return new bn(r,s,{minFilter:Ae,magFilter:Ae,format:Ce,type:Ke,samples:4})}updateCameraAndBounds(t,e){const n=Math.max(1,t),r=Math.max(1,e),s=n/r;this.renderer.setSize(n,r,!1),this.camera.aspect=s;const o=17.6*(s<1?Math.min(1.44,Math.pow(1/s,.44)):1);this.camera.position.set(0,o,.36),this.camera.lookAt(0,-.45,0),this.camera.updateProjectionMatrix();const c=qt.degToRad(this.camera.fov),h=Math.tan(c*.5)*o,u=h*s;this.bounds.halfWidth=u,this.bounds.halfDepth=h}seedInitialSchool(){const t=["kohaku","kohaku","showa","golden-ogon","golden-ogon","platinum"];for(const e of t)this.koiSystem.spawnAmbientKoi(e,this.bounds)}spawnKoiAtRandom(t){const{x:e,z:n}=this.koiSystem.pickOpenDropSpot(this.bounds);this.koiSystem.dropKoi(t,e,n)}spawnKoiAtClientPoint(t,e,n,r){const s=this.clientToWaterPoint(e,n);if(!s)return!1;const a=qt.clamp(s.x,-this.bounds.halfWidth+.75,this.bounds.halfWidth-.75),o=qt.clamp(s.z,-this.bounds.halfDepth+.75,this.bounds.halfDepth-.75);return this.koiSystem.dropKoi(t,a,o,r)}updateDragTargetPreview(t,e=0,n=0,r="#80f2dc"){if(!t){this.weather.setDropTarget(!1);return}const s=this.clientToWaterPoint(e,n);if(s){const a=qt.clamp(s.x,-this.bounds.halfWidth+.6,this.bounds.halfWidth-.6),o=qt.clamp(s.z,-this.bounds.halfDepth+.6,this.bounds.halfDepth-.6);this.weather.setDropTarget(!0,a,o,r)}}toggleRain(){const t=!this.weather.isRainActive();return this.weather.setRainActive(t),t}setRain(t){this.weather.setRainActive(t)}toggleWhirlpool(){const t=!this.waterSim.whirlpool.active;if(t){const e=qt.clamp(this.waterSim.whirlpool.x,-this.bounds.halfWidth*.55,this.bounds.halfWidth*.55),n=qt.clamp(this.waterSim.whirlpool.z,-this.bounds.halfDepth*.45,this.bounds.halfDepth*.45);this.waterSim.whirlpool.x=e,this.waterSim.whirlpool.z=n}return this.waterSim.setWhirlpoolActive(t),t}setWhirlpool(t){this.waterSim.setWhirlpoolActive(t)}triggerCalm(){this.weather.setRainActive(!1),this.waterSim.triggerCalm(),this.koiSystem.calmFish()}clearPond(){this.koiSystem.clearPond()}getFishCount(){return this.koiSystem.activeCount}getRainIntensity(){return this.weather.rainIntensity}getWhirlpoolStrength(){return this.waterSim.whirlpool.strength}clientToWaterPoint(t,e){const n=this.canvas.getBoundingClientRect();return n.width<=0||n.height<=0?null:(this.ndc.x=(t-n.left)/n.width*2-1,this.ndc.y=-((e-n.top)/n.height)*2+1,this.raycaster.setFromCamera(this.ndc,this.camera),this.raycaster.ray.intersectPlane(this.waterPlane,this.hitPoint)?this.hitPoint.clone():null)}isOverWhirlpoolHandle(t){return!this.waterSim.whirlpool.active||this.waterSim.whirlpool.strength<.15?!1:Math.hypot(t.x-this.waterSim.whirlpool.x,t.z-this.waterSim.whirlpool.z)<=1.35}bindEvents(){window.addEventListener("resize",this.handleResize),this.canvas.addEventListener("pointerdown",this.handlePointerDown),this.canvas.addEventListener("pointermove",this.handlePointerMove),window.addEventListener("pointerup",this.handlePointerUp),window.addEventListener("pointercancel",this.handlePointerUp)}dispose(){this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.handleResize),this.canvas.removeEventListener("pointerdown",this.handlePointerDown),this.canvas.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),window.removeEventListener("pointercancel",this.handlePointerUp),this.waterSim.dispose(),this.environment.dispose(),this.koiSystem.dispose(),this.weather.dispose(),this.underwaterRT.dispose(),this.renderer.dispose()}}function Do(i,t){const e=`${t}-${i}`,n={kohaku:`url(#${e}-base)`,showa:`url(#${e}-base)`,"golden-ogon":`url(#${e}-gold)`,platinum:`url(#${e}-plat)`},r={kohaku:"rgba(255, 250, 245, 0.88)",showa:"rgba(245, 245, 243, 0.85)","golden-ogon":"rgba(255, 232, 140, 0.88)",platinum:"rgba(235, 246, 255, 0.90)"};let s="";i==="kohaku"?s=`
      <path d="M40,21 C45,19 52,20 55,25 C58,31 53,36 47,36 C41,36 37,30 40,21 Z" fill="#df2d18" />
      <path d="M36,44 C44,39 58,40 62,49 C65,58 59,68 49,70 C39,71 33,62 36,44 Z" fill="#e6371b" />
      <path d="M42,78 C49,75 56,77 57,84 C58,90 52,95 46,94 C41,93 38,85 42,78 Z" fill="#d92916" />
    `:i==="showa"?s=`
      <path d="M38,23 C45,19 55,22 57,30 C59,37 51,42 44,40 C37,38 34,30 38,23 Z" fill="#df2d19" />
      <path d="M35,52 C43,46 58,48 61,58 C63,67 55,75 45,74 C36,73 32,62 35,52 Z" fill="#dc2c18" />
      <path d="M35,34 C42,32 48,38 49,47 C50,54 41,57 36,52 C32,47 31,38 35,34 Z" fill="#181c22" />
      <path d="M51,36 C59,36 65,44 63,53 C61,60 54,59 51,51 C48,44 47,37 51,36 Z" fill="#16191f" />
      <path d="M39,73 C47,69 57,72 58,82 C58,90 49,93 43,90 C38,86 36,78 39,73 Z" fill="#171b21" />
      <path d="M44,18 C47,16 52,18 51,23 C50,26 45,25 44,18 Z" fill="#171b21" />
    `:i==="golden-ogon"?s=`
      <ellipse cx="48" cy="48" rx="11" ry="26" fill="url(#${e}-gold-sheen)" opacity="0.72" />
      <path d="M41,38 Q48,43 55,38 M39,47 Q48,52 57,47 M39,56 Q48,61 57,56 M41,65 Q48,70 55,65 M43,74 Q48,78 53,74"
            stroke="rgba(168, 98, 12, 0.34)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    `:s=`
      <ellipse cx="48" cy="48" rx="10" ry="27" fill="url(#${e}-plat-sheen)" opacity="0.82" />
      <path d="M41,38 Q48,43 55,38 M39,47 Q48,52 57,47 M39,56 Q48,61 57,56 M41,65 Q48,70 55,65 M43,74 Q48,78 53,74"
            stroke="rgba(128, 152, 174, 0.35)" stroke-width="1.15" fill="none" stroke-linecap="round"/>
    `;const a=i==="showa"?'<path d="M36,41 C30,42 26,47 29,51 C32,53 36,49 36,41 Z" fill="#171b21" opacity="0.85" />':"",o=i==="showa"?'<path d="M60,41 C66,42 70,47 67,51 C64,53 60,49 60,41 Z" fill="#171b21" opacity="0.85" />':"";return`
    <svg class="koi-svg" viewBox="0 0 96 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${e}-base" x1="32" y1="16" x2="64" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="65%" stop-color="#f6f2eb" />
          <stop offset="100%" stop-color="#e7e2d9" />
        </linearGradient>
        <linearGradient id="${e}-gold" x1="30" y1="18" x2="66" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff09d" />
          <stop offset="48%" stop-color="#f5c23b" />
          <stop offset="100%" stop-color="#d18b19" />
        </linearGradient>
        <radialGradient id="${e}-gold-sheen" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#fffce0" />
          <stop offset="100%" stop-color="#f5c23b" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${e}-plat" x1="30" y1="18" x2="66" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="52%" stop-color="#e7f1f8" />
          <stop offset="100%" stop-color="#bfd2df" />
        </linearGradient>
        <radialGradient id="${e}-plat-sheen" cx="50%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#c9dfee" stop-opacity="0" />
        </radialGradient>
        <clipPath id="${e}-body-clip">
          <path d="M48,14 C57,14 63,25 63,40 C63,58 57,78 52,95 C50,98 46,98 44,95 C39,78 33,58 33,40 C33,25 39,14 48,14 Z" />
        </clipPath>
        <filter id="${e}-shadow" x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#041c22" flood-opacity="0.45" />
        </filter>
      </defs>

      <g filter="url(#${e}-shadow)">
        <!-- Flowing forked caudal tail -->
        <path
          d="M46,93 C41,103 33,115 36,125 C41,123 45,115 48,111 C51,116 56,124 62,123 C64,113 55,102 50,93 Z"
          fill="${r[i]}"
          opacity="0.88"
        />
        <path
          d="M47,96 C43,106 39,115 38,121 M48,96 L48,110 M49,96 C53,106 57,115 59,120"
          stroke="rgba(160, 185, 190, 0.42)"
          stroke-width="0.9"
          stroke-linecap="round"
        />

        <!-- Pectoral fins -->
        <path
          d="M36,39 C22,40 13,50 18,59 C23,64 33,58 37,51 Z"
          fill="${r[i]}"
        />
        <path
          d="M60,39 C74,40 83,50 78,59 C73,64 63,58 59,51 Z"
          fill="${r[i]}"
        />
        ${a}
        ${o}

        <!-- Pelvic fins -->
        <path
          d="M38,65 C29,67 25,74 29,78 C33,80 39,75 41,70 Z"
          fill="${r[i]}"
          opacity="0.82"
        />
        <path
          d="M58,65 C67,67 71,74 67,78 C63,80 57,75 55,70 Z"
          fill="${r[i]}"
          opacity="0.82"
        />

        <!-- Delicate barbels (whiskers) -->
        <path d="M41,17 C36,18 33,22 33,25" stroke="${r[i]}" stroke-width="1.2" stroke-linecap="round" />
        <path d="M55,17 C60,18 63,22 63,25" stroke="${r[i]}" stroke-width="1.2" stroke-linecap="round" />

        <!-- Sculpted body + clipped markings -->
        <path
          d="M48,14 C57,14 63,25 63,40 C63,58 57,78 52,95 C50,98 46,98 44,95 C39,78 33,58 33,40 C33,25 39,14 48,14 Z"
          fill="${n[i]}"
        />
        <g clip-path="url(#${e}-body-clip)">
          ${s}
          <!-- Subtle sunlit dorsal ridge highlight -->
          <path d="M48,18 C50,35 50,62 48,92" stroke="rgba(255,255,255,0.34)" stroke-width="3.2" stroke-linecap="round" />
        </g>

        <!-- Flowing translucent dorsal fin crest -->
        <path
          d="M48,40 C51,48 51,63 48,75 C46,64 46,48 48,40 Z"
          fill="${r[i]}"
          opacity="0.62"
        />

        <!-- Glossy eyes -->
        <circle cx="38.2" cy="24.5" r="2.2" fill="#101418" />
        <circle cx="37.7" cy="23.8" r="0.7" fill="#ffffff" />
        <circle cx="57.8" cy="24.5" r="2.2" fill="#101418" />
        <circle cx="57.3" cy="23.8" r="0.7" fill="#ffffff" />
      </g>
    </svg>
  `}class rm{constructor(t,e,n){G(this,"root");G(this,"engine");G(this,"audio");G(this,"hudEl");G(this,"dockEl");G(this,"fishCountEl");G(this,"hintEl");G(this,"toastEl");G(this,"restoreBtn");G(this,"rainBtn");G(this,"whirlBtn");G(this,"soundBtn");G(this,"dragGhostEl");G(this,"dragState",null);G(this,"uiHidden",!1);G(this,"toastTimer",null);G(this,"hintDismissed",!1);this.root=t,this.engine=e,this.audio=n,this.render(),this.bindEvents()}render(){this.root.innerHTML=`
      <div class="hud-layer" id="hud-layer">
        <header class="top-bar">
          <div class="pond-brand" aria-live="polite">
            <div class="brand-title-row">
              <h1 class="brand-title">锦鲤池</h1>
              <span class="brand-dot" aria-hidden="true"></span>
              <span class="fish-count" id="fish-count">6 条锦鲤</span>
            </div>
            <p class="brand-hint" id="brand-hint">拖动锦鲤投放到水中，或轻触水面荡起涟漪</p>
          </div>

          <nav class="control-bar" aria-label="锦鲤池控制">
            <button type="button" class="ctrl-btn" id="btn-rain" aria-pressed="false" title="切换降雨">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <path d="M5.5 11.5C3.8 11.5 2.5 10.2 2.5 8.6C2.5 7.1 3.6 5.9 5.1 5.7C5.7 3.9 7.4 2.7 9.4 2.7C11.9 2.7 13.9 4.6 14 7.1C15.7 7.3 17 8.7 17 10.4C17 11 16.8 11.5 16.5 11.5" />
                  <path d="M6.5 14L5.5 17M10.5 14L9.5 17M14.5 14L13.5 17" />
                </svg>
              </span>
              <span>下雨</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-whirlpool" aria-pressed="false" title="切换可移动漩涡">
              <span class="ctrl-icon icon-spin-able" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <path d="M10 10C10 8.8 11.1 8.1 12.1 8.6C13.6 9.3 13.8 11.6 12.4 12.8C10.5 14.5 7.4 13.9 6.3 11.7C4.8 8.8 6.4 5.1 9.6 4.2C13.3 3.2 17 5.9 17.3 9.7" />
                  <path d="M10 10C10 11.2 8.9 11.9 7.9 11.4" />
                </svg>
              </span>
              <span>漩涡</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-calm" title="平息水面与天气">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <path d="M2.5 8.5C4.5 7 6.5 7 8.5 8.5C10.5 10 12.5 10 14.5 8.5C15.6 7.7 16.6 7.5 17.5 7.8" />
                  <path d="M2.5 13C4.5 11.5 6.5 11.5 8.5 13C10.5 14.5 12.5 14.5 14.5 13C15.6 12.2 16.6 12 17.5 12.3" />
                </svg>
              </span>
              <span>平静</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-clear" title="清空池中所有锦鲤">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <circle cx="10" cy="10" r="6.8" />
                  <path d="M7.5 7.5L12.5 12.5M12.5 7.5L7.5 12.5" />
                </svg>
              </span>
              <span>清空鱼池</span>
            </button>

            <span class="ctrl-divider" aria-hidden="true"></span>

            <button type="button" class="ctrl-btn" id="btn-sound" aria-pressed="false" title="开关水声与环境音效">
              <span class="ctrl-icon" id="sound-icon" aria-hidden="true">
                ${this.getSoundIconSvg(!1)}
              </span>
              <span>音效</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-hide-ui" title="隐藏界面，便于录屏 (H)">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2.6 10C4.3 6.8 6.9 5.2 10 5.2C13.1 5.2 15.7 6.8 17.4 10C15.7 13.2 13.1 14.8 10 14.8C6.9 14.8 4.3 13.2 2.6 10Z" />
                  <circle cx="10" cy="10" r="2.2" />
                  <path d="M3.5 16.5L16.5 3.5" />
                </svg>
              </span>
              <span>隐藏界面</span>
            </button>
          </nav>
        </header>

        <section class="koi-dock-wrap" aria-label="选择锦鲤品种">
          <div class="koi-dock" id="koi-dock">
            ${Cr.map(t=>`
              <button
                type="button"
                class="koi-card"
                data-variety="${t.id}"
                style="--card-accent: ${t.accentColor}"
                aria-label="投放${t.name}锦鲤，点击投放或拖动至水面指定位置"
              >
                <span class="koi-card-art">
                  ${Do(t.id,"card")}
                </span>
                <span class="koi-card-info">
                  <span class="koi-card-name">${t.name}</span>
                  <span class="koi-card-sub">${t.subtitle}</span>
                </span>
              </button>
            `).join("")}
          </div>
        </section>
      </div>

      <button
        type="button"
        class="restore-ui-btn"
        id="btn-restore-ui"
        aria-label="显示界面"
        title="显示界面 (H)"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2.6 10C4.3 6.8 6.9 5.2 10 5.2C13.1 5.2 15.7 6.8 17.4 10C15.7 13.2 13.1 14.8 10 14.8C6.9 14.8 4.3 13.2 2.6 10Z" />
          <circle cx="10" cy="10" r="2.2" />
        </svg>
        <span>显示界面</span>
      </button>

      <div class="pond-toast" id="pond-toast" role="status" aria-live="polite"></div>
      <div class="drag-ghost" id="drag-ghost" aria-hidden="true"></div>
    `,this.hudEl=this.root.querySelector("#hud-layer"),this.dockEl=this.root.querySelector("#koi-dock"),this.fishCountEl=this.root.querySelector("#fish-count"),this.hintEl=this.root.querySelector("#brand-hint"),this.toastEl=this.root.querySelector("#pond-toast"),this.restoreBtn=this.root.querySelector("#btn-restore-ui"),this.rainBtn=this.root.querySelector("#btn-rain"),this.whirlBtn=this.root.querySelector("#btn-whirlpool"),this.soundBtn=this.root.querySelector("#btn-sound"),this.dragGhostEl=this.root.querySelector("#drag-ghost")}getSoundIconSvg(t){return t?`
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3.5 8H6.5L10.8 4.5V15.5L6.5 12H3.5V8Z" />
          <path d="M13.5 7.4C14.6 8.6 14.6 11.4 13.5 12.6" />
          <path d="M15.8 5.2C17.8 7.6 17.8 12.4 15.8 14.8" />
        </svg>
      `:`
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3.5 8H6.5L10.8 4.5V15.5L6.5 12H3.5V8Z" />
        <path d="M13.5 8L17.2 12M17.2 8L13.5 12" />
      </svg>
    `}updateFishCount(t){this.fishCountEl.textContent=t===0?"空池":`${t} 条锦鲤`}dismissHint(){this.hintDismissed||(this.hintDismissed=!0,this.hintEl.classList.add("is-dismissed"))}showToast(t,e=2400){this.toastTimer!==null&&window.clearTimeout(this.toastTimer),this.toastEl.textContent=t,this.toastEl.classList.add("is-visible"),this.toastTimer=window.setTimeout(()=>{this.toastEl.classList.remove("is-visible"),this.toastTimer=null},e)}setUiHidden(t){this.uiHidden=t,this.hudEl.classList.toggle("is-hidden",t),this.restoreBtn.classList.toggle("is-visible",t),t?this.showToast("界面已隐藏 — 点击右上角或按 H 键恢复",2200):this.toastEl.classList.remove("is-visible")}bindEvents(){this.rainBtn.addEventListener("click",()=>{this.dismissHint();const e=this.engine.toggleRain();this.rainBtn.classList.toggle("is-active",e),this.rainBtn.setAttribute("aria-pressed",String(e))}),this.whirlBtn.addEventListener("click",()=>{this.dismissHint();const e=this.engine.toggleWhirlpool();this.whirlBtn.classList.toggle("is-active",e),this.whirlBtn.setAttribute("aria-pressed",String(e)),e&&this.showToast("按住漩涡中心拖动即可移动位置",2600)}),this.root.querySelector("#btn-calm").addEventListener("click",()=>{this.dismissHint(),this.engine.triggerCalm(),this.rainBtn.classList.remove("is-active"),this.rainBtn.setAttribute("aria-pressed","false"),this.whirlBtn.classList.remove("is-active"),this.whirlBtn.setAttribute("aria-pressed","false"),this.showToast("水面已恢复平静",1600)}),this.root.querySelector("#btn-clear").addEventListener("click",()=>{this.dismissHint(),this.engine.clearPond()}),this.soundBtn.addEventListener("click",async()=>{this.dismissHint();const e=await this.audio.toggle();this.soundBtn.classList.toggle("is-active",e),this.soundBtn.setAttribute("aria-pressed",String(e));const n=this.root.querySelector("#sound-icon");n&&(n.innerHTML=this.getSoundIconSvg(e))}),this.root.querySelector("#btn-hide-ui").addEventListener("click",()=>{this.setUiHidden(!0)}),this.restoreBtn.addEventListener("click",()=>{this.setUiHidden(!1)}),window.addEventListener("keydown",e=>{e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||(e.key==="h"||e.key==="H"?this.setUiHidden(!this.uiHidden):e.key==="Escape"&&this.uiHidden&&this.setUiHidden(!1))}),this.dockEl.querySelectorAll(".koi-card").forEach(e=>{const n=e.dataset.variety,r=Cr.find(a=>a.id===n);e.addEventListener("keydown",a=>{(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),this.dismissHint(),this.pulseCard(e),this.engine.spawnKoiAtRandom(r.id))}),e.addEventListener("pointerdown",a=>{a.button!==0&&a.pointerType==="mouse"||(a.preventDefault(),e.setPointerCapture(a.pointerId),this.dragState={pointerId:a.pointerId,meta:r,startX:a.clientX,startY:a.clientY,lastX:a.clientX,lastY:a.clientY,isDragging:!1,angleDeg:0})}),e.addEventListener("pointermove",a=>{const o=this.dragState;if(!o||o.pointerId!==a.pointerId)return;const c=Math.hypot(a.clientX-o.startX,a.clientY-o.startY);if(!o.isDragging&&c>10&&(o.isDragging=!0,this.dismissHint(),e.classList.add("is-dragging-source"),this.dragGhostEl.innerHTML=Do(o.meta.id,"ghost"),this.dragGhostEl.classList.add("is-active")),o.isDragging){const h=a.clientX-o.lastX,u=a.clientY-o.lastY;if(Math.hypot(h,u)>1.5){let p=Math.atan2(u,h)*180/Math.PI+90-o.angleDeg;for(;p>180;)p-=360;for(;p<-180;)p+=360;o.angleDeg+=p*.28}o.lastX=a.clientX,o.lastY=a.clientY,this.dragGhostEl.style.transform=`translate3d(${a.clientX}px, ${a.clientY}px, 0) translate(-50%, -50%) rotate(${o.angleDeg.toFixed(1)}deg)`;const d=this.isPointOverDock(a.clientX,a.clientY);this.dragGhostEl.classList.toggle("is-over-dock",d),this.engine.updateDragTargetPreview(!d,a.clientX,a.clientY,o.meta.accentColor)}});const s=(a,o)=>{const c=this.dragState;if(!(!c||c.pointerId!==a.pointerId)&&(this.dragState=null,e.classList.remove("is-dragging-source"),this.dragGhostEl.classList.remove("is-active","is-over-dock"),this.engine.updateDragTargetPreview(!1),!o))if(this.dismissHint(),c.isDragging){if(!this.isPointOverDock(a.clientX,a.clientY)){const h=c.angleDeg*Math.PI/180,u=Math.atan2(Math.sin(h),-Math.cos(h));this.engine.spawnKoiAtClientPoint(c.meta.id,a.clientX,a.clientY,u)}}else this.pulseCard(e),this.engine.spawnKoiAtRandom(c.meta.id)};e.addEventListener("pointerup",a=>s(a,!1)),e.addEventListener("pointercancel",a=>s(a,!0))})}pulseCard(t){t.classList.remove("is-spawned"),t.offsetWidth,t.classList.add("is-spawned"),window.setTimeout(()=>t.classList.remove("is-spawned"),360)}isPointOverDock(t,e){const n=this.dockEl.getBoundingClientRect(),r=6;return t>=n.left-r&&t<=n.right+r&&e>=n.top-r&&e<=n.bottom+r}}function sm(){const i=document.getElementById("pond-canvas"),t=document.getElementById("ui-root");if(!i||!t)return;const e=new xl;let n=null,r=null;r=new im(i,{onFishCountChange:s=>{n?.updateFishCount(s)},onSplash:s=>{e.playSplash(s)},onWaterRipple:(s,a)=>{a&&e.playMusicalDrop(s)},onRainDrop:()=>{e.playRainDrop()},onSwimEnergy:(s,a)=>{r&&e.updateAmbience(s,a,r.getRainIntensity(),r.getWhirlpoolStrength())}}),n=new rm(t,r,e),n.updateFishCount(r.getFishCount()),window.addEventListener("beforeunload",()=>{r?.dispose(),e.dispose()})}sm();
