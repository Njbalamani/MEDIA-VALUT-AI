import os
﻿import json, urllib.request, urllib.error, io, sys, os
from PIL import Image
BASE=os.environ.get("BASE","http://127.0.0.1:8082")
results=[]
def rec(name, ok, detail=""):
    results.append({"test":name,"pass":bool(ok),"detail":str(detail)[:300]})
    print(("PASS" if ok else "FAIL") + " | " + name + " | " + str(detail)[:200])

def call(method, path, data=None, token=None, content_type="application/json"):
    headers={}
    if token: headers["Authorization"]="Bearer "+token
    body=None
    if data is not None:
        if content_type=="application/json":
            body=json.dumps(data).encode(); headers["Content-Type"]="application/json"
        else:
            body=data; headers["Content-Type"]=content_type
    req=urllib.request.Request(BASE+path, data=body, headers=headers, method=method)
    try:
        r=urllib.request.urlopen(req, timeout=15)
        b=r.read()
        try: return r.status, json.loads(b)
        except: return r.status, b.decode(errors="ignore")
    except urllib.error.HTTPError as e:
        b=e.read()
        try: return e.code, json.loads(b)
        except: return e.code, b.decode(errors="ignore")

s,d=call("GET","/actuator/health")
rec("backend health", s==200 and isinstance(d,dict) and d.get("status")=="UP", d)
s,admin=call("POST","/api/auth/login", {"email":"admin@mediavault.ai","password":"Admin@123"})
rec("login admin", s==200 and "token" in admin, {k:admin.get(k) for k in ("email","role","fullName")} if isinstance(admin,dict) else admin)
at=admin.get("token") if isinstance(admin,dict) else None
s,d=call("POST","/api/auth/login", {"email":"admin@mediavault.ai","password":"wrong"})
rec("invalid login rejected", s==401, d)
s,d=call("GET","/api/auth/me", token=at)
rec("auth/me", s==200 and d.get("email")=="admin@mediavault.ai", d)
s,d=call("GET","/api/assets")
rec("unauth assets blocked", s==401 or s==403, (s,d))
s,d=call("GET","/api/assets", token="bad.token.value")
rec("invalid token blocked", s==401 or s==403, (s,d))
import uuid
email=f"test{uuid.uuid4().hex[:6]}@example.com"
s,reg=call("POST","/api/auth/register", {"email":email,"password":"Test@1234","fullName":"Test User","role":"CREATOR"})
rec("register user", s==200 and "token" in reg, {k:reg.get(k) for k in ("email","role")} if isinstance(reg,dict) else reg)
ut=reg.get("token") if isinstance(reg,dict) else None

boundary="----MVBoundary7MA4YWxkTrZu0gW"
def part(name, value, filename=None, content_type=None):
    lines=[f"--{boundary}".encode()]
    if filename:
        lines.append(f'Content-Disposition: form-data; name="{name}"; filename="{filename}"'.encode())
        lines.append(f"Content-Type: {content_type or 'application/octet-stream'}".encode())
    else:
        lines.append(f'Content-Disposition: form-data; name="{name}"'.encode())
    lines.append(b""); lines.append(value if isinstance(value,bytes) else str(value).encode())
    return b"\r\n".join(lines)
img=Image.new('RGB',(64,48),(200,120,80)); buf=io.BytesIO(); img.save(buf, format='PNG'); png=buf.getvalue()
body=b"\r\n".join([part("file", png, "sample.png","image/png"),part("title","Test Poster"),part("description","Integration test asset"),part("tags","test,poster"),f"--{boundary}--".encode(), b""])
s,asset=call("POST","/api/assets", data=body, token=ut, content_type=f"multipart/form-data; boundary={boundary}")
rec("upload asset", s==200 and isinstance(asset,dict) and asset.get("id"), {k:asset.get(k) for k in ("id","title","mediaType","sha256")} if isinstance(asset,dict) else (s,asset))
asset_id=asset.get("id") if isinstance(asset,dict) else None
s,items=call("GET","/api/assets", token=ut)
rec("list assets", s==200 and isinstance(items,list) and any(i.get("id")==asset_id for i in items), f"count={len(items) if isinstance(items,list) else items}")
s,items=call("GET","/api/assets?q=Poster", token=ut)
rec("search assets", s==200 and isinstance(items,list) and len(items)>=1, f"count={len(items) if isinstance(items,list) else items}")
s,detail=call("GET",f"/api/assets/{asset_id}", token=ut)
aiok = isinstance(detail,dict) and isinstance(detail.get("aiAnalysis"),dict)
rec("asset detail + AI analysis", s==200 and aiok, {"aiStatus": detail.get("aiAnalysis",{}).get("status"), "mediaKind": detail.get("aiAnalysis",{}).get("mediaKind"), "hasHash": bool(detail.get("aiAnalysis",{}).get("perceptualHash"))} if isinstance(detail,dict) else detail)
req=urllib.request.Request(BASE+f"/api/assets/{asset_id}/download")
try:
    r=urllib.request.urlopen(req, timeout=15); data=r.read(); ct=r.headers.get("Content-Type","")
    rec("download asset", r.status==200 and len(data)>100 and "image" in ct.lower(), {"bytes":len(data),"contentType":ct})
