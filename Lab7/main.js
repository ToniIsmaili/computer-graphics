import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js';

const GRID_SIZE = 20;
const GRID_HALF = GRID_SIZE / 2;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 9);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const control = new OrbitControls(camera, renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
directionalLight.position.set(4, 6, 5);
scene.add(directionalLight);

scene.add(new THREE.GridHelper(GRID_SIZE, 20));

const pickables = [];
const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff];

for (let i = 0; i < 5; i++) {
  let geometry;
  if (i === 4) {
    geometry = new THREE.ConeGeometry(0.5, 1, 32);
  } else if (i % 2 === 0) {
    geometry = new THREE.BoxGeometry(1, 1, 1);
  } else {
    geometry = new THREE.SphereGeometry(0.5, 32, 16);
  }
  const material = new THREE.MeshStandardMaterial({ color: colors[i] });
  const mesh = new THREE.Mesh(geometry, material);

  geometry.computeBoundingBox();
  mesh.userData.halfSize = geometry.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5);

  mesh.position.set(-6 + i * 3, 0.5, 0);
  scene.add(mesh);
  pickables.push(mesh);
}

const pointer = new THREE.Vector2();

function updatePointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;
  const w = rect.width;
  const h = rect.height;

  pointer.x = (2 * px) / w - 1;
  pointer.y = 1 - (2 * py) / h;
}

const rayCaster = new THREE.Raycaster();
let selected = null;
let dragging = false;

renderer.domElement.addEventListener('pointerdown', (event) => {
  updatePointer(event);
  rayCaster.setFromCamera(pointer, camera);
  const hits = rayCaster.intersectObjects(pickables);
  if (selected) {
    selected.material.emissive.setHex(0x000000);
  }
  selected = hits.length > 0 ? hits[0].object : null;
  if (selected) {
    selected.material.emissive.setHex(0x882200);
    dragging = true;
    control.enabled = false;
  }
})

const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const intersect = new THREE.Vector3();
renderer.domElement.addEventListener('pointermove', (event) => {
  if (!dragging) {
    return;
  }
  updatePointer(event);
  rayCaster.setFromCamera(pointer, camera);
  if (rayCaster.ray.intersectPlane(plane, intersect)) {
    const half = selected.userData.halfSize;
    selected.position.x = THREE.MathUtils.clamp(intersect.x, -GRID_HALF + half.x, GRID_HALF - half.x);
    selected.position.z = THREE.MathUtils.clamp(intersect.z, -GRID_HALF + half.z, GRID_HALF - half.z);
  }
})

renderer.domElement.addEventListener('pointerup', () => {
  dragging = false;
  control.enabled = true;
  if (selected) {
    selected.material.emissive.setHex(0x000000);
  }
})

const initialPositions = pickables.map((obj) => obj.position.clone());

const gui = new GUI();

gui.add({
  reset() {
    for (let i = 0; i < pickables.length; i++) {
      pickables[i].position.copy(initialPositions[i]);
    }
  }
}, 'reset').name('Reset Positions');


function animate() {
    requestAnimationFrame(animate);
    control.update();
    renderer.render(scene, camera);
}
animate();