import json, urllib.request, urllib.error, io, os
from PIL import Image
BASE="http://127.0.0.1:8082"
def call(method,path,data=None,token=None,content_type="application/json"):
    headers={}
    if token: headers["Authorization"]="Bearer "+token
    body=None
    if data is not None:
        if content_type=="application/json": body=json.dumps(data).encode(); headers["Content-Type"]="application/json"
        else: body=data; headers["Content-Type"]=content_type
    req=urllib.request.Request(BASE+path,data=body,headers=headers,method=method)
    try:
        r=urllib.request.urlopen(req,timeout=20); b=r.read()
        try: return r.status,json.loads(b)
        except: return r.status,b.decode(errors='ignore')
    except urllib.error.HTTPError as e:
        b=e.read()
        try: return e.code,json.loads(b)
        except: return e.code,b.decode(errors='ignore')
def ok(name,cond,detail): print(("PASS" if cond else "FAIL")+f" | {name} | {detail}")

s,admin=call("POST","/api/auth/login",{"email":"admin@mediavault.ai","password":"Admin@123"})
tok=admin['token']
# upload
boundary="----B"
def part(name,value,filename=None,ct=None):
    lines=[f"--{boundary}".encode()]
    if filename:
        lines.append(f'Content-Disposition: form-data; name="{name}"; filename="{filename}"'.encode()); lines.append(f"Content-Type: {ct}".encode())
    else: lines.append(f'Content-Disposition: form-data; name="{name}"'.encode())
    lines.append(b""); lines.append(value if isinstance(value,bytes) else str(value).encode()); return b"\r\n".join(lines)
img=Image.new('RGB',(16,16),(1,2,3)); buf=io.BytesIO(); img.save(buf,format='PNG')
body=b"\r\n".join([part('file',buf.getvalue(),'c.png','image/png'),part('title','IP Asset'),part('description','d'),part('tags','ip'),f"--{boundary}--".encode(),b""])
s,a=call("POST","/api/assets",data=body,token=tok,content_type=f"multipart/form-data; boundary={boundary}")
aid=a['id']; sha=a['sha256']
ok("upload",s==200,aid)
# copyright
s,c=call("POST","/api/copyrights",{"assetId":aid,"rightsHolderName":"Ari Creator","creatorName":"Ari","registrationNumber":"REG-2026-1","jurisdiction":"US","registrationDate":"2026-01-01","documentationRef":"DOC-1","notes":"original work"},token=tok)
ok("copyright add",s==200 and c.get('id'),c)
s,cl=call("GET","/api/copyrights",token=tok)
ok("copyright list",s==200 and any(x['id']==c['id'] for x in cl), len(cl))
# template
s,t=call("POST","/api/templates",{"name":"Standard Commercial","licenseType":"NON_EXCLUSIVE","usageCategory":"COMMERCIAL","territory":"GLOBAL","commercialAllowed":True,"defaultDurationDays":365,"defaultRoyaltyRate":12.0,"defaultFlatFee":100.0,"termsSummary":"Standard terms"},token=tok)
ok("template create",s==200 and t.get('id'),t)
s,tl=call("GET","/api/templates",token=tok)
ok("template list",s==200 and len(tl)>=1,len(tl))
# license + flagged usage -> auto incident + notification
s,l=call("POST","/api/licenses",{"assetId":aid,"licenseeName":"NoCom Co","licenseType":"NON_EXCLUSIVE","usageCategory":"EDITORIAL","territory":"US","commercialAllowed":False,"startDate":"2026-01-01","endDate":"2027-01-01","royaltyRate":5,"flatFee":0},token=tok)
s,u=call("POST","/api/usage",{"assetId":aid,"licenseId":l['id'],"usedBy":"AdCo","usageType":"COMMERCIAL","territory":"US","notes":"ad"},token=tok)
ok("flagged usage",s==200 and u.get('authorized')==False,u.get('authorizationNote'))
s,incs=call("GET","/api/incidents",token=tok)
ok("incident auto-created",s==200 and any(i.get('usageId')==u['id'] for i in incs), len(incs))
inc_id=[i['id'] for i in incs if i.get('usageId')==u['id']][0]
s,res=call("POST",f"/api/incidents/{inc_id}/resolve",{"status":"RESOLVED","resolutionNotes":"Reviewed and closed"},token=tok)
ok("incident resolved",s==200 and res.get('status')=='RESOLVED',res)
# notifications
s,nl=call("GET","/api/notifications",token=tok)
ok("notifications exist",s==200 and len(nl)>=1,len(nl))
s,nr=call("POST",f"/api/notifications/{nl[0]['id']}/read",token=tok)
ok("notification read",s==200 and nr.get('readFlag')==True,nr.get('readFlag'))
# hash verify
s,v=call("POST",f"/api/assets/{aid}/verify-hash",{"sha256":sha},token=tok)
ok("hash verify match",s==200 and v.get('match')==True,v)
s,v2=call("POST",f"/api/assets/{aid}/verify-hash",{"sha256":"deadbeef"},token=tok)
ok("hash verify mismatch",s==200 and v2.get('match')==False,v2.get('match'))
# projects
s,p=call("POST","/api/projects",{"name":"Launch Campaign","description":"Q4"},token=tok)
ok("project create",s==200 and p.get('id'),p)
s,pl=call("GET","/api/projects",token=tok)
ok("project list",s==200 and len(pl)>=1,len(pl))
# dashboard includes openIncidents
s,d=call("GET","/api/dashboard",token=tok)
ok("dashboard openIncidents",s==200 and 'openIncidents' in d, d.get('openIncidents'))
