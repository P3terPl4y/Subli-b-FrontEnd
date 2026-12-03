import { useEffect, useRef } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import { Renderer, TextureLoader } from "expo-three";
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Asset } from 'expo-asset';
import type { Customization } from '../lib/customization';

type Props = {
  modelModule: number | null;
  customization: Customization;
  zoom: number;

  onZoomChange: (z: number) => void;
  onCustomizationChange: (c: Customization) => void;
};

const BASE_DISTANCE = 4;
const BG_COLOR = 0x3a3a3e;

function toDataUri(base64: string, uri: string): string {
  const ext = uri.toLowerCase().match(/\.(png|jpe?g|webp|gif)/)?.[1] ?? 'jpeg';
  const mime =
    ext === 'png' ? 'image/png' :
    ext === 'webp' ? 'image/webp' :
    ext === 'gif' ? 'image/gif' : 'image/jpeg';
  return `data:${mime};base64,${base64}`;
}

async function uriToLoadable(uri: string): Promise<string> {
  if (uri.startsWith("data:")) return uri;
  if (uri.startsWith("http://") || uri.startsWith("https://")) return uri;

  // fetch + blob + FileReader funciona con file://, content:// y blob:
  // sin depender de expo-file-system (que en Expo Go falla con permisos).
  try {
    const res = await fetch(uri);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const blob = await res.blob();
    const dataUri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        if (typeof result === "string" && result.startsWith("data:")) {
          resolve(result);
        } else {
          reject(new Error("FileReader no devolvio data URI"));
        }
      };
      reader.onerror = () => reject(reader.error || new Error("FileReader error"));
      reader.readAsDataURL(blob);
    });
    return dataUri;
  } catch (e) {
    console.warn("fetch+blob fallo:", String(e));
  }

  throw new Error("No se pudo cargar la imagen");
}

function ensureUVs(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    const geom = mesh.geometry as THREE.BufferGeometry;
    if (!geom.attributes.uv && geom.attributes.position) {
      geom.computeBoundingBox();
      const bbox = geom.boundingBox;
      if (!bbox) return;
      const size = new THREE.Vector3();
      bbox.getSize(size);
      const positions = geom.attributes.position;
      const uvs = new Float32Array(positions.count * 2);
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        uvs[i * 2] = size.x > 0 ? (x - bbox.min.x) / size.x : 0.5;
        uvs[i * 2 + 1] = size.y > 0 ? (y - bbox.min.y) / size.y : 0.5;
      }
      geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    }
  });
}

