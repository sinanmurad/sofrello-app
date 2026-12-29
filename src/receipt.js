// Uretilir: tool/al.py
import {P} from './data.js';
import {S} from './state.js';
import {KS,E} from './engine.js';
export const FOOD=`food = the key from this list when the item is that basic food, else null. Work out the shop's abbreviations. Brand, organic, size, colour and variety do not matter: ORG YLW ONION is onion, STORE BRAND PENNE is pasta. Use null for flavored, stuffed, smoked, breaded, mixed or ready made products, for another form than the list says (canned or frozen instead of fresh), and when the text does not tell what it is.`;
export const CENT=x=>Math.round(x*100),PNUM=x=>typeof x=='number'&&isFinite(x)?x:null;
export const ask=()=>`These images show one shop receipt. A long receipt is cut into parts from top to bottom that overlap a little: list a line that shows in two parts only once. The receipt may lie sideways. Copy it exactly. Never guess: if a digit or word is not readable, use null.
Return only JSON: {"receipt":true|false,"currency":"USD" or other code or null,"store":string|null,"lines":[{"text":string,"paid":number|null,"qty":number|null,"weight_lb":number|null,"size_lb":number|null,"food":string|null}],"subtotal":number|null,"tax":number|null,"total":number|null}
lines: one entry for every item line, food or not, in order. text = the item name as printed. paid = the line amount as printed. A coupon, sale or discount that is taken off is its own entry, right after its item, with a negative paid. Skip lines that only tell what was saved or what the regular price was, when the item line already shows the lower price. Do not make an entry for text that has no amount printed for it. Do not include subtotal, tax, total, payment or change as lines.
tax = all tax and fee lines under the items added together. total = what had to be paid (Balance, Balance to pay or Total).
qty = how many were bought if printed, else null. weight_lb = the weight in pounds if it was sold by weight, else null. size_lb = package size in pounds only if it is printed in the text (8OZ is 0.5), else null.
${FOOD}
${KS.map(k=>k+' = '+P[k][0]).join('\n')}`;
export function check(j){const L=(Array.isArray(j&&j.lines)?j.lines:[]).filter(l=>l&&typeof l.text=='string').map(l=>({text:l.text.slice(0,60),paid:PNUM(l.paid),qty:PNUM(l.qty),lb:PNUM(l.weight_lb),size:PNUM(l.size_lb),food:Object.prototype.hasOwnProperty.call(P,l.food)?l.food:null}));
 {const N=L.filter(l=>l.paid!==null);if(N.length<L.length){const t=check({...j,lines:N.map(l=>({text:l.text,paid:l.paid,qty:l.qty,weight_lb:l.lb,size_lb:l.size,food:l.food}))});if(t.sum=='ok')return t}}
 const miss=L.some(l=>l.paid===null),neg=L.some(l=>l.paid<0),add=q=>q.reduce((a,l)=>a+CENT(l.paid||0),0),pos=L.filter(l=>!(l.paid<0)),st=PNUM(j.subtotal),tt=PNUM(j.total),tx=PNUM(j.tax),us=!j.currency||String(j.currency).toUpperCase()=='USD';
 const net=tt!==null?CENT(tt)-CENT(tx||0):null,go=st!==null?[CENT(st)]:net!==null?[net]:[];if(!us){if(net!==null)go.push(net);if(tt!==null)go.push(CENT(tt))}
 let use=L,s=add(L);if(neg&&!go.includes(s)&&go.includes(add(pos))){s=add(pos);if(add(L)!=net)use=pos}const goal=go.length?(go.includes(s)?s:go[0]):null;
 use.forEach((l,i)=>{l.net=l.paid;for(let n=i+1;n<use.length&&use[n].paid<0&&l.paid>0;n++)l.net+=use[n].paid});
 const sum=goal===null||!L.length?'none':!miss&&s==goal?'ok':'bad',by={},skip=[];
 for(const l of use){if(!l.food){if(l.paid>0)skip.push(l.text);continue}const k=l.food;if(!(l.paid>0)||by[k])continue;const n=l.qty>1?l.qty:1;let v=null,how='';
  if(P[k][5]){if(l.lb>0){v=l.net/l.lb;how='lb'}else if(l.size>0){v=l.net/n/l.size;how='lb'}}
  else if(l.lb>0){v=l.net/l.lb*P[k][1];how='conv'}else if(l.size>0&&k!='eggs'){v=l.net/n/l.size*P[k][1];how=Math.abs(l.size/P[k][1]-1)<.05?'same':'conv'}else{v=l.net/n;how='ask'}
  const est=P[k][5]?P[k][3]:E(k),odd=v!==null&&(v<est*.35||v>est*2.8);by[k]={k,text:l.text,v:v===null?null:Math.round(v*100)/100,how,odd,on:v!==null&&!odd&&sum=='ok'}}
 return {sum,read:s/100,goal:goal===null?null:goal/100,rows:Object.values(by),skip,cur:typeof j.currency=='string'?j.currency.toUpperCase():null,store:typeof j.store=='string'?j.store.slice(0,40):'',all:use}}
export async function shrink(f,mx=4){const b=await createImageBitmap(f,{imageOrientation:'from-image'}),W=b.width,H=b.height,r=H/W,n=r>1.9?Math.min(mx,Math.ceil((r-.16)/1.34)):1,h=n>1?H/(n-(n-1)*.12):H,out=[];for(let i=0;i<n;i++){const y=n>1?Math.min(H-h,i*h*.88):0,k=Math.min(1,(n>1?1568:2200)/Math.max(W,h)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(b,0,y,W,h,0,0,c.width,c.height);out.push(await new Promise((r,x)=>c.toBlob(z=>z?r(z):x(new Error('image')),'image/jpeg',.9)))}return out}
export const unit=k=>P[k][5]?'per lb':'for '+P[k][2];
export function saveCf(){const f={};for(const r of S.cf.rows){if(!r.on)continue;const v=r.v;if(!(v>0&&v<300))continue;f[r.k]={line:r.text,pr:P[r.k][5]?v*P[r.k][1]:v}}const ks=Object.keys(f);if(!ks.length)return false;const old=S.r?S.r.f:{},all={...old,...f},a=Object.keys(all);const k=a.reduce((x,q)=>x+all[q].pr,0)/a.reduce((x,q)=>x+E(q),0);for(const q of ks)delete S.own[q];S.r={f:all,skip:S.cf.skip,k:Math.min(1.6,Math.max(.6,k))};S.cf=null;return true}
