// Telefonun okudugu yazi parcalarini fis satirlarina cevirir. Tahmin yok: emin olunmayan satir bos kalir, toplam denetimi check() icinde.
const AM=/(?:^|\s|\$|\sS)(-?)\s?\$?\s?(-?)(\d{0,3})\s?[.,]\s?(\d{2})(-?)(?:\s?[A-Z*]{1,2})?(?:\s\d)?$/;
const INFO=/SAVI+N[GS]|\bPRICE$|REG(ULAR|\.)?\s?PRICE|MEMBER|YOU SAVED|RETURN VALUE|REWARDS?\b|FUEL POINT|GAMING P|ORIG(INAL)? PRICE/i;
const SUB=/^\W*SUB\s?-?TOTAL|^\W*SUBT/i,TAX=/\bTAX\b|\bTAX\s?\d/i,TOT=/^\W*(GRAND |NET )?TOTAL\b|BALANCE|^\W*TOTAL|^AMOUNT DUE/i,NET=/^\W*NET SALES/i,STOP=/ITEMS IN TRANS|IN TRANSACTION|CHANGE|TENDER|VISA|MASTERCARD|\bMCARD|DEBIT|\bCREDIT|PAYMENT|PURCHASE|APPROV/i;
const WT=/(\d+[.,]\d+)\s?(?:\(\d+[.,]\d+\)\s?)?([1Il]b|LB|kg)\b/i,UNIT=/\$?\s?(\d{1,3})[.,](\d{2})\s?\/\s?([1Il]b|LB|ea|oz)/i,QTY=/(?:^|\s)(\d{1,2})\s?(?:@|9(?=\s\$)|x(?=\s\$))\s?(?:(\d)\s?(?:\/|FOR)\s?)?\$?\s?(\d{1,3})[.,](\d{2})/i;
const C=x=>Math.round(x*100),num=(a,b)=>(a*100+ +b)/100,med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
const amount=s=>{if(/\/\s?([1Il]b|LB|ea|oz)|%$/i.test(s))return null;const m=AM.exec(s);if(!m)return null;const v=num(m[3],m[4]);return {v:m[1]||m[2]||m[5]?-v:v,rest:s.slice(0,m.index).trim()}};
export function clean(s){return s.replace(/\b\d{5,}\b/g,' ').replace(/^\W+|\s<\+|\s+[A-Z]$/g,' ').replace(/^\s*(SC|WT|E|XP|PC)\s/,' ').replace(/\s(PC|XP)\s/g,' ').replace(/\s+/g,' ').trim()}
function one(p){
 p=p.filter(q=>q.s&&q.h>0).map(q=>({...q,s:q.s.trim()}));if(!p.length)return null;
 const H=med(p.map(q=>q.h));
 // "$2." + "99" gibi bolunmus fiyati birlestir
 for(const a of p){if(!/\$?\d{1,3}[.,]?$/.test(a.s)||!/^\$?\d{1,3}[.,]?$/.test(a.s))continue;const b=p.find(b=>b!==a&&(/[.,]$/.test(a.s)?/^\d{2}(\s[A-Z])?$/:/^[.,]\d{2}(\s[A-Z])?$/).test(b.s)&&b.x0>a.x0&&b.x0-a.x1<H&&Math.abs(b.y-a.y)<.6*H);if(b){a.s+=b.s;a.x1=b.x1;b.s=''}}
 p=p.filter(q=>q.s);
 for(const q of p){q.a=amount(q.s);if(q.a&&/\d\s?\/\s?$|@\s*\$?$|\bFOR\s?\$?$/i.test(q.a.rest)){q.a=null}}
 // asil tutar sutunu: ozetten once en sagdaki tutarlar
 const key=(q,s=q.s.replace(/Ba lance/i,'Balance'))=>NET.test(s)?'net':SUB.test(s)?'sub':/ITEMS|SAVI+N|COUPON|POINTS/i.test(q.s)?'':TAX.test(q.s)&&!/BEFORE TAX/i.test(q.s)?'tax':TOT.test(s)?'tot':STOP.test(q.s)?'stop':'';
 const firstAm=Math.min(...p.filter(q=>q.a).map(q=>q.y));
 const sums=p.filter(q=>key(q)&&q.y>firstAm-.5*H).sort((a,b)=>a.y-b.y);const end=sums.length?sums[0].y-.45*H:Infinity;
 const text=p.filter(q=>!q.a&&/[A-Za-z]{3}/.test(q.s)),slip=p.filter(q=>q.a&&!q.a.rest).map(q=>{const c=text.filter(l=>l.x0<q.x0).map(l=>q.yl-l.yr).sort((x,y)=>Math.abs(x)-Math.abs(y))[0];return c===undefined?null:{y:q.y,d:c}}).filter(o=>o&&Math.abs(o.d)<.75*H),slide=y=>{const w=slip.filter(o=>o.y<=y+H).sort((a,b)=>b.y-a.y).slice(0,7);return w.length>2?med(w.map(o=>o.d)):0};
 const near=(q,l)=>Math.abs(q.yl-l.yr-slide(l.y));
 const right=(l)=>{const c=p.filter(q=>q.a&&q!==l&&q.x0>l.x0+H&&near(q,l)<.62*H);return c.sort((a,b)=>near(a,l)-near(b,l)).filter((q,i,z)=>near(q,l)-near(z[0],l)<.3*H).sort((a,b)=>b.x1-a.x1)[0]||null};
 const eaten=new Set(),val=l=>{if(l.a)return l.a.v;const r=right(l);if(!r)return null;eaten.add(r);return r.a.v};
 let sub=null,tax=null,tot=null,net=null;let goals=[];for(const l of sums){const k=key(l),v=val(l);if(v===null)continue;if(k=='net'){net=v;continue}if(k=='sub'||k=='tot'){goals.push(v);for(const q of p)if(q.a&&q!==l&&q.x0>l.x1&&Math.abs(q.y-l.y)<.95*H&&q.a.v>0)goals.push(q.a.v)}if(k=='sub'&&sub===null)sub=v;else if(k=='tax'&&tot===null)tax=(tax||0)+v;else if(k=='tot'&&tot===null)tot=v}
 if(net!==null){sub=net;goals=[net]}
 else {const c={};for(const q of p)if(q.a&&q.y>end&&q.a.v>0)c[C(q.a.v)]=(c[C(q.a.v)]||0)+1;for(const g in c)if(c[g]>1)goals.push(g/100)}
 const z=p.filter(q=>q.y<end&&!eaten.has(q)),am=z.filter(q=>q.a&&q.a.v!=0),body=am.length?z.filter(q=>q.y>Math.min(...am.map(q=>q.y))-2.2*H):[];
 const lab=body.filter(q=>!q.a||q.a.rest.length>1).map(q=>({q,s:q.a?q.a.rest:q.s}));
 // tutar -> ayni hizadaki yazilar. Kagit kivrimi icin yerel kayma iki turda bulunur
 const A=am.sort((a,b)=>a.y-b.y).map(q=>({q,L:[]}));
 const cand=(a,off)=>lab.filter(l=>l.q!==a.q&&l.q.x0<a.q.x0&&!/^\W*$/.test(l.s)).map(l=>({l,d:a.q.yl-l.q.yr-off})).filter(o=>Math.abs(o.d)<.75*H);
 const offs=A.map(a=>{if(a.q.a.rest.length>1)return 0;const c=cand(a,0).sort((x,y)=>Math.abs(x.d)-Math.abs(y.d))[0];return c?c.d:null});
 A.forEach((a,i)=>{const w=offs.slice(Math.max(0,i-3),i+4).filter(v=>v!==null);a.off=med(w)});
 const used=new Map();for(const a of A)for(const {l,d} of cand(a,a.off)){const o=used.get(l);if(!o||Math.abs(d)<Math.abs(o.d))used.set(l,{a,d})}
 for(const [l,{a,d}] of used)if(Math.abs(d)<.6*H)a.L.push(l);
 for(const a of A){a.L.sort((x,y)=>x.q.x0-y.q.x0);a.s=[...a.L.map(l=>l.s),a.q.a.rest].filter(Boolean).join(' ');a.v=a.q.a.v;a.y=a.q.y}
 // tutari olmayan satirlar (ustte ad, altta agirlik gibi)
 const free=lab.filter(l=>!used.has(l)&&!l.q.a),fr=[];for(const l of free.sort((a,b)=>a.q.y-b.q.y)){const r=fr[fr.length-1];if(r&&Math.abs(r.y-l.q.y)<.5*H){r.p.push(l);r.p.sort((a,b)=>a.q.x0-b.q.x0);r.s=r.p.map(x=>x.s).join(' ')}else fr.push({y:l.q.y,s:l.s,p:[l]})}
 // sagdaki sutunun solunda kalan tutar (birim fiyat, eski fiyat) satir degildir
 const X=Math.max(...A.map(a=>a.q.x1),0);
 const out=[],info=[];
 for(let i=0;i<A.length;i++){const a=A[i];
  const same=A.some(b=>b!==a&&Math.abs(b.y-a.y)<.5*H&&b.q.x0>a.q.x1-H*.3);if(same){a.skip=true;continue}
  const t=clean(a.s),bare=!/[A-Za-z]{3}/.test(t.replace(WT,' ').replace(UNIT,' ').replace(/\b(EACH|EA|LB|LBS)\b/gi,' ')),low=a.q.x1<X-3.2*H;
  if(INFO.test(a.s)||low){info.push({text:t,paid:-Math.abs(a.v),i:out.length});continue}
  const e={text:t,paid:a.v,qty:null,weight_lb:null,size_lb:null,food:null,y:a.y};
  if(a.v<0||/COUPON|DISCOUNT|\bOFF\b|PROMO/i.test(a.s)){out.push(e);continue}
  if(bare){const up=fr.filter(r=>r.y<a.y&&r.y>a.y-3.4*H&&/[A-Za-z]{3}/.test(clean(r.s))&&!INFO.test(r.s)).pop();if(up&&!A.some(b=>!b.skip&&b!==a&&b.y>up.y+.3*H&&b.y<a.y-.5*H))e.text=clean(up.s);else e.text=t||''}
  const near2=[a.s,...fr.filter(r=>Math.abs(r.y-a.y)<2.2*H).map(r=>r.s)];
  for(const s of near2){const w=WT.exec(s),u=UNIT.exec(s);if(w&&u){const lb=+w[1].replace(',','.');if(Math.abs(lb*num(u[1],u[2])-a.v)<.03*Math.max(1,lb)){e.weight_lb=/kg/i.test(w[2])?lb*2.2046:lb;break}}const q=QTY.exec(s);if(q){const n=+q[1],each=num(q[3],q[4])/(q[2]?+q[2]:1);if(n>0&&Math.abs(n*each-a.v)<.015){e.qty=n;break}}}
  const sz=/(\d+(?:[.,]\d+)?)\s?(OZ|LB)S?\b/i.exec(e.text);if(sz&&!e.weight_lb)e.size_lb=+sz[1].replace(',','.')/(/OZ/i.test(sz[2])?16:1);
  out.push(e)}
 // yazisi okunamayan toplam: son tutar kendinden oncekilerin toplamiysa odur
 {const n=out.length,l=out[n-1];if(!goals.length&&n>2&&Math.abs(out.slice(0,-1).reduce((a,x)=>a+x.paid,0)-l.paid)<.005){out.pop();tot=l.paid;goals.push(l.paid)}}
 return {H,receipt:out.length>0,currency:'USD',store:null,lines:out,info,subtotal:sub,tax,total:tot,goals}}

