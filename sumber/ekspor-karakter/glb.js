/* Penulis berkas .glb untuk karakter SantriQuest: rangka, 6 gerakan, dan 9 ekspresi. Dipakai di peramban dan di Node. */
(function(root){
'use strict';
root.buatEksporGLB=function(THREE,F,mk){
const T=2*Math.PI/1.9,DURASI={diam:T*3,jalan:2*Math.PI/6.2,melambai:T,berdoa:T,hormat:T,membaca:T*2};
class GLB{
 constructor(){this.j={asset:{version:'2.0',generator:'SantriQuest - NURUL HAYAH 4'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],textures:[],images:[],samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:33071}],accessors:[],bufferViews:[]};this.b=[];this.n=0;this.tx=new Map();this.gb=[]}
 bv(buf,target){while(this.n%4){this.b.push(new Uint8Array(1));this.n++}const o={buffer:0,byteOffset:this.n,byteLength:buf.length};if(target)o.target=target;this.b.push(buf);this.n+=buf.length;return this.j.bufferViews.push(o)-1}
 acc(arr,type,o={}){const C={Float32Array:5126,Uint32Array:5125,Uint16Array:5123,Uint8Array:5121}[arr.constructor.name],N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type],a={bufferView:this.bv(new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength),o.target),componentType:C,count:arr.length/N,type};if(o.norm)a.normalized=true;
  if(o.mm){a.min=Array(N).fill(Infinity);a.max=Array(N).fill(-Infinity);for(let i=0;i<arr.length;i++){const k=i%N;a.min[k]=Math.min(a.min[k],arr[i]);a.max[k]=Math.max(a.max[k],arr[i])}}return this.j.accessors.push(a)-1}
 tex(canvas,name,alpha){if(this.tx.has(canvas))return this.tx.get(canvas);const mt=alpha?'image/png':'image/jpeg',im=this.j.images.push({name,mimeType:mt})-1;this.gb.push([im,canvas,mt]);const t=this.j.textures.push({sampler:0,source:im})-1;this.tx.set(canvas,t);return t}
 mat(o){const m={name:o.name,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}};if(o.color)m.pbrMetallicRoughness.baseColorFactor=[...o.color.toArray(),1];if(o.canvas)m.pbrMetallicRoughness.baseColorTexture={index:this.tex(o.canvas,o.name,o.alpha)};if(o.ds)m.doubleSided=true;if(o.alpha){m.alphaMode='MASK';m.alphaCutoff=.5}return this.j.materials.push(m)-1}
 prim(g,mat,skin){const at={POSITION:this.acc(Float32Array.from(g.attributes.position.array),'VEC3',{mm:1,target:34962}),NORMAL:this.acc(satuan(g.attributes.normal.array),'VEC3',{target:34962})};if(g.attributes.uv){const u=Float32Array.from(g.attributes.uv.array);for(let i=1;i<u.length;i+=2)u[i]=1-u[i];at.TEXCOORD_0=this.acc(u,'VEC2',{target:34962})}if(g.attributes.color)at.COLOR_0=this.acc(Float32Array.from(g.attributes.color.array),'VEC3',{target:34962});
  if(skin){const si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,J=new Uint8Array(si.length),W=new Uint8Array(sw.length);for(let i=0;i<sw.length;i+=4){let s=0,k=0;for(let q=0;q<4;q++){W[i+q]=Math.round(sw[i+q]*255);s+=W[i+q];if(sw[i+q]>sw[i+k])k=q}W[i+k]+=255-s;for(let q=0;q<4;q++)J[i+q]=W[i+q]?si[i+q]:0}at.JOINTS_0=this.acc(J,'VEC4',{target:34962});at.WEIGHTS_0=this.acc(W,'VEC4',{norm:1,target:34962})}
  const p={attributes:at,material:mat};if(g.index){const n=g.attributes.position.count,a=n<65536?Uint16Array.from(g.index.array):Uint32Array.from(g.index.array);p.indices=this.acc(a,'SCALAR',{target:34963})}return p}
 node(o){return this.j.nodes.push(o)-1}
 /** Hasil akhir berupa Uint8Array; sandi(kanvas, jenis) mengubah kanvas menjadi bait gambar. */
 async selesai(sandi){for(const [im,c,mt] of this.gb)this.j.images[im].bufferView=this.bv(await sandi(c,mt));this.j.buffers=[{byteLength:this.n}];for(const k of ['materials','textures','images','samplers','meshes','animations','skins'])if(this.j[k]&&!this.j[k].length)delete this.j[k];if(!this.j.textures)delete this.j.samplers;
  let s=new TextEncoder().encode(JSON.stringify(this.j));const ps=(4-s.length%4)%4,pb=(4-this.n%4)%4,o=new Uint8Array(12+8+s.length+ps+8+this.n+pb),d=new DataView(o.buffer);d.setUint32(0,0x46546C67,true);d.setUint32(4,2,true);d.setUint32(8,o.length,true);d.setUint32(12,s.length+ps,true);d.setUint32(16,0x4E4F534A,true);o.set(s,20);o.fill(32,20+s.length,20+s.length+ps);let p=20+s.length+ps;d.setUint32(p,this.n+pb,true);d.setUint32(p+4,0x004E4942,true);p+=8;for(const b of this.b){o.set(b,p);p+=b.length}return o}
}
const satuan=a=>{const o=Float32Array.from(a);for(let i=0;i<o.length;i+=3){const l=Math.hypot(o[i],o[i+1],o[i+2]);if(l<1e-6){o[i]=0;o[i+1]=1;o[i+2]=0}else{o[i]/=l;o[i+1]/=l;o[i+2]/=l}}return o};
const trs=o=>{const n={name:o.name};if(Math.abs(o.scale.x-1)>1e-6)n.scale=o.scale.toArray();if(o.position.lengthSq()>0)n.translation=o.position.toArray();if(Math.abs(o.quaternion.w)<1-1e-9)n.rotation=o.quaternion.toArray();return n};
/** Objek tak bergerak (Group/Mesh) menjadi node. */
function pohonNode(g,obj,nama,cadangan){let i=0;const jalan=o=>{const n=trs(o);n.name=o.name||(o===obj?nama:nama+'_'+(++i));if(o.isMesh){const m=o.material,mi=cadangan.get(m)||(cadangan.set(m,g.mat({name:nama+'_bahan'+cadangan.size,color:m.map?null:m.color,canvas:m.map&&m.map.image,alpha:!!m.alphaTest,ds:m.side===THREE.DoubleSide}))&&cadangan.get(m));n.mesh=g.j.meshes.push({name:n.name,primitives:[g.prim(o.geometry,mi===undefined?cadangan.get(m):mi)]})-1}const c=o.children.map(jalan);if(c.length)n.children=c;return g.node(n)};return jalan(obj)}
async function karakter(jk,opsi,sandi){
 const K=F.buatKarakter(jk,opsi),g=new GLB(),B=K.tulang,idx=new Map();g.j.skins=[];g.j.animations=[];
 B.forEach(b=>{b.quaternion.identity()});B[0].scale.copy(K.grup.scale);
 const jalan=b=>{const n=trs(b),i=g.node(n);idx.set(b,i);const c=b.children.filter(x=>x.isBone).map(jalan);if(c.length)n.children=c;return i};g.j.scenes[0].nodes.push(jalan(B[0]));g.j.scenes[0].name=K.grup.name;
 const kit=F.buatKitab();kit.name='kitab';const ki=pohonNode(g,kit,'kitab',new Map());g.j.nodes[ki].scale=[0,0,0];const dada=g.j.nodes[idx.get(B[3])];(dada.children=dada.children||[]).push(ki);
 const ibm=new Float32Array(B.length*16);K.mesh.wajah.skeleton.boneInverses.forEach((m,i)=>m.toArray(ibm,i*16));g.j.skins.push({name:'rangka',joints:B.map(b=>idx.get(b)),skeleton:idx.get(B[0]),inverseBindMatrices:g.acc(ibm,'MAT4')});
 // ekspresi wajah sebagai varian bahan (KHR_materials_variants)
 const eks=Object.keys(F.EKSPRESI).concat('kedip'),wm=eks.map(e=>{const c=mk(1024,1024),asal=K.opsi.ekspresi;K.opsi.ekspresi=e==='kedip'?'senyum':e;K.lukisWajah(e==='kedip',{c,g:c.getContext('2d'),w:1024,h:1024});K.opsi.ekspresi=asal;return g.mat({name:'wajah_'+e,canvas:c})});
 g.j.extensionsUsed=['KHR_materials_variants'];g.j.extensions={KHR_materials_variants:{variants:eks.map(e=>({name:e}))}};
 let seg=0;for(const n in K.mesh){const m=K.mesh[n],w=n==='wajah',mi=w?wm[eks.indexOf(K.opsi.ekspresi)]:g.mat({name:n,color:m.material.map?null:m.material.color,canvas:m.material.map&&m.material.map.image,ds:m.material.side===THREE.DoubleSide}),p=g.prim(m.geometry,mi,true);seg+=m.geometry.index.count/3;
  if(w)p.extensions={KHR_materials_variants:{mappings:wm.map((x,i)=>({material:x,variants:[i]}))}};g.j.scenes[0].nodes.push(g.node({name:n,mesh:g.j.meshes.push({name:n,primitives:[p]})-1,skin:0}))}
 for(const nm in DURASI){const D=DURASI[nm],N=Math.max(2,Math.round(D*(nm==='jalan'?30:15))),t=new Float32Array(N+1),Q=B.map(()=>new Float32Array((N+1)*4)),P=new Float32Array((N+1)*3);for(let i=0;i<=N;i++){t[i]=D*i/N;K.pose(nm,i===N?0:D*i/N,1);B.forEach((b,k)=>{const q=b.quaternion.clone();if(i&&q.dot(new THREE.Quaternion().fromArray(Q[k],(i-1)*4))<0)q.set(-q.x,-q.y,-q.z,-q.w);q.normalize().toArray(Q[k],i*4)});B[1].position.toArray(P,i*3)}
  const an={name:nm,channels:[],samplers:[]},ti=g.acc(t,'SCALAR',{mm:1}),tb=(node,path,a,ty,inp=ti)=>{an.channels.push({sampler:an.samplers.push({input:inp,output:g.acc(a,ty),interpolation:path==='scale'?'STEP':'LINEAR'})-1,target:{node,path}})};
  B.forEach((b,k)=>{if(k)tb(idx.get(b),'rotation',Q[k],'VEC4')});tb(idx.get(B[1]),'translation',P,'VEC3');const v=nm==='membaca'?1:0,t2=g.acc(new Float32Array([0,D]),'SCALAR',{mm:1});tb(ki,'scale',new Float32Array([v,v,v,v,v,v]),'VEC3',t2);g.j.animations.push(an)}
 return{data:await g.selesai(sandi),segitiga:seg}
}
return{GLB,karakter,pohonNode};
};
})(typeof window!=='undefined'?window:globalThis);
