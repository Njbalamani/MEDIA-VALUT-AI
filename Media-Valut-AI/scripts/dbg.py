import json, urllib.request
BASE="http://127.0.0.1:8080"
# login
req=urllib.request.Request(BASE+"/api/auth/login", data=json.dumps({"email":"admin@mediavault.ai","password":"Admin@123"}).encode(), headers={"Content-Type":"application/json"})
r=urllib.request.urlopen(req); d=json.loads(r.read()); print(d["role"], d["email"]); token=d["token"]
# me
req2=urllib.request.Request(BASE+"/api/auth/me", headers={"Authorization":"Bearer "+token})
try:
    r2=urllib.request.urlopen(req2); print(r2.status, r2.read()[:200])
except Exception as e:
    print(e)
    if hasattr(e,'read'): print(e.read()[:300])
