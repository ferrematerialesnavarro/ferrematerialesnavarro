"""Genera un mapa de códigos de pedido desde una lista verificada, sin editar NAVARRO_DB.
Uso: python tools/navarro_importar_proveedor_v3182.py lista.csv catalogo-navarro-v71.js mapa.json
CSV UTF-8 con encabezados ean,codigo,clave,fuente. Solo coincidencia exacta EAN,
sin aproximación de nombre, sin inferir códigos desde las fotos. Revisar mapa antes de publicarlo.
"""
import csv,json,re,sys
from pathlib import Path
from collections import defaultdict
from urllib.parse import urlparse
def load_catalog(path):
    raw=Path(path).read_text(encoding='utf-8-sig')
    i=raw.index('window.NAVARRO_DB=')+len('window.NAVARRO_DB=')
    rows,_=json.JSONDecoder().raw_decode(raw[i:].lstrip())
    return {str(r[0]) for r in rows}
def build(rows,ids):
    candidates=defaultdict(set)
    for r in rows:
        ean,code,key,source=(str(r.get(k) or '').strip() for k in ('ean','codigo','clave','fuente'))
        if ean not in ids or not re.fullmatch(r'\d{12,14}',ean) or not re.fullmatch(r'\d{4,6}',code) or not re.fullmatch(r'[A-Z0-9+./-]{2,35}',key) or not source:
            continue
        candidates[ean].add((code,key,source))
    out={}
    bycode=defaultdict(set)
    conflicts=[]
    for ean,items in candidates.items():
        pairs={(code,key) for code,key,_ in items}
        if len(pairs)!=1:
            conflicts.append(ean)
            continue
        code,key,source=sorted(items)[0]
        out[ean]={'code':code,'key':key,'source':source}
        bycode[code].add(ean)
    for code,ids in bycode.items():
        if len(ids)>1:
            for ean in ids:
                conflicts.append(ean)
                out.pop(ean,None)
    return out,sorted(set(conflicts))
if __name__=='__main__':
    if len(sys.argv)!=4: raise SystemExit(__doc__)
    with open(sys.argv[1],encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        if not {'ean','codigo','clave','fuente'}<=set(reader.fieldnames or []): raise SystemExit('Encabezados requeridos: ean,codigo,clave,fuente')
        result,conflicts=build(reader,load_catalog(sys.argv[2]))
    if not result: raise SystemExit('No hay correspondencias exactas.')
    output=Path(sys.argv[3])
    if output.exists(): raise SystemExit('El archivo de salida ya existe; no se sobrescribe.')
    output.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'coincidencias':len(result),'conflictos_excluidos':conflicts},ensure_ascii=False))
