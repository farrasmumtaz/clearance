import {DoubleSide} from 'three';
import type {ShotId} from './inspection';

// Analytic penumbra for surfaces anchored to the stage.
const vertexShader = `
  varying vec2 surfaceUv;
  void main(){
    surfaceUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`;
const fragmentShader = `
  varying vec2 surfaceUv;
  void main(){
    vec2 p = abs(2. * surfaceUv - 1.);
    float opacity = exp(-3. * dot(p,p));
    opacity *= 1. - smoothstep(.66,1.,max(p.x,p.y));
    gl_FragColor = vec4(0.,0.,0.,.67 * opacity);
  }`;
export function GroundShadow({shot}:{shot:ShotId}){
  const chassis = ['case','side','open','io'].includes(shot);
  if (!chassis && shot !== 'assembly') return null;
  return <mesh rotation={[-Math.PI/2,0,0]} position={chassis?[98,-223.15,68.5]:[0,-17.2,37]}>
    <planeGeometry args={chassis?[650,335]:[385,375]}/>
    <shaderMaterial transparent depthWrite={false} toneMapped={false} side={DoubleSide}
      vertexShader={vertexShader} fragmentShader={fragmentShader}/>
  </mesh>;
}
