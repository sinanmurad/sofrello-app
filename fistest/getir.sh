set -e
# Fisler acik lisansli depolardan (MIT, CC0) calisma aninda alinir; burada saklanmaz.
mkdir -p img src
c(){ git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/$1 src/$2; }
g(){ git -C src/$1 show HEAD:"$2" > "img/$3"; }
c IchinnorovTuguldur/receipt-reader a; c polokang/ollama-ocr b; c vibhortayal/arya v; c jenswalter/my-receipts j
g a receipts/costco1.JPG ir_costco1.png; g a receipts/fredmeyer1.JPG ir_fredmeyer1.png
for x in fredmeyer2 fredmeyer3_closeup fredmeyer4_closeup safeway1 safeway2 traderjoe1; do g a MobileApp/src/receipts/$x.JPG ir_$x.JPG; done
g b test/images/trader-joes-receipt.jpg pk_trader-joes-receipt.jpg; g v docs/images/sample-receipt.jpg va_sample-receipt.jpg
for x in 2018/us/retail/safeway-3208524524 2019/us/retail/safeway_85001973167 2019/us/retail/wholefoods_500100364 2021/us/wholefoods-20211211_005 2021/us/wholefoods-20211211_011 2022/us/walmart_20221228 2022/us/wholefoods_20221016_004 2022/us/wholefoods_20221016_013 2023/us/traderjoes_20230905 2024/us/wholefood_20240528_003; do n=$(basename $x); g j $x.pdf $n.pdf; pdftoppm -r 200 -png img/$n.pdf img/p_$n; python3 - $n <<'P'
import sys,glob
from PIL import Image
n=sys.argv[1];q=[Image.open(f).convert('RGB') for f in sorted(glob.glob(f'img/p_{n}-*.png'))];o=Image.new('RGB',(max(i.width for i in q),sum(i.height for i in q)),'white');y=0
for i in q:o.paste(i,(0,y));y+=i.height
o.save(f'img/{n}.png');print(n,len(q),o.size)
P
done
