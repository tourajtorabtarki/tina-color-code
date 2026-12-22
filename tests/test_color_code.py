from pathlib import Path
import re, subprocess, sys
root=Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parent.parent)
html=(root/'index.html').read_text(encoding='utf-8')
readme=(root/'README.md').read_text(encoding='utf-8')
checks=[]
def check(name,cond): checks.append((name,bool(cond)))
ids=['yellow-header','green-playing','purple-background-audio','sky-request-page','red-voice-listening','gold-car-mode']
for color_id in ids:
    check('stable-id-html:'+color_id,color_id in html)
    check('stable-id-readme:'+color_id,color_id in readme)
for word in ['زرد روشن','سبز','بنفش','آبی آسمانی','قرمز','طلایی','بالای صفحه','در حال پخش','صفحه خاموش','درخواست رادیو','فرمان صوتی','حالت ماشین']:
    check('fa:'+word,word in html)
for word in ['Bright yellow','Green','Purple','Sky blue','Red','Gold','Top of the page','radio is playing','screen turns off','request a radio station','Voice command','Car mode']:
    check('en:'+word,word in html)
for token in ['#ffd400','#00e650','#be78ff','#50c8ff','#ff2b2b','#e6a817',
              'faBtn','enBtn','importBtn','exportPackBtn','packFile','normalizePack',
              'tina-color-code/language-pack','data-color-id','tina-color-manifest',
              'plainCode','exportBtn','copyBtn','resetBtn','tina-color-code-v1.2','tina-color-code-v1.1',
              'application/json','سه قدم','three steps','data-field="explanation"']:
    check('token:'+token,token in html)
check('version 1.2','1.2' in html and 'v1.2' in readme)
check('six section defs',html.count('colorId:"')==6)
check('fa and en packs','fa:{schema:' in html and 'en:{schema:' in html)
check('editable explanation saves to pack','pack().sections[def.colorId][input.dataset.field]=input.value' in html)
check('import validates schema','raw.schema!=="tina-color-code/language-pack"' in html)
check('no external http','http://' not in html and 'https://' not in html)
check('readme unknown','UNKNOWN' in readme)

for token in ['searchInput','searchLabel','searchStatus','applySearch','searchQuery',
              'data-trace-id','traceSection','mouseenter','focusin','aria-pressed',
              'callout','data-code-for','data-line="1"','خط کد','Code line',
              'copySection','sectionForAI','tina-color-code/section','کپی این قسمت برای هوش مصنوعی',
              'exportManifestBtn','manifestData','tina-color-code/manifest','codeLines',
              'card.style.background=color+"1f"','d.style.background=color+"24"',
              'hiddenSection','scrollIntoView']:
    check('v1.2-token:'+token,token in html)
for phrase in ['Search','purple','purple-background-audio','AI manifest','Code line 1']:
    check('v1.2-readme:'+phrase,phrase in readme)
check('trace both directions','traceSection(def.colorId,".card")' in html and 'traceSection(def.colorId,".pv")' in html)
check('search covers id name explanation','[def.colorId,def.part,state.colors[def.colorId],text.name,text.explanation,text.label,def.code]' in html)
check('manifest sections complete','sections:SECTION_DEFS.map' in html and 'order:index+1' in html)
scripts=re.findall(r'<script>(.*?)</script>',html,re.S)
check('one script',len(scripts)==1)
if scripts:
    Path('/tmp/tina-color-check.js').write_text(scripts[0],encoding='utf-8')
    p=subprocess.run(['node','--check','/tmp/tina-color-check.js'],text=True,capture_output=True)
    check('js syntax',p.returncode==0)
    if p.returncode: print(p.stderr)
for name,ok in checks: print(('PASS' if ok else 'FAIL'),name)
print(f'{sum(ok for _,ok in checks)}/{len(checks)} PASS')
raise SystemExit(0 if all(ok for _,ok in checks) else 1)
