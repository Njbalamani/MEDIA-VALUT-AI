import json, urllib.request, urllib.error, io
from PIL import Image
BASE="http://127.0.0.1:8080"
def call(method,path,data=None,token=None,content_type="application/json"):
    headers={}
    if token: headers["Authorization"]="Bearer "+token
    body=None
    if data is not None:
        if content_type=="application/json":
            body=json.dumps(data).encode(); headers["Content-Type"]="application/json"
        else:
            body=data; headers["Content-Type"]=content_type
    req=urllib.request.Request(BASE+path,data=body,headers=headers,method=method)
    try:
        r=urllib.request.urlopen(req,timeout=15); b=r.read()
        try: return r.status, json.loads(b)
        except: return r.status, b.decode(errors='ignore')
    except urllib.error.HTTPError as e:
        b=e.read()
        try: return e.code, json.loads(b)
        except: return e.code, b.decode(errors='ignore')

s,admin=call("POST","/api/auth/login",{"email":"admin@mediavault.ai","password":"Admin@123"})
print("login",s, type(admin), str(admin)[:200])
tok = admin.get("token") if isinstance(admin,dict) else None
print("tok", bool(tok))
s2,me=call("GET","/api/auth/me", token=tok)
print("me",s2,str(me)[:200])
# register
s3,reg=call("POST","/api/auth/register",{"email":"dbg2@example.com","password":"Test@1234","fullName":"Dbg","role":"CREATOR"})
print("reg",s3,str(reg)[:200])
ut=reg.get("token") if isinstance(reg,dict) else None
# upload
boundary="----B"
def part(name,value,filename=None,content_type=None):
    lines=[f"--{boundary}".encode()]
    if filename:
        lines.append(f'Content-Disposition: form-data; name="{name}"; filename="{filename}"'.encode())
        lines.append(f"Content-Type: {content_type}".encode())
    else:
        lines.append(f'Content-Disposition: form-data; name="{name}"'.encode())
    lines.append(b""); lines.append(value if isinstance(value,bytes) else str(value).encode()); return b"\r\n".join(lines)
img=Image.new('RGB',(10,10),(255,0,0)); buf=io.BytesIO(); img.save(buf,format='PNG')
body=b"\r\n".join([part('file',buf.getvalue(),'a.png','image/png'),part('title','t'),part('description','d'),part('tags','x'),f"--{boundary}--".encode(),b""])
s4,up=call("POST","/api/assets", data=body, token=ut, content_type=f"multipart/form-data; boundary={boundary}")
print("upload",s4,str(up)[:300])
