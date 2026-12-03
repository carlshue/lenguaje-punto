"""Servidor del editor.

En local (python servidor.py 8765 → http://localhost:8765) no usa caché, para ver siempre los ejemplos recién
generados, y guarda los favoritos en favoritos.json vía GET/POST /api/favoritos.

En producción (Railway u otro PaaS que defina PORT) escucha en 0.0.0.0, solo sirve los archivos públicos del editor
y los favoritos del repositorio son de solo lectura: cada visitante guarda los suyos en su navegador. Para permitir
escribir favoritos.json en el servidor, define FAVORITOS_ESCRITURA=1.
"""
import functools, http.server, json, os, posixpath, sys
from urllib.parse import unquote

RAIZ = os.path.dirname(os.path.abspath(__file__))
EN_PRODUCCION = "PORT" in os.environ
ESCRITURA = os.environ.get("FAVORITOS_ESCRITURA", "0" if EN_PRODUCCION else "1") == "1"

# Lo único que se publica: el editor, sus datos, las capturas y el informe. Nada de búsqueda/, test/, .git, etc.
PUBLICOS = {".html", ".css", ".js", ".png", ".svg", ".ico", ".pdf", ".json", ".webmanifest"}
CARPETAS_PRIVADAS = {"busqueda", "test"}


class Editor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if EN_PRODUCCION:
            # Los datos cambian solo con cada despliegue: caché corta y revalidación
            self.send_header("Cache-Control", "public, max-age=300")
        else:
            self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, formato, *a):
        if EN_PRODUCCION:
            sys.stderr.write("%s %s\n" % (self.address_string(), formato % a))

    def _publico(self, ruta):
        partes = [p for p in posixpath.normpath(unquote(ruta)).split("/") if p]
        if not partes:
            return True  # index.html
        if any(p.startswith(".") for p in partes) or partes[0] in CARPETAS_PRIVADAS:
            return False
        return os.path.splitext(partes[-1])[1].lower() in PUBLICOS

    def _json(self, codigo, datos):
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

    def do_GET(self):
        ruta = self.path.split("?")[0]
        if ruta == "/salud":
            return self._json(200, b'{"ok":true}')
        if ruta == "/api/favoritos":
            fichero = os.path.join(self.directory, "favoritos.json")
            datos = open(fichero, "rb").read() if os.path.exists(fichero) else b"[]"
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("X-Favoritos", "escritura" if ESCRITURA else "solo-lectura")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(datos)
            return
        if not self._publico(ruta):
            return self.send_error(404)
        super().do_GET()

    def do_HEAD(self):
        if not self._publico(self.path.split("?")[0]):
            return self.send_error(404)
        super().do_HEAD()

    def do_POST(self):
        if self.path.split("?")[0] != "/api/favoritos":
            return self.send_error(404)
        if not ESCRITURA:
            return self.send_error(403, "Favoritos de solo lectura en este servidor")
        largo = int(self.headers.get("Content-Length", 0))
        if largo > 5_000_000:
            return self.send_error(413)
        datos = self.rfile.read(largo)
        try:
            json.loads(datos)
        except ValueError:
            return self.send_error(400, "JSON no válido")
        with open(os.path.join(self.directory, "favoritos.json"), "wb") as f:
            f.write(datos)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    puerto = int(os.environ.get("PORT") or (sys.argv[1] if len(sys.argv) > 1 else 8765))
    host = "0.0.0.0" if EN_PRODUCCION else "127.0.0.1"
    servidor = http.server.ThreadingHTTPServer((host, puerto), functools.partial(Editor, directory=RAIZ))
    print(f"Editor en http://{host}:{puerto} ({'producción' if EN_PRODUCCION else 'local'}, "
          f"favoritos {'escritura' if ESCRITURA else 'solo lectura'})", flush=True)
    servidor.serve_forever()
