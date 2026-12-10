import json, urllib.request, urllib.error
BASE="http://127.0.0.1:8080"
def call(method,path,data=None,token=None):
    h={"Content-Type":"application/json"}
    if token: h["Authorization"]="Bearer "+token
    body=json.dumps(data).encode() if data else None
    req=urllib.request.Request(BASE+path,data=body,headers=h,method=method)
    try:
        r=urllib.request.urlopen(req,timeout=10); return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()
# login
s,d=call("POST","/api/auth/login",{"email":"admin@mediavault.ai","password":"Admin@123"})
print("login",s, str(d)[:200])
tok=d.get("token") if isinstance(d,dict) else None
print("tok prefix", str(tok)[:40])
# me
s2,d2=call("GET","/api/auth/me",token=tok)
print("me",s2,str(d2)[:300])
# dashboard
s3,d3=call("GET","/api/dashboard",token=tok)
print("dash",s3,str(d3)[:300])
