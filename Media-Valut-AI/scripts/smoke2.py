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
tok=admin['token']; ok("login",s==200,admin.get('role'))
# upload
boundary="----B"
def part(name,value,filename=None,ct=None):
    lines=[f"--{boundary}".encode()]
    if filename:
        lines.append(f'Content-Disposition: form-data; name="{name}"; filename="{filename}"'.encode()); lines.append(f"Content-Type: {ct}".encode())
    else: lines.append(f'Content-Disposition: form-data; name="{name}"'.encode())
    lines.append(b""); lines.append(value if isinstance(value,bytes) else str(value).encode()); return b"\r\n".join(lines)
img=Image.new('RGB',(32,32),(10,200,100)); buf=io.BytesIO(); img.save(buf,format='PNG')
body=b"\r\n".join([part('file',buf.getvalue(),'b.png','image/png'),part('title','Big Feature Asset'),part('description','d'),part('tags','t'),f"--{boundary}--".encode(),b""])
s,a=call("POST","/api/assets",data=body,token=tok,content_type=f"multipart/form-data; boundary={boundary}")
ok("upload",s==200 and a.get('id'),a.get('id')); aid=a['id']
# license
s,l=call("POST","/api/licenses",{"assetId":aid,"licenseeName":"Globex","licenseType":"NON_EXCLUSIVE","usageCategory":"COMMERCIAL","territory":"GLOBAL","commercialAllowed":True,"startDate":"2026-01-01","endDate":"2026-12-31","royaltyRate":10,"flatFee":0},token=tok)
ok("license create",s==200 and l.get('status')=='ACTIVE',l)
lid=l['id']
# usage authorized
s,u=call("POST","/api/usage",{"assetId":aid,"licenseId":lid,"usedBy":"NewsSite","usageType":"PUBLISH","territory":"US","notes":"web"},token=tok)
ok("usage authorized",s==200 and u.get('authorized')==True,u)
# usage flagged (commercial not allowed) - make non-commercial license
s,l2=call("POST","/api/licenses",{"assetId":aid,"licenseeName":"Local","licenseType":"NON_EXCLUSIVE","usageCategory":"EDITORIAL","territory":"US","commercialAllowed":False,"startDate":"2026-01-01","endDate":"2027-01-01","royaltyRate":5,"flatFee":0},token=tok)
s,u2=call("POST","/api/usage",{"assetId":aid,"licenseId":l2['id'],"usedBy":"AdCo","usageType":"COMMERCIAL","territory":"US","notes":"ad"},token=tok)
ok("usage flagged commercial",s==200 and u2.get('authorized')==False,u2.get('authorizationNote'))
# renew
s,lr=call("POST",f"/api/licenses/{lid}/action",{"action":"RENEW","newEndDate":"2028-01-01"},token=tok)
ok("license renew",s==200 and lr.get('status')=='ACTIVE' and lr.get('endDate')=='2028-01-01',lr)
# revoke
s,lv=call("POST",f"/api/licenses/{lid}/action",{"action":"REVOKE"},token=tok)
ok("license revoke",s==200 and lv.get('status')=='REVOKED',lv)
# royalty + pay
s,roy=call("POST","/api/royalties",{"licenseId":l2['id'],"grossRevenue":1000,"periodLabel":"2026-Q4"},token=tok)
ok("royalty create",s==200 and abs(roy.get('amountDue',0)-50.0)<0.01,roy)
s,paid=call("POST",f"/api/royalties/{roy['id']}/pay",token=tok)
ok("royalty pay",s==200 and paid.get('status')=='PAID',paid)
# dashboard new fields
s,d=call("GET","/api/dashboard",token=tok)
ok("dashboard new fields",s==200 and 'usageEvents' in d and 'unauthorizedUsage' in d and 'alerts' in d, {k:d.get(k) for k in ('usageEvents','unauthorizedUsage','totalAssets','activeLicenses')})
# usage list
s,ul=call("GET","/api/usage",token=tok)
ok("usage list",s==200 and isinstance(ul,list) and len(ul)>=2,len(ul) if isinstance(ul,list) else ul)
