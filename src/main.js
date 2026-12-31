import {App} from '@capacitor/app';
import {P,D,LEAVE,STORES} from './data.js';
import {S,wipe} from './state.js';
import {KS,read,plan,allowed,score,cost,band} from './engine.js';
import {saveCf} from './receipt.js';
import {V} from './views.js';
import * as pay from './pay.js';
import {readPhoto,SAY} from './photo.js';
import {restore,save,flush,erase} from './save.js';
const $=i=>document.getElementById(i);let file=null;
export function draw(top){$('m').innerHTML=V[S.tab]();const n=$('n');n.hidden=['Pay','More'].includes(S.tab)||S.tab=='Set'&&!S.go||S.tab=='List'&&!S.full;n.firstChild.innerHTML=[['Week','Week'],['List','List'],['Receipts','Receipts'],['Set','Budget']].map(([k,t])=>`<button data-t="${k}"${k==S.tab?' aria-current="page"':''}>${t}</button>`).join('');if(top)scrollTo(0,0);save()}
function swap(x){const o=allowed().filter(i=>!S.pick.includes(i)&&!S.seen.includes(i)).map(i=>S.pick.map(z=>z==x?i:z)).filter(a=>band(a)[1]<=S.b).sort((a,b)=>score(b,cost(b))-score(a,cost(a)));if(!o.length){S.msg=S.seen.length?'You have seen every dinner that fits. Starting over.':'No other dinner fits this budget.';S.seen=[];return draw()}S.seen=[...S.seen,x];S.pick=o[0];draw()}
async function photo(){S.err='';S.rd=true;draw(1);try{S.cf=await readPhoto(file)}catch(e){S.cf=null;S.err=SAY[e]||SAY.other}file=null;$('ph').value='';S.rd=false;if(S.tab=='Receipts')draw(1)}
async function purchase(fn,say){if(S.busy)return;S.busy=true;S.note='';draw();const r=await fn();S.busy=false;if(r=='ok'){S.note='';S.tab=S.tab=='More'?'More':'Week';if(S.tab=='More')S.note='Your subscription is active.';return draw(1)}S.note=say[r]||'';draw()}
const BUY={pending:'Your purchase is waiting for approval. Everything opens as soon as Apple confirms it.',unavailable:'The App Store did not answer. Check your connection and try again.',failed:'The purchase did not go through. Try again.'},RES={none:'No active subscription was found for this Apple account.',unavailable:BUY.unavailable,failed:'We could not check with the App Store. Try again.'};
document.addEventListener('change',e=>{const d=e.target.dataset;if(e.target.id=='ph'){file=e.target.files[0]||null;if(!file||S.rd)return;S.tab='Receipts';return photo()}
 if(d.cf)S.cf.rows[d.cf].on=e.target.checked;if(d.cv){const v=parseFloat(e.target.value.replace(',','.')),r=S.cf.rows[d.cv];r.v=v>0?v:null;r.on=v>0;r.odd=false;r.how=P[r.k][5]?'lb':'same';const b=document.querySelector(`[data-cf="${d.cv}"]`);if(b)b.checked=r.on}if(d.c){S.done[d.c]=e.target.checked;save()}});
document.addEventListener('input',e=>{if(e.target.id=='tx'){S.txt=e.target.value.slice(0,5000);save()}});
document.addEventListener('toggle',e=>{const f=e.target.dataset&&e.target.dataset.f;if(f)S['f'+f]=e.target.open},true);
document.addEventListener('submit',e=>{e.preventDefault();const v=parseFloat($('pi').value.replace(',','.'));if(v>0&&v<200)S.own[S.ed]=v;else delete S.own[S.ed];S.ed='';draw()});
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||t.closest('#pf'))return;const d=t.dataset;
 if(d.s){e.preventDefault();S.msg='';return swap(+d.s)}
 if(d.e){S.ed=S.ed==d.e?'':d.e;draw();if(S.ed)$('pi').focus();return}S.ed='';S.msg='';
 if(d.pay||d.lock){S.note='';S.tab='Pay';draw(1);pay.start(()=>draw()).then(()=>pay.offer()).then(()=>{if(S.tab=='Pay'&&!S.busy)draw()});return}
 if(d.t){if(!['Set','More'].includes(d.t)&&!S.pick)return;S.tab=d.t;if(d.t=='Week')S.go=true;S.note='';S.err='';S.sure=false;return draw(1)}
 switch(t.id){case 'tp':if(!S.full){S.note='';S.tab='Pay';draw(1);pay.offer().then(()=>{if(S.tab=='Pay'&&!S.busy)draw()});return}$('ph').value='';$('ph').click();return;case 'by':return purchase(pay.buy,BUY);case 'rs':return purchase(pay.restoreBuy,RES);
 
 case 'dl':S.sure=true;return draw();case 'dn':S.sure=false;return draw();case 'dy':S.sure=false;await erase();wipe();plan();return draw(1);
 case 'cx':S.cf=null;S.err='';return draw(1);case 'sv':if(!saveCf()){S.err='Tick at least one price first.';return draw()}S.err='';plan();return draw(1);
 case 'nw':S.old=[...new Set([...S.old,...S.pick])].slice(-25);S.seen=[];S.done={};plan();return draw(1);
 case 'rd':{S.txt=$('tx').value.slice(0,5000);const r=read(S.txt);S.err=r?'':'No ingredient found. Try a line like: LONG GRAIN RICE 1.82';if(!r)return draw();for(const k in r.f)delete S.own[k];S.r=r;plan();return draw(1)}
 case 'cl':S.r=null;break;default:
 if(d.h){S.have[d.h]=!S.have[d.h];return draw()}if(d.p)S.p=Math.max(1,Math.min(8,S.p+ +d.p));else if(d.b)S.b=Math.max(10,Math.min(300,S.b+ +d.b));else if(d.hh)S.have[d.hh]=!S.have[d.hh];else if(d.no)S.no[d.no]=!S.no[d.no];else if(d.st)S.store=d.st;else return}
 S.seen=[];S.done={};plan();draw()});
export async function boot(){const ok=await restore({keys:KS,leave:LEAVE,stores:Object.keys(STORES),dishes:D.length});const keep=ok?S.pick:null;plan();if(keep&&keep.every(i=>allowed().includes(i))){S.pick=keep;S.fit=band(keep)[1]<=S.b;if(S.go)S.tab='Week'}draw(1);
 pay.start(()=>draw());App.addListener('appStateChange',({isActive})=>{if(isActive)pay.start(()=>draw());else flush()})}
boot();
