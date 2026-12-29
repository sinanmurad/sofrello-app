# Denenmis web motorunu modullere boler (tek kaynak: ../app)
import re
A='/home/claude/sofrello/app/'
k=open(A+'kur.py').read(); js=k[k.index("js=r'''")+7:k.index("'''\nrec=")]
import json
ns={}; exec(k[k.index("A={'Produce'"):k.index("js=r'''")],{},ns)
d=open(A+'data2.js').read(); f=open(A+'fis.js').read(); o=open(A+'olcek.js').read()
rules=js[js.index('const RULES='):js.index('const SAMPLE=')]
open('src/data.js','w').write('// Uretilir: tool/al.py\n'+d.replace('const ','export const ')+'\n'+'export const AISLE='+json.dumps(ns['A'])+';\n'+rules.replace('const RULES','export const RULES').strip()+'\n'
 "export const STORES={Walmart:.841,Target:1,Kroger:1,Aldi:1,\"Trader Joe's\":1.121,'Another store':1};\n")
open('src/amounts.js','w').write('// Uretilir: tool/al.py\n'+o.replace('function scale','export function scale')+'\n')
eng=js[js.index('const KS='):js.index('__O__')]
eng=re.sub(r"const AISLE=__A__;\n","",eng); eng=re.sub(r"const STORES=.*?;let S=|const STORES=[^\n]*\n","",eng)
eng=re.sub(r"let S=\{[^\n]*\n","",eng)
eng=eng[:eng.index('function swap(x)')]+eng[eng.index('const cap='):]
eng=re.sub(r'^(const|function|async function)',r'export \1',eng,flags=re.M)
eng=eng.replace("const KS=","const KS=",1)
open('src/engine.js','w').write("// Uretilir: tool/al.py\nimport {P,D,LEAVE,RULES,STORES} from './data.js';\nimport {S} from './state.js';\nexport const E=k=>P[k][1]*P[k][3],m=x=>'$'+x.toFixed(2);\n"+eng)
rc=f[:f.index('let SM=null')]; rc=re.sub(r'^(const|function|async function)',r'export \1',rc,flags=re.M)
sv=f[f.index('const unit='):f.index('const CF=')]; sv=re.sub(r'^(const|function)',r'export \1',sv,flags=re.M)
open('src/receipt.js','w').write("// Uretilir: tool/al.py\nimport {P} from './data.js';\nimport {S} from './state.js';\nimport {KS,E} from './engine.js';\n"+rc+sv)
