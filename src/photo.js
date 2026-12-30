import {Capacitor,registerPlugin} from '@capacitor/core';
import {lines} from './lines.js';
import {food} from './foods.js';
import {check} from './receipt.js';
const Receipt=registerPlugin('Receipt');
export const canRead=()=>Capacitor.isNativePlatform()&&Capacitor.isPluginAvailable('Receipt');
export const SAY={notreceipt:'We could not find prices in that photo. Lay the receipt flat, fill the frame and try again.',other:'The photo could not be read. Try again, or type your prices below.'};
const b64=f=>new Promise((r,x)=>{const q=new FileReader();q.onload=()=>r(String(q.result).split(',')[1]);q.onerror=x;q.readAsDataURL(f)});
export function understand(passes){const j=lines(passes);if(!j||!j.lines.length)return null;for(const l of j.lines)l.food=l.paid>0?food(l.text):null;return check(j)}
export async function readPhoto(file){let r;try{r=await Receipt.read({image:await b64(file)})}catch{throw 'other'}const k=understand(r.passes||[]);if(!k||!k.all.length)throw 'notreceipt';return k}
