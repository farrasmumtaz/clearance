import * as T from 'three';

export function surfaceMap(width:number, height:number, sample:(x:number,y:number)=>number){
  const pixels = new Uint8Array(width * height * 4);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const level = sample(x,y);
    pixels.set([level,level,level,255], (y*width+x)*4);
  }
  const map = new T.DataTexture(pixels,width,height);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export function materials(){
  const surface = (color:number,metalness:number,roughness:number,envMapIntensity=1) =>
    new T.MeshStandardMaterial({color, metalness, roughness, envMapIntensity});
  const steel = surface(0x292b2e,.11,.67,.94);
  steel.roughnessMap = surfaceMap(64,64,(x,y)=> 208 + ((x*23+y*71+x*y*13)%41));
  return {
    steel,
    plastic: surface(0x252629,0,.62,.8),
    aluminium: surface(0xb5b8bd,.92,.41,1.03),
    nickel: surface(0xd7d7d2,.97,.24,1.18),
    pcb: surface(0x272b2f,.04,.64,.73),
    gold: surface(0xdca353,.96,.32,.95),
    rubber: surface(0x1c1c1c,0,.92,.42),
    blade: surface(0x303237,0,.46,.85),
    anodized: surface(0x67696c,.77,.46,.95),
    black: surface(0x101111,0,.86,.48),
  };
}
