// Uretilir: tool/al.py
import {P,D,LEAVE,RULES,STORES} from './data.js';
import {S} from './state.js';
export const E=k=>P[k][1]*P[k][3],m=x=>'$'+x.toFixed(2);
export const KS=Object.keys(P),N=KS.length,KI=Object.fromEntries(KS.map((k,i)=>[k,i])),DN=D.map(d=>Object.entries(d.need).map(([k,v])=>[KI[k],v/d.serves])),KINDS=['beef','bird','fish','pork','pasta','bean'];
export function read(t){let f={},skip=[];for(const l of t.toUpperCase().split('\n')){const q=l.trim().match(/^(.*?)\s+\$?(\d{1,3}\.\d{2})\s*[A-Z]?$/);if(!q)continue;const h=RULES.find(r=>r[1].test(q[1]));if(h&&!f[h[0]])f[h[0]]={line:q[1],pr:+q[2]};else if(!h)skip.push(q[1])}
 const ks=Object.keys(f);return ks.length?{f,skip,k:ks.reduce((a,k)=>a+f[k].pr,0)/ks.reduce((a,k)=>a+E(k),0)}:null}
export const known=k=>S.own[k]||S.r&&S.r.f[k],price=k=>S.own[k]?S.own[k]*(P[k][5]?P[k][1]:1):S.r&&S.r.f[k]?S.r.f[k].pr:E(k)*(S.r?S.r.k:STORES[S.store]),wide=k=>P[k][4]=='U'?.3:S.r||S.store in{Walmart:1,"Trader Joe's":1}?.15:.25;
export function needs(a){const n={};for(const i of a)for(const k in D[i].need)n[k]=(n[k]||0)+D[i].need[k]*S.p/D[i].serves;return n}
export const packs=a=>{const n=needs(a),o={};for(const k in n)o[k]=Math.ceil(n[k]/P[k][1]-1e-9);return o},cost=a=>{const q=packs(a);let c=0;for(const k in q)if(!S.have[k])c+=q[k]*price(k);return c};
export function band(a){const q=packs(a);let s=0,u=0,d=0;for(const k in q){if(S.have[k])continue;const c=q[k]*price(k);if(known(k))s+=c;else{u+=c;d+=c*wide(k)}}return [s+u-d,s+u+d,u]}
export const allowed=()=>D.map((_,i)=>i).filter(i=>!D[i].skip.some(x=>S.no[x]));
export const score=(a,c)=>{const n={};let s=-.4*c;for(const i of a){s+=D[i].protein-(S.old.includes(i)?25:0);n[D[i].kind]=(n[D[i].kind]||0)+1}for(const k in n)s-=12*(n[k]-1)*n[k]/2;return s};
export function plan(){const A=allowed(),pr=new Float64Array(N),hi=new Float64Array(N),nd=new Float64Array(N),pk=new Float64Array(N);KS.forEach((k,i)=>{pk[i]=P[k][1];if(S.have[k])return;pr[i]=price(k);hi[i]=pr[i]*(known(k)?1:1+wide(k))});
 const kd=D.map(d=>KINDS.indexOf(d.kind)),pt=D.map((d,i)=>d.protein-(S.old.includes(i)?25:0)),kc=new Int8Array(6),X=DN.map(l=>l.map(([k,v])=>[k,v*S.p]));let best=null,bs=-1e9,low=null,lh=1e9;const a=[];
 (function g(s,c,h,pp){const L=a.length;for(let j=s;j<=A.length-(5-L);j++){const i=A[j];let c2=c,h2=h;for(const [k,v] of X[i]){const o=Math.ceil(nd[k]/pk[k]-1e-9),n=Math.ceil((nd[k]+v)/pk[k]-1e-9);if(n>o){c2+=(n-o)*pr[k];h2+=(n-o)*hi[k]}}
  const p2=pp+pt[i]-12*kc[kd[i]];if(L==4){if(h2<lh){lh=h2;low=[...a,i]}if(h2<=S.b+1e-9){const s2=p2-.4*c2;if(s2>bs){bs=s2;best=[...a,i]}}}else if(h2<=Math.max(S.b,lh)){for(const [k,v] of X[i])nd[k]+=v;a.push(i);kc[kd[i]]++;g(j+1,c2,h2,p2);kc[kd[i]]--;a.pop();for(const [k,v] of X[i])nd[k]-=v}}})(0,0,0,0);
 S.low=lh;S.fit=!!best;S.pick=best||low}
export const cap=s=>s[0].toUpperCase()+s.slice(1),esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
