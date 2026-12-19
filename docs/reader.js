/* Camera Database, WangxAndy · CC BY-SA 4.0 */
(() => {
'use strict'
const db = window.CAMERA_DB
const $ = id => document.getElementById(id)
const isArchive = document.documentElement.dataset.place === 'archive'
const fileMode = location.protocol === 'file:'
const atRoot = isArchive ? '' : '../'
const rawBase = 'https://raw.githubusercontent.com/WangxAndy/Camera-Database/' + db.release + '/'
const local = fileMode || isArchive
const asset = path => (local ? atRoot : rawBase) + path
const displayName = x => x.type === 'lens' && !x.model.startsWith(x.brand) ? x.brand + ' ' + x.model : x.model
const pic = (id,key) => (isArchive ? 'docs/' : '') + 'p/' + id + '/' + key + '.webp'
const word = {
  skip:['跳到展品','Skip to object'], subline:['相机模型库','PHOTOGRAPHIC ARCHIVE'],
  gallery:['三维展柜','Gallery'],register:['年代目录','Register'],
  clear:['清空筛选','Reset'],all:['全部','All'],camera:['相机','Cameras'],lens:['镜头','Lenses'],
  brand:['镜头品牌','Lens maker'],system:['相机系统','System'],era:['年代','Decade'],mount:['卡口','Mount'],
  systems:['全部系统','All systems'],brands:['全部品牌','All makers'],mounts:['全部卡口','All mounts'],eras:['全部年代','All decades'],
  search:['搜索品牌、型号、卡口','Search models or mounts'],getdb:['下载数据库 ↓','Database ↓'],restore:['恢复视角','Reset view'],
  smaller:['缩小','Zoom out'],bigger:['放大','Zoom in'],enlarge:['全屏查看','Expand view'],done:['关闭','Close'],
  choose:['选择展品','Browse'],none:['没有匹配的型号','No matches'],prev:['上一件','Previous'],next:['下一件','Next'],
  first:['由早到晚','Oldest first'],last:['由晚到早','Newest first'],date:['年份','Year'],
  size:['模型外包尺寸','Bounds'],width:['机身标称宽度','Body width'],lensName:['配套镜头','Fitted lens'],film:['胶卷','Film'],
  example:['参照实物','Reference'],fullPhoto:['查看原图 ↗','Full size ↗'],focal:['焦距','Focal length'],speed:['最大光圈','Max aperture'],
  surfaces:['三角面','Triangles'],lensMaker:['镜头品牌','Lens maker'],
  bundle:['整包下载','Model kit'],download:['下载模型','Download model'],together:['搭配展出','Shown together'],sources:['参考资料','Sources'],
  link:['复制条目链接','Copy link'],copied:['已复制','Copied'],report:['反馈细节 ↗','Suggest a correction ↗'],
  research:['已有资料，模型待制作','Indexed, awaiting a model'],
  researchNote:['可在下方查阅资料来源。切到三维展柜，只看可以下载的模型。','Open the sources below for this entry. The gallery shows the models available to download.'],
  unknown:['年份待核','Undated'],fixed:['固定镜头','Fixed lens'],
  notice:['依据照片重建，建模使用 AI 辅助。尺寸及玻璃曲面含估算。','AI-assisted reconstructions from photographs. Dimensions and glass surfaces are approximate.'],
  open3D:['查看 3D','View 3D'],showPhoto:['看渲染图','Studio views'],local3d:['打开 GLB','Open GLB'],localHint:['从解压的模型文件夹中选择 ','In the extracted archive choose '],
  help:['点击图片放大，拖动查看细节','Click to zoom, drag to inspect'],
  help3d:['拖动旋转，双指缩放或平移','Drag to orbit. Pinch to zoom. Pan with two fingers.'],
  helpAlt:['拖动旋转，滚轮缩放，按住 Shift 平移','Drag to orbit, scroll to zoom, Shift-drag to pan'],
  load:['正在读取模型…','Opening model…'],cancel:['取消','Cancel'],
  badFile:['请选择此版本的原始模型文件','Select the original model for this edition'],
  fail:['模型未能加载，可重试或直接下载 GLB','Could not load the model. Retry or download the GLB.'],
  glfail:['当前浏览器无法启动 WebGL 2，可查看渲染图或下载模型。','WebGL 2 unavailable. Try the studio renders or download the model.'],
  pickImg:['渲染角度','Studio angles'],views:['视图','Views'],photo:['实物参考','Reference views'],citation:['资料','Documentation'],
  space:['模型已载入','Model loaded'],listed:['款',' records'],available:['件',' models'],lang:['Switch to English','切换为中文'],
  count:['条目','Record'],match:['型号','Model'],by:['系统','System'],mounthelp:['卡口为系列名称，具体兼容性须按版本核对。','The mount is a family label. Check compatibility by version.'],
  assembly:['装配视图','Assembly'],kit:['整机','Kit'],spread:['分解','Explode'],
  hood:['取景罩','Finder hood'],folded:['合罩','Closed'],opened:['开罩','Open'],ground:['俯看','Top'],filmDoor:['开后盖','Open back'],shortDoor:['后盖','Film'],filmPath:['查看胶卷仓及收片轴','Inspect film chamber and take-up spool'],
  changeLens:['更换镜头','Change lens'],stock:['套机','kit'],loose:['单独下载镜头','Lens file'],
  swapFailed:['镜头未载入，已保留原装配','Could not load the lens. Previous assembly kept.'],
  changing:['正在更换镜头…','Fitting lens…'],
  optical:['光学结构','Lens construction'],entire:['整镜','Lens'],train:['镜组','Glass'],
  section:['原位镜组','In place'],group:['整组','Groups'],element:['单片','Elements'],lift:['虚拟移出','Lift out'],
  selectGlass:['选择镜片','Choose glass'],seat:['放回','Return'],study:['单独查看','Isolate'],
  extension:['皮腔','Draw'],incline:['俯仰','Tilt'],standard:['皮腔与镜头座','Bellows and standard'],
  reverse:['反装','Reverse'],reverseLabel:['反装镜头','Reverse lens'],neutral:['复位','Reset'],
  extendFirst:['先拉开皮腔','Extend the bellows first'],seatBoard:['收起皮腔并正装镜头','Retract bellows and seat lens normally'],
  rearScreen:['翻折屏','Rear screen'],tilt:['翻屏','Tilt'],foldDisplay:['合上屏幕','Close screen'],tiltDisplay:['翻起屏幕','Tilt screen'],
  ring:['对焦环','Focus ring'],manual:['手动对焦','Manual focus'],automatic:['自动对焦','Autofocus'],
  benchNote:['镜片移出仅作结构演示','Virtual separation for study'],
  component:['单件','Part'],partsLabel:['单独查看部件','Isolate component'],
  offline:['离线查看','Offline view'],sourcefile:['Blender 源文件','Blender source']
}
const chinese = /^zh\b/i.test(navigator.language)
let lang = new URLSearchParams(location.search).get('lang')
if (!['zh','en'].includes(lang)) {
  try { lang = localStorage.getItem('camera-db.language') } catch (_) {}
  if (!['zh','en'].includes(lang)) lang = chinese ? 'zh' : 'en'
}
const tr = key => word[key][lang === 'zh' ? 0 : 1]
const yearText = r => r.year || tr('unknown')
const mountText = r => r.mount === 'Fixed' ? tr('fixed') : r.mount
const names = {Leica:'徕卡',Hasselblad:'哈苏',Rollei:'禄来',Pentax:'宾得',Nikon:'尼康',Kodak:'柯达',Zeiss:'蔡司','Schneider-Kreuznach':'施耐德'}
const localized = name => lang==='zh' && names[name] ? names[name]+' '+name : name
const order = ['Leica','Hasselblad','Rollei','Nikon','Pentax']
const unique = a => [...new Set(a)]
const records = db.records
const byId = Object.fromEntries(records.map(r => [r.id,r]))
const norm = s => s.normalize('NFKD').toLowerCase().replace(/ƒ/g,'f').replace(/[^\p{L}\p{N}]/gu,'')
const words = {}
for (const r of records) {
  const o = db.objects[r.id]
  words[r.id] = [r.id,r.system,r.brand,r.model,r.category,r.mount,names[r.system],names[r.brand],
    r.year,r.film,r.variant,r.mount==='Fixed'?'固定镜头':'',r.system==='Rollei'?'陆莱禄莱':'',o?.lens].filter(Boolean).map(s=>norm(String(s))).join(' ')
}
let type = 'all', mode='gallery', id='', seq=[], reverse=false, slide=0, renderKey=0
let renderer=null, busy=null, generation=0, zoom=1, move=[0,0], moved=false, touch=new Map(), hold=null
let exchange=null,extraId='',cache=new Map(),messageTimer=0
const drawer=window.matchMedia('(max-width:800px)')
const facets=['system','era','maker','mount']
const $stage=$('stage'), photo=$('mainPhoto')
function html(name,text,css) {
  const el=document.createElement(name)
  if(text!==null && text!==undefined) el.textContent=text
  if(css) el.className=css
  return el
}
function icon(k) {
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use')
  svg.setAttribute('aria-hidden','true');use.setAttribute('href','#s-'+k);svg.append(use)
  return svg
}
function link(text,url,blank=true) {
  const a=html('a',text);a.href=url
  if(blank){a.target='_blank';a.rel='noreferrer'}
  return a
}
function image(url) {
  const im=html('img');im.alt='';im.loading='lazy';im.decoding='async';im.src=url
  return im
}
function describe(el,text){el.title=text;el.setAttribute('aria-label',text)}
function buttonState(el,state){el.setAttribute('aria-pressed',String(state))}
function options(name,title,list) {
  const sel=$(name), prev=sel.value
  sel.replaceChildren(new Option(tr(title),''))
  for (const [v,label] of list) sel.add(new Option(label,v))
  if ([...sel.options].some(x=>x.value===prev)) sel.value=prev
  sel.classList.toggle('active',!!sel.value)
}
function resetFilters() {
  $('query').value=''
  for(const key of facets) $(key).value=''
  type='all';reverse=false
}
function configure() {
  document.documentElement.lang=lang==='zh'?'zh-Hans':'en'
  document.querySelectorAll('[data-text]').forEach(e=>{e.textContent=tr(e.dataset.text)})
  document.querySelectorAll('[data-label]').forEach(e=>describe(e,tr(e.dataset.label)))
  $('locale').textContent=lang==='zh'?'EN':'中文'
  describe($('locale'),tr('lang'))
  $('query').placeholder=tr('search');$('query').setAttribute('aria-label',tr('search'))
  $('pieces').textContent=Object.keys(db.objects).length
  $('total').textContent=records.length
  $('getdb').href=asset('catalog.sqlite3')
  $('getdb').download='catalog.sqlite3'
  $('strip').setAttribute('aria-label',tr('pickImg'))
}
function filter() {
  const gallery=mode==='gallery'
  $('exhibitions').setAttribute('aria-pressed',String(gallery))
  $('chronology').setAttribute('aria-pressed',String(!gallery))
  document.querySelectorAll('[data-kind]').forEach(b=>buttonState(b,b.dataset.kind===type))
  let a=records.filter(r=>(!gallery||db.objects[r.id])&&(type==='all'||r.type===type))
  const families=unique(a.map(r=>r.system)).sort((x,y)=>order.indexOf(x)-order.indexOf(y))
  options('system','systems',families.map(n=>[n,localized(n)]))
  if($('system').value) a=a.filter(r=>r.system===$('system').value)
  $('maker').hidden=type!=='lens'
  if(type!=='lens') $('maker').value=''
  options('maker','brands',unique(a.map(r=>r.brand)).sort().map(n=>[n,localized(n)]))
  if($('maker').value)a=a.filter(r=>r.brand===$('maker').value)
  const mounts=unique(a.map(r=>r.mount)).sort()
  options('mount','mounts',mounts.map(n=>[n,n==='Fixed'?tr('fixed'):n]))
  $('mount').hidden=mounts.length<2 && !$('mount').value && type!=='lens'
  if($('mount').value)a=a.filter(r=>r.mount===$('mount').value)
  const decade=r=>r.year?String(Math.floor(r.year/10)*10):'undated'
  options('era','eras',unique(a.map(decade)).map(n=>[n,n==='undated'?tr('unknown'):n+(lang==='zh'?' 年代':'s')]))
  if($('era').value) a=a.filter(r=>decade(r)===$('era').value)
  const query=$('query').value.trim()
  const q=query.split(/\s+/).map(norm).filter(Boolean)
  seq=a.filter(r=>q.every(s=>words[r.id].includes(s)))
  if(reverse)seq.sort((a,b)=>(b.year||0)-(a.year||0))
  $('reset').hidden=!(query || type!=='all' || facets.some(k=>$(k).value))
  $('order').firstElementChild.textContent=tr(reverse?'last':'first')
  const count=seq.length+tr(gallery?'available':'listed')
  $('summary').textContent=count
  $('mobile-summary').textContent=count
}
function drawerSet(open,restore=true) {
  const active=drawer.matches && open
  document.body.classList.toggle('browsing',active)
  $('exhibit').inert=active
  document.querySelector('header').inert=active
  $('pick').setAttribute('aria-expanded',String(active))
  if(active){$('done').focus({preventScroll:true});showCurrent()}
  else if(restore&&drawer.matches)$('pick').focus({preventScroll:true})
}
function showCurrent() {
  const cur=$('results').querySelector('[aria-current="true"]')
  if(!cur)return
  const parent=$('results'), box=parent.getBoundingClientRect(), top=cur.getBoundingClientRect().top-box.top
  if(top<0||top+cur.offsetHeight>parent.clientHeight)parent.scrollTop+=top-(parent.clientHeight-cur.offsetHeight)/2
}
function populate() {
  const frag=document.createDocumentFragment()
  for (const r of seq) {
    const li=html('div');li.setAttribute('role','listitem')
    const b=html('button',null,'row'+(mode==='gallery'?'':' dated'))
    b.dataset.id=r.id
    b.append(mode==='gallery'?image(pic(r.id,'thumb')):html('time',r.year||'—'))
    const body=html('span')
    const sub=mode==='gallery'?[yearText(r),mountText(r)]:[tr(r.type),mountText(r)]
    body.append(html('strong',displayName(r)),html('small',sub.join(' · ')))
    const ready=mode!=='gallery' && db.objects[r.id]
    const indicator=icon(ready?'cube':'next')
    if(ready){indicator.classList.add('modeled');b.setAttribute('aria-label',displayName(r)+' · 3D')}
    b.append(body,indicator)
    b.onclick=()=>select(r.id,true)
    li.append(b);frag.append(li)
  }
  if(!seq.length) {
    const msg=html('div',tr('none'),'no-results')
    frag.append(msg)
  }
  $('results').replaceChildren(frag)
  $('results').scrollTop=0
}
function syncRows() {
  const n=seq.findIndex(r=>r.id===id)
  $('results').querySelectorAll('.row[aria-current]').forEach(el=>el.removeAttribute('aria-current'))
  const cur=$('results').querySelector('[data-id="'+id+'"]')
  if(cur)cur.setAttribute('aria-current','true')
  $('position').textContent=(n+1)+' / '+seq.length
  $('previous').disabled=n<1
  $('next').disabled=n<0||n===seq.length-1
  showCurrent()
}
function select(next,close=false,historyChange='push') {
  stopViewer()
  id=next||''
  slide=0
  if(close)drawerSet(false,false)
  syncRows()
  $('empty').hidden=!!id
  $('record').hidden=!id
  if(id) {
    render()
    const path='#'+id
    if(location.hash!==path && historyChange) {
      try{history[historyChange+'State'](null,'',path)}catch(_){}
    }
  }
  if(close) {
    if(drawer.matches)window.scrollTo(0,0)
    $('exhibit').scrollTop=0
  }
}
function refresh(preferred='',close=false,write='replace'){
  filter()
  populate()
  const valid=seq.some(r=>r.id===preferred)
  select(valid?preferred:seq[0]?.id,close,write)
}
function next(step) {
  const n=seq.findIndex(r=>r.id===id)
  if(n>=0 && seq[n+step])select(seq[n+step].id,true)
}
function jump(key,write='push') {
  if(!byId[key])return
  if(!db.objects[key])mode='register'
  if(!seq.some(r=>r.id===key))resetFilters()
  refresh(key,true,write)
}
function route(first=false) {
  const key=location.hash.slice(1)
  if(byId[key]){jump(key,false);return}
  resetFilters()
  if(key.startsWith('system=')) {
    const val=order.find(n=>n.toLowerCase()===key.slice(7))
    if(val){mode='register';filter();$('system').value=val}
  } else mode='gallery'
  refresh('',!first,false)
}
function field(k,v){
  if(!v)return
  const row=html('div')
  row.append(html('dt',k),html('dd',v))
  $('fields').append(row)
  return row
}
function render(translate=false) {
  const r=byId[id],o=db.objects[id]
  document.title=displayName(r)+' · Camera Database'
  const detail=[r.system,tr(r.type)]
  if(r.year)detail.unshift(r.year)
  $('byline').textContent=detail.join('   /   ')
  $('title').textContent=displayName(r).replace(/-(M|R|SL|TL)(?=\s)/g,'‑$1')
  $('presentation').classList.toggle('pending',!o)
  for(const key of ['gallery','note','get'])$(key).hidden=!o
  $('research').hidden=!!o
  $('other').hidden=true
  $('note').textContent=o?(lang==='zh'?o.description_zh:o.description):''
  $('fields').replaceChildren()
  field(db.years[r.date_kind][lang==='zh'?1:0],r.year||'—')
  if(o?.specimen && o.specimen!==r.year) field(tr('example'),o.specimen)
  if(r.type==='lens')field(tr('lensMaker'),localized(r.brand))
  field(tr('mount'),mountText(r)).title=tr('mounthelp')
  if(r.film)field(tr('film'),r.film)
  if(o?.lens)field(tr('lensName'),o.lens)
  if(o?.focal_mm)field(tr('focal'),o.focal_mm+' mm')
  if(o?.aperture_max)field(tr('speed'),'ƒ/'+o.aperture_max)
  if(o) {
    if(o.nominal_body_width_mm)field(tr('width'),o.nominal_body_width_mm+' mm')
    field(tr('size'),o.geometry.xyz_bounds_mm.size.map(n=>Number(n.toFixed(1))).join(' × ')+' mm')
    field(tr('surfaces'),o.geometry.triangles.toLocaleString('en-US'))
    $('downloadLabel').textContent=tr('download')+(o.assembly?.fittings?.length?
        ' · '+db.objects[o.assembly.lens_id].focal_mm+' mm '+tr('stock'):'')
    $('files').replaceChildren()
    for(const [ext,caption] of [['glb','GLB'],['usdz','USDZ'],['blend',tr('sourcefile')]]) {
      const [path,size,,released]=o.files[ext]
      const a=link(caption,released||asset(path),false)
      a.download=path.split('/').pop()
      a.title=path+' · SHA-256 '+o.files[ext][2]
      a.append(html('small',(size/1048576).toFixed(1)+' MiB'),icon('down'))
      $('files').append(a)
    }
    const bundle=link(tr('bundle'),o.downloads.zip,false)
    bundle.download=o.downloads.zip.split('/').pop()
    bundle.append(html('small','ZIP'),icon('down'))
    $('files').append(bundle)
    $('revision').textContent='v'+o.revision
    const also=[...(db.pairs[id]||[]), ...Object.keys(db.pairs).filter(k=>db.pairs[k].includes(id))]
    $('other').hidden=!also.length
    $('pairs').replaceChildren()
    for(const key of also) {
      const item=byId[key],b=html('button',null,'pair')
      const label=html('span')
      label.append(html('strong',displayName(item)),html('small',String(item.year)+' · '+item.mount))
      b.append(image(pic(key,'thumb')),label,icon('next'))
      b.onclick=()=>jump(key)
      $('pairs').append(b)
    }
    const list=$('strip')
    list.replaceChildren()
    o.views.forEach(([key,en,zh],i)=>{
      const b=html('button'), t=lang==='zh'?zh:en
      describe(b,t);b.append(image(pic(id,key)))
      b.onclick=()=>setFrame(i)
      list.append(b)
    })
    if(!translate)setFrame(0)
    else if(renderer || busy){
      if(renderer){viewGuide();partControls()}
      else status(tr('load'))
      toggleLabel()
    }else{
      const pos=move, mag=zoom
      setFrame(slide)
      zoom=mag;move=pos;updateZoom()
    }
  }
  if(!translate)$('references').open=!o
  if(r.variant)field(tr('example'),r.variant)
  $('refs').replaceChildren()
  r.references.forEach((s,i)=>{
    const host=new URL(s.url).hostname.replace(/^www\./,'')
    const section=tr(s.title==='Reference views'?'photo':'citation')
    const source=link((i+1)+' · '+section+'  '+host+' ↗',s.url)
    source.title=s.url
    $('refs').append(source)
  })
  $('report').href=db.home+'/issues/new?title='+encodeURIComponent(displayName(r)+' / '+id)
  $('share').textContent=tr('link')
}

function status(text) {
  clearTimeout(messageTimer)
  $('message').textContent=text||''
  $('message').hidden=!text
}
function resetPhoto() {
  zoom=1;move=[0,0];touch.clear();hold=null
  updateZoom()
}
function updateZoom() {
  if(renderer)return
  const width=$('surface').clientWidth, height=$('surface').clientHeight
  const fit=Math.min(width/Math.max(photo.naturalWidth,1),height/Math.max(photo.naturalHeight,1))
  const max=[Math.max(0,(photo.naturalWidth*fit*zoom-width)/2),Math.max(0,(photo.naturalHeight*fit*zoom-height)/2)]
  move=move.map((v,i)=>Math.min(max[i],Math.max(-max[i],v)))
  photo.style.transform='translate('+move[0]+'px,'+move[1]+'px) scale('+zoom+')'
  $stage.classList.toggle('interactive',zoom>1)
  $('minus').disabled=zoom===1
  $('plus').disabled=zoom>=5
  $('center').disabled=zoom===1
}
function adjust(factor,where=[0,0]) {
  if(renderer){renderer.adjust(factor,where);return}
  const target=Math.min(5,Math.max(1,zoom*factor))
  move=move.map((x,i)=>where[i]-(where[i]-x)*target/zoom)
  zoom=target
  updateZoom()
}
function stopViewer() {
  generation++
  if (busy){busy.abort();busy=null}
  if(exchange){exchange.abort();exchange=null}
  cache.clear();extraId=''
  if(renderer){renderer.destroy();renderer=null}
  $('canvases').replaceChildren()
  $('assembly').hidden=true
  $('bench').hidden=true
  $('mechanism').hidden=true
  $('bellows').hidden=true
  $('lift').replaceChildren()
  for(const el of $('assembly').children)el.disabled=false
  $('frame').hidden=false
  photo.hidden=false
  status('')
  resetPhoto()
}
function toggleLabel() {
  $('orbit').replaceChildren(icon(renderer?'film':busy?'close':'cube'),
      html('span',tr(renderer?'showPhoto':busy?'cancel':fileMode?'local3d':'open3D')))
}
function setFrame(i) {
  stopViewer()
  slide=i;renderKey++
  const o=db.objects[id],v=o.views[i]
  const [key,en,zh]=v, title=lang==='zh'?zh:en
  photo.alt=displayName(byId[id])+' · '+title
  $('frame').textContent=String(i+1).padStart(2,'0')+' / '+String(o.views.length).padStart(2,'0')+'   '+title
  $('guide').textContent=tr('help')
  const path=o.files.glb[0].split('/').slice(0,-1).join('/')+'/'+key+'.jpg'
  delete $('full').dataset.optic
  $('full').href=asset(path)
  $('full').title=''
  $('full').textContent=tr('fullPhoto')
  $('full').hidden=false
  const tick=renderKey
  photo.onerror=()=>{if(tick===renderKey){photo.onerror=null;photo.src=asset(path)}}
  photo.onload=updateZoom
  photo.src=local?asset(path):pic(id,key)
  Array.from($('strip').children).forEach((b,n)=>buttonState(b,n===i))
  toggleLabel()
}
async function verify(raw,info) {
  if(raw.byteLength!==info[1])throw Error('file')
  if (globalThis.crypto?.subtle){
    const h=await globalThis.crypto.subtle.digest('SHA-256',raw)
    const hex=Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,'0')).join('')
    if(hex!==info[2])throw Error('file')
  }
}
function viewGuide() {
  const target=renderer?.optic,obj=db.objects[id]
  if(target&&obj?.assembly?.fittings?.length) {
    const other=obj.assembly.fittings.find(f=>f.lens_id===target)
    const f=$('full')
    f.href='#'+target
    f.dataset.optic=target
    f.textContent=displayName(byId[target])+' ↗'
    f.title=tr('loose')
    f.hidden=false
    if(other){
      $('guide').textContent=other.kit_mm.map(n=>Number(n.toFixed(1))).join(' × ')+' mm'
      return
    }
  }
  $('guide').textContent=tr(drawer.matches || navigator.maxTouchPoints>0 || matchMedia('(pointer:coarse)').matches ? 'help3d':'helpAlt')
}
function glassChoices(menu,assembly){
  const sets=html('optgroup'),pieces=html('optgroup')
  sets.label=tr('group')
  pieces.label=tr('element')
  for(const [i,keys] of assembly.groups.entries()){
    const n=i+1
    const label=lang==='zh'?'第 '+n+' 组':'Group '+n
    const suffix=keys.map(k=>Number(k.slice(1))).join('·')
    sets.append(new Option(label+'  ('+suffix+')','G'+n))
  }
  for(const p of assembly.parts)if(/^E\d/.test(p.key))pieces.append(new Option(p[lang],p.key))
  menu.append(sets,pieces)
}
function motionControl(position){
  const control=db.objects[id].assembly.motion
  const tilt=control.type==='tilt', max=control.angle_deg||100
  const p=Math.round(max*position)
  $('controlRange').value=p
  $('controlRange').setAttribute('aria-valuetext',tilt?p+'°':p===0?tr('manual'):p===100?tr('automatic'):p+'%')
  $('mechanism').querySelector('label').textContent=tilt?(control.stops_deg.includes(p)?tr('tilt'):p+'°'):tr('ring')
  buttonState($('rest'),p===0)
  buttonState($('moved'),p===max)
  buttonState($('notch'),tilt&&p===control.stops_deg[1])
}
function drive(position,final){
  if(!renderer||$('mechanism').hidden||exchange)return
  renderer.movePart(position,final)
  motionControl(position)
}
$('rest').onclick=()=>drive(0,true)
$('moved').onclick=()=>drive(1,true)
$('notch').onclick=()=>{
  const m=db.objects[id].assembly.motion
  drive(m.stops_deg[1]/m.angle_deg,true)
}
$('controlRange').oninput=e=>drive(e.target.valueAsNumber/Number(e.target.max),false)
$('controlRange').onchange=e=>drive(e.target.valueAsNumber/Number(e.target.max),true)
$('controlRange').onpointercancel=$('controlRange').onchange
function bellowsPanel(){
  const [e,a,r]=renderer.position
  const m=db.objects[id].assembly.motion
  const draw=$('draw'),incline=$('incline')
  const stop=Number((m.tilt_deg*Math.min(e/m.full_tilt_mm,1)).toFixed(2))
  describe($('bellows'),tr('standard'))
  draw.max=m.stroke_mm
  draw.value=e
  incline.min=-(stop||m.tilt_deg)
  incline.max=stop||m.tilt_deg
  incline.value=a
  incline.disabled=!stop
  const mm=e+' mm',deg=(a>0?'+':'')+Number(a.toFixed(2))+'°'
  $('mm').textContent=mm
  $('deg').textContent=deg
  describe(draw,tr('extension'))
  describe(incline,tr(stop?'incline':'extendFirst'))
  incline.labels[0].title=incline.title
  draw.setAttribute('aria-valuetext',mm)
  incline.setAttribute('aria-valuetext',deg)
  buttonState($('reverse'),r)
  describe($('reverse'),tr('reverseLabel'))
  describe($('neutral'),tr('seatBoard'))
  $('neutral').disabled=!e&&!a&&!r
}
function adjustBoard(key,final){
  if(!renderer||$('bellows').hidden||exchange)return
  const [e,a,r]=renderer.position
  const state=key==='neutral'?[0,0,false]:
    [key==='draw'?$('draw').valueAsNumber:e,key==='incline'?$('incline').valueAsNumber:a,key==='reverse'?!r:r]
  renderer.movePart(state,final)
  if(renderer)bellowsPanel()
}
for(const key of ['draw','incline']){
  $(key).oninput=()=>adjustBoard(key,false)
  $(key).onchange=$(key).onpointercancel=()=>adjustBoard(key,true)
}
for(const key of ['reverse','neutral'])$(key).onclick=()=>adjustBoard(key,true)
function markPart(){
  const mode=renderer.part
  for(const key of ['kit','spread'])buttonState($(key),mode===key)
  const onRail=mode==='train'||mode.startsWith('train:')
  buttonState($('ground'),mode==='ground'||mode==='film'||onRail)
  $('bench').hidden=!onRail
  const mechanism=db.objects[id].assembly.motion
  const isBellows=mechanism?.type==='bellows'
  $('bellows').hidden=!isBellows||mode!=='kit'
  if(!$('bellows').hidden)bellowsPanel()
  $('mechanism').hidden=!mechanism||isBellows||mode!=='kit'
  if(!$('mechanism').hidden){
    const tilt=mechanism.type==='tilt'
    const name=tr(tilt?'rearScreen':'ring')
    $('mechanism').classList.toggle('tilt',tilt)
    $('mechanism').setAttribute('aria-label',name)
    $('controlRange').max=mechanism.angle_deg||100
    describe($('controlRange'),name)
    $('rest').textContent=tilt?'0°':'MF'
    $('moved').textContent=tilt?mechanism.angle_deg+'°':'AF'
    $('notch').hidden=!tilt
    if(tilt){
      $('notch').textContent=mechanism.stops_deg[1]+'°'
      describe($('notch'),tr('tiltDisplay')+' '+$('notch').textContent)
    }
    describe($('rest'),tilt?tr('foldDisplay'):tr('manual'))
    describe($('moved'),tilt?tr('tiltDisplay')+' '+$('moved').textContent:tr('automatic'))
    motionControl(renderer.position)
  }
  if(onRail){
    $('lift').value=mode.slice(6)
    $('seat').disabled=!$('lift').value
  }
  const menu=$('component')
  menu.value=onRail||['kit','spread','ground','film'].includes(mode)?'':mode
  menu.classList.toggle('solo',!!menu.value)
  if(!$('optic').hidden){
    $('optic').value=renderer.optic
    $('optic').classList.toggle('changed',renderer.optic!==db.objects[id].assembly.lens_id)
    $('optic').title=tr('changeLens')+' · '+displayName(byId[renderer.optic])
  }
}
function partControls(){
  const parts=db.objects[id].assembly?.parts
  if(!parts)return
  const box=$('assembly'), menu=$('component')
  const assembly=db.objects[id].assembly, hood=assembly.kind==='hood'
  const glass=assembly.kind==='optics'
  const dial=$('optic')
  dial.hidden=!assembly.fittings?.length
  dial.disabled=!!exchange
  dial.replaceChildren()
  if(!dial.hidden){
    describe(dial,tr('changeLens'))
    const keys=[assembly.lens_id,...assembly.fittings.map(f=>f.lens_id)]
    for(const k of keys) {
      const lens=db.objects[k], n=lens.focal_mm
      const duplicate=keys.some(other=>other!==k&&db.objects[other].focal_mm===n)
      const choice=new Option(n+'\u2009mm'+(duplicate?' ƒ/'+lens.aperture_max:''),k)
      choice.title=displayName(byId[k])
      dial.add(choice)
    }
  }
  box.setAttribute('aria-label',tr(hood?'hood':glass?'optical':'assembly'))
  box.classList.toggle('glass',glass)
  $('frame').hidden=true
  $('kit').textContent=tr(hood?'folded':glass?'entire':'kit')
  $('spread').textContent=tr(hood?'opened':'spread')
  const door=!!assembly.film_door
  $('ground').textContent=tr(door?'filmDoor':glass?'train':'ground')
  if(door){
    const compact=document.createElement('span')
    compact.className='short-door'
    compact.textContent=tr('shortDoor')
    $('ground').append(compact)
  }
  describe($('ground'),tr(door?'filmPath':glass?'optical':'ground'))
  $('ground').dataset.pose=door?'film':glass?'train':'ground'
  $('ground').hidden=!(hood||door||glass)
  box.classList.toggle('door',door)
  menu.hidden=hood
  const placeholder=new Option(tr('component'),'')
  placeholder.disabled=true
  menu.replaceChildren(placeholder)
  describe(menu,tr('partsLabel'))
  for(const p of parts)if(!glass||!/^E\d/.test(p.key))menu.add(new Option(p[lang],p.key))
  if(glass){
    menu.add(new Option(tr('section'),'section'))
    glassChoices(menu,assembly)
    $('bench').querySelector('label').textContent=tr('lift')
    $('bench').setAttribute('aria-label',tr('benchNote'))
    $('seat').textContent=tr('seat')
    const pick=$('lift')
    pick.replaceChildren(new Option(tr('selectGlass'),''))
    glassChoices(pick,assembly)
    describe(pick,tr('benchNote'))
  }
  box.hidden=false
  markPart()
}
function selectPart(key){
  if(!renderer||!key||exchange)return
  status('')
  renderer.select(key)
  if(renderer)markPart()
}
$('kit').onclick=()=>selectPart('kit')
$('spread').onclick=()=>selectPart('spread')
$('ground').onclick=()=>selectPart($('ground').dataset.pose)
$('component').onchange=e=>selectPart(e.currentTarget.value)
$('lift').onchange=e=>selectPart(e.currentTarget.value?'train:'+e.currentTarget.value:'train')
$('seat').onclick=()=>{selectPart('train');$('lift').focus({preventScroll:true})}
async function loadBytes(info,file,signal) {
  let bytes
  if(file){
    if(file.size!==info[1])throw Error('file')
    bytes=await file.arrayBuffer()
  }else{
    const req=await fetch(asset(info[0]),{signal,credentials:'omit'})
    if(!req.ok)throw Error('network')
    bytes=await req.arrayBuffer()
  }
  await verify(bytes,info)
  return bytes
}
async function changeLens(key,file){
  if(!renderer||exchange||!key||key===renderer.optic)return
  const a=db.objects[id].assembly
  if(!a.fittings?.length||!(key===a.lens_id||a.fittings.some(f=>f.lens_id===key)))return
  const dial=$('optic'),info=db.objects[key].files.glb
  const need=key!==a.lens_id&&!cache.has(key)
  dial.value=renderer.optic
  if(need&&fileMode&&!file){
    extraId=key
    status(tr('localHint')+info[0])
    $('extra').value=''
    $('extra').click()
    return
  }
  const run=generation, controller=new AbortController()
  exchange=controller
  for(const b of $('assembly').children)b.disabled=true
  status(tr('changing'))
  try{
    const bytes=need?await loadBytes(info,file,controller.signal):cache.get(key)
    if(run!==generation)return
    await renderer.mount(key,bytes,controller.signal)
    if(run!==generation)return
    if(need){cache.clear();cache.set(key,bytes)}
    markPart();viewGuide();status('')
  }catch(err){
    if(run!==generation)return
    status(tr(err.message==='file'?'badFile':'swapFailed'))
    messageTimer=setTimeout(()=>status(''),4100)
  }finally{
    if(run===generation){
      exchange=null
      for(const b of $('assembly').children)b.disabled=false
    }
  }
}
$('optic').onchange=e=>changeLens(e.currentTarget.value)
$('extra').oncancel=()=>{extraId='';status('')}
$('extra').onchange=()=>{
  const k=extraId,file=$('extra').files[0]
  extraId=''
  if(file&&k)changeLens(k,file)
}
async function load3d(file) {
  if(!db.objects[id])return
  const info=db.objects[id].files.glb
  if(fileMode&&!file){
    status(tr('localHint')+info[0])
    $('glb').value='';$('glb').click();return
  }
  stopViewer()
  const run=++generation
  busy=new AbortController()
  status(tr('load'));toggleLabel()
  try {
    const raw=await loadBytes(info,file,busy.signal)
    if(run!==generation)return
    const canvas=html('canvas')
    $('canvases').append(canvas)
    const obj=db.objects[id], parts=obj.assembly?.parts
    const view=obj.views[slide][0]
    const initial=!parts?'kit':obj.assembly.kind==='optics'&&['train','section'].includes(view)?view:
        obj.assembly.film_door?.open_views.includes(view)?'film':obj.assembly.open_views?.includes(view)?
        (view==='ground'?'ground':'spread'):view==='separated'?'spread':'kit'
    const control=obj.assembly?.motion
    const amount=control?.type==='bellows'?control.views[view]||[0,0,false]:
      control?.type==='tilt'?(control.views[view]||0)/control.angle_deg:view===control?.view?1:0
    const orbit=await window.cameraOrbit(canvas,raw,byId[id].type==='lens',()=>{
      if(run===generation){setFrame(slide);status(tr('glfail'))}
    },obj.assembly,initial,amount)
    if(run!==generation){orbit.destroy();return}
    renderer=orbit
    partControls()
    $stage.classList.add('interactive')
    $('frame').textContent='3D   /   '+(info[1]/1048576).toFixed(1)+' MiB'
    for (const b of $('strip').children)buttonState(b,false)
    $('full').hidden=true
    viewGuide()
    for(const k of ['minus','plus','center'])$(k).disabled=false
    photo.hidden=true
    status('')
  } catch(err) {
    if(run!==generation)return
    $('canvases').replaceChildren()
    status(tr(err.message==='file'?'badFile':err.message==='webgl'?'glfail':'fail'))
  } finally {
    if(run===generation){busy=null;toggleLabel()}
  }
}
function expand(enable) {
  $stage.classList.toggle('expanded',enable)
  $('expand').replaceChildren(icon(enable?'close':'expand'))
  describe($('expand'),tr(enable?'done':'enlarge'))
  const rest=[document.querySelector('header'),$('index'),document.querySelector('.headline'),
              document.querySelector('.details'),document.querySelector('footer'),$('strip'),document.querySelector('.guide'),document.querySelector('.mobile-bar')]
  for(const el of rest)if(el)el.inert=enable
  $stage.setAttribute('role',enable?'dialog':'group')
  if(enable)$stage.setAttribute('aria-modal','true');else $stage.removeAttribute('aria-modal')
  $stage.setAttribute('aria-label',displayName(byId[id]))
  resetPhoto()
  if(renderer){$stage.classList.add('interactive');renderer.redraw()}
  $('expand').focus({preventScroll:true})
}
$('expand').onclick=()=>expand(!$stage.classList.contains('expanded'))
$('orbit').onclick=()=>renderer||busy?setFrame(slide):load3d()
$('glb').onchange=()=>{const file=$('glb').files[0];if(file)load3d(file)}
$('plus').onclick=()=>adjust(1.31)
$('minus').onclick=()=>adjust(1/1.31)
$('center').onclick=()=>renderer?renderer.reset():resetPhoto()
$('mainPhoto').draggable=false
function position(e){
  const box=$('surface').getBoundingClientRect()
  return [e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2]
}
function measure(){
  const [a,b]=[...touch.values()]
  return b?{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])}:{x:a[0],y:a[1],d:0}
}
const surface=$('surface')
surface.addEventListener('pointerdown',e=>{
  if(e.button!==0 && e.button!==1)return
  surface.setPointerCapture(e.pointerId)
  const p=position(e)
  if(!touch.size)moved=false
  else moved=true
  touch.set(e.pointerId,p)
  hold=measure()
})
surface.addEventListener('pointermove',e=>{
  if(!touch.has(e.pointerId)||!hold)return
  touch.set(e.pointerId,position(e))
  const here=measure(), dx=here.x-hold.x,dy=here.y-hold.y
  if(Math.abs(dx)+Math.abs(dy)<2&&!moved)return
  moved=true
  if(here.d && hold.d)adjust(here.d/Math.max(1,hold.d),[here.x,here.y])
  if(renderer){
    if(e.shiftKey || touch.size>1 || e.buttons===4)renderer.pan(dx,dy)
    else renderer.turn(dx,dy)
  }else if(zoom>1){move=[move[0]+dx,move[1]+dy];updateZoom()}
  hold=here
})
function released(e) {
  if(!touch.delete(e.pointerId))return
  if(e.type==='pointerup'&&!moved&&!renderer&&!busy) {
    if(zoom>1)resetPhoto()
    else adjust(2.25,position(e))
  }
  hold=touch.size?measure():null
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,released)
surface.addEventListener('dblclick',()=>{if(renderer)renderer.reset()})
surface.addEventListener('wheel',e=>{
  if((!renderer && zoom===1 && !$stage.classList.contains('expanded')) || e.ctrlKey)return
  e.preventDefault()
  adjust(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.003),position(e))
},{passive:false})
$stage.onkeydown=e=>{
  if(e.target.closest('input,select'))return
  if(e.key==='+'||e.key==='=')adjust(1.2)
  else if(e.key==='-')adjust(1/1.2)
  else if(e.key==='0')$('center').click()
  else if(e.key.startsWith('Arrow')){
    const delta={ArrowLeft:[-19,0],ArrowRight:[19,0],ArrowUp:[0,-19],ArrowDown:[0,19]}[e.key]
    if(renderer) (e.shiftKey?renderer.pan:renderer.turn)(...delta)
    else {
      const n=db.objects[id].views.length
      setFrame((slide+Math.sign(delta[0]||delta[1])+n)%n)
    }
  } else return
  e.preventDefault()
}
function setMode(target) {
  if (target!==mode){mode=target;resetFilters();refresh(id)}
  if(drawer.matches)drawerSet(true)
}
$('home').onclick=()=>{mode='gallery';resetFilters();refresh('',true,'push')}
$('locale').onclick=()=>{
  lang=lang==='zh'?'en':'zh'
  try{localStorage.setItem('camera-db.language',lang)}catch(_){}
  configure();filter();populate();syncRows()
  if(id)render(true)
}
$('chronology').onclick=()=>setMode('register')
$('exhibitions').onclick=()=>setMode('gallery')
$('previous').onclick=()=>next(-1)
$('next').onclick=()=>next(1)
$('order').onclick=()=>{reverse=!reverse;refresh()}
$('query').oninput=()=>refresh()
for(const key of facets)$(key).onchange=()=>refresh()
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{
  type=b.dataset.kind;$('maker').value='';$('mount').value=''
  refresh()
})
$('reset').onclick=$('clearAll').onclick=()=>{resetFilters();refresh()}
$('pick').onclick=()=>drawerSet(true)
$('done').onclick=()=>drawerSet(false)
$('share').onclick=async()=>{
  const url='https://wangxandy.github.io/Camera-Database/#'+id
  try{
    await navigator.clipboard.writeText(url)
    $('share').textContent=tr('copied')
    setTimeout(()=>{$('share').textContent=tr('link')},1700)
  }catch(_){window.prompt(tr('link'),url)}
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if($stage.classList.contains('expanded'))expand(false)
    else if(document.body.classList.contains('browsing'))drawerSet(false)
    else if(renderer||busy)setFrame(slide)
  }
  if(!e.target.closest('input,select') && e.key==='/' && !e.metaKey && !e.ctrlKey){
    if($stage.classList.contains('expanded'))return
    e.preventDefault();if(drawer.matches)drawerSet(true);$('query').focus()
  }
})
drawer.addEventListener('change',()=>drawerSet(false,false))
window.addEventListener('resize',()=>{updateZoom();if(renderer){viewGuide();renderer.redraw()}})
window.addEventListener('hashchange',()=>{if($stage.classList.contains('expanded'))expand(false);route()})
configure()
route(true)
})()
