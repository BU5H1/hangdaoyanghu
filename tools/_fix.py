import io,re
p=r"D:/dsh_work/养护系统复刻/tools/gen.py"
s=io.open(p,encoding="utf-8").read()
s=s.replace("\\`","`")
io.open(p,"w",encoding="utf-8",newline="\n").write(s)
print("fixed", s.count("\\`"))
