// Kullanicinin secimleri. Hepsi telefonda kalir, sunucuya gitmez.
export const FRESH=()=>({p:4,b:75,r:null,pick:null,have:{},no:{},old:[],seen:[],txt:'',store:'Walmart',done:{},low:0,own:{},ai:false,go:false});
export const S={...FRESH(),tab:'Set',full:false,price:'$7.99'};
const KEYS=Object.keys(FRESH()).filter(k=>k!='low'&&k!='seen');
export const dump=()=>JSON.stringify({v:1,...Object.fromEntries(KEYS.map(k=>[k,S[k]]))});
const obj=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{};
export function load(text,known){let o;try{o=JSON.parse(text)}catch{return false}if(!o||o.v!==1)return false;
 const n=(x,a,b,d)=>Number.isFinite(x)&&x>=a&&x<=b?x:d,f=FRESH(),pos=q=>Object.fromEntries(Object.entries(obj(q)).filter(([k,v])=>known.keys.includes(k)&&v>0&&v<300));
 S.p=n(o.p,1,8,f.p);S.b=n(o.b,10,300,f.b);S.store=known.stores.includes(o.store)?o.store:f.store;S.ai=o.ai===true;S.go=o.go===true;S.txt=typeof o.txt=='string'?o.txt.slice(0,5000):'';
 S.have=Object.fromEntries(Object.entries(obj(o.have)).filter(([k,v])=>known.keys.includes(k)&&v===true));S.no=Object.fromEntries(Object.entries(obj(o.no)).filter(([k,v])=>known.leave.includes(k)&&v===true));
 S.done=Object.fromEntries(Object.entries(obj(o.done)).filter(([k,v])=>known.keys.includes(k)&&v===true));S.own=pos(o.own);
 const id=a=>Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<known.dishes):[];S.old=id(o.old);S.pick=id(o.pick).length==5&&new Set(o.pick).size==5?id(o.pick):null;
 const r=o.r&&obj(o.r.f),rf=r?Object.fromEntries(Object.entries(r).filter(([k,v])=>known.keys.includes(k)&&v&&v.pr>0&&v.pr<300).map(([k,v])=>[k,{line:String(v.line||'').slice(0,60),pr:v.pr}])):{};
 S.r=Object.keys(rf).length?{f:rf,skip:[],k:n(o.r.k,.3,3,1)}:null;return true}
export function wipe(){const {full,price}=S;Object.assign(S,FRESH(),{tab:'Set',full,price})}
