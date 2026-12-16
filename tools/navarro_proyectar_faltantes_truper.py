#!/usr/bin/env python3
"""Regenera únicamente pares EAN/código/claves de pedido desde el ZIP privado V3183."""
import argparse, json, re, zipfile
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('zip',type=Path)
parser.add_argument('output',type=Path)
args=parser.parse_args()
with zipfile.ZipFile(args.zip) as archive:
    rows=json.loads(archive.read('propuesta/publico.json'))
codes=set()
out=[]
for ean,row in sorted(rows.items()):
    code,key=row['code'],row['key'].strip()
    if not re.fullmatch(r'\d{12,14}',ean) or not re.fullmatch(r'\d{4,6}',code) or code in codes:
        raise ValueError('Par EAN/código no válido o repetido')
    if not key or len(key)>35 or re.search(r'[\x00-\x1f]',key):
        raise ValueError('Clave comercial no válida')
    codes.add(code);out.append([ean,code,key])
args.output.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print(len(out),'pares; sin precios, costos ni inventario.')
