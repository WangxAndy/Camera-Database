/* Orbit viewer for Camera Database. Supports the self-contained, static GLB
   subset exported by the collection. No external runtime or image service.
   Public GLB coordinates are metres, +Y up. Normalisation is display only. */
(() => {
'use strict'
const add=(a,b)=>a.map((v,i)=>v+b[i])
const scale=(a,b)=>a.map(v=>v*b)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>scale(a,1/(Math.hypot(...a)||1))
const basis=(a,e)=>{
  const s=Math.sin(a),c=Math.cos(a),r=[c,0,-s],z=[s*Math.cos(e),Math.sin(e),c*Math.cos(e)]
  return [r,cross(z,r),z]
}
// Apply a second pose to static nodes. Blender's world axes X, Y, Z
// correspond to glTF X, -Z, Y. Each motion is extrinsic, then translated.
function poseNode(node,part){
  let t=node.translation||[0,0,0]
  if(part.rotation_deg){
    let q=node.rotation||[0,0,0,1]
    const basis=[[1,0,0],[0,0,-1],[0,1,0]]
    for(let i=0;i<3;i++){
      if(!part.rotation_deg[i])continue
      const a=part.rotation_deg[i]*Math.PI/360
      const w=Math.cos(a),v=scale(basis[i],Math.sin(a)),xyz=q.slice(0,3)
      const d=scale(cross(v,t),2)
      t=add(t,add(scale(d,w),cross(v,d)))
      q=[...add(add(scale(xyz,w),scale(v,q[3])),cross(v,xyz)),w*q[3]-dot(v,xyz)]
    }
    node.rotation=q
  }
  const [x,y,z]=part.offset_mm
  node.translation=add(t,scale([x,z,-y],.001))
}
function glb(raw,imageStart=0) {
  const d=new DataView(raw),int=at=>d.getUint32(at,true)
  if (int(0)!==0x46546c67 || int(4)!==2 || int(8)!==raw.byteLength || int(16)!==0x4e4f534a)throw Error('header')
  const size=int(12), offset=28+size
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,size)))
  if(int(24+size)!==0x004e4942||doc.buffers.length!==1||doc.buffers[0].uri||doc.nodes.length>5000)throw Error('buffer')
  const sizes={VEC2:2,VEC3:3,VEC4:4,SCALAR:1},types={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
  function read(i) {
    const v=doc.accessors[i], b=doc.bufferViews[v.bufferView],Type=types[v.componentType]
    if(b.byteStride||v.sparse||b.buffer||!Type)throw Error('format')
    return new Type(raw,offset+(b.byteOffset||0)+(v.byteOffset||0),v.count*sizes[v.type])
  }
  const images=(doc.images||[]).map(o=>{
    if(o.mimeType!=='image/png'||o.uri)throw Error('image')
    const v=doc.bufferViews[o.bufferView]
    return new Blob([new Uint8Array(raw,offset+(v.byteOffset||0),v.byteLength)],{type:o.mimeType})
  })
  const materials=doc.materials.map(m=>{
    const p=m.pbrMetallicRoughness||{}
    function map(t){return t?imageStart+doc.textures[t.index].source:-1}
    return {
      glass:m.name==='Satin edge'?2:m.name==='Cement seam'?3:
        ['AR mint','AR lilac','Lantern','Crown cool','Dense flint'].includes(m.name)?1:0,
      transparent:m.alphaMode==='BLEND',rgba:p.baseColorFactor||[1,1,1,1],metal:p.metallicFactor??1,
      rough:p.roughnessFactor??1,amount:m.normalTexture?.scale??1,
      images:[map(p.baseColorTexture),map(p.metallicRoughnessTexture),map(m.normalTexture)]
    }
  })
  return {doc,read,images,materials}
}
// Treat the loose lens as a second file. Keep its texture and index spaces
// separate. Work in metres before the display normalisation or shadow pass.
function unpack(raw,parts,mode,swap=null,motion=null) {
  const base=glb(raw),sources=[base]
  if(swap)sources.push(glb(swap.raw,base.images.length))
  const materials=sources.flatMap(s=>s.materials),images=sources.flatMap(s=>s.images)
  const groups=new Map((parts||[]).map(p=>[p.key,p]))
  const single=groups.has(mode), spread=mode==='spread'||mode==='ground'
  if(!single && !spread && mode!=='kit')throw Error('part')
  const solids=materials.map(()=>[]),glass=[]
  let nv=0,ni=0
  for (const source of sources) {
    const {doc,read}=source
    const loose=source!==base,first=loose?base.materials.length:0
    for(const node of doc.nodes) {
      if(node.children||node.matrix||node.skin!==undefined)throw Error('hierarchy')
      if(swap){
        if(!loose&&node.name?.startsWith('Lens__'))continue
        if(loose){
          node.name='Lens__'+node.name
          poseNode(node,swap.pose)
        }
      }
      if(groups.size) {
        const key=node.name?.split('__')[0], part=groups.get(key)
        if(!part)throw Error('part')
        if(part.hidden||single && key!==mode)continue
        if(spread)poseNode(node,part)
      }
      for(const part of doc.meshes[node.mesh].primitives) {
        if((part.mode??4)!==4)throw Error('indices')
        const a=part.attributes
        const p={node,pos:read(a.POSITION),nor:read(a.NORMAL),uv:a.TEXCOORD_0===undefined?null:read(a.TEXCOORD_0),ix:read(part.indices),material:first+part.material}
        const m=materials[p.material]
        if(m.transparent)glass.push(p)
        else solids[p.material].push(p)
        nv+=p.pos.length/3
        ni+=p.ix.length
      }
    }
  }
  if(!nv || nv>3200000 || ni>4800000 || ni%3)throw Error('size')
  const verts=new Float32Array(nv*8),indices=new Uint32Array(ni),min=[Infinity,Infinity,Infinity],max=min.map(n=>-n)
  const mobile=motion?new Uint8Array(nv):null
  let v=0,j=0
  function batch(pieces) {
    const mesh={offset:j*4,material:materials[pieces[0].material],center:[0,0,0]}
    const first=v,start=j
    for(const p of pieces) {
      if(mobile){
        const [key,control]=p.node.name.split('__')
        const flag=motion.type==='level'?
          key===motion.key&&control===motion.bubble?7:key===motion.finder&&control===motion.image?8:6:
          motion.type==='shutter'?
          key!==motion.key?0:control===motion.top?1:control===motion.face?5:0:motion.type==='bellows'?
          key===motion.key?4:key===motion.lens?3:key===motion.carrier?2:0:key===motion.key?1:0
        if(flag)mobile.fill(flag,v,v+p.pos.length/3)
        mesh.flag=flag
      }
      const [x,y,z,w]=p.node.rotation||[0,0,0,1]
      const [a,b,c]=p.node.scale||[1,1,1],t=p.node.translation||[0,0,0]
      const r0=1-2*(y*y+z*z),r1=2*(x*y-w*z),r2=2*(x*z+w*y)
      const r3=2*(x*y+w*z),r4=1-2*(x*x+z*z),r5=2*(y*z-w*x)
      const r6=2*(x*z-w*y),r7=2*(y*z+w*x),r8=1-2*(x*x+y*y)
      for(const i of p.ix)indices[j++]=i+v
      for(let i=0,k=0;i<p.pos.length;i+=3,k+=2){
        const u=p.pos[i]*a,h=p.pos[i+1]*b,l=p.pos[i+2]*c
        const nx=p.nor[i]/a,ny=p.nor[i+1]/b,nz=p.nor[i+2]/c
        const mag=Math.hypot(nx,ny,nz)||1
        const o=8*v++
        verts[o]=r0*u+r1*h+r2*l+t[0]
        verts[o+1]=r3*u+r4*h+r5*l+t[1]
        verts[o+2]=r6*u+r7*h+r8*l+t[2]
        verts[o+3]=(r0*nx+r1*ny+r2*nz)/mag
        verts[o+4]=(r3*nx+r4*ny+r5*nz)/mag
        verts[o+5]=(r6*nx+r7*ny+r8*nz)/mag
        if(p.uv){verts[o+6]=p.uv[k];verts[o+7]=p.uv[k+1]}
        for(let f=0;f<3;f++){
          const value=verts[o+f]
          min[f]=Math.min(value,min[f]);max[f]=Math.max(value,max[f])
          mesh.center[f]+=value
        }
      }
    }
    mesh.center=scale(mesh.center,1/(v-first))
    mesh.count=j-start
    return mesh
  }
  const opaque=solids.filter(list=>list.length).map(batch)
  const count=j
  const blended=glass.map(p=>batch([p]))
  const span=[0,2,1].map(i=>Math.round(1e6*(max[i]-min[i]))/1000)
  // Hold the view steady while one element is parked above its own group.
  // Never use these display bounds to report dimensions or rescale files.
  const lift=parts?.find(p=>p.rail)?.rail
  if(lift){
    min[1]=-.0005*lift[0]
    max[1]=.0005*lift[0]+.001*lift[1]
  }
  // Allow room along the optical axis for both mounting directions. The
  // dimensions above always describe the unloaded file, not this frame.
  if(motion?.type==='bellows')max[2]+=.001*(motion.stroke_mm+motion.reverse_seat_mm*.5)
  const center=scale(add(min,max),.5), extent=Math.max(...max.map((n,i)=>n-min[i]))/2
  if(!(extent>0 && extent<1))throw Error('bounds')
  for(const b of blended)b.sortCenter=b.center.map((n,i)=>(n-center[i])/extent)
  for(let i=0;i<verts.length;i+=8)for(let k=0;k<3;k++)verts[i+k]=(verts[i+k]-center[k])/extent
  return {verts,indices,images,opaque,blended,count,mobile,extent,center,floor:(min[1]-center[1])/extent,
          span,rail:lift?(max[1]-min[1])/(2*extent):0,
          size:max.map((x,i)=>(x-min[i])/extent)}
}

