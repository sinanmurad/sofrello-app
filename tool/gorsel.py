from playwright.sync_api import sync_playwright
from PIL import Image
R='/home/claude/sofrello/ios-app/';A=R+'ios/App/App/Assets.xcassets/';s=open(R+'store/icon.svg').read()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1024,'height':1024});g.set_content(f'<body style="margin:0">{s.replace("<svg ","<svg width=1024 height=1024 style=display:block ")}</body>');g.screenshot(path='/tmp/i.png')
    g.set_viewport_size({'width':2732,'height':2732});g.set_content(f'<body style="margin:0;background:#F5F3F8;height:100vh;display:grid;place-items:center"><div style="width:360px;height:360px;border-radius:80px;overflow:hidden">{s.replace("<svg ","<svg width=360 height=360 style=display:block ")}</div></body>');g.screenshot(path='/tmp/s.png');b.close()
Image.open('/tmp/i.png').convert('RGB').save(A+'AppIcon.appiconset/AppIcon-512@2x.png');Image.open('/tmp/i.png').convert('RGB').save(R+'store/icon-1024.png')
for n in ('','-1','-2'):Image.open('/tmp/s.png').convert('RGB').save(A+f'Splash.imageset/splash-2732x2732{n}.png',optimize=True)
