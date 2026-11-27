import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc);

const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1,
1000)
camera.position.set(0, 3, 10)
const planeA = new THREE.Mesh(new THREE.PlaneGeometry(10, 10),
new THREE.MeshBasicMaterial({ color: 0xff0000 }))
const planeB = new THREE.Mesh(new THREE.PlaneGeometry(10, 10),
new THREE.MeshBasicMaterial({ color: 0x0000ff }))
planeA.position.set(0, 3, -40)
planeB.position.set(0, 3, -40.001) // almost the same depth
scene.add(planeA, planeB)

const control = new OrbitControls(camera, renderer.domElement)

function animate() {
  requestAnimationFrame(animate)
  control.update()
  renderer.render(scene, camera)
}
animate()