const library=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform mat3 keySpace;
uniform mat3 basis;
uniform vec3 eye;
uniform float aspect;
uniform float focal;
uniform vec2 slide;
uniform float floorY;
`
// Use exactly the same vertex motion for the model and both shadow passes.
// Flags 2, 3 and 4 select the SL66 carrier, reversible lens and cloth.
// On a Leica III flag 1 turns the speed knob and 5 the separate slow dial.
const mechanism=`
layout(location=3) in float moving;
uniform vec3 travel;
uniform mat3 hinge;
uniform vec4 collars;
uniform float reversedLens;
uniform vec4 slowDial;
uniform vec2 vial;
vec2 dialRotate(vec2 p){
  return mat2(slowDial.x,slowDial.y,-slowDial.y,slowDial.x)*p;
}
vec3 tip(vec3 p){return hinge*vec3(p.xy,collars.x)+travel;}
float blendWeight(float depth){return (depth-collars.y)/(collars.x-collars.y);}
vec3 placed(vec3 p){
  if(moving<.5)return p;
  if(moving>5.5){
    if(moving>7.5)p.xy+=vec2(vial.x,-vial.y);
    else if(moving>6.5)p.xz+=vial;
    return hinge*p+travel;
  }
  if(moving>4.5)return vec3(dialRotate(p.xy)+slowDial.zw,p.z);
  if(moving>3.5)return mix(vec3(p.xy,collars.y),tip(p),blendWeight(p.z));
  if(moving>2.5 && reversedLens>.5)p.xz=collars.zw-p.xz;
  return hinge*p+travel;
}
vec3 turned(vec3 v,vec3 p){
  if(moving<.5)return v;
  if(moving>5.5)return hinge*v;
  if(moving>4.5)return vec3(dialRotate(v.xy),v.z);
  if(moving>3.5){
    // The cloth stretches at one end and is fixed at the other. Use
    // the cofactor matrix of this same ruled surface for its normal.
    vec2 u=mix(vec2(1.,0.),hinge[1].yz,blendWeight(p.z));
    vec2 w=(tip(p).yz-vec2(p.y,collars.y))/(collars.x-collars.y);
    return normalize(vec3((u.x*w.y-u.y*w.x)*v.x,
                          w.y*v.y-u.y*v.z,u.x*v.z-w.x*v.y));
  }
  if(moving>2.5 && reversedLens>.5)v.xz=-v.xz;
  return hinge*v;
}
`
const objectVS=library+mechanism+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 coords;
out vec3 P,N;
out vec2 uv;
void main(){
  P=placed(position);N=turned(normal,position);uv=coords;
  vec3 q=(P-eye)*basis;
  float w=-q.z;
  vec2 xy=q.xy*focal/vec2(aspect,1.)+slide*w;
  gl_Position=vec4(xy,w*1.03389831-1.01694915,w);
}`
const lightVS=library+mechanism+`
layout(location=0) in vec3 position;
void main(){vec3 q=placed(position)*keySpace;gl_Position=vec4(q.xy/1.87,-q.z/3.0,1.0);}`
const plainFS=library+'void main(){}'
const skyVS=library+`
out vec2 screen;
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  screen=p;gl_Position=vec4(p,0.,1.);
}`
const lightRead=`
uniform sampler2D depthField;
float lit(vec3 pos,float filterWidth,float bias){
  vec3 p=pos*keySpace;
  vec2 st=p.xy*(.5/1.87)+.5;
  if(min(st.x,st.y)<0.||max(st.x,st.y)>1.)return 1.;
  float d=.5-p.z/6.-bias;
  float t=0.;
  for(int i=0;i<12;i++){
    float a=float(i)*2.39996;
    vec2 delta=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*filterWidth;
    float s=texture(depthField,st+delta).r;
    t+=smoothstep(-.00016,.00016,s-d);
  }
  return t/12.;
}
`
const backgroundFS=library+lightRead+`
in vec2 screen;
out vec4 pixel;
uniform vec3 span;
void main(){
  vec3 ray=basis*vec3((screen-slide)*vec2(aspect,1.)/focal,-1.);
  float t=(floorY-eye.y)/ray.y;
  float grad=.5+.5*screen.y;
  vec3 c=mix(vec3(.448,.418,.39),vec3(.65,.634,.621),grad);
  c+=.045*exp(-dot(screen+vec2(-.45,.08),screen+vec2(-.45,.08))*1.26);
  c-=.027*dot(screen,screen);
  if(t>0. && eye.y>floorY && ray.y<0.){
    vec3 p=eye+ray*t;
    vec2 v=p.xz/max(span.xz*.55,vec2(.27));
    float fade=smoothstep(.02,.29,(eye.y-floorY))*(1.-smoothstep(1.65,3.65,length(p.xz)));
    float ambient=exp(-dot(v,v)*1.68);
    float shadow=lit(p,.0058,.0001)*.46+lit(p,.028,.001)*.54;
    c*=1.-fade*(.4*ambient+.21*(1.-shadow));
  }
  pixel=vec4(c,1.);
}`
const objectFS=library+lightRead+`
in vec3 P,N;
in vec2 uv;
out vec4 pixel;
// A static depth atlas covers sixteen solid angles. Reuse it for every camera
// position, so the space behind knobs and inside filter rings stays shaded.
uniform highp sampler2DShadow blockers;
uniform mat3 directions[16];
float visibility(vec3 p,vec3 n) {
  float visible=0.,sum=0.;
  vec3 q=p+n*.0049;
  for(int i=0;i<16;i++){
    mat3 view=directions[i];
    float w=max(0.,dot(view[2],n));
    if(w>.001){
      vec3 t=q*view;
      vec2 tile=vec2(i%4,i/4);
      vec2 uv=(.5+tile+t.xy*(.5/1.87))*.25;
      float z=.5-t.z/6.-.00029;
      vec2 stepX=vec2(.00036,.00022),stepY=vec2(-stepX.y,stepX.x);
      float a=texture(blockers,vec3(uv,z))*.42;
      a+=texture(blockers,vec3(uv+stepX,z))*.145;
      a+=texture(blockers,vec3(uv-stepX,z))*.145;
      a+=texture(blockers,vec3(uv+stepY,z))*.145;
      a+=texture(blockers,vec3(uv-stepY,z))*.145;
      visible+=a*w;
      sum+=w;
    }
  }
  return clamp(visible/max(.0001,sum),0.,1.);
}
uniform vec4 base;
uniform vec3 parameters;
uniform vec3 enabled;
uniform sampler2D colour;
uniform sampler2D metalMap;
uniform sampler2D grain;
uniform sampler2D colourBehind;
uniform float glassFinish;
const float pi=3.14159265;
vec3 mappedNormal(vec3 n){
  vec3 p1=dFdx(P),p2=dFdy(P);
  vec2 t1=dFdx(uv),t2=dFdy(uv);
  vec3 p=cross(p2,n),q=cross(n,p1);
  vec3 T=p*t1.x+q*t2.x,B=p*t1.y+q*t2.y;
  float scale=1./sqrt(max(max(dot(T,T),dot(B,B)),1.e-16));
  vec3 z=texture(grain,uv).xyz*2.-1.;
  return normalize(n*z.z+(T*z.x+B*z.y)*scale*parameters.z);
}
float panel(vec3 r,vec3 direction,vec2 extent,float rough){
  vec3 n=normalize(direction);
  vec3 u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u);
  float side=dot(r,n);
  if(side<0.)return 0.;
  vec2 q=abs(vec2(dot(r,u),dot(r,v)))/max(.05,side);
  float k=.009+rough*rough*.94;
  vec2 w=1.-smoothstep(extent-vec2(min(k,.26)),extent+vec2(k),q);
  return w.x*w.y;
}
vec3 studio(vec3 r,float rough) {
  vec3 sky=mix(vec3(.092,.083,.072),vec3(.24,.265,.302),.5+.5*r.y);
  sky+=vec3(.21,.208,.204)*max(0.,r.y);
  sky+=vec3(.084,.078,.067)*smoothstep(.04,.35,-r.y);
  sky*=.38+.62*smoothstep(.06,.38,abs(r.y));
  sky+=vec3(.28,.273,.253)*smoothstep(.03,.72,r.x)*smoothstep(.13,.76,r.y);
  vec3 boxes=vec3(3.47,3.26,2.97)*panel(r,vec3(-.98,1.28,.46),vec2(.56,.398),rough);
  boxes+=vec3(2.02,2.12,2.47)*panel(r,vec3(.89,.2,-.74),vec2(.206,1.24),rough);
  boxes+=vec3(1.08,1.12,1.28)*panel(r,vec3(.55,.19,.96),vec2(.178,.73),rough);
  boxes+=vec3(2.76,2.71,2.52)*panel(r,vec3(-.19,.74,-1.),vec2(.857,.145),rough);
  boxes+=vec3(1.86,1.75,1.49)*panel(r,vec3(-.82,-.104,.86),vec2(.054,.52),rough);
  return mix(sky,vec3(.214),rough*.61) + boxes*(1.-rough*.87);
}
vec3 lobe(vec3 n,vec3 v,vec3 l,vec3 color,vec3 f0,vec3 diffuse,float rough) {
  vec3 h=normalize(v+l);
  float a2=pow(max(.22,rough),4.);
  float m=max(0.,dot(n,h)),den=m*m*(a2-1.)+1.;
  float D=a2/(pi*den*den);
  float nl=max(dot(n,l),0.),nv=max(.022,dot(n,v));
  vec3 F=f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.);
  float k=(rough+1.)*(rough+1.)*.125;
  float V=.25/(mix(nv,1.,k)*mix(nl,1.,k));
  return (diffuse*(1.-F)/pi+D*V*F)*nl*color;
}
vec3 film(vec3 a) {
  a=max(vec3(0.),a);
  vec3 y=a*(1.+a*.13)/(a+.98);
  return pow(clamp(y,0.,1.),vec3(1./2.2));
}
void main(){
  vec3 v=normalize(eye-P);
  vec3 n=dot(N,N)>.00001?normalize(N):normalize(cross(dFdx(P),dFdy(P)));
  if(dot(n,v)<0.)n=-n;
  if(enabled.z>.5)n=mappedNormal(n);
  vec4 c=base;
  if(enabled.x>.5)c.rgb*=pow(texture(colour,uv).rgb,vec3(2.2));
  vec2 mr=parameters.xy;
  if(enabled.y>.5)mr*=texture(metalMap,uv).bg;
  float metal=mr.x,rough=clamp(mr.y,.037,1.);
  float nv=max(.001,dot(n,v));
  vec3 r=reflect(-v,n);
  vec3 f0=mix(vec3(.04),c.rgb,metal);
  vec3 f=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
  vec3 diffuse=c.rgb*(1.-metal);
  vec3 light=keySpace[2];
  float shadow=lit(P,.00165,.00026+.00031*(1.-max(0.,dot(light,n))));
  float occ=visibility(P,n);
  float ambient=(.73+.27*smoothstep(.0,.24,P.y-floorY))*(.27+.73*occ);
  vec3 indirect=studio(r,rough)*f*(1.-rough*.26);
  indirect+=diffuse*(vec3(.255,.25,.24)+n.y*.075);
  vec3 direct=lobe(n,v,light,vec3(2.36,2.21,2.02),f0,diffuse,rough)*(.15+.85*shadow);
  direct+=lobe(n,v,normalize(vec3(.88,.58,-.61)),vec3(.84,.92,1.04),f0,diffuse,rough);
  direct+=lobe(n,v,normalize(vec3(.39,.24,.99)),vec3(.39,.394,.421),f0,diffuse,rough);
  // Two vertical reflectors facing the scale side of an upright lens.
  // Feather the brighter card toward its centre. Preserve the dark strip
  // between the cards so a cylindrical wall does not read as flat grey.
  float paper=max(0.,dot(n,normalize(vec3(.016,.14,-1.))));
  float tall=panel(r,vec3(-.824,-.175,-1.),vec2(.422,.91),max(.415,rough));
  float soft=panel(r,vec3(.59,-.125,-1.),vec2(.312,.87),max(.486,rough));
  float strip=(.203+1.18*tall+.605*soft+.54*tall*tall)*paper;
  indirect+=vec3(.995,1.,1.022)*f*strip*(1.-.84*metal*smoothstep(.12,.53,max(c.r,max(c.g,c.b))));
  indirect+=diffuse*paper*vec3(.442,.435,.407);
  vec3 total=indirect*ambient*(.75+.25*shadow)+direct*(.63+.37*occ);
  total*=mix(.82,1.06,smoothstep(.015,.48,max(total.r,max(total.g,total.b))));
  float alpha=c.a;
  if(glassFinish>.5){
    // A single-layer screen-space approximation. The lens elements share an
    // illustrative index. No measured glass or image formation is implied.
    float slope=1.-nv;
    float coat=.028+.88*pow(slope,4.75);
    vec3 hue=mix(vec3(1.),normalize(c.rgb)*1.65,.38);
    // Narrow strip lights pick up the edge and optical-axis curvature.
    float stripe=panel(r,vec3(.24,.118,-1.),vec2(.831,.032),rough*.72);
    stripe+=.61*panel(r,vec3(-.4,.716,-1.),vec2(.62,.045),rough*.46);
    float softbox=panel(r,vec3(.86,.38,.53),vec2(.163,.876),rough*.66);
    float seam=panel(r,vec3(-.7,-.325,-1.),vec2(.84,.047),rough);
    vec3 refl=studio(r,rough*.42)*hue;
    refl+=vec3(.854,.941,1.)*stripe*4.1+vec3(1.,.932,.886)*softbox*2.1;
    refl+=vec3(.641,.846,1.)*seam*1.74;
    float thickness=clamp(1./(nv+.17),.8,3.1);
    float smoothFace=float(glassFinish<1.5);
    vec3 transmitted=refract(-v,n,1./1.515);
    vec2 uv0=gl_FragCoord.xy/vec2(textureSize(colourBehind,0));
    vec2 bend=((transmitted+v)*basis).xy/vec2(aspect,1.);
    vec2 behind=clamp(uv0+bend*min(.19,.145*focal/length(eye-P)),.002,.998);
    vec3 background=texture(colourBehind,behind).rgb;
    vec3 transmittance=exp(-vec3(.161,.052,.07)*thickness);
    vec3 lightThrough=pow(background,vec3(2.2))*transmittance;
    float edge=1.-smoothFace;
    float contrast=.54+.46*occ;
    vec3 scatter=vec3(.046,.082,.085)*(.66+.34*n.y);
    float highlight=clamp(max(refl.r,max(refl.g,refl.b))*.43,0.,1.);
    vec3 tint=mix(lightThrough,scatter,.08+edge*.61);
    vec3 gloss=contrast*(refl*(coat+.094+.056*edge)+.124*direct);
    // Retain the original tone of the environment on clear faces.
    vec3 glass=mix(pow(tint,vec3(1./2.2)),film(gloss+.11*tint),clamp(coat+.78*highlight+.073,0.,1.));
    if(glassFinish>2.5)glass=mix(glass,vec3(.069,.102,.102),.38);
    float a=mix(.196,.183,edge)+.58*coat+.767*highlight;
    if(!gl_FrontFacing)a*=.46;
    pixel=vec4(glass,clamp(a,.079,.921));
    return;
  }
  if(c.a<.999) {
    float glow=clamp(max(max(total.r,total.g),total.b),0.,1.);
    alpha=clamp(c.a*(1.+glow*2.2)+.06*pow(1.-nv,3.),0.,.73);
    total*=1.14;
  }
  pixel=vec4(film(total),alpha);
}`