// Ayri okumalari birlestirir. Yalniz basili toplama oturan okuma kesin sayilir.
export function lines(ps){
 const R=ps.map(one).filter(r=>r&&r.lines.length);if(!R.length)return null;
 const cnt={},ts={};for(const r of R){for(const g of new Set(r.goals.map(C)))cnt[g]=(cnt[g]||0)+1;if(r.tax!==null)ts[C(r.tax)]=(ts[C(r.tax)]||0)+1}
 const tax=+(Object.entries(ts).sort((a,b)=>b[1]-a[1])[0]||[0])[0];
 const subs=new Set(R.filter(r=>r.subtotal!==null).map(r=>C(r.subtotal))),good=new Set();for(const g in cnt){good.add(+g);if(!subs.has(+g))good.add(+g-tax)}good.delete(0);
 const sum=L=>L.reduce((a,l)=>a+C(l.paid),0),infoSum=r=>r.info.reduce((a,l)=>a+C(l.paid),0);
 const done=(r,L,g)=>({receipt:true,currency:'USD',store:null,lines:L,subtotal:g/100,tax:tax/100,total:null,sure:true});
 for(const r of R)if(good.has(sum(r.lines)))return done(r,r.lines,sum(r.lines));
 // satirlari hizala, farkli okunan satirlarda toplama oturan tek birlesimi ara
 const B=R.reduce((a,b)=>b.lines.length>a.lines.length?b:a),G=B.lines.map(l=>({y:l.y,o:[l]}));
 for(const r of R)if(r!==B)for(const l of r.lines){const g=G.map(g=>({g,d:Math.abs(g.y-l.y)})).sort((a,b)=>a.d-b.d)[0];if(g&&g.d<.55*B.H&&!g.g.o.some(x=>x.r===r)){l.r=r;g.g.o.push(l)}else{l.r=r;G.push({y:l.y,o:[l]})}}
 G.sort((a,b)=>a.y-b.y);
 const opt=G.map(g=>{const m=new Map();for(const l of g.o){const k=C(l.paid);m.set(k,m.get(k)||{l,n:0});m.get(k).n++;if(l.text.length>m.get(k).l.text.length)m.get(k).l=l}const a=[...m.values()].sort((x,y)=>y.n-x.n);if(g.o.length<R.length)a.push({l:null,n:R.length-g.o.length});return a});
 const base=opt.map(a=>a.reduce((x,y)=>y.l&&(!x.l||y.n>x.n)?y:x)),un=opt.map((a,i)=>a.length>1?i:-1).filter(i=>i>=0),val=o=>o.l?C(o.l.paid):0;let found=[];
 if(good.size&&un.length<=14){const go=(i,s,ch,pen)=>{if(found.length>40||pen>4)return;if(i==un.length){if(good.has(s))found.push({ch,pen,s});return}const k=un[i];for(const o of opt[k])go(i+1,s+val(o)-val(base[k]),o===base[k]?ch:[...ch,[k,o]],pen+(o===base[k]?0:1))};go(0,base.reduce((a,o)=>a+val(o),0),[],0)}
 found.sort((a,b)=>a.pen-b.pen);
 if(found.length&&(found.length==1||found[1].pen>found[0].pen)){const x=[...base];for(const [k,o] of found[0].ch)x[k]=o;return done(null,x.filter(o=>o.l).map(o=>o.l),found[0].s)}
 const g=Object.entries(cnt).filter(e=>e[0]!=0).sort((a,b)=>b[1]-a[1])[0];
 return {receipt:true,currency:'USD',store:null,lines:base.filter(o=>o.l).map(o=>o.l),subtotal:g?+g[0]/100-(subs.has(+g[0])?0:tax/100):null,tax:tax/100,total:null,sure:false}}