except Exception as e:
    rec("download asset", False, e)
s,own=call("POST",f"/api/assets/{asset_id}/ownership", {"rightsHolderName":"Ari Creator","rightsHolderEmail":"creator@mediavault.ai","ownershipPercent":100,"proofReference":"CONTRACT-001"}, token=ut)
rec("add ownership", s==200 and isinstance(own,dict) and own.get("rightsHolderName")=="Ari Creator", own)
s,lic=call("POST","/api/licenses", {"assetId":asset_id,"licenseeName":"Acme Media","licenseType":"NON_EXCLUSIVE","usageCategory":"COMMERCIAL","territory":"GLOBAL","commercialAllowed":True,"startDate":"2026-01-01","endDate":"2027-01-01","royaltyRate":12.5,"flatFee":500}, token=ut)
rec("create license", s==200 and isinstance(lic,dict) and lic.get("status")=="ACTIVE", {k:lic.get(k) for k in ("id","status","royaltyRate","assetTitle")} if isinstance(lic,dict) else (s,lic))
lic_id=lic.get("id") if isinstance(lic,dict) else None
s,elic=call("POST","/api/licenses", {"assetId":asset_id,"licenseeName":"Old Co","licenseType":"NON_EXCLUSIVE","usageCategory":"EDITORIAL","territory":"US","commercialAllowed":False,"startDate":"2020-01-01","endDate":"2020-12-31","royaltyRate":5,"flatFee":0}, token=ut)
rec("expired license status", s==200 and isinstance(elic,dict) and elic.get("status")=="EXPIRED", {k:elic.get(k) for k in ("id","status","endDate")} if isinstance(elic,dict) else (s,elic))
s,lics=call("GET","/api/licenses", token=ut)
rec("list licenses", s==200 and isinstance(lics,list) and len(lics)>=2, f"count={len(lics) if isinstance(lics,list) else lics}")
s,roy=call("POST","/api/royalties", {"licenseId":lic_id,"grossRevenue":2000,"periodLabel":"2026-Q2"}, token=ut)
rec("create royalty", s==200 and isinstance(roy,dict) and abs(float(roy.get("amountDue",0)) - 250.0) < 0.01, roy)
s,roys=call("GET","/api/royalties", token=ut)
rec("list royalties", s==200 and isinstance(roys,list) and len(roys)>=1, f"count={len(roys) if isinstance(roys,list) else roys}")
s,dash=call("GET","/api/dashboard", token=ut)
rec("dashboard", s==200 and isinstance(dash,dict) and dash.get("totalAssets",0)>=1, {k:dash.get(k) for k in ("totalAssets","activeLicenses","expiringSoon","totalRoyaltyDue")} if isinstance(dash,dict) else dash)
s,aud=call("GET","/api/audit", token=ut)
rec("audit log", s==200 and isinstance(aud,list) and len(aud)>=3, f"count={len(aud) if isinstance(aud,list) else aud}")
s,ah=call("GET","/api/ai/health", token=ut)
rec("ai health via backend", s==200 and isinstance(ah,dict) and ah.get("status")=="ok", ah)
s,detail2=call("GET",f"/api/assets/{asset_id}", token=ut)
rec("persistence/detail reload", s==200 and isinstance(detail2,dict) and detail2.get("asset",{}).get("id")==asset_id and len(detail2.get("ownerships",[]))>=1 and len(detail2.get("licenses",[]))>=2, {"ownerships":len(detail2.get("ownerships",[])),"licenses":len(detail2.get("licenses",[]))} if isinstance(detail2,dict) else detail2)
passed=sum(1 for r in results if r["pass"]); failed=sum(1 for r in results if not r["pass"])
print(f"SUMMARY: {passed} passed, {failed} failed, {len(results)} total")
open(r"os.path.join(ROOT,'docs','api_test_results.json')","w",encoding="utf-8").write(json.dumps({"base":BASE,"results":results,"summary":{"passed":passed,"failed":failed,"total":len(results)}},indent=2))
