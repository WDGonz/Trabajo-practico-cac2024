// Ejecutar desde la raíz del proyecto con node --test tests/tienda.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const main = {focus(){}, querySelector(){}}
const context = vm.createContext({
  document:{querySelector:s=>s==='main'?main:{lastChild:{},content:''},querySelectorAll:()=>[]},
  location:{hash:'',hostname:'wdgonz.github.io',protocol:'https:'},
  localStorage:{getItem(){},setItem(){}},window:{},scrollTo(){},URLSearchParams
})
const run = src => vm.runInContext(src,context)
for(const name of ['catalogo','tienda']) run(fs.readFileSync('js/'+name+'.js','utf8'))
function view(hash){
  context.location.hash='#'+hash
  run('render()')
  return main.innerHTML
}

test('catálogo coherente con los precios de Express',()=>{
  const server=fs.readFileSync('js/server.js','utf8')
  const prices=server.match(/const PRODUCT_PRICES = (\{[^}]+\})/)[1]
  assert.deepEqual(run('Object.fromEntries(products.map(p=>[p.key,p.price]))'),run('('+prices+')'))
  assert.match(view('inicio'),/Explorar catálogo/)
  assert.match(view('catalogo?uso=Gaming'),/3 resultados/)
  assert.match(view('catalogo?q=ryzen'),/2 resultados/)
  assert.match(view('catalogo?ram=8&max=700000'),/1 resultados/)
  assert.match(view('producto?id=2'),/Banghó/)
  assert(!view('catalogo?q=%3Cimg%3E').includes('<img>'))
})
test('comparación y carrito en el sitio estático',()=>{
  run('compare=[1,2];cart={0:2,2:1}')
  assert.match(view('comparar'),/MSI Modern/)
  assert.equal(run('total()'),3650000)
  assert.match(view('compra'),/mailto:/)
  assert(!view('cuenta').includes('type="password"'))
})
test('el pedido autenticado usa el contrato de /enviar',async()=>{
  const review={hidden:false}
  const button={}
  const form={dataset:{api:'pedidos'},querySelector:sel=>sel==='button'?button:{}}
  const payload={nombre:'Ada',apellido:'Prueba',email:'a@example.com',celular:'123',direccion:'Calle 1',ciudad:'Córdoba',cp:'5000',metodoPago:'Transferencia bancaria'}
  context.FormData=class {constructor(){return Object.entries(payload)}}
  context.document.querySelector=s=>s==='#review'?review:{lastChild:{},content:''}
  context.location.hostname='localhost'
  let request
  context.fetch=async(url,opts)=>{
    if(url==='/api/productos')return {json:async()=>run('Object.fromEntries(products.map(p=>[p.key,p.price]))')}
    request={url,...opts}
    return {ok:true,headers:{get:()=> 'application/json'},json:async()=>({orderId:9,total:3650000})}
  }
  context.localStorage.getItem=k=>k==='portatilpro_token'?'test':null
  const isolated=vm.createContext({...context,window:{},document:{...context.document,querySelector:s=>s==='main'?main:context.document.querySelector(s)}})
  for(const name of ['catalogo','tienda'])vm.runInContext(fs.readFileSync('js/'+name+'.js','utf8'),isolated)
  vm.runInContext('cart={0:2,2:1}',isolated)
  await isolated.document.onsubmit({preventDefault(){},target:form})
  assert.equal(request.url,'/enviar')
  assert.equal(request.headers.Authorization,'Bearer test')
  const sent=JSON.parse(request.body)
  assert.equal(sent.producto,'Notebook Gamer ASUS TUF Gaming F15')
  assert.equal(sent.otroProducto,'Notebook Gamer Bangho')
  assert.equal(sent.cantidad,2)
  assert.equal(sent.otraCantidad,1)
  assert.equal(sent.direccion,'Calle 1, Córdoba, 5000')
  assert.match(main.innerHTML,/Pedido #9 registrado/)
})
