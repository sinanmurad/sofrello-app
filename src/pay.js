import {Capacitor} from '@capacitor/core';
import {Purchases} from '@revenuecat/purchases-capacitor';
import {RC_KEY,ENTITLEMENT,PRODUCT} from './config.js';
import {S} from './state.js';
let ready=false,pkg=null,starting=null;
const has=i=>!!(i&&i.entitlements&&i.entitlements.active&&i.entitlements.active[ENTITLEMENT]);
export const canPay=()=>ready&&!!pkg;
async function boot(on){const was=S.full+'|'+S.price;if(!Capacitor.isNativePlatform()||!RC_KEY)return;
 if(!ready){await Purchases.configure({apiKey:RC_KEY});ready=true;await Purchases.addCustomerInfoUpdateListener(i=>{const f=has(i);if(f!==S.full){S.full=f;on()}})}
 try{const {customerInfo}=await Purchases.getCustomerInfo();S.full=has(customerInfo)}catch{}
 await offer();if(S.full+'|'+S.price!==was)on()}
export const start=on=>starting||=boot(on).catch(()=>{}).finally(()=>{starting=null});
export async function offer(){if(!ready)return false;if(pkg)return true;try{const o=await Purchases.getOfferings(),l=o.current?o.current.availablePackages:[];pkg=l.find(p=>p.product.identifier==PRODUCT)||null;if(pkg)S.price=pkg.product.priceString}catch{}return !!pkg}
// Sonuc: ok | cancelled | pending | unavailable | failed
export async function buy(){if(!ready||!(pkg||await offer()))return 'unavailable';try{const {customerInfo}=await Purchases.purchasePackage({aPackage:pkg});S.full=has(customerInfo);return S.full?'ok':'pending'}catch(e){if(e&&(e.userCancelled||String(e.code)=='1'))return 'cancelled';return String(e&&e.code)=='20'?'pending':'failed'}}
export async function restoreBuy(){if(!ready)return 'unavailable';try{const {customerInfo}=await Purchases.restorePurchases();S.full=has(customerInfo);return S.full?'ok':'none'}catch{return 'failed'}}
export async function userId(){return ready?(await Purchases.getAppUserID()).appUserID:null}
