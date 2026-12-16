// Ejecutar desde la raíz del proyecto con node --test tests/tienda.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const main = {focus(){}, querySelector(){}}
const about = fs.readFileSync('index.html','utf8').match(/<template id="sobre-nosotros">([\s\S]+?)<\/template>/)[1]
const context = vm.createContext({
  document:{querySelector:s=>s==='main'?main:s==='#sobre-nosotros'?{innerHTML:about}:{lastChild:{},content:''},querySelectorAll:()=>[]},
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
  context.location.hostname='localhost'
  let request
  context.fetch=async(url,opts)=>{
    if(url==='/api/productos')return {json:async()=>run('Object.fromEntries(products.map(p=>[p.key,p.price]))')}
    request={url,...opts}
    return {ok:true,headers:{get:()=> 'application/json'},json:async()=>({orderId:9,total:3650000})}
  }
  context.localStorage.getItem=k=>k==='portatilpro_token'?'test':null
  const isolated=vm.createContext({...context,window:{},document:{...context.document,querySelector:s=>s==='#review'?review:context.document.querySelector(s)}})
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

test('Sobre nosotros muestra los cuatro perfiles, el mapa y el acceso desde la URL anterior',()=>{
  const html=view('nosotros')
  assert.equal(html.match(/<details /g).length,4)
  for(const name of ['Walter Daniel Gonzalez','Emilio Martinez','Pablo Puig','Jorge Ariel Saravia']) assert.ok(html.includes(name))
  assert.ok(html.includes('google.com/maps/embed'))
  assert.ok(fs.readFileSync('pages/sobrenos.html','utf8').includes('#nosotros'))
})

test('actualizar precios conserva la biografía abierta',async()=>{
  const page={focus(){},querySelector(){}}
  const isolated=vm.createContext({...context,window:{},location:{hash:'#nosotros',hostname:'localhost',protocol:'https:'},
    document:{...context.document,querySelector:s=>s==='main'?page:context.document.querySelector(s)},
    fetch:async()=>({json:async()=>vm.runInContext('Object.fromEntries(products.map(p=>[p.key,p.price+1]))',isolated)})})
  for(const name of ['catalogo','tienda'])vm.runInContext(fs.readFileSync('js/'+name+'.js','utf8'),isolated)
  const price=vm.runInContext('products[0].price',isolated)
  page.innerHTML=page.innerHTML.replace('<details ','<details open ')
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(vm.runInContext('products[0].price',isolated),price+1)
  assert.match(page.innerHTML,/<details open /)
})

test('el tema se conserva al recargar y se puede volver al modo claro',()=>{
  const values=new Map()
  const localStorage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)}
  function loadTheme(animate=false,transition){
    const root={dataset:{},style:{setProperty(k,v){this[k]=v}}}
    const button={getBoundingClientRect:()=>({left:780,top:40,width:40,height:40}),setAttribute(k,v){this[k]=v},addEventListener(k,fn){this[k]=fn}}
    const document={startViewTransition:transition,documentElement:root,getElementById:()=>button,addEventListener:(k,fn)=>fn()}
    vm.runInNewContext(fs.readFileSync('js/tema.js','utf8'),{document,localStorage,window:{matchMedia:()=>({matches:animate})},innerWidth:1000,innerHeight:660})
    return {root,button}
  }
  const first=loadTheme()
  assert.equal(first.button['aria-pressed'],'false')
  first.button.click()
  assert.equal(first.root.dataset.theme,'dark')
  const second=loadTheme()
  assert.equal(second.button['aria-pressed'],'true')
  second.button.click()
  assert.equal(loadTheme().root.dataset.theme,'light')
  const reduced=loadTheme(false,()=>assert.fail('Movimiento reducido'))
  reduced.button.click()
  assert.equal(reduced.root.dataset.fade,'false')
  const fallback=loadTheme(true)
  fallback.button.click()
  assert.equal(fallback.root.dataset.fade,'true')
  const wave=loadTheme(true,apply=>{
    apply()
    return {finished:Promise.resolve()}
  })
  wave.button.click()
  assert.equal(wave.root.style['--theme-origin'],'800px 60px')
  assert.equal(wave.root.style['--theme-radius'],'1000px')
  assert.equal(wave.root.dataset.theme,'dark')
})

test('la animación de portada se puede pausar y conserva el enlace al producto',async()=>{
  const home=view('inicio')
  assert.match(home,/class="featured-device" href="#producto\?id=0"/)
  assert.match(home,/class="lid"/)
  assert.match(home,/id="motion" aria-label="Pausar animación"/)
  let paused=false
  const hero={classList:{toggle(name){assert.equal(name,'paused');return paused=!paused}}}
  const button={id:'motion',closest:()=>hero,setAttribute(k,v){this[k]=v}}
  const event={target:{closest:()=>button}}
  await main.onclick(event)
  assert.equal(button['aria-label'],'Reanudar animación')
  await main.onclick(event)
  assert.equal(button['aria-label'],'Pausar animación')
  assert.doesNotMatch(view('nosotros'),/id="motion"/)
})
