import os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+os.sep
h=open(ROOT+'src/head.html',encoding='utf-8').read()
s=h+'''<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/codemirror.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/mode/python/python.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"></script>
<script>
'''+open(ROOT+'src/orte.js',encoding='utf-8').read()+open(ROOT+'src/chapters1.js',encoding='utf-8').read()+open(ROOT+'src/chapters2.js',encoding='utf-8').read()+open(ROOT+'src/chapters3.js',encoding='utf-8').read()+'''
</script>
<script>
'''+open(ROOT+'src/engine.js',encoding='utf-8').read()+'''
</script>
</body>
</html>
'''
open(ROOT+'index.html','w',encoding='utf-8',newline='\n').write(s)
print(len(s))
