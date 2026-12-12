import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import * as T from 'three';
import {upright, type ShotId} from './inspection';

function createEnvironment(renderer: T.WebGLRenderer) {
  const room = new T.Scene();
  room.background = new T.Color(0.12, 0.12, 0.12);
  const panels = [
    { at: [125, 240, 180], size: [260, 155], energy: [3.7, 3.55, 3.4] },
    { at: [-220, 70, 100], size: [190, 220], energy: [1.1, 1.15, 1.21] },
    { at: [-75, 110, -240], size: [300, 82], energy: [4.2, 4.3, 4.4] },
    { at: [35, 280, -65], size: [270, 38], energy: [3, 3, 3] },
  ];
  for (const {at, size, energy} of panels) {
    const panel = new T.Mesh(
      new T.PlaneGeometry(...size),
      new T.MeshBasicMaterial({ color: new T.Color(energy[0], energy[1], energy[2]), toneMapped: false }),
    );
    panel.position.fromArray(at);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const pmrem = new T.PMREMGenerator(renderer);
  try { return pmrem.fromScene(room, 0.02, 1, 900); }
  finally {
    for (const child of room.children) {
      if (child instanceof T.Mesh) {
        child.geometry.dispose();
        child.material.dispose();
      }
    }
    pmrem.dispose();
  }
}

export function Lighting({studio, shot}:{studio:boolean;shot:ShotId}) {
  const get = useThree(state => state.get);
  useLayoutEffect(() => {
    const {gl, scene, invalidate} = get();
    const start = performance.now();
    const target = createEnvironment(gl);
    scene.environment = target.texture;
    gl.domElement.dataset.environmentMs = String(Math.round(performance.now() - start));
    invalidate();
    return () => { scene.environment = null; target.dispose(); };
  }, [get]);

  useLayoutEffect(() => {
    const {gl, scene, invalidate} = get();
    scene.environmentIntensity = studio ? 0.92 : 0.73;
    const tone = new URLSearchParams(location.search).get('tone');
    gl.toneMapping = tone === 'aces' ? T.ACESFilmicToneMapping :
      tone === 'neutral' ? T.NeutralToneMapping : T.AgXToneMapping;
    gl.toneMappingExposure = studio ? 1.03 : 1.14;
    invalidate();
  },[get, studio]);

  return <>
    <hemisphereLight args={['#fffaf2','#a3a6ad',studio ? 0.42 : 0.66]} />
    <directionalLight position={[280,440,240]} intensity={studio ? 2.35 : 1.9} color="#fff5e8"/>
    <directionalLight position={[-240,130,-190]} intensity={studio ? 2.0 : 0.85} color="#f6f7fa"/>
    <directionalLight position={[-155,130,450]} intensity={studio ? (upright(shot) ? 0.57 : 0.35) : upright(shot) ? 1.15 : 0.62} />
  </>;
}