function init(gl){
  function shader(type,src){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){
      console.error(gl.getShaderInfoLog(sh));gl.deleteShader(sh);throw Error('webgl')
    }
    return sh
  }
  return (vertex,fragment)=>{
    const pipe=gl.createProgram()
    for(const s of [shader(gl.VERTEX_SHADER,vertex),shader(gl.FRAGMENT_SHADER,fragment)]){
      gl.attachShader(pipe,s);gl.deleteShader(s)
    }
    gl.linkProgram(pipe)
    if(!gl.getProgramParameter(pipe,gl.LINK_STATUS)){
      console.error(gl.getProgramInfoLog(pipe));gl.deleteProgram(pipe);throw Error('webgl')
    }
    const names=new Map()
    function uniform(key){
      if(!names.has(key)) names.set(key,gl.getUniformLocation(pipe,key))
      return names.get(key)
    }
    return {pipe,use:()=>gl.useProgram(pipe),
      one:(k,x)=>gl.uniform1f(uniform(k),x),
      int:(k,x)=>gl.uniform1i(uniform(k),x),
      two:(k,v)=>gl.uniform2fv(uniform(k),v),
      three:(k,v)=>gl.uniform3fv(uniform(k),v),
      four:(k,v)=>gl.uniform4fv(uniform(k),v),
      mat:(k,v)=>gl.uniformMatrix3fv(uniform(k),false,v.flat())
    }
  }
}
async function decode(image){
  if(globalThis.createImageBitmap){
    try{return await createImageBitmap(image,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(_){}
  }
  const img=new Image(),url=URL.createObjectURL(image)
  try {img.src=url;await img.decode();return img} finally {URL.revokeObjectURL(url)}
}
// The loose lens stands on its rear face. Turn only the displayed train
// onto its side. Number the elements from the scene toward the focal plane.
function opticalPose(assembly,state) {
  const {parts,groups,lift_mm,section_gaps_mm,diaphragm_gap_mm}=assembly
  const element=groups.flat(), ladder=state==='train'||state.startsWith('train:')
  const id=ladder?state.slice(6):state
  const group=groups.find((_,i)=>id==='G'+(i+1))
  if(ladder&&id&&!group&&!element.includes(id))throw Error('element')
  if(!ladder&&!group&&state!=='section')return null
  const picked=new Set(group||[id])
  return parts.map(({key})=>{
    const index=groups.findIndex(row=>row.includes(key))
    if(!ladder&&group)return {key,hidden:!picked.has(key),offset_mm:[0,0,0]}
    if(index<0&&key!=='Stop')return {key,hidden:true}
    const gap=ladder?(index<0?diaphragm_gap_mm:section_gaps_mm[index]):0
    const up=ladder&&picked.has(key)?lift_mm:0
    return {key,rotation_deg:[0,-90,0],offset_mm:[-gap,0,up],
            rail:ladder&&id?[assembly.train_mm[0],lift_mm]:null}
  })
}
function trainView(s){return s==='train'||s.startsWith('train:')}
function displayMesh(raw,assembly,state,optic=null){
  const parts=assembly?.parts
  if(optic&&!parts?.some(p=>p.key==='Lens'))throw Error('fixed')
  if(assembly?.kind==='optics'){
    const placed=opticalPose(assembly,state)
    if(placed)return unpack(raw,placed,'spread')
  }
  if(assembly?.motion?.type==='level'){
    if(state==='bubble'||state==='prism'){
      const {finder}=assembly.motion
      const layout=parts.map(p=>({...p,hidden:state==='bubble'&&p.key===finder}))
      return unpack(raw,layout,'kit',null,assembly.motion)
    }
    const slide=assembly.dark_slide
    if(state===slide?.view){
      const layout=parts.map(p=>({key:p.key,offset_mm:p.key===slide.key?slide.offset_mm:[0,0,0]}))
      return unpack(raw,layout,'spread')
    }
    return unpack(raw,parts,state)
  }
  if(state!=='film')return unpack(raw,parts,state,optic,state==='kit'?assembly?.motion:null)
  // The rear moves on its own hinge. The lens stays on the body.
  const door=assembly?.film_door
  if(!door)throw Error('door')
  const posed=parts.map(p=>p.key===door.key?door:{...p,offset_mm:[0,0,0],rotation_deg:null})
  return unpack(raw,posed,'spread',optic)
}
// Coordinates were normalised only for display. Convert the physical travel
// once per change, keeping scale and the viewer's orbit fixed throughout.
function travelVector(motion,extent,amount){
  const [x,y,z]=motion.offset_mm
  return scale([x,z,-y],.001*amount/extent)
}
function limits(m,value){
  const [e=0,a=0,r=false]=Array.isArray(value)?value:[]
  const extension=Math.min(m.stroke_mm,Math.max(0,Number.isFinite(e)?e:0))
  const limit=m.tilt_deg*Math.min(1,extension/m.full_tilt_mm)
  return [extension,Math.min(limit,Math.max(-limit,Number.isFinite(a)?a:0)),r===true]
}
function railTransform(m,g,value){
  const [e,a,r]=limits(m,value)
  const k=.001/g.extent, [x,y,z]=scale(g.center,1/g.extent)
  const h=k*m.pivot_mm[2]-y, axis=-k*m.pivot_mm[1]-z
  const rad=-a*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
  // Coordinates are normalised glTF. The front collar and board translate
  // forward before tilting. Turn an inverted lens about its front seat.
  return {hinge:[[1,0,0],[0,c,s],[0,-s,c]],
    travel:[0,h*(1-c)+s*(axis-k*e),axis*(1-c)-h*s+c*k*e],
    collars:[-k*m.front_y_mm-z,-k*m.rear_y_mm-z,-2*x,k*(m.reverse_seat_mm-2*m.mount_y_mm)-2*z],
    reversedLens:r?1:0}
}
// Same map as the vertex shader. Use it for viewport fitting and for
// comparison with measured Blender points in the distribution tests.
function railPoint(p,flag,pose){
  const {hinge,travel,collars,reversedLens}=pose
  const [front,rear,xx,zz]=collars
  if(flag===0)return p
  let [x,y,z]=p
  const t=flag===4?(z-rear)/(front-rear):1
  if(flag===4)z=front
  if(flag===3&&reversedLens){x=xx-x;z=zz-z}
  const h=y*hinge[1][1]+z*hinge[2][1]+travel[1]
  const depth=y*hinge[1][2]+z*hinge[2][2]+travel[2]
  return [x,y+(h-y)*t,rear+(depth-rear)*t]
}
function shutterState(m,value){
  return Number.isInteger(value)&&value>=0&&value<m.settings.length?value:m.rest
}
function toViewer(g,[x,y,z]){
  return [x,z,-y].map((w,i)=>(.001*w-g.center[i])/g.extent)
}
// Each dial has a fixed axis in the chassis. The front turns about -Y
// in Blender (+Z here) while the top rotates about Blender Z (glTF Y).
function shutterTransform(m,g,value){
  const {top_deg,face_deg}=m.settings[shutterState(m,value)]
  const [x,,z]=toViewer(g,m.pivot_mm),[u,v]=toViewer(g,m.face_mm)
  const a=top_deg*Math.PI/180,b=face_deg*Math.PI/180
  const c=Math.cos(a),s=Math.sin(a),ct=Math.cos(b),st=Math.sin(b)
  return {hinge:[[c,0,-s],[0,1,0],[s,0,c]],travel:[x*(1-c)-z*s,0,z*(1-c)+x*s],
          slowDial:[ct,st,u*(1-ct)+v*st,v*(1-ct)-u*st]}
}
function levelState(m,value){
  const {limit_deg:k}=m
  return [0,1].map(i=>Number.isFinite(value?.[i])?Math.min(k,Math.max(-k,value[i])):0)
}
function rotateAxes(columns,point){
  return add(add(scale(columns[0],point[0]),scale(columns[1],point[1])),scale(columns[2],point[2]))
}
function levelPose(m,g,amount){
  // In glTF the front is +Z, +X is the operator's left. Right side down
  // raises +X. Tilting the lens up raises +Z. Project the upward vector
  // onto the local two axes of the vial, then reflect in a 45° plane.
  const [b,p]=levelState(m,amount).map(d=>d*Math.PI/180)
  const cb=Math.cos(b),sb=Math.sin(b),cp=Math.cos(p),sp=Math.sin(p)
  const hinge=[[cb,sb,0],[-sb*cp,cb*cp,-sp],[-sb*sp,cb*sp,cp]]
  const pivot=toViewer(g,m.pivot_mm)
  const travel=add(pivot,scale(rotateAxes(hinge,pivot),-1))
  const vial=scale([sb,cb*sp],m.radius_mm*.001/g.extent)
  return {hinge,travel,vial}
}
function levelPoint(pt,flag,pose){
  const [h,v]=pose.vial
  const d=flag===7?[h,0,v]:flag===8?[h,-v,0]:[0,0,0]
  return add(rotateAxes(pose.hinge,add(pt,d)),pose.travel)
}
function movement(motion,g,amount){
  if(g.mobile&&motion.type==='level')return levelPose(motion,g,amount)
  if(g.mobile&&motion.type==='shutter')return shutterTransform(motion,g,amount)
  if(g.mobile&&motion.type==='bellows')return railTransform(motion,g,amount)
  const identity=[[1,0,0],[0,1,0],[0,0,1]]
  if(!g.mobile||!amount)return {hinge:identity,travel:[0,0,0]}
  if(motion.type==='clutch')return {hinge:identity,travel:travelVector(motion,g.extent,amount)}
  if(motion.type!=='tilt'||motion.axis!=='X')throw Error('motion')
  // A Blender X hinge is still +X after conversion to glTF coordinates.
  // Rotate about the axle, never about the viewer's bounding box centre.
  const [,y,z]=motion.pivot_mm
  const h=(.001*z-g.center[1])/g.extent,k=(-.001*y-g.center[2])/g.extent
  const theta=amount*motion.angle_deg*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta)
  return {hinge:[[1,0,0],[0,c,s],[0,-s,c]],travel:[0,h*(1-c)+k*s,k*(1-c)-h*s]}
}
async function open(canvas,raw,lens,fail,assembly=null,initial='kit',initialMotion=0) {
  const parts=assembly?.parts
  const geometry=(state,optic)=>displayMesh(raw,assembly,state,optic)
  let mode=initial,swap=null,g=geometry(mode,null)
  const bellows=assembly?.motion?.type==='bellows'
  const level=assembly?.motion?.type==='level'
  const shutter=assembly?.motion?.type==='shutter'
  let amount=level?levelState(assembly.motion,initialMotion):bellows?limits(assembly.motion,initialMotion):shutter?shutterState(assembly.motion,initialMotion):initialMotion
  let changed=false,settle=true,detail=false
  if(!parts)raw=null
  const images=await Promise.all(g.images.map(decode))
  const gl=canvas.getContext('webgl2',{alpha:false,depth:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true})
  if(!gl)throw Error('webgl')
  let dead=false,frame=0
  const dispose=[]
  function keep(type,value) {dispose.push(()=>gl['delete'+type](value));return value}
  function lost(e){e.preventDefault();if(!dead)fail()}
  canvas.addEventListener('webglcontextlost',lost,false)
  function destroy() {
    if(dead)return
    dead=true
    cancelAnimationFrame(frame)
    canvas.removeEventListener('webglcontextlost',lost)
    for(const fn of dispose.reverse())fn()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    canvas.remove()
  }
  try {
    const create=init(gl)
    const objects=create(objectVS,objectFS),background=create(skyVS,backgroundFS),caster=create(lightVS,plainFS)
    for(const p of [objects,background,caster])keep('Program',p.pipe)
    const atlas=keep('VertexArray',gl.createVertexArray())
    gl.bindVertexArray(atlas)
    const vertexBuffer=keep('Buffer',gl.createBuffer()),indexBuffer=keep('Buffer',gl.createBuffer())
    const mechanismBuffer=assembly?.motion?keep('Buffer',gl.createBuffer()):null
    function upload(){
      gl.bindVertexArray(atlas)
      if(g.mobile){
        gl.bindBuffer(gl.ARRAY_BUFFER,mechanismBuffer)
        gl.bufferData(gl.ARRAY_BUFFER,g.mobile,gl.STATIC_DRAW)
        gl.enableVertexAttribArray(3)
        gl.vertexAttribPointer(3,1,gl.UNSIGNED_BYTE,false,1,0)
      }else{
        gl.disableVertexAttribArray(3)
        gl.vertexAttrib1f(3,0)
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer)
      gl.bufferData(gl.ARRAY_BUFFER,g.verts,gl.STATIC_DRAW)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.indices,gl.STATIC_DRAW)
    }
    upload()
    for(const [loc,size,offset] of [[0,3,0],[1,3,12],[2,2,24]]){
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset)
    }
    const ext=gl.getExtension('EXT_texture_filter_anisotropic')
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
    const loaded=new Set()
    dispose.push(()=>{for(const t of loaded)gl.deleteTexture(t);loaded.clear()})
    function texture(im){
      const t=gl.createTexture()
      if(!t)throw Error('webgl')
      loaded.add(t)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D,t)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      gl.generateMipmap(gl.TEXTURE_2D)
      im.close?.()
      return t
    }
    const texs=images.map(texture)
    // A single reusable colour buffer for opaque surfaces behind the glass.
    const behind=keep('Texture',gl.createTexture())
    let capturedWidth=1,capturedHeight=1,capture=true
    const copyFormat=gl.getContextAttributes()?.alpha?gl.RGBA:gl.RGB
    gl.activeTexture(gl.TEXTURE5)
    gl.bindTexture(gl.TEXTURE_2D,behind)
    gl.texImage2D(gl.TEXTURE_2D,0,copyFormat,1,1,0,copyFormat,gl.UNSIGNED_BYTE,null)
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
    objects.use();objects.int('colourBehind',5)
    const light=norm([-.875,1.65,.795]), side=norm(cross([0,1,0],light)),keySpace=[side,cross(light,side),light]
    const shadow=keep('Texture',gl.createTexture()),fb=keep('Framebuffer',gl.createFramebuffer())
    gl.activeTexture(gl.TEXTURE3)
    gl.bindTexture(gl.TEXTURE_2D,shadow)
    const size=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE))
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
    // Regenerate contact shadows only when the selection or pose changes.
    const dome=keep('Texture',gl.createTexture())
    gl.activeTexture(gl.TEXTURE4)
    gl.bindTexture(gl.TEXTURE_2D,dome)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
    function illuminate(fast=false){
      const pose=movement(assembly?.motion,g,amount)
      const {hinge,travel}=pose
      for(const b of g.blended)b.placed=level&&g.mobile?levelPoint(b.sortCenter,b.flag,pose):
        bellows&&g.mobile?railPoint(b.sortCenter,b.flag,pose):b.sortCenter
      for(const program of [objects,caster]){
        program.use();program.three('travel',travel);program.mat('hinge',hinge)
        program.two('vial',pose.vial||[0,0])
        program.four('slowDial',pose.slowDial||[1,0,0,0])
        program.four('collars',pose.collars||[1,0,0,0]);program.one('reversedLens',pose.reversedLens||0)
      }
      gl.bindVertexArray(atlas)
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0)
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('webgl')
      caster.use();caster.mat('keySpace',keySpace)
      gl.viewport(0,0,size,size)
      gl.enable(gl.DEPTH_TEST)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_INT,0)
      // The directional shadow follows every drag sample. Refresh all
      // sixteen ambient views on release, once the position is known.
      if(fast){gl.bindFramebuffer(gl.FRAMEBUFFER,null);return}
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dome,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('webgl')
      gl.clear(gl.DEPTH_BUFFER_BIT)
      const directions=[],step=size/4
      for(let i=0;i<16;i++){
        const view=basis(i*2.399963+.28,Math.asin(1-(i+.5)/8))
        directions.push(...view)
        caster.mat('keySpace',view)
        gl.viewport(i%4*step,Math.floor(i/4)*step,step,step)
        gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_INT,0)
      }
      objects.use();objects.mat('directions[0]',directions);objects.int('blockers',4)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      for(const p of [objects,background]){
        p.use();p.mat('keySpace',keySpace);p.one('floorY',g.floor-.001);p.int('depthField',3)
      }
      background.three('span',g.size)
    }
    illuminate()
    objects.use()
    for(const [k,name] of ['colour','metalMap','grain'].entries())objects.int(name,k)
    let yaw,pitch,zoom,dx,dy,dist,aspect,margin=5.6
    function origin() {
      if(trainView(mode)||mode==='section')return [-.285,.208]
      if(lens&&mode==='spread')return [Math.PI+.335,.295]
      if(lens&&(/^G|^E\d/.test(mode)))return [Math.PI-.527,.36]
      if(g.mobile&&level)return mode==='prism'?[Math.PI,.052]:[Math.PI,1.42]
      if(level&&mode==='darkslide')return [Math.PI-.553,.418]
      if(level&&mode==='spread')return [.747,.416]
      if(level&&mode==='Body')return [Math.PI-.386,.259]
      if(level&&mode==='kit')return [-.619,.393]
      if(g.mobile&&bellows)return [.994,.226]
      if(g.mobile&&shutter)return [-.421,.493]
      if(bellows&&mode==='spread')return [-1.013,.467]
      if(mode==='Crank')return [-1.14,.39]
      if(mode==='Board')return [.359,.171]
      if(g.mobile&&assembly.motion.type==='tilt')return [Math.PI-.713,.433]
      if(mode==='Display')return [Math.PI-.164,.154]
      if(g.mobile)return [Math.PI-.097,.189]
      if(lens)return [Math.PI-.51,.627]
      if(mode==='Battery'||mode==='Card')return [-.493,-.284]
      if(mode==='spread'&&parts.some(p=>p.key==='Display'))return [-.483,-.349]
      if(mode==='spread'&&parts.some(p=>p.key==='Card'))return [-.47,-.351]
      if(mode==='film')return [Math.PI-.036,.175]
      if(mode==='Door')return [-.09,.187]
      if(mode==='ground')return [Math.PI,1.565]
      if(mode==='spread')return parts.some(p=>p.rotation_deg)?[-.545,.353]:[-1.082,.328]
      if(mode==='Finder')return [.48,.818]
      if(mode==='Body')return [.337,.29]
      if(mode==='Back')return [-.534,.244]
      return [-.428,.291]
    }
    let start=origin()
    function focusDial(enabled){
      if(!shutter||!g.mobile)return
      defaults()
      if(enabled){detail=true;yaw=-.242;pitch=.752}
      redraw()
    }
    function fit(height){
      const [rt,up,bk]=basis(...start)
      // Leave the top and bottom controls outside the subject on first open.
      const vertical=(bellows&&g.mobile)?Math.min(.81,Math.max(.27,1-239/height)):
                         (trainView(mode)||g.mobile)?Math.min(.83,Math.max(.36,1-186/height)):
                         Math.min(.86,Math.max(.56,1-126/height))
      let need=1
      const v=g.verts
      for(let i=0;i<v.length;i+=8){
        const x=v[i],y=v[i+1],z=v[i+2]
        const w=rt[0]*x+rt[1]*y+rt[2]*z
        const h=up[0]*x+up[1]*y+up[2]*z
        const depth=bk[0]*x+bk[1]*y+bk[2]*z
        need=Math.max(need,depth+Math.max(Math.abs(w)/(aspect*.875),Math.abs(h)/vertical)*margin)
      }
      if(g.mobile&&assembly.motion.type==='tilt'){
        // Frame the complete sweep once. Rotating the screen must not zoom
        // or move the whole camera underneath the pointer.
        for(const d of assembly.motion.stops_deg.slice(1)){
          const {hinge,travel}=movement(assembly.motion,g,d/assembly.motion.angle_deg)
          for(let i=0;i<v.length;i+=8){
            if(!g.mobile[i/8])continue
            const y=v[i+1],z=v[i+2]
            const q=[v[i],y*hinge[1][1]+z*hinge[2][1]+travel[1],
                     y*hinge[1][2]+z*hinge[2][2]+travel[2]]
            need=Math.max(need,dot(bk,q)+Math.max(Math.abs(dot(rt,q))/(aspect*.875),Math.abs(dot(up,q))/vertical)*margin)
          }
        }
      }
      if(g.mobile&&assembly.motion.type==='bellows'){
        // Frame the front and rear seats at both extremes without a zoom
        // jump during a drag. The cloth stays between body and standard.
        const m=assembly.motion
        for(const r of [false,true])for(const angle of [-m.tilt_deg,0,m.tilt_deg]){
          const pose=railTransform(m,g,[m.stroke_mm,angle,r])
          for(let i=0;i<g.mobile.length;i++){
            const flag=g.mobile[i]
            if(flag!==3&&(r||flag!==2))continue
            const q=railPoint([v[i*8],v[i*8+1],v[i*8+2]],flag,pose)
            const w=Math.abs(dot(rt,q)),h=Math.abs(dot(up,q))
            need=Math.max(need,dot(bk,q)+Math.max(w/(aspect*.875),h/vertical)*margin)
          }
        }
      }
      if(g.rail){
        // Cover the extreme raised positions, even when a narrower member is selected.
        for(const x of [-1,1])for(const y of [-g.rail,g.rail])for(const z of [-g.size[2]/2,g.size[2]/2]){
          const v=[x,y,z]
          need=Math.max(need,dot(bk,v)+Math.max(Math.abs(dot(rt,v))/(aspect*.875),Math.abs(dot(up,v))/vertical)*margin)
        }
      }
      dist=need
    }
    function draw() {
      frame=0
      if(dead || !canvas.isConnected)return
      if(changed){illuminate(!settle);changed=false}
      const r=canvas.getBoundingClientRect()
      const ratio=Math.min(2,Math.max(1.5,window.devicePixelRatio||1),2100/Math.max(r.width,r.height))
      const w=Math.max(1,Math.round(r.width*ratio)),h=Math.max(1,Math.round(r.height*ratio))
      if(canvas.width!==w || canvas.height!==h || !dist){
        canvas.width=w;canvas.height=h;aspect=w/h;fit(r.height)
      }
      const axes=basis(yaw,pitch)
      let eye=scale(axes[2],dist),magnification=1
      if(g.mobile&&level){
        // Frame the fixed reticle, not the moving air bubble. Preserve
        // bank and pitch between the two viewpoints and after a resize.
        const m=assembly.motion,prism=mode==='prism'
        const center=toViewer(g,prism?m.prism_mm:m.vial_mm)
        eye=add(eye,levelPoint(center,6,levelPose(m,g,amount)))
        const available=Math.max(.327,1-223/r.height)
        const radius=Math.max(12.2/aspect,10.15/available)
        magnification=(dist-.12)*g.extent*1000/(radius*margin)
      }else if(detail){
        // Keep the inspection point fixed through rolls, lens swaps and
        // resizes, including the much longer 90 mm Elmar.
        const m=assembly.motion
        const centre=scale(add(m.pivot_mm,m.face_mm),.5)
        centre[1]-=2.7;centre[2]+=5.1
        eye=add(eye,toViewer(g,centre))
        const available=Math.max(.36,1-188/r.height)
        const radius=Math.max(24/aspect,18.8/available)
        magnification=(dist-.24)*g.extent*1000/(radius*margin)
      }
      const uniforms=p=>{
        p.use();p.mat('basis',axes);p.three('eye',eye)
        const tilt=g.mobile&&assembly.motion.type==='tilt'
        const lift=g.mobile&&level?Math.min(.297,79/r.height):g.mobile&&bellows?Math.min(.315,98/r.height):tilt?Math.min(.184,92/r.height):(trainView(mode)||g.mobile)?Math.min(.17,48/r.height):0
        p.one('aspect',aspect);p.one('focal',zoom*magnification*margin);p.two('slide',[dx,dy+lift])
      }
      gl.viewport(0,0,w,h)
      gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
      gl.bindVertexArray(null)
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
      uniforms(background);gl.drawArrays(gl.TRIANGLES,0,3)
      gl.enable(gl.DEPTH_TEST)
      gl.bindVertexArray(atlas)
      uniforms(objects)
      function paint(b) {
        const m=b.material
        objects.four('base',m.rgba)
        objects.one('glassFinish',capture?m.glass:0)
        objects.three('parameters',[m.metal,m.rough,m.amount])
        objects.three('enabled',m.images.map(n=>n>=0?1:0))
        for(let i=0;i<3;i++){
          gl.activeTexture(gl.TEXTURE0+i)
          gl.bindTexture(gl.TEXTURE_2D,texs[Math.max(0,m.images[i])])
        }
        gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_INT,b.offset)
      }
      for(const cluster of g.opaque)paint(cluster)
      if(capture&&g.blended.some(b=>b.material.glass)){
        gl.activeTexture(gl.TEXTURE5)
        gl.bindTexture(gl.TEXTURE_2D,behind)
        const resized=capturedWidth!==w||capturedHeight!==h
        if(resized){
          gl.texImage2D(gl.TEXTURE_2D,0,copyFormat,w,h,0,copyFormat,gl.UNSIGNED_BYTE,null)
          capturedWidth=w;capturedHeight=h
        }
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h)
        // The onscreen buffer can be RGB-only. If the browser refuses a
        // copy, retain the portable material and keep the controls working.
        if(resized&&gl.getError()!==gl.NO_ERROR)capture=false
        canvas.dataset.transmission=capture?'screen':'material'
      }
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      g.blended.sort((a,b)=>dot(a.placed,axes[2])-dot(b.placed,axes[2]))
      for(const part of g.blended)paint(part)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
      canvas.dataset.triangles=String(g.indices.length/3)
      canvas.dataset.part=mode
      canvas.dataset.optic=swap?.id||assembly?.lens_id||''
      canvas.dataset.span=g.span.join(',')
      if(g.mobile&&shutter){
        canvas.dataset.detail=detail?'dials':'camera'
      }else delete canvas.dataset.detail
      if(g.mobile&&(bellows||level))canvas.dataset.travel=JSON.stringify(amount)
      else if(g.mobile&&shutter)canvas.dataset.travel=assembly.motion.settings[amount].time
      else if(g.mobile)canvas.dataset.travel=String(Math.round(amount*(assembly.motion.angle_deg||100)))
      else delete canvas.dataset.travel
    }
    function redraw(){if(!dead&&!frame)frame=requestAnimationFrame(draw)}
    function defaults(){detail=false;yaw=start[0];pitch=start[1];zoom=1;dx=dy=0}
    function move(x,y){
      const lim=Math.min(10,zoom*.82)
      dx=Math.min(lim,Math.max(-lim,x));dy=Math.min(lim,Math.max(-lim,y))
    }
    defaults();draw()
    const initError=gl.getError()
    if(initError!==gl.NO_ERROR){console.error('Orbit startup GL error',initError);throw Error('webgl')}
    return {destroy,redraw,focusDial,
      get detail(){return detail},
      get part(){return mode},
      get position(){return amount},
      movePart(value,final=true){
        if(!g.mobile||dead||(!bellows&&!level&&!Number.isFinite(value)))return
        amount=level?levelState(assembly.motion,value):bellows?limits(assembly.motion,value):shutter?shutterState(assembly.motion,value):Math.min(1,Math.max(0,value))
        changed=true;settle=final
        // Coalesce slider drags. Render a chosen stop or the last value now,
        // even in a WebKit view which throttles animation callbacks.
        if(!final){redraw();return}
        try{
          cancelAnimationFrame(frame);draw()
          if(gl.getError()!==gl.NO_ERROR)throw Error('webgl')
        }catch(_){fail()}
      },
      select(key){
        if(!parts||key===mode||dead)return
        try{
          const preserving=trainView(mode)&&trainView(key)
          g=geometry(key,swap)
          mode=key;start=origin()
          upload();illuminate()
          dist=0;if(!preserving)defaults()
          cancelAnimationFrame(frame);draw()
          if(gl.getError()!==gl.NO_ERROR)throw Error('webgl')
        }catch(_){fail()}
      },
      get optic(){return swap?.id||assembly?.lens_id||''},
      async mount(id,bytes,signal){
        if(dead||signal.aborted||!assembly?.lens_id)return
        const builtIn=id===assembly.lens_id
        const example=assembly.fittings?.find(f=>f.lens_id===id)
        if(!builtIn&&!example)throw Error('pair')
        const next=builtIn?null:{id,raw:bytes,pose:{offset_mm:assembly.blender_flange_mm,
                   rotation_deg:[assembly.rotate_x_deg,0,0]}}
        const to=['kit','spread','film','Lens'].includes(mode)?mode:'kit'
        const replacement=geometry(to,next)
        if(!builtIn){
          const extent=example[to.toLowerCase()+'_mm']
          if(!extent||extent.some((n,i)=>Math.abs(n-replacement.span[i])>.02))throw Error('file')
          if(to!=='Lens'&&example.triangles!==replacement.indices.length/3)throw Error('file')
        }
        const pictures=await Promise.all(replacement.images.slice(images.length).map(decode))
        if(dead||signal.aborted){pictures.forEach(i=>i.close?.());return}
        // Update one context in place. Keep body textures and the angle of
        // inspection. Recompute bounds and both contact maps on each change.
        try{
          for(const t of texs.splice(images.length)){gl.deleteTexture(t);loaded.delete(t)}
          for(const im of pictures)texs.push(texture(im))
          swap=next;g=replacement
          const changed=mode!==to
          mode=to;start=origin()
          if(changed)defaults()
          upload();illuminate()
          dist=0
          cancelAnimationFrame(frame);draw()
          if(gl.getError()!==gl.NO_ERROR)throw Error('webgl')
        }catch(_){fail()}
      },
      reset(){defaults();redraw()},
      turn(x,y){
        const k=Math.PI/Math.max(260,Math.min(840,canvas.clientWidth))
        yaw-=x*k;pitch=Math.min(1.569,Math.max(-1.569,pitch+y*k))
        redraw()
      },
      pan(x,y){
        move(dx+2*x/canvas.clientWidth,dy-2*y/canvas.clientHeight)
        redraw()
      },
      adjust(factor,anchor=[0,0]){
        const old=zoom
        zoom=Math.max(.55,Math.min(7,zoom*factor))
        const x=2*anchor[0]/canvas.clientWidth,y=-2*anchor[1]/canvas.clientHeight
        move(x+(dx-x)*zoom/old,y+(dy-y)*zoom/old);redraw()
      }
    }
  }catch(e){destroy();throw e}
}
if(typeof module==='object'&&module.exports)module.exports={displayMesh,travelVector,movement,limits,railPoint,mechanism,levelPoint}
else window.cameraOrbit=open
})()
