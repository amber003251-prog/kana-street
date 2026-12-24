# 改完任何文件后运行一次：python3 tools/build.py [--fonts 字体目录]
# 重新生成 packs.js（录音清单）和 sw.js 里的文件指纹；不跑这一步，手机不会更新。
# --fonts：正文里用了新的字以后，从完整字体重新裁剪 fonts/ 里的三个字体（需要 fonttools、brotli）
import glob,hashlib,json,os,re,subprocess,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
rd=lambda p:open(p,encoding='utf-8').read()
h=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()[:10]
JS=['app','study','hand','course','chart','events','off','packs','audio','data','stories','talk','lines']
FONTS=['ZenMaruGothic-Medium','KleeOne-SemiBold','ShipporiMincho-Bold']
if '--fonts' in sys.argv:
    src=sys.argv[sys.argv.index('--fonts')+1]
    text=set(''.join(rd(f'{x}.js') for x in JS if x!='packs')+rd('index.html'))|{chr(c) for c in[*range(32,127),*range(0x3041,0x3100)]}
    open('/tmp/chars.txt','w',encoding='utf-8').write(''.join(sorted(text)))
    for f in FONTS:subprocess.run([sys.executable,'-m','fontTools.subset',f'{src}/{f}.ttf','--text-file=/tmp/chars.txt','--flavor=woff2',f'--output-file=fonts/{f}.woff2'],check=True)
P={}
for f in sorted(glob.glob('audio/v4-*.json'))+sorted(glob.glob('audio/*.bin')):
    b=os.path.basename(f);P[b[3:-5] if b.endswith('.json') else b[:-4]]=[h(f),os.path.getsize(f)]
open('packs.js','w',encoding='utf-8').write('// 每个录音包：内容指纹、字节数。由 tools/build.py 生成\nconst PACKS='+json.dumps(P,separators=(',',':'))+';\n')
F=['index.html',*(f'{x}.js' for x in JS),'manifest.json','icon-180.png','icon-192.png',*(f'fonts/{f}.woff2' for f in FONTS),*sorted(glob.glob('d/*.json'))]
sw=rd('sw.js');files={f:h(f) for f in F}
v=hashlib.sha256(json.dumps(files).encode()+re.sub(r'^const V=.*$','',sw,flags=re.M).encode()).hexdigest()[:10]
sw=re.sub(r'^const V=.*$',lambda m:f"const V='kana-app-{v}',FILES={json.dumps(files,separators=(',',':'))};",sw,count=1,flags=re.M)
open('sw.js','w',encoding='utf-8').write(sw)
print(v,'应用',sum(map(os.path.getsize,F))//1024,'KB，录音',sum(p[1] for p in P.values())//1048576,'MB',len(P),'包')
