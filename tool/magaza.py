# Magaza gorselleri (1320x2868) gercek uygulama ekranlarindan. /tmp/mk/www deneme surumunu kullanir.
from playwright.sync_api import sync_playwright
import http.server,threading,functools,base64,json
R='/home/claude/sofrello/ios-app/store/shots/';SITE='/home/claude/sofrello/site/'
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8125),functools.partial(type('H',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda s,*a:None}),directory='/tmp/mk/www'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':402,'height':780},device_scale_factor=3);g=c.new_page();sh={}
    snap=lambda n:sh.__setitem__(n,g.screenshot())
    g.goto('http://127.0.0.1:8125/');g.wait_for_timeout(300);snap('budget')
    g.click('text=Plan my week');g.evaluate('scrollTo(0,0)');snap('week');info=g.inner_text('main')
    g.click('nav [data-t=Week]');g.click('.go[data-pay]');g.wait_for_timeout(400);k=b.new_page(viewport={'width':440,'height':956},device_scale_factor=3);k.goto('http://127.0.0.1:8125/');k.click('text=Plan my week');k.click('.go[data-pay]');k.wait_for_timeout(500);k.screenshot(path=R+'../abonelik.png');k.close();g.evaluate("__rc.mode='ok'");g.click('#by');g.wait_for_selector('details.d')
    g.click('nav [data-t=List]');g.evaluate('scrollTo(0,0)');snap('list')
    g.click('nav [data-t=Week]');g.locator('details.d').nth(0).locator('summary .b').nth(1).click();g.wait_for_timeout(200);g.evaluate("scrollTo(0,document.querySelector('details.d[open]').getBoundingClientRect().top+scrollY-16)");snap('recipe')
    g.click('nav [data-t=Receipts]')
    N=[('LONG GRAIN RICE 2LB','1.82'),('BNLS CKN BRST','9.84'),('YELLOW ONIONS 3LB','2.97'),('LARGE EGGS','3.49'),('CARROTS 2LB','1.94'),('PAPER TOWELS','6.97')];N+=[('SUBTOTAL',f'{sum(float(v) for _,v in N):.2f}')]
    g.evaluate('p=>{window.__passes=p}',[[dict(s=t,x0=x,x1=x+w,y=100+60*i,h=40,yl=100+60*i,yr=100+60*i) for i,(n,v) in enumerate(N) for t,x,w in((n,20,400),(v,760,90))]])
    with g.expect_file_chooser() as fc:g.click('#tp')
    fc.value.set_files(R+'1.png');g.wait_for_selector('#sv');g.evaluate('scrollTo(0,0)');snap('receipt')
    T=[('week','See the week and its cost before you pay'),('budget','Start with what you can spend'),('list','A price next to every food we can price'),('receipt','Snap a receipt, then check every price'),('recipe','Recipes with amounts for your family')]
    s=b.new_page(viewport={'width':440,'height':956},device_scale_factor=3)
    for i,(k,t) in enumerate(T,1):
        s.goto('http://127.0.0.1:8125/');y=i%2;bg,fg=('#3B1B45','#fff') if y else ('#FFD43B','#22142A')
        s.evaluate("""([t,bg,fg,im])=>{document.body.innerHTML=`<div style="position:fixed;inset:0;background:${bg};color:${fg};display:grid;grid-template-rows:auto 1fr;z-index:9"><h1 style="font-size:42px;line-height:1.04;padding:58px 30px 30px">${t}</h1><div style="padding:0 30px;overflow:hidden"><img src="data:image/png;base64,${im}" style="display:block;width:380px;border-radius:34px 34px 0 0"></div></div>`}""",[t,bg,fg,base64.b64encode(sh[k]).decode()]);s.wait_for_timeout(300);s.screenshot(path=R+f'{i}.png')
    from PIL import Image;import io
    for k in ('week','list'):Image.open(io.BytesIO(sh[k])).convert('RGB').resize((804,1560)).save(SITE+k+'.png',optimize=True)
    print(info);b.close()
