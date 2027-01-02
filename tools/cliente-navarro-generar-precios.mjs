// Genera un SQL para revisión manual, no conecta ni modifica bases de datos.
// node tools/cliente-navarro-generar-precios.mjs [archivo-precios-oficiales.json] > precios.sql
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'../navarro360-movil');
const ctx=vm.createContext({window:{}});
for(const file of ['catalogo-navarro-v71.js','actualizacion-catalogo-20261123.js'])
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file,timeout:10000});
const official=JSON.parse(fs.readFileSync(process.argv[2]||path.join(root,'precios-oficiales-v3039.json'),'utf8'));
if(official.version!==3039||!Array.isArray(official.rows))throw Error('Exportación de precios inválida');
const prices=new Map(official.rows.map(([id,cents])=>[String(id),cents]));
const seen=new Set(),rows=[];
for(const [raw,name,price] of ctx.window.NAVARRO_DB){
 const codigo=String(raw),centavos=prices.get(codigo)??Math.round(Number(price)*100);
 if(!/^\d{5,30}$/.test(codigo)||codigo==='00000'||!Number.isSafeInteger(centavos)||centavos<1||centavos>99999999||seen.has(codigo))continue;
 seen.add(codigo);rows.push({codigo,nombre:String(name),centavos});
}
if(rows.length<1000)throw Error('Catálogo incompleto');
console.log('-- Revisar vigencia de precios y productos participantes antes de ejecutar.');
console.log('begin;');
for(let i=0;i<rows.length;i+=500){
 const json=JSON.stringify(rows.slice(i,i+500));if(json.includes('$navdata$'))throw Error('Delimitador inválido');
 console.log(`insert into cliente_privado.productos(codigo,nombre,centavos)
 select codigo,nombre,centavos from jsonb_to_recordset($navdata$${json}$navdata$::jsonb)
 as x(codigo text,nombre text,centavos bigint)
 on conflict(codigo) do update set nombre=excluded.nombre,centavos=excluded.centavos,actualizado=now();`);
}
console.log('commit;');
console.error('Productos preparados:',rows.length);
