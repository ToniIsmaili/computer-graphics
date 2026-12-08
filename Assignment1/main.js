import * as THREE from 'three'
import {OrbitControls} from 'three/examples/jsm/Addons.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'

const renderer = new THREE.WebGLRenderer({antialias: true})
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100)
camera.position.set(2.2, 1.7, 2.0)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(-0.2, 0.8, -0.5)
controls.enableDamping = true
controls.maxPolarAngle = Math.PI / 2
controls.update()

new HDRLoader().load('hdri/ballawley_park_2k.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping
    scene.background = hdr
    scene.backgroundIntensity = 2
    scene.environment = hdr
    scene.environmentIntensity = 0.4
})

const W = 5
const D = 4.5
const H = 2.8

const floorTexture = new THREE.TextureLoader().load('textures/herringbone_parquet_diff_2k.jpg')
floorTexture.colorSpace = THREE.SRGBColorSpace
floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping
floorTexture.repeat.set(1.5, 1.3)

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({map: floorTexture, roughness: 0.6})
)
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
scene.add(floor)

function addWall(width, height, x, y, z, rotationY, color = 0xeee6da) {
    const wall = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshStandardMaterial({color})
    )
    wall.position.set(x, y, z)
    wall.rotation.y = rotationY
    wall.castShadow = true
    wall.receiveShadow = true
    scene.add(wall)
    return wall
}

addWall(1.2, H, -1.9, H / 2, -D / 2, 0)
addWall(1.2, H, 1.9, H / 2, -D / 2, 0)
addWall(2.6, 0.55, 0, 0.275, -D / 2, 0)
addWall(2.6, 0.35, 0, 2.625, -D / 2, 0)

addWall(W, H, 0, H / 2, D / 2, Math.PI)
addWall(D, H, -W / 2, H / 2, 0, Math.PI / 2, 0x9aa58a)
addWall(D, H, W / 2, H / 2, 0, -Math.PI / 2)

const ceiling = addWall(W, D, 0, H, 0, 0, 0xf3f0ea)
ceiling.rotation.x = Math.PI / 2

const steel = new THREE.MeshStandardMaterial({color: 0x1c1c1e, metalness: 0.6, roughness: 0.4})

function addBar(width, height, x, y) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.05), steel)
    bar.position.set(x, y, -D / 2)
    bar.castShadow = true
    scene.add(bar)
}

for (const x of [-1.3, -0.65, 0, 0.65, 1.3]) addBar(0.04, 1.9, x, 1.5)
for (const y of [0.55, 1.18, 1.82, 2.45]) addBar(2.6, 0.04, 0, y)

const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 2),
    new THREE.MeshStandardMaterial({color: 0xcbbca4, roughness: 1})
)
rug.rotation.x = -Math.PI / 2
rug.position.y = 0.005
rug.receiveShadow = true
scene.add(rug)

scene.add(new THREE.HemisphereLight(0xfff3e2, 0xd8c3a5, 1.2))

const sun = new THREE.DirectionalLight(0xffd3a0, 4)
sun.position.set(-4, 6, -12)
sun.target.position.set(0.3, 0, 0.6)
sun.castShadow = true
sun.shadow.mapSize.set(4096, 4096)
sun.shadow.bias = -0.0003
scene.add(sun, sun.target)

const lampLight = new THREE.PointLight(0xffb56e, 3)
lampLight.position.set(0, 1.85, 0)
scene.add(lampLight)

const loader = new GLTFLoader()

function addModel(name, position, rotationY = 0, scale = 1) {
    loader.load(`models/${name}/${name}_1k.gltf`, (gltf) => {
        const model = gltf.scene
        model.position.set(...position)
        model.rotation.y = THREE.MathUtils.degToRad(rotationY)
        if (typeof scale === 'number') model.scale.setScalar(scale)
        else model.scale.set(...scale)

        model.traverse((child) => {
            if (!child.isMesh) return
            child.castShadow = true
            child.receiveShadow = true
            if (child.material.name.includes('glass')) {
                child.material.transparent = true
                child.material.opacity = 0.2
                child.castShadow = false
            }
            if (child.material.name === 'modern_ceiling_globe') {
                child.material.emissive.set(0xffc68a)
                child.material.emissiveIntensity = 3
            }
        })
        scene.add(model)
    })
}

addModel('wooden_table_02', [0, 0, 0], 0, [1.3, 0.94, 1.15])

addModel('painted_wooden_chair_01', [-0.38, 0, -0.65], 3, 1.05)
addModel('painted_wooden_chair_01', [0.39, 0, -0.62], -4, 1.05)
addModel('painted_wooden_chair_01', [-0.36, 0, 0.65], 182, 1.05)
addModel('painted_wooden_chair_01', [0.48, 0, 0.97], 203, 1.05)

addModel('modern_ceiling_lamp_01', [0, H - 1.173 * 1.25, 0], 0, 1.25)

addModel('potted_plant_02', [1.85, 0, -1.7], 140, 1.35)
addModel('hanging_picture_frame_02', [-2.49, 1.55, 0], 90, 1.45)

function animate() {
    controls.update()
    renderer.render(scene, camera)
}

renderer.setAnimationLoop(animate)

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
})
