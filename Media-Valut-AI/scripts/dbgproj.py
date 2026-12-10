import json, urllib.request, urllib.error
BASE="http://127.0.0.1:8082"
req=urllib.request.Request(BASE+"/api/auth/login",data=json.dumps({"email":"admin@mediavault.ai","password":"Admin@123"}).encode(),headers={"Content-Type":"application/json"})
tok=json.loads(urllib.request.urlopen(req).read())['token']
req2=urllib.request.Request(BASE+"/api/projects",headers={"Authorization":"Bearer "+tok})
try:
    r=urllib.request.urlopen(req2); print(r.status, r.read()[:500])
except urllib.error.HTTPError as e:
    print(e.code, e.read()[:500])
