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
  sheets:['目录规格','Catalogue specifications'],specColumn:['参数','Specification'],variant:['版本','Variant'],catalogueYear:['资料版本','Edition'],
  sameMount:['同卡口、同焦段对照','Compare on the same mount and focal range'],onlyLens:['仅看这支镜头','This lens only'],
  pageNo:['第 ','p. '],opticalLayout:['镜组','Elements in groups'],fRange:['光圈','Aperture'],near:['最近对焦','Near limit'],
  diameter:['最大直径','Diameter'],barrel:['最大长度','Length'],mass:['重量','Mass'],fastest:['最快快门','Top speed'],
  difference:['底色标出数值不同的行。年份链接指向所用目录。','Shaded rows differ. Year links open the source pages.'],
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
  shutter:['快门','Shutter'],topKnob:['机顶','Top'],slowKnob:['前盘','Front'],
  shutterPair:['上弦后的双盘档位','Dial settings after winding'],dials:['双盘特写','Dials'],
  allCamera:['看整机','Full view'],bulb:['按住开启','Hold open'],timed:['长时曝光','Time'],
  optical:['光学结构','Lens construction'],entire:['整镜','Lens'],train:['镜组','Glass'],
  section:['原位镜组','In place'],group:['整组','Groups'],element:['单片','Elements'],lift:['虚拟移出','Lift out'],
  selectGlass:['选择镜片','Choose glass'],seat:['放回','Return'],study:['单独查看','Isolate'],
  extension:['皮腔','Draw'],incline:['俯仰','Tilt'],standard:['皮腔与镜头座','Bellows and standard'],
  reverse:['反装','Reverse'],reverseLabel:['反装镜头','Reverse lens'],neutral:['复位','Reset'],
  extendFirst:['先拉开皮腔','Extend the bellows first'],seatBoard:['收起皮腔并正装镜头','Retract bellows and seat lens normally'],
  rearScreen:['翻折屏','Rear screen'],tilt:['翻屏','Tilt'],foldDisplay:['合上屏幕','Close screen'],tiltDisplay:['翻起屏幕','Tilt screen'],
  bank:['横倾','Roll'],pitch:['俯仰','Pitch'],level:['水平仪','Level'],
  vialLabel:['机顶气泡水平仪','Spirit level on top'],through:['取景器棱镜像','Reflected level in finder'],
  prism:['棱镜','Prism'],topLevel:['机顶','Top'],upright:['回正','Centre'],slideOut:['抽出插板','Slide out'],
  builtIn:['机身固定镜头','Built-in optics'],host:['对应机身','Cameras'],
  fixedHelp:['按出厂配置收录，同一机型不同批次的镜头可能有变化。','Factory configurations can vary by production series.'],
  viewing:['取景','Viewing'],taking:['拍摄','Taking'],indexOnly:['资料','Index'],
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
const variantTerms = {
  "Early Synchro-Compur": "早期 Synchro-Compur",
  "half-turn focus": "对焦行程半圈",
  "Revised barrel": "改版镜筒",
  "near full-turn focus": "对焦行程近一圈",
  "Coupled EV scales": "联动曝光值刻度",
  "Black": "黑色",
  "non-T*": "未标 T*",
  "start date disputed": "起始年份存疑",
  "later T*": "后期为 T*",
  "revised glass": "更换玻璃配方",
  "black lacquer": "黑漆",
  "nickel fittings": "镀镍配件",
  "Non-standardized": "早期非标准规格",
  "Single coating": "单层镀膜",
  "silver aperture ring": "银色光圈环",
  "Bay VI": "VI 型滤镜卡口",
  "Bay VIII": "VIII 型滤镜卡口",
  "later T*": "后期 T* 镀膜",
  "six elements": "6 片",
  "black T*": "黑色 T* 镀膜版",
  "1961 production": "1961 年投产",
  "listed 1961–63": "1961–63 年在册",
  "Bellows": "皮腔",
  "Satin chrome": "哑光镀铬",
  "Interchangeable, pre-rangefinder": "可换镜头，未联动测距",
  "Rangefinder coupled": "联动测距",
  "Rigid": "固定镜筒",
  "nickel": "镀镍",
  "ELROO, serial production unconfirmed": "ELROO，量产情况待核",
  "Available in 1949": "1949 年已有销售记录",
  "Special commission": "特别订制",
  "Small series": "小批量",
  "mirror up": "反光镜预升",
  "Early 10 inch specimen": "早期 10 英寸版本",
  "seven elements": "7 片",
  "chrome with T*": "镀铬 T* 版",
  "Series VIII": "VIII 系列",
  "Six elements": "6 片",
  "Photokina 2014": "2014 年科隆摄影展",
  "Bellows lens": "皮腔镜头",
  "Focal-plane shutter": "焦平面快门",
  "mirror lens": "折返镜头",
  "Diagonal fisheye": "对角线鱼眼",
  "Shutterless": "无内置快门",
  "Leaf shutter": "镜间快门",
  "IHI order attributed to 1984, also dated 1990–98": "IHI 订制，约 1984 年，另有 1990–98 年的记载",
  "501C kit": "501C 套装",
  "205TCC databus": "205TCC 数据总线",
  "Apollo 11": "阿波罗 11 号",
  "500EL Data Camera": "500EL 测量相机",
  "photogrammetry": "摄影测量",
  "focal-plane shutter": "焦平面快门",
  "Réseau plate": "测量格网板",
  "Apollo 8 / 11": "阿波罗 8 号与 11 号",
  "Photogrammetry": "摄影测量",
  "Made by Rollei": "禄来制造",
  "silver ring": "银圈",
  "black ring": "黑圈",
  "chrome": "镀铬",
  "Collapsible": "伸缩镜筒",
  "fisheye": "鱼眼",
  "Original": "早期版",
  "manual floating group": "手动浮动镜组",
  "FLE marking later": "后期刻有 FLE",
  "macro": "微距",
  "apochromatic": "复消色差",
  "early PCS": "早期 PCS",
  "coating per Rolleigraphy": "镀膜标法据 Rolleigraphy",
  "shift and tilt": "移轴与俯仰",
  "bellows lens": "皮腔镜头",
  "first deliveries planned for 2006": "原计划 2006 年首批交付",
  "HFT in 1985 brochure": "1985 年目录标 HFT",
  "manual": "手动对焦",
  "80 mm family mentioned in 2013, version undated": "2013 年可见 80 mm 系列，本版年份待核",
  "aperture ring": "带光圈环",
  "listed in a user survey": "见用户整理的目录",
  "no aperture ring": "无光圈环",
  "portrait project revised from 120 mm": "人像镜头，初案 120 mm",
  "PQS version discussed in 2007": "2007 年已有 PQS 版讨论",
  "PQS listing": "PQS 版资料",
  "date unconfirmed": "年份待核",
  "Economy Line": "经济版",
  "photokina": "科隆摄影展",
  "Portrait proposal": "人像镜头方案",
  "revised to 150 mm in 2010": "2010 年改为 150 mm",
  "Manual": "手动对焦"
}
function variantZh(r){
  return r.variant?.split(' · ').map(v=>variantTerms[v]||v
    .replace(/^(\d+) elements$/,'$1 片')
    .replace(/^no\. (\d+)$/,'编号 $1')).join(' · ')
}
const integrated = {}
for(const {camera_id:a,lens_id:b,role} of db.integrated){
  ;(integrated[a]??=[]).push({key:b,role})
  ;(integrated[b]??=[]).push({key:a,role})
}
const words = {}
for (const r of records) {
  const o = db.objects[r.id]
  words[r.id] = [r.id,r.system,r.brand,r.model,r.category,r.mount,names[r.system],names[r.brand],
    ...(integrated[r.id]||[]).map(({key})=>byId[key].model),
    r.year,r.film,r.variant,variantZh(r),r.mount==='Fixed'?'固定镜头':'',r.system==='Rollei'?'陆莱禄莱':'',o?.lens].filter(Boolean).map(s=>norm(String(s))).join(' ')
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
    if(mode==='register'&&r.variant)sub.push(lang==='zh'?variantZh(r):r.variant)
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
// A page in an edition is an observation. Never merge figures across years.
const sheetChoice=new Map()
function specifications(r){
  const section=$('specifications'), picks=$('editions'), table=$('sheet'), notes=$('sheetNotes')
  picks.replaceChildren()
  table.replaceChildren()
  notes.replaceChildren()
  section.hidden=!r.specifications
  if(section.hidden)return
  const main=r.specifications.map(s=>({r,s}))
  const a=main[0].s
  const peers=records.filter(x=>x.id!==r.id&&x.mount===r.mount&&x.specifications)
    .flatMap(x=>x.specifications.map(s=>({r:x,s})))
    .filter(({s})=>s.focal_min_mm===a.focal_min_mm&&s.focal_max_mm===a.focal_max_mm)
  function rank(x){
    return (x.r.brand===r.brand?0:4)+(x.s.open_f_number===a.open_f_number?0:2)+
      (x.r.model.split(' ')[0]===r.model.split(' ')[0]?0:1)
  }
  peers.sort((a,b)=>rank(a)-rank(b)||a.s.catalogue_year-b.s.catalogue_year||a.r.id.localeCompare(b.r.id))
  const state=sheetChoice.get(r.id)||[0,peers.length?0:-1]
  sheetChoice.set(r.id,state)
  function menu(title,group,i){
    const label=html('label',tr(title)), sel=html('select')
    sel.id=i?'comparison':'edition'
    if(i)sel.add(new Option(tr('onlyLens'),'-1'))
    for(let j=0;j<group.length;j++){
      const {r:x,s}=group[j]
      const name=i?s.catalogue_year+' · '+displayName(x):x.references.find(t=>t.url===s.source_url).title
      sel.add(new Option(name,String(j)))
    }
    sel.value=String(state[i])
    sel.onchange=()=>{state[i]=Number(sel.value);draw()}
    label.append(sel);picks.append(label)
  }
  if(main.length>1)menu('catalogueYear',main,0)
  if(peers.length)menu('sameMount',peers,1)
  picks.hidden=!picks.childElementCount
  function draw(){
    const current=main[state[0]], alt=peers[state[1]]
    const show=alt?[current,alt]:[current]
    const top=html('thead'), head=html('tr'), data=html('tbody')
    const th=html('th',tr('specColumn'));th.scope='col';head.append(th)
    for(const {r:x,s} of show){
      const h=html('th');h.scope='col'
      const name=displayName(x)
      if(x===r)h.textContent=name
      else {
        const go=link(name,'#'+x.id,false)
        go.onclick=e=>{
          if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
          e.preventDefault()
          jump(x.id)
        }
        h.append(go)
      }
      const paper=link(s.catalogue_year+' · '+tr('pageNo')+s.pdf_page+(lang==='zh'?' 页 ↗':' ↗'),s.source_url+'#page='+s.pdf_page)
      paper.title=x.references.find(t=>t.url===s.source_url).title
      h.append(paper);head.append(h)
    }
    top.append(head)
    notes.replaceChildren()
    const rows=[
      ['opticalLayout',s=>lang==='zh'?s.groups+' 组 '+s.elements+' 片':s.elements+' in '+s.groups],
      ['fRange',s=>'ƒ/'+s.open_f_number+'–'+s.closed_f_number],
      ['near',s=>s.near_m?s.near_m+' m':'—'],
      ['diameter',s=>s.diameter_mm+' mm'],
      ['barrel',s=>s.length_mm+' mm'],
      ['mass',s=>s.mass_g+' g'],
      ['fastest',s=>s.shutter_reciprocal_s?'1/'+s.shutter_reciprocal_s+' s':'—']
    ]
    for(const [key,fmt] of rows){
      const row=html('tr'), keyCell=html('th',tr(key))
      keyCell.scope='row';row.append(keyCell)
      const values=show.map(x=>fmt(x.s))
      if(values.every(x=>x==='—'))continue
      if(alt&&values[0]!==values[1]&&!values.includes('—'))row.className='differs'
      for(const v of values)row.append(html('td',v))
      data.append(row)
    }
    for(const {r:x,s} of show)if(s.note){
      const p=html('p')
      if(alt)p.append(html('strong',x.model+' · '))
      p.append(lang==='zh'?s.note_zh:s.note)
      notes.append(p)
    }
    if(alt&&data.querySelector('.differs'))notes.append(html('p',tr('difference'),'sheetKey'))
    table.replaceChildren(top,data)
  }
  draw()
}
function relatedList(r){
  const built=integrated[r.id]||[]
  const related=[...(db.pairs[r.id]||[]),...Object.keys(db.pairs).filter(k=>db.pairs[k].includes(r.id))]
  const title=$('other').querySelector('h2')
  title.dataset.text=built.length?(r.type==='camera'?'builtIn':'host'):'together'
  title.textContent=tr(title.dataset.text)
  const box=$('pairs')
  box.replaceChildren()
  for(const {key,role} of [...built,...related.map(key=>({key}))]){
    const item=byId[key],b=html('button',null,'pair'),ready=!!db.objects[key]
    const label=html('span'),sub=[yearText(item),role?tr(role):mountText(item)]
    if(role&&item.variant)sub.push(lang==='zh'?variantZh(item):item.variant)
    label.append(html('strong',displayName(item)),html('small',sub.join(' · ')))
    b.append(ready?image(pic(key,'thumb')):html('span',tr('indexOnly'),'catalogue'),label,icon('next'))
    b.onclick=()=>jump(key)
    b.dataset.item=key
    box.append(b)
  }
  $('other').hidden=!box.childElementCount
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
  relatedList(r)
  $('note').textContent=o?(lang==='zh'?o.description_zh:o.description):''
  $('fields').replaceChildren()
  field(db.years[r.date_kind][lang==='zh'?1:0],r.year||'—')
  if(o?.specimen && o.specimen!==r.year) field(tr('example'),o.specimen)
  if(r.type==='lens')field(tr('lensMaker'),localized(r.brand))
  field(tr('mount'),mountText(r)).title=tr(r.mount==='Fixed'?'fixedHelp':'mounthelp')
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
  if(r.variant)field(tr('variant'),lang==='zh'?variantZh(r):r.variant)
  specifications(r)
  $('refs').replaceChildren()
  r.references.forEach((s,i)=>{
    const host=new URL(s.url).hostname.replace(/^www\./,'')
    const section=tr(s.title==='Reference views'?'photo':'citation')
    const citation=['Reference views','Catalogue or chronology'].includes(s.title)?section+'  '+host:s.title
    const source=link((i+1)+' · '+citation+' ↗',s.url)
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
  $('timing').hidden=true
  $('level').hidden=true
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
function shutterPanel(){
  if(!renderer||$('timing').hidden)return
  const model=db.objects[id].assembly.motion,menu=$('exposure')
  const pair=model.settings[renderer.position]
  describe($('timing'),tr('shutterPair'))
  if(menu.dataset.lang!==lang||menu.dataset.id!==id){
    menu.dataset.lang=lang;menu.dataset.id=id
    menu.replaceChildren()
    model.settings.forEach(({time},i)=>{
      const n=time==='T'?'T · '+tr('timed'):time==='Z'?'Z · '+tr('bulb'):
        (time==='1'?'1':'1/'+time)+(lang==='zh'?' 秒':' s')
      menu.add(new Option(n,i))
    })
  }
  menu.value=String(renderer.position)
  $('dialPair').textContent=tr('topKnob')+' '+pair.top.replace('-','–')+'  ·  '+tr('slowKnob')+' '+pair.face
  $('detail').textContent=tr(renderer.detail?'allCamera':'dials')
  buttonState($('detail'),renderer.detail)
}
$('exposure').onchange=()=>{
  if(!renderer||$('timing').hidden)return
  const n=$('exposure').selectedIndex
  if(n<0)return
  renderer.movePart(n)
  shutterPanel()
}
$('detail').onclick=()=>{
  if(!renderer||$('timing').hidden)return
  renderer.focusDial(!renderer.detail)
  shutterPanel()
}
function levelPanel(){
  if(!renderer||$('level').hidden)return
  const limit=db.objects[id].assembly.motion.limit_deg
  const prism=renderer.part==='prism'
  describe($('level'),tr(prism?'through':'vialLabel'))
  $('alternate').textContent=tr(prism?'topLevel':'prism')
  describe($('alternate'),tr(prism?'vialLabel':'through'))
  for(const [i,key] of ['bank','pitch'].entries()){
    const d=renderer.position[i]
    $(key).min=-limit
    $(key).max=limit
    $(key).value=d
    const n=(d>0?'+':'')+d.toFixed(1)+'°'
    $(key+'Deg').textContent=n
    $(key).setAttribute('aria-valuetext',n)
    describe($(key),tr(key))
  }
}
function setLevel(center,final){
  if(!renderer||$('level').hidden)return
  renderer.movePart(center?[0,0]:[$('bank').valueAsNumber,$('pitch').valueAsNumber],final)
  levelPanel()
}
for(const key of ['bank','pitch']){
  $(key).oninput=()=>setLevel(false,false)
  $(key).onchange=()=>setLevel(false,true)
}
$('upright').onclick=()=>setLevel(true,true)
$('alternate').onclick=()=>selectPart(renderer?.part==='bubble'?'prism':'bubble')
function markPart(){
  const mode=renderer.part
  for(const key of ['kit','spread'])buttonState($(key),mode===key)
  const onRail=mode==='train'||mode.startsWith('train:')
  const leveling=mode==='bubble'||mode==='prism'
  buttonState($('ground'),mode==='ground'||mode==='film'||onRail||leveling)
  $('bench').hidden=!onRail
  const mechanism=db.objects[id].assembly.motion
  const isBellows=mechanism?.type==='bellows'
  $('bellows').hidden=!isBellows||mode!=='kit'
  if(!$('bellows').hidden)bellowsPanel()
  const shutter=mechanism?.type==='shutter'
  $('timing').hidden=!shutter||mode!=='kit'
  if(!$('timing').hidden)shutterPanel()
  const level=mechanism?.type==='level'
  $('level').hidden=!level||!leveling
  if(leveling)levelPanel()
  $('mechanism').hidden=!mechanism||isBellows||shutter||level||mode!=='kit'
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
  menu.value=onRail||leveling||['kit','spread','ground','film'].includes(mode)?'':mode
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
      const model=byId[k].model
      const family=duplicate&&/^(Summar|Elmar) /.test(model)?model.split(' ')[0]:''
      const choice=new Option(family?family+' '+n:n+'\u2009mm'+(duplicate?' ƒ/'+lens.aperture_max:''),k)
      choice.title=displayName(byId[k])
      dial.add(choice)
    }
  }
  box.setAttribute('aria-label',tr(hood?'hood':glass?'optical':'assembly'))
  box.classList.toggle('glass',glass)
  $('frame').hidden=true
  $('kit').textContent=tr(hood?'folded':glass?'entire':'kit')
  $('spread').textContent=tr(hood?'opened':'spread')
  const door=!!assembly.film_door,level=assembly.motion?.type==='level'
  $('ground').textContent=tr(level?'level':door?'filmDoor':glass?'train':'ground')
  if(door){
    const compact=document.createElement('span')
    compact.className='short-door'
    compact.textContent=tr('shortDoor')
    $('ground').append(compact)
  }
  describe($('ground'),tr(level?'level':door?'filmPath':glass?'optical':'ground'))
  $('ground').dataset.pose=level?'bubble':door?'film':glass?'train':'ground'
  $('ground').hidden=!(hood||door||glass||level)
  box.classList.toggle('door',door)
  box.classList.toggle('level',level)
  menu.hidden=hood
  const placeholder=new Option(tr('component'),'')
  placeholder.disabled=true
  menu.replaceChildren(placeholder)
  describe(menu,tr('partsLabel'))
  if(assembly.dark_slide)menu.add(new Option(tr('slideOut'),assembly.dark_slide.view))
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
    const fixedView=obj.assembly?.kind==='integral'?{prism:'prism',bubble:'bubble',darkslide:'darkslide',register:'Back',body:'Body'}[view]:null
    const initial=!parts?'kit':fixedView?fixedView:obj.assembly.kind==='optics'&&['train','section'].includes(view)?view:
        obj.assembly.film_door?.open_views.includes(view)?'film':obj.assembly.open_views?.includes(view)?
        (view==='ground'?'ground':'spread'):view==='separated'?'spread':'kit'
    const control=obj.assembly?.motion
    const amount=control?.type==='level'?[0,0]:control?.type==='shutter'?control.views[view]??control.rest:
      control?.type==='bellows'?control.views[view]||[0,0,false]:
      control?.type==='tilt'?(control.views[view]||0)/control.angle_deg:view===control?.view?1:0
    const orbit=await window.cameraOrbit(canvas,raw,byId[id].type==='lens',()=>{
      if(run===generation){setFrame(slide);status(tr('glfail'))}
    },obj.assembly,initial,amount)
    if(run!==generation){orbit.destroy();return}
    renderer=orbit
    if(control?.type==='shutter'&&Object.hasOwn(control.views,view))orbit.focusDial(true)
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
$('center').onclick=()=>{
  if(!renderer)return resetPhoto()
  renderer.reset()
  shutterPanel()
}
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
surface.addEventListener('dblclick',()=>{if(renderer)$('center').click()})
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
$('query').oninput=()=>refresh($('query').value.trim()?'':id)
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
