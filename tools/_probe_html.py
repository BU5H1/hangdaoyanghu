import re,sys
p=sys.argv[1]
s=open(p,encoding='utf-8',errors='ignore').read()
s=re.sub(r'\s+',' ',s)
for kw in sys.argv[2:]:
    i=0;n=0
    while True:
        i=s.find(kw,i)
        if i<0 or n>=2: break
        print('=== %s @%d' % (kw,i))
        print(s[max(0,i-260):i+260])
        i+=1;n+=1
