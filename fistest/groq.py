import os,json,time,urllib.request,urllib.error,sys,threading
from playwright.sync_api import sync_playwright
KEY=os.environ['GROQ_API_KEY'].strip();MODEL=os.environ.get('MODEL','qwen/qwen3.8-27b');EFF=os.environ.get('EFFORT','none')
use=[0,0,0];errs=[];secs=[]
def call(q,imgs,eff,js=True):
    c=[{'type':'text','text':q}]+[{'type':'image_url','image_url':{'url':u}} for u in imgs]
    b={'model':MODEL,'temperature':0,'max_completion_tokens':16000,'reasoning_format':'hidden','reasoning_effort':eff,'messages':[{'role':'user','content':c if imgs else q}]}
    if js:b['response_format']={'type':'json_object'}
    for k in range(14):
        r=urllib.request.Request('https://api.groq.com/openai/v1/chat/completions',json.dumps(b).encode(),{'Authorization':'Bearer '+KEY,'content-type':'application/json','user-agent':'sofrello-test'})
        try:
            t=time.time();j=json.load(urllib.request.urlopen(r,timeout=170));secs.append(round(time.time()-t,1));u=j['usage'];use[0]+=1;use[1]+=u['prompt_tokens'];use[2]+=u['completion_tokens'];t=j['choices'][0]['message']['content'] or '';return json.loads(t[t.index('{'):t.rindex('}')+1])
        except urllib.error.HTTPError as e:
            m=e.read().decode()[:300];errs.append(f'{e.code} {m[:200]}')
            if e.code in(429,500,502,503) and k<13:time.sleep(min(65,float(e.headers.get('retry-after') or 15)+1));continue
            return None
        except ValueError:errs.append('json');return None
        except Exception as e:errs.append(repr(e)[:200]);time.sleep(5)
def tutar(j):
    try:
        L=[l for l in j['lines'] if l.get('paid') is not None];c=lambda x:round(x*100);t=[sum(c(l['paid']) for l in L),sum(c(l['paid']) for l in L if l['paid']>0)]
        g=[c(j['subtotal'])] if j.get('subtotal') is not None else [c(j['total'])-c(j.get('tax') or 0)] if j.get('total') is not None else []
        return bool(L) and any(x in g for x in t)
    except Exception:return False
yol=[]
def ask(src,q,imgs):
    if not imgs:
        for e,js in (('low',True),('medium',False)):
            j=call(q,imgs,e,js)
            if j:return json.dumps(j)
        return '__ERRnames'
    son=None
    for e,js in (('low',True),('medium',False),('low',False)):
        t=time.time();j=call(q,imgs,e,js)
        if j and tutar(j):yol.append(e+('' if js else '*'));return json.dumps(j)
        son=son or j
    yol.append('tutmadi');return json.dumps(son) if son else '__ERRread'
SH="""window.claude={use:async()=>({limits:async()=>({images:{maxCount:3}}),json:async(q,o)=>{const z=[];for(const m of o.images||[]){const r=new FileReader();z.push(await new Promise(s=>{r.onload=()=>s(r.result);r.readAsDataURL(m)}))}const a=await window.__ask(q,z);if(a.startsWith('__ERR'))throw{code:a.slice(5)};try{return JSON.parse(a)}catch(e){throw{code:'json'}}}})}"""
with sync_playwright() as p:
    b=p.chromium.launch();x=b.new_context();x.expose_binding('__ask',ask);g=x.new_page();g.add_init_script(SH);g.goto('file://'+os.path.abspath('index.html'));g.wait_for_function("!document.getElementById('g').disabled");g.click('#g')
    g.wait_for_function("!run&&document.getElementById('g').textContent!='Okuyor, sayfayı kapatma'",timeout=1500000)
    print('SONUC',MODEL,EFF);print(g.inner_text('#s'));print(g.inner_text('#n'));print(g.inner_text('#l'));print('istek',use[0],'girdi',use[1],'cikti',use[2],'sure',sorted(secs));print('yol',yol);print('hatalar',len(errs));print('\n'.join(sorted(set(errs))[:6]));b.close()
