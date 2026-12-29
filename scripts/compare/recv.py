import http.server, urllib.parse, os
OUT='/tmp/mdx-compare/cmp/'
class H(http.server.BaseHTTPRequestHandler):
    def _c(self):
        self.send_header('Access-Control-Allow-Origin','*'); self.send_header('Access-Control-Allow-Headers','*'); self.send_header('Access-Control-Allow-Private-Network','true')
    def do_OPTIONS(self): self.send_response(204); self._c(); self.end_headers()
    def do_POST(self):
        n=urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)['n'][0]
        b=self.rfile.read(int(self.headers['Content-Length'])); open(OUT+n+'.json','wb').write(b)
        self.send_response(200); self._c(); self.end_headers(); self.wfile.write(b'ok')
    def do_GET(self):
        b=open('/tmp/mdx-compare/collect.js','rb').read()
        self.send_response(200); self._c(); self.send_header('Content-Type','text/javascript'); self.end_headers(); self.wfile.write(b)
    def log_message(self,*a): pass
http.server.HTTPServer(('127.0.0.1',4499),H).serve_forever()
