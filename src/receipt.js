// Uretilir: tool/al.py
import {P} from './data.js';
import {S} from './state.js';
import {E} from './engine.js';
export const CENT=x=>Math.round(x*100),PNUM=x=>typeof x=='number'&&isFinite(x)?x:null;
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
export const unit=k=>P[k][5]?'per lb':'for '+P[k][2];
export function saveCf(){const f={};for(const r of S.cf.rows){if(!r.on)continue;const v=r.v;if(!(v>0&&v<300))continue;f[r.k]={line:r.text,pr:P[r.k][5]?v*P[r.k][1]:v}}const ks=Object.keys(f);if(!ks.length)return false;const old=S.r?S.r.f:{},all={...old,...f},a=Object.keys(all);const k=a.reduce((x,q)=>x+all[q].pr,0)/a.reduce((x,q)=>x+E(q),0);for(const q of ks)delete S.own[q];S.r={f:all,skip:S.cf.skip,k:Math.min(1.6,Math.max(.6,k))};S.cf=null;return true}
