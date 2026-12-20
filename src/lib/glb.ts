import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import basisJS from "three/examples/jsm/libs/basis/basis_transcoder.js?url";
import basisWasm from "three/examples/jsm/libs/basis/basis_transcoder.wasm?url";
import type { Pose } from "./mesh";

export type GarmentModel = "uv-hoodie" | "binarycloth-tee";
function setup() {
  const gpu = new T.WebGLRenderer({ alpha: true, antialias: true });
  const manager = new T.LoadingManager().setURLModifier((url) =>
    url.endsWith("basis_transcoder.wasm")
      ? basisWasm
      : url.endsWith("basis_transcoder.js")
        ? basisJS
        : url,
  );
  const ktx = new KTX2Loader(manager)
    .setTranscoderPath("/transcoder/")
    .setWorkerLimit(2)
    .detectSupport(gpu);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-450, 450, 530, -530, 1, 3500);
  camera.position.z = 1800;
  const key = new T.DirectionalLight(0xfffafa, 2);
  key.position.set(-4, 6, 6);
  const rim = new T.DirectionalLight(0xddeaff, 1.35);
  rim.position.set(4, 4, -4);
  scene.add(key, rim, new T.HemisphereLight(0xffffff, 0xdde0f0, 1.55));
  const blank = new T.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;
  const print: { value: T.Texture } = { value: blank };
  const cache = new Map<string, Promise<T.Group>>();
  async function load(path: string) {
    const { scene: root } = await loader.loadAsync(path);
    const group = new T.Group();
    group.add(root);
    const bounds = new T.Box3().setFromObject(root, true);
    const size = bounds.getSize(new T.Vector3());
    const scale = Math.min(830 / size.x, 980 / size.y);
    root.position.sub(bounds.getCenter(new T.Vector3())).multiplyScalar(scale);
    root.scale.multiplyScalar(scale);
    group.updateMatrixWorld(true);
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      const mat = obj.material as T.MeshStandardMaterial;
      mat.metalness = 0;
      mat.roughness = 0.86;
      mat.map = null;
      mat.vertexColors = false;
      if (mat.name === "InnerSide") return;
      // Project in the resting garment's coordinates so ink follows the model during orbit.
      const rest = obj.matrixWorld.clone();
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.rest = { value: rest };
        shader.uniforms.printSheet = print;
        shader.vertexShader =
          "uniform mat4 rest; varying vec3 cloth;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ncloth=(rest*vec4(position,1.)).xyz;",
          );
        shader.fragmentShader =
          "uniform sampler2D printSheet; varying vec3 cloth;\n" +
          shader.fragmentShader.replace(
            "#include <map_fragment>",
            `
 bool frontPanel=cloth.z>=0.;
 vec2 inkUV=vec2(.5+(frontPanel?cloth.x:-cloth.x)/900.,(530.-cloth.y)/2120.+(frontPanel?0.:.5));
 vec4 ink=texture2D(printSheet,inkUV);
 diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a);
 `,
          );
      };
    });
    return group;
  }
  function model(path: string) {
    let pending = cache.get(path);
    if (!pending) {
      pending = load(path).catch((error) => {
        cache.delete(path);
        throw error;
      });
      cache.set(path, pending);
    }
    return pending;
  }
  return async (
    ctx: CanvasRenderingContext2D,
    id: GarmentModel,
    pose: Pose,
    color: string,
    art?: HTMLCanvasElement,
  ) => {
    const path = "/models/" + id;
    const group = await (pose.moving
      ? model(path + "-low.glb").catch(() => model(path + ".glb"))
      : model(path + ".glb"));
    if (art !== print.value.image) {
      if (print.value !== blank) print.value.dispose();
      if (art) {
        const texture = new T.CanvasTexture(art);
        texture.flipY = false;
        texture.generateMipmaps = false;
        texture.colorSpace = T.SRGBColorSpace;
        texture.magFilter = texture.minFilter = T.LinearFilter;
        texture.needsUpdate = true;
        print.value = texture;
      } else print.value = blank;
    }
    group.traverse((obj) => {
      if (obj instanceof T.Mesh) obj.material.color.set(color);
    });
    group.rotation.set(-pose.pitch, pose.yaw, pose.roll, "ZXY");
    const width = pose.moving ? 450 : 900;
    if (gpu.domElement.width !== width) gpu.setSize(width, (width * 1060) / 900, false);
    scene.add(group);
    try {
      gpu.render(scene, camera);
      ctx.save();
      if (!pose.moving) {
        ctx.shadowColor = "#16182a33";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 16;
      }
      ctx.drawImage(gpu.domElement, 0, 0, 900, 1060);
      ctx.restore();
    } finally {
      scene.remove(group);
    }
  };
}
let renderer: ReturnType<typeof setup> | undefined;
export function renderModel(...args: Parameters<ReturnType<typeof setup>>) {
  return (renderer ??= setup())(...args);
}
