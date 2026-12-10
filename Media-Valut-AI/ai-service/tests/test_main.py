from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    r = client.get('/health')
    assert r.status_code == 200
    assert r.json()['status'] == 'ok'

def test_analyze_text():
    r = client.post('/analyze', files={'file': ('hello.txt', b'hello world', 'text/plain')}, data={'filename':'hello.txt','contentType':'text/plain'})
    assert r.status_code == 200
    j = r.json()
    assert j['status'] == 'ok'
    assert j['mediaKind'] == 'document'
