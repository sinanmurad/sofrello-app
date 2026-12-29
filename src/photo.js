import {READ_URL,READ_KEY} from './config.js';
import {userId} from './pay.js';
import {S} from './state.js';
import {shrink,check} from './receipt.js';
export const canRead=()=>!!READ_URL;
const b64=b=>new Promise((r,x)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.onerror=x;f.readAsDataURL(b)});
export const SAY={notreceipt:'We could not find a receipt in that photo. Lay it flat, fill the frame and try again.',busy:'Photo reading is busy or you reached today\'s limit. Try again later, or type your prices below.',full:'Photo reading is part of the subscription.',offline:'You seem to be offline. Try again when you are connected, or type your prices below.',other:'The photo could not be read. Try again, or type your prices below.'};
export async function readPhoto(file){let img;try{img=await Promise.all((await shrink(file,3)).map(b64))}catch{throw 'other'}
 const c=new AbortController(),t=setTimeout(()=>c.abort(),90000);let r;
 try{r=await fetch(READ_URL,{method:'POST',signal:c.signal,headers:{'content-type':'application/json',apikey:READ_KEY},body:JSON.stringify({user:await userId(),images:img})})}catch{throw navigator.onLine===false?'offline':'other'}finally{clearTimeout(t)}
 if(r.status==429)throw 'busy';if(r.status==402)throw 'full';if(!r.ok)throw 'other';let j;try{j=await r.json()}catch{throw 'other'}
 if(!j||j.receipt===false)throw 'notreceipt';const k=check(j);if(!k.all.length)throw 'notreceipt';return k}
