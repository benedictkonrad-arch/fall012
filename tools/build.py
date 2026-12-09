import os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+os.sep
rd=lambda f:open(ROOT+f,encoding='utf-8').read()
h=rd('src/head.html')
cfg=rd('src/config.js')
s=h+'''<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/python/python.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"></script>
<script>
'''+cfg+rd('src/orte.js')+rd('src/chapters1.js')+rd('src/chapters2.js')+rd('src/chapters3.js')+'''
</script>
<script>
'''+rd('src/engine.js')+'''
</script>
</body>
</html>
'''
open(ROOT+'index.html','w',encoding='utf-8',newline='\n').write(s)
print('index.html',len(s))
# Lehrerseite der Live-Übersicht: bekommt dieselbe Server-Adresse wie das Spiel
l=rd('src/lehrer.html').replace('/*CONFIG*/',cfg)
open(ROOT+'lehrer.html','w',encoding='utf-8',newline='\n').write(l)
print('lehrer.html',len(l))