async function loadGlbArrayBuffer(module: number): Promise<ArrayBuffer> {
  const asset = Asset.fromModule(module);
  await asset.downloadAsync();

  if (!asset.localUri) {
    throw new Error("Asset.localUri es null. ¿Se llamó a downloadAsync()?");
  }

  // Web: fetch directo (expo-file-system no funciona en web)
  if (Platform.OS === "web") {
    const res = await fetch(asset.uri);
    if (!res.ok) throw new Error("HTTP " + res.status + " al cargar el GLB");
    return await res.arrayBuffer();
  }

  // Nativo: leer como base64 y decodificar a ArrayBuffer
  // (fetch(file://) es poco fiable en Expo Go y devuelve HTML de error).
  const FileSystem = require("expo-file-system/legacy");
  const base64 = await FileSystem.readAsStringAsync(asset.localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // Decodificar base64 a ArrayBuffer sin dependencias externas
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export default function ModelViewer({
  modelModule, customization, zoom, onZoomChange, onCustomizationChange,
}: Props) {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const objectRef = useRef<THREE.Object3D | null>(null);
  const textureRef = useRef<THREE.Texture | null>(null);
  const loadedUriRef = useRef<string | null>(null);
  const modelRot = useRef({ x: 0, y: 0 });
  const autoRotY = useRef(0);
  const hasUserRotated = useRef(false);
  const localOffset = useRef(customization.textureOffset);
  const isDragging = useRef(false);
  const pinchStartDist = useRef(0);
  const pinchStartZoom = useRef(1);
  const lastX = useRef(0);
  const lastY = useRef(0);
  const viewSize = useRef({ w: 300, h: 300 });
  const zoomRef = useRef(zoom);

  useEffect(() => { zoomRef.current = zoom; }, [zoom]);

  const applyColor = (color: string | null) => {
  objectRef.current?.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (mat && 'color' in mat) {
        // Si hay textura aplicada, forzamos blanco para no oscurecer la imagen
        mat.color.set(textureRef.current ? 0xffffff : (color || 0xffffff));
        mat.needsUpdate = true;
      }
    }
  });
};

  
  
  const loadTexture = async (uri: string | null) => {
  // Remover textura
  if (!uri) {
    if (textureRef.current) {
      textureRef.current.dispose();
      textureRef.current = null;
      loadedUriRef.current = null;
    }
    objectRef.current?.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mat) { mat.map = null; mat.needsUpdate = true; }
      }
    });
    applyColor(customization.color);
    return;
  }

  // Skip si ya está cargada (evita desaparecer al editar)
  if (loadedUriRef.current === uri && textureRef.current) {
    return;
  }

  try {
    console.log('Cargando textura:', uri.slice(0, 60) + '...');

    // --- WEB: fetch + createImageBitmap ---
    if (typeof window !== 'undefined' && typeof createImageBitmap === 'function') {
      const res = await fetch(uri);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      const imageBitmap = await createImageBitmap(blob);

      const tex = new THREE.Texture(imageBitmap);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.center.set(0.5, 0.5);
      tex.anisotropy = 4;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;

      if (textureRef.current) textureRef.current.dispose();
      textureRef.current = tex;
      loadedUriRef.current = uri;
      applyTextureParams(customization.textureRepeat, customization.textureRotation, localOffset.current);

      objectRef.current?.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (mat) {
            mat.map = tex;
            mat.color.set(0xffffff);
            mat.needsUpdate = true;
          }
        }
      });
      console.log('Textura web OK');
      return;
    }

    // --- NATIVO: descargar URL remota y usar expo-three TextureLoader ---
    let localUri = uri;
    if (uri.startsWith('http://') || uri.startsWith('https://')) {
      const dest = FileSystem.cacheDirectory + 'texture_' + Date.now() + '.jpg';
      const download = await FileSystem.downloadAsync(uri, dest);
      localUri = download.uri;
      console.log('Descargada a:', localUri);
    }

    const { TextureLoader } = require('expo-three');
    new TextureLoader().load(
      localUri,
      (tex: THREE.Texture) => {
        // expo-gl no soporta pixelStorei UNPACK_FLIP_Y_WEBGL: flipY=false evita el warning y el espejo
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.center.set(0.5, 0.5);
        tex.anisotropy = 4;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;

        if (textureRef.current) textureRef.current.dispose();
        textureRef.current = tex;
        loadedUriRef.current = uri;
        applyTextureParams(customization.textureRepeat, customization.textureRotation, localOffset.current);

        objectRef.current?.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat) {
              mat.map = tex;
              mat.color.set(0xffffff);
              mat.needsUpdate = true;
            }
          }
        });
        console.log('Textura nativa OK');
      },
      undefined,
      (err: any) => console.error('TextureLoader falló:', err)
    );
  } catch (e) {
    console.error('Error preparando textura:', e);
  }
};

  const loadPlaceholder = (scene: THREE.Scene) => {
    const geo = new THREE.BoxGeometry(1.6, 1.6, 1.6);
    const mat = new THREE.MeshStandardMaterial({ color: customization.color || 0xffd500 });
    const cube = new THREE.Mesh(geo, mat);
    scene.add(cube);
    objectRef.current = cube;
    if (customization.textureUri) loadTexture(customization.textureUri);
  };
  const applyTextureParams = (
    repeat: { x: number; y: number },
    rotation: number,
    offset: { x: number; y: number }
  ) => {
    const t = textureRef.current;
    if (!t) return;
    t.repeat.set(repeat.x, repeat.y);
    t.rotation = (rotation * Math.PI) / 180;
    t.offset.set(offset.x, offset.y);
    t.needsUpdate = true;
  };


  const touchDistance = (touches: any[]) => {
    const [a, b] = touches;
    const dx = a.pageX - b.pageX;
    const dy = a.pageY - b.pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        if (touches.length === 2) {
          pinchStartDist.current = touchDistance(touches);
          pinchStartZoom.current = zoomRef.current;
          isDragging.current = true;
        } else {
          lastX.current = evt.nativeEvent.pageX;
          lastY.current = evt.nativeEvent.pageY;
          isDragging.current = true;
        }
      },
            onPanResponderMove: (evt) => {
        const touches = evt.nativeEvent.touches;
        // Pinch: dos dedos = zoom
        if (touches.length === 2 && pinchStartDist.current > 0) {
          const dist = touchDistance(touches);
          const scale = dist / pinchStartDist.current;
          onZoomChange(Math.max(0.5, Math.min(3, pinchStartZoom.current * scale)));
          return;
        }
        const dx = evt.nativeEvent.pageX - lastX.current;
        const dy = evt.nativeEvent.pageY - lastY.current;
        lastX.current = evt.nativeEvent.pageX;
        lastY.current = evt.nativeEvent.pageY;
        // Un dedo: si hay textura, la mueve; si no, rota el modelo
        const hayTextura = !!textureRef.current;
        if (hayTextura) {
          const { w, h } = viewSize.current;
          localOffset.current.x += dx / w;
          localOffset.current.y -= dy / h;
          textureRef.current!.offset.set(localOffset.current.x, localOffset.current.y);
          textureRef.current!.needsUpdate = true;
        } else {
          hasUserRotated.current = true;
          modelRot.current.y += dx * 0.01;
          modelRot.current.x = Math.max(-0.6, Math.min(0.6, modelRot.current.x + dy * 0.01));
        }
      },
      onPanResponderRelease: () => {
        isDragging.current = false;
        pinchStartDist.current = 0;
        if (textureRef.current) {
          onCustomizationChange({ ...customization, textureOffset: { ...localOffset.current } });
        }
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        pinchStartDist.current = 0;
      },
    })
  ).current;

  const onContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
    viewSize.current = { w: width, h: height };
    const g = globalThis as any;
    const saved = g.WebGLRenderingContext;
    g.WebGLRenderingContext = undefined;
    let renderer!: THREE.WebGLRenderer;
    try {
      renderer = new Renderer({ gl }) as unknown as THREE.WebGLRenderer;
      renderer.setSize(width, height);
      renderer.setClearColor(BG_COLOR, 1);
      // expo-gl no implementa bien getProgramInfoLog; si three.js intenta
      // leer el log de error del shader revienta con "Cannot read property
      // 'trim' of undefined". Desactivando la comprobación evitamos el crash.
      (renderer as any).debug = { checkShaderErrors: false };
      rendererRef.current = renderer;
    } finally {
      g.WebGLRenderingContext = saved;
    }
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG_COLOR);
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, BASE_DISTANCE);
    cameraRef.current = camera;
    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 0.8);
    key.position.set(2, 5, 3);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6);
    fill.position.set(-3, 1, 2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.5);
    rim.position.set(0, -3, -4);
    scene.add(rim);
    if (modelModule) await loadGlb(scene, modelModule);
    else loadPlaceholder(scene);
    const render = () => {
      requestAnimationFrame(render);
      if (objectRef.current) {
        if (!hasUserRotated.current && !isDragging.current) autoRotY.current += 0.005;
        objectRef.current.rotation.y = modelRot.current.y + autoRotY.current;
        objectRef.current.rotation.x = modelRot.current.x;
      }
      if (cameraRef.current) cameraRef.current.position.z = BASE_DISTANCE / zoomRef.current;
      renderer.render(scene, camera);
      gl.endFrameEXP();
    };
    render();
  };

  useEffect(() => { if (objectRef.current) applyColor(customization.color); }, [customization.color]);
  useEffect(() => { if (objectRef.current) loadTexture(customization.textureUri); }, [customization.textureUri]);
  useEffect(() => {
    applyTextureParams(customization.textureRepeat, customization.textureRotation, customization.textureOffset);
    localOffset.current = customization.textureOffset;
  }, [
    customization.textureRepeat.x, customization.textureRepeat.y,
    customization.textureRotation,
    customization.textureOffset.x, customization.textureOffset.y,
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: '#3a3a3e' }} {...panResponder.panHandlers}>
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
}
