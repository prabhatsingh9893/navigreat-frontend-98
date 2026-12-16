import React, { useEffect, useRef } from 'react';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export default function CampusScene() {
  const host = useRef(null);
  const [fallback, setFallback] = React.useState(false);
  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch { setFallback(true); return; }
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, 1, .1, 60);
    camera.position.set(0, 4.6, 10);
    camera.lookAt(0,0,0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    const group = parent => {
      const obj = new T.Group();
      parent.add(obj);
      return obj;
    };
    const root = group(scene);
    const mint = 0x48efc3, gold = 0xffb53d, ink = 0x182638;
    function mesh(parent, geo, color, x, y, z, metal = .12) {
      const obj = new T.Mesh(geo, new T.MeshStandardMaterial({color, metalness:metal, roughness:.38}));
      obj.position.set(x,y,z);
      parent.add(obj);
      return obj;
    }
    const box = (p,w,h,d,r,...args) => mesh(p,new RoundedBoxGeometry(w,h,d,3,r),...args);
    function cord(p,coords,r,color) {
      const curve = new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)));
      return mesh(p,new T.TubeGeometry(curve,36,r,8,false),color,0,0,0);
    }
    scene.add(new T.HemisphereLight(0xeaffff,0x527599,1.65));
    function light(x,y,z,color,power) {
      const obj = new T.DirectionalLight(color,power);
      obj.position.set(x,y,z);
      scene.add(obj);
    }
    light(-4,6,5,0xfff1d5,2.4);
    light(3,3,-4,0x43ffdc,4);
    light(-5,1,-3,0x7ca7ff,3);
    [0x176d6a,0x283f65,mint].forEach((color,i)=>{
      const book = group(root);
      book.position.y = -1.65 + i*.48;
      book.rotation.y = [.36,-.13,.22][i];
      box(book,3.12,.34,2.02,.05,0xffefd4,0,0,0);
      for(const sign of [-1,1]) box(book,3.32,.07,2.18,.035,color,0,sign*.2,0);
      box(book,.2,.47,2.18,.09,color,-1.58,0,0);
      for(const y of [-.08,.015,.09]) box(book,3.06,.009,.012,.003,0xc8ac86,0,y,1.01);
      box(book,.26,.028,.62,.01,i===1?mint:gold,.81,.09,1.02);
      for(const z of [-.73,.73]) box(book,.215,.48,.07,.025,gold,-1.58,0,z);
    });
    const cap = group(root);
    const cylinder = (p,a,b,h,c,x,y,z)=>mesh(p,new T.CylinderGeometry(a,b,h,64),c,x,y,z);
    cylinder(cap,1.02,.87,.75,ink,0,-.4,0);
    cylinder(cap,.89,.87,.08,mint,0,-.75,0);
    box(cap,2.91,.16,2.91,.065,ink,0,0,0);
    box(cap,2.88,.044,2.88,.02,mint,0,-.082,0);
    cylinder(cap,.125,.15,.09,gold,0,.13,0);
    cord(cap,[[0,.13,0],[.8,.12,.28],[1.42,.11,.57],[1.54,0,.59],[1.57,-.65,.59]],.032,gold);
    const tassel=group(cap);
    tassel.position.set(1.57,-.65,.59);
    mesh(tassel,new T.SphereGeometry(.095,24,16),gold,0,0,0);
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      cord(tassel,[[0,0,0],[.055*Math.sin(a),-.22,.055*Math.cos(a)],[.14*Math.sin(a),-.58,.14*Math.cos(a)]],.029,gold);
    }
    cylinder(tassel,.09,.09,.08,0xb26a19,0,-.13,0);
    const ring=mesh(root,new T.TorusGeometry(2.62,.009,8,128),0x288878,0,0,0);
    ring.rotation.set(1.28,.55,.2);
    const stars = [[-2.18,1,.1],[2.2,1.82,-.55],[2.05,-1.06,.9],[-1.4,1.95,-1.4]].map(([x,y,z],i)=>{
      const s=mesh(root,new T.OctahedronGeometry(i<2?.15:.085),i%2?gold:mint,x,y,z);
      s.scale.y=1.65;
      return s;
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame, visible=false, px=0, py=0, last=-100;
    function draw(now=0){
      if (visible && !motion.matches) frame=requestAnimationFrame(draw);
      if(now && now-last<32)return;
      last=now;
      const t=motion.matches?0:now/1000;
      root.rotation.y+=((motion.matches?0:px*.32)+Math.sin(t*.65)*.14-root.rotation.y)*.12;
      root.rotation.x+=((motion.matches?0:py*.13)-root.rotation.x)*.12;
      cap.position.y=1.03+.14*Math.sin(t*1.6);
      cap.rotation.set(-.08,-.56+Math.sin(t*.8)*.13,.11);
      tassel.rotation.z=.12*Math.sin(t*1.6+.75);
      stars.forEach((s,i)=>{ s.rotation.y=t+i;s.rotation.z=.25*Math.sin(t+i); });
      renderer.render(scene,camera);
    }
    function start(){cancelAnimationFrame(frame);draw();}
    const resize=new ResizeObserver(()=>{
      const {clientWidth:w,clientHeight:h}=el;
      if(!w||!h)return;
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
      start();
    });
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();});
    function move(e){
      const rect=el.getBoundingClientRect();
      px=(e.clientX-rect.left)/rect.width-.5;
      py=(e.clientY-rect.top)/rect.height-.5;
    }
    function reset(){px=py=0;}
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    el.appendChild(renderer.domElement);
    resize.observe(el);
    observer.observe(el);
    motion.addEventListener('change',start);
    el.addEventListener('pointermove',move);
    el.addEventListener('pointerleave',reset);
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener('change',start);
      el.removeEventListener('pointermove',move);
      el.removeEventListener('pointerleave',reset);
      scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();});
      renderer.dispose();
      renderer.domElement.remove();
    };
  },[]);
  if (fallback) return <img src="/campus-mentorship.jpg" alt="" className="w-full aspect-square object-cover rounded-3xl" />;
  return <div ref={host} aria-hidden="true" className="relative w-full aspect-square" />;
}
