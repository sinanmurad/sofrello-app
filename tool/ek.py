# Inceleme bilgisine dosya ekler. Gondermez. Videoyu depoya koymamak icin sifreli gelir.
import hashlib,urllib.request,os,time
from asc import *
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
def ac(p):
    d=open(p+'.enc','rb').read();q=ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(),d[:33]);k=serialization.load_pem_private_key(os.environ['KEY'].encode(),None)
    return AESGCM(HKDF(hashes.SHA256(),32,None,b'sofrello-ek').derive(k.exchange(ec.ECDH(),q))).decrypt(d[33:45],d[45:],None)
V='f1cbee72-4433-47bf-aafc-5821cdce841b'
r=api('GET',f'/v1/appStoreVersions/{V}/appStoreReviewDetail')['data']['id']
L=lambda:[(x['attributes']['fileName'],x['attributes']['fileSize'],(x['attributes'].get('assetDeliveryState') or {}).get('state'),(x['attributes'].get('assetDeliveryState') or {}).get('errors')) for x in api('GET',f'/v1/appStoreReviewDetails/{r}/appStoreReviewAttachments').get('data',[])]
print('once',L())
for x in api('GET',f'/v1/appStoreReviewDetails/{r}/appStoreReviewAttachments')['data']:api('DELETE',f"/v1/appStoreReviewAttachments/{x['id']}")
var=[]
for p in('store/apple/sofrello-ekran-kaydi.mp4',):
    n=p.split('/')[-1]
    if n in var:continue
    b=ac(p);x=api('POST','/v1/appStoreReviewAttachments',{'data':{'type':'appStoreReviewAttachments','attributes':{'fileName':n,'fileSize':len(b)},'relationships':{'appStoreReviewDetail':{'data':{'type':'appStoreReviewDetails','id':r}}}}})
    if 'hata' in x:continue
    d=x['data']
    for o in d['attributes']['uploadOperations']:urllib.request.urlopen(urllib.request.Request(o['url'],b[o['offset']:o['offset']+o['length']],{h['name']:h['value'] for h in o['requestHeaders']},method=o['method']),timeout=180).read()
    y=api('PATCH',f"/v1/appStoreReviewAttachments/{d['id']}",{'data':{'type':'appStoreReviewAttachments','id':d['id'],'attributes':{'uploaded':True,'sourceFileChecksum':hashlib.md5(b).hexdigest()}}});print(n,'hata' not in y)
time.sleep(25);print('sonra',L())

import not_
