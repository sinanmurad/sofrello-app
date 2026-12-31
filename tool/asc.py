# App Store Connect ile konusur. Kayitlar herkese acik: kisisel bilgi ve anahtar yazdirilmaz.
import os,time,json,jwt,urllib.request,urllib.error,urllib.parse
APP='6853868881';B='https://api.appstoreconnect.apple.com'
def tok():return jwt.encode({'iss':os.environ['ISSUER'].strip(),'iat':int(time.time()),'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},os.environ['KEY'],algorithm='ES256',headers={'kid':os.environ['KEY_ID'].strip()})
def api(m,p,b=None,quiet=False):
    r=urllib.request.Request(p if p.startswith('http') else B+p,None if b is None else json.dumps(b).encode(),{'Authorization':'Bearer '+tok(),'Content-Type':'application/json'},method=m)
    try:
        t=urllib.request.urlopen(r,timeout=60).read();return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        x=e.read().decode()
        try:x=[(i.get('code'),i.get('detail'),(i.get('source') or {}).get('pointer'),i.get('meta')) for i in json.loads(x)['errors']]
        except Exception:x=x[:300]
        if not quiet:print('HATA',m,p.replace(B,'')[:110],e.code,str(x)[:2500])
        return {'hata':e.code}
