/* ========================================
   MAKECODE ARCADE - THIRD PERSON 3D ENGINE
   Requires: browser-events
   ======================================== */
let scopeImages: Image[] = [
    assets.image`pistolScope`,
    assets.image`smgScope`,
    assets.image`rifleScope`,
    assets.image`heavyRifleScope`
]
// ---------- PLAYER POSTURE ----------

let posture = 0

// 0 = Standing
// 1 = Crouching
// 2 = Crawling

let crouchSpeed = 1.5
let crawlSpeed = 0.8

let standingEyeHeight = 27
let crouchingEyeHeight = 17
let crawlingEyeHeight = 6

let lastC = false
let lastX = false
let damageIndicatorEnd = 0
let damageSourceX = 0
let damageSourceZ = 0

let damageIndicatorDuration = 1500
let damageIndicatorRadius = 38
let damageIndicatorSize = 8
let renderDistance = 500
let scoped = false
let lastRightClick = false

let scopeZoom = [2, 2.5, 3, 5]
let scopeSensitivity = [0.8, 0.65, 0.5, 0.25]

let savedCameraDistance = 85
let savedFirstPerson = false
let gunEquipped = true
let gunImages: Image[] = [
    assets.image`pistol`,
    assets.image`smg`,
    assets.image`rifle`,
    assets.image`heavyRifle`
]
let muzzleOffsetX = [13, 8, 12, 10]
let muzzleOffsetY = [10, 7, 9, 9]
let magazineSize = 12
let ammo = 12
let reserveAmmo = 120

let fireDelay = 180
let lastShot = -1000

let reloading = false
let reloadTime = 1200
let reloadEnd = 0

let bulletSpeed = 100
let gunDamage = 25

let recoil = 0
let muzzleFlash = 0

let playerHealth = 100
let kills = 0

let lastG = false
let lastR = false

let npcSpeed = 0.9
let enemySpeed = 1.5
let enemyRange = 275
let carX = 30
let carZ = -40
let carYaw = 0

let carSpeed = 0
let carMaxSpeed = 12
let carReverseSpeed = 3.5
let carAcceleration = 0.05
let carBrake = 0.4
let carFriction = 0.97
let carTurnSpeed = 0.055
let carHalfWidth = 14
let carHalfLength = 21
let carRadius = 18
let inCar = false
let interactDistance = 45
let lastF = false
// ---------- SETTINGS ----------
let lastCameraMouseTime = 0
let carCameraDelay = 1000
let carCameraReturnSpeed = 0.08
let moveSpeed = 2.4
let sprintSpeed = 4.5
let mouseSensitivity = 0.035
let focalLength = 100
let cameraDistance = 85
let cameraPitch = 0.35
let cameraYaw = 0
let targetPitch = 0.35
let targetYaw = 0
let mapSize = 2000
let wallSubdivisionSize = 60
let nearPlane = 3
let lastMouseX = 80
let lastMouseY = 60
let firstMouseMove = true
// ---------- PLAYER ----------
let playerY = 0
let velocityY = 0
let gravity = 0.45
let jumpStrength = 3
let grounded = true
let cameraFollowY = 0
let playerX = 0
let playerZ = 0
let playerYaw = 0
// Camera recoil and third-person free look
let cameraRecoil = 0
let cameraRecoilReturn = 0.15
let weaponRecoil = [0.035, 0.018, 0.055, 0.1]
let playerTurnSpeed = 0.2
let freeLook = false
let freeLookReturning = false
let orbitReturnSpeed = 0.12
let walkCycle = 0
let walking = false
let playerRadius = 7

// ---------- CAMERA ----------
let firstPerson = false
let firstPersonThreshold = 15
let eyeHeight = 27
let targetCameraDistance = 85
let cameraX = 0
let cameraY = 0
let cameraZ = 0

let sinYaw = 0
let cosYaw = 1
let sinPitch = 0
let cosPitch = 1

let mouseX = 80
let mouseY = 60

// ---------- DATA STRUCTURES ----------
class Bullet3D {
    constructor(
        public x: number,
        public y: number,
        public z: number,
        public vx: number,
        public vy: number,
        public vz: number,
        public damage: number,
        public enemy: boolean,
        public life: number
    ) { }
}

class NPC3D {
    public health = 100
    public yaw = 0
    public walkCycle = 0
    public nextTurn = 0
    public nextShot = 0
    public respawnTime = 0
    public moving = false
    public panicEnd = 0
    public lastCarHit = -1000
    public knockX = 0
    public knockZ = 0

    constructor(
        public x: number,
        public z: number,
        public hostile: boolean,
        public spawnX: number,
        public spawnZ: number
    ) { }
}

let bullets: Bullet3D[] = []
let npcs: NPC3D[] = []
class Vec3 {
    constructor(
        public x: number,
        public y: number,
        public z: number
    ) { }
}

class Vec2 {
    constructor(
        public x: number,
        public y: number
    ) { }
}

class Face {
    constructor(
        public vertices: Vec3[],
        public color: number
    ) { }
}

class RenderFace {
    constructor(
        public points: Vec2[],
        public color: number,
        public depth: number
    ) { }
}
class Solid {
    constructor(
        public x: number,
        public z: number,
        public w: number,
        public d: number,
        public h: number
    ) { }
}

let world: Face[] = []
let renderQueue: RenderFace[] = []
let obstacles: Solid[] = []

let canvas = image.create(160, 120)
scene.setBackgroundImage(canvas)

// ---------- BASIC GEOMETRY ----------

function vertex(x: number, y: number, z: number): Vec3 {
    return new Vec3(x, y, z)
}

function quad(
    list: Face[],
    a: Vec3, b: Vec3,
    c: Vec3, d: Vec3,
    color: number
) {
    list.push(new Face([a, b, c, d], color))
}

function triangle(
    list: Face[],
    a: Vec3, b: Vec3, c: Vec3,
    color: number
) {
    list.push(new Face([a, b, c], color))
}
browserEvents.Space.onEvent(
    browserEvents.KeyEvent.Pressed,
    function () {
        if (grounded && !inCar && posture == 0) {
            velocityY = jumpStrength
            grounded = false
        }
    }
)

function updateJump() {
    let groundHeight = getGroundHeight(
        playerX, playerZ, playerY
    )

    // Begin falling when walking off an edge
    if (grounded && playerY > groundHeight + 0.01) {
        grounded = false
        velocityY = 0
    }

    if (!grounded) {
        let previousY = playerY

        playerY += velocityY
        velocityY -= gravity

        // Detect landing while falling
        if (velocityY <= 0) {
            groundHeight = getGroundHeight(
                playerX,
                playerZ,
                previousY
            )

            if (playerY <= groundHeight) {
                playerY = groundHeight
                velocityY = 0
                grounded = true
            }
        }
    }

    cameraFollowY +=
        (playerY - cameraFollowY) * 0.15
}
// Subdivide static geometry only, once during world creation.
function quadPoint(a: Vec3, b: Vec3, c: Vec3, d: Vec3,
    u: number, v: number): Vec3 {
    let wa = (1 - u) * (1 - v)
    let wb = u * (1 - v)
    let wc = u * v
    let wd = (1 - u) * v
    return vertex(a.x * wa + b.x * wb + c.x * wc + d.x * wd,
        a.y * wa + b.y * wb + c.y * wc + d.y * wd,
        a.z * wa + b.z * wb + c.z * wc + d.z * wd)
}
function subdividedQuad(list: Face[], a: Vec3, b: Vec3,
    c: Vec3, d: Vec3, color: number) {
    let wx = b.x - a.x
    let wy = b.y - a.y
    let wz = b.z - a.z
    let hx = d.x - a.x
    let hy = d.y - a.y
    let hz = d.z - a.z
    let size = Math.max(5, wallSubdivisionSize)
    let cols = Math.max(1, Math.ceil(Math.sqrt(wx * wx + wy * wy + wz * wz) / size))
    let rows = Math.max(1, Math.ceil(Math.sqrt(hx * hx + hy * hy + hz * hz) / size))
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            quad(list,
                quadPoint(a, b, c, d, i / cols, j / rows),
                quadPoint(a, b, c, d, (i + 1) / cols, j / rows),
                quadPoint(a, b, c, d, (i + 1) / cols, (j + 1) / rows),
                quadPoint(a, b, c, d, i / cols, (j + 1) / rows), color)
        }
    }
}

// ---------- ROTATED 3D BOX ----------

function addBox(
    list: Face[],
    x: number, y: number, z: number,
    w: number, h: number, d: number,
    angle: number,
    front: number, side: number, top: number
) {
    let s = Math.sin(angle)
    let c = Math.cos(angle)

    let lx = [
        -w / 2, w / 2, w / 2, -w / 2,
        -w / 2, w / 2, w / 2, -w / 2
    ]

    let lz = [
        -d / 2, -d / 2, d / 2, d / 2,
        -d / 2, -d / 2, d / 2, d / 2
    ]

    let v: Vec3[] = []

    for (let i = 0; i < 8; i++) {
        v.push(vertex(
            x + lx[i] * c + lz[i] * s,
            y + (i >= 4 ? h : 0),
            z - lx[i] * s + lz[i] * c
        ))
    }

    if (list == world) {
        subdividedQuad(list, v[0], v[1], v[5], v[4], front)
        subdividedQuad(list, v[1], v[2], v[6], v[5], side)
        subdividedQuad(list, v[2], v[3], v[7], v[6], front)
        subdividedQuad(list, v[3], v[0], v[4], v[7], side)
        subdividedQuad(list, v[4], v[5], v[6], v[7], top)
        subdividedQuad(list, v[3], v[2], v[1], v[0], side)
    } else {
        quad(list, v[0], v[1], v[5], v[4], front)
        quad(list, v[1], v[2], v[6], v[5], side)
        quad(list, v[2], v[3], v[7], v[6], front)
        quad(list, v[3], v[0], v[4], v[7], side)
        quad(list, v[4], v[5], v[6], v[7], top)
        quad(list, v[3], v[2], v[1], v[0], side)
    }
}

// ---------- MAP OBJECTS ----------

function building(
    x: number, z: number,
    w: number, h: number, d: number
) {
    addBox(world, x, 0, z, w, h, d,
        0, 13, 11, 1)

    // Roof
    addBox(world, x, h, z,
        w + 4, 4, d + 4,
        0, 2, 14, 2)

    // Door
    addBox(world,
        x, 0, z - d / 2 - 0.5,
        10, 19, 1,
        0, 15, 15, 15)

    // Windows
    for (let i = -1; i <= 1; i += 2) {
        addBox(world,
            x + i * w / 3,
            h * 0.55,
            z - d / 2 - 0.5,
            9, 10, 1,
            0, 9, 8, 9)
    }

    obstacles.push(new Solid(x, z, w, d, h + 4))
}

function tree(x: number, z: number) {
    addBox(world, x, 0, z,
        7, 19, 7, 0, 14, 4, 4)

    // Pyramidal foliage
    let a = vertex(x - 15, 16, z - 15)
    let b = vertex(x + 15, 16, z - 15)
    let c = vertex(x + 15, 16, z + 15)
    let d = vertex(x - 15, 16, z + 15)
    let tip = vertex(x, 55, z)

    triangle(world, a, b, tip, 7)
    triangle(world, b, c, tip, 6)
    triangle(world, c, d, tip, 7)
    triangle(world, d, a, tip, 6)

    quad(world, d, c, b, a, 6)

    obstacles.push(new Solid(x, z, 9, 9, 55))
}

function crate(x: number, z: number, size: number) {
    addBox(world, x, 0, z,
        size, size, size,
        0, 4, 14, 5)

    obstacles.push(new Solid(x, z, size, size, size))
}

function createWorld() {
    // Buildings
    building(-90, 120, 55, 65, 60)
    building(105, 155, 70, 200, 55)
    building(-145, -85, 60, 80, 65)
    building(150, -100, 55, 60, 65)
    building(190, 270, 95, 70, 55)
    building(-350, 180, 100, 85, 80)
    building(330, 220, 85, 65, 100)
    building(-340, -240, 90, 110, 90)
    building(340, -220, 200, 70, 150)
    building(150, 400, 100, 90, 70)

    // Crates
    crate(60, 65, 19)
    crate(60, 85, 25)
    crate(-55, 80, 17)
    crate(-195, 100, 24)
    crate(320, 105, 18)
    crate(50, -100, 22)
    crate(-280, 120, 25)
    crate(-280, 150, 35)
    crate(280, -140, 20)

    // Trees
    tree(-45, 110)
    tree(55, 140)
    tree(-120, 45)
    tree(145, 50)
    tree(-190, 150)
    tree(190, 220)
    tree(-70, -100)
    tree(80, -150)
    tree(-185, -180)
    tree(200, -190)
    tree(-160, 155)
    tree(245, 40)
    tree(-420, 100)
    tree(-400, 300)
    tree(420, 120)
    tree(380, -350)
    tree(-250, -400)
    tree(220, 430)
}

// ---------- CAMERA TRANSFORMATION ----------

function cameraSpace(v: Vec3): Vec3 {
    let dx = v.x - cameraX
    let dy = v.y - cameraY
    let dz = v.z - cameraZ

    // Horizontal camera rotation
    let rx = dx * cosYaw - dz * sinYaw
    let rz = dx * sinYaw + dz * cosYaw

    // Vertical camera rotation
    let ry = dy * cosPitch + rz * sinPitch
    let depth = rz * cosPitch - dy * sinPitch

    return vertex(rx, ry, depth)
}

function project(v: Vec3): Vec2 {
    return new Vec2(
        80 + v.x * focalLength / v.z,
        60 - v.y * focalLength / v.z
    )
}

// ---------- NEAR PLANE CLIPPING ----------

function intersection(a: Vec3, b: Vec3): Vec3 {
    let t = (nearPlane - a.z) / (b.z - a.z)

    return vertex(
        a.x + (b.x - a.x) * t,
        a.y + (b.y - a.y) * t,
        nearPlane
    )
}

function clipFace(points: Vec3[]): Vec3[] {
    let result: Vec3[] = []

    for (let i = 0; i < points.length; i++) {
        let a = points[i]
        let b = points[(i + 1) % points.length]

        let insideA = a.z >= nearPlane
        let insideB = b.z >= nearPlane

        if (insideA && insideB) {
            result.push(b)
        } else if (insideA && !insideB) {
            result.push(intersection(a, b))
        } else if (!insideA && insideB) {
            result.push(intersection(a, b))
            result.push(b)
        }
    }

    return result
}

// ---------- FACE RENDERING ----------

function queueFace(face: Face) {
    let transformed: Vec3[] = []

    for (let v of face.vertices) {
        transformed.push(cameraSpace(v))
    }
    let tooFar = true

    for (let v of transformed) {
        if (v.z < renderDistance) {
            tooFar = false
            break
        }
    }

    if (tooFar) {
        return
    }
    let clipped = clipFace(transformed)

    if (clipped.length < 3) {
        return
    }

    let points: Vec2[] = []
    let depth = 0

    let minX = 100000
    let maxX = -100000
    let minY = 100000
    let maxY = -100000

    for (let v of clipped) {
        let p = project(v)
        points.push(p)
        depth += v.z

        minX = Math.min(minX, p.x)
        maxX = Math.max(maxX, p.x)
        minY = Math.min(minY, p.y)
        maxY = Math.max(maxY, p.y)
    }

    // Skip polygons outside the screen
    if (maxX < 0 || minX > 159 ||
        maxY < 0 || minY > 119) {
        return
    }

    depth /= clipped.length

    renderQueue.push(
        new RenderFace(points, face.color, depth)
    )
}

// ---------- POLYGON FILL ----------

// Draw polygons using horizontal scanlines.
// No polygon-rendering extension required.

function fillPolygon(points: Vec2[], color: number) {
    let minY = 119
    let maxY = 0

    for (let p of points) {
        minY = Math.min(minY, p.y)
        maxY = Math.max(maxY, p.y)
    }

    minY = Math.max(0, Math.ceil(minY))
    maxY = Math.min(119, Math.floor(maxY))

    for (let y = minY; y <= maxY; y++) {
        let left = 100000
        let right = -100000

        for (let i = 0; i < points.length; i++) {
            let a = points[i]
            let b = points[(i + 1) % points.length]

            if ((a.y <= y && b.y > y) ||
                (b.y <= y && a.y > y)) {

                let x = a.x +
                    (y - a.y) *
                    (b.x - a.x) /
                    (b.y - a.y)

                left = Math.min(left, x)
                right = Math.max(right, x)
            }
        }

        left = Math.max(0, Math.ceil(left))
        right = Math.min(159, Math.floor(right))

        if (left <= right) {
            canvas.drawLine(
                left, y, right, y, color
            )
        }
    }
}

// ---------- 3D LINE RENDERING ----------

function line3D(a: Vec3, b: Vec3, color: number) {
    let p = cameraSpace(a)
    let q = cameraSpace(b)

    if (p.z < nearPlane && q.z < nearPlane) {
        return
    }

    if (p.z < nearPlane) {
        p = intersection(p, q)
    }

    if (q.z < nearPlane) {
        q = intersection(q, p)
    }

    let p1 = project(p)
    let p2 = project(q)

    canvas.drawLine(
        Math.round(p1.x),
        Math.round(p1.y),
        Math.round(p2.x),
        Math.round(p2.y),
        color
    )
}

// ---------- GROUND ----------

function drawGround() {
    canvas.fill(9)

    let horizon = Math.round(
        60 - Math.tan(cameraPitch) * focalLength
    )

    horizon = Math.max(0, Math.min(120, horizon))

    canvas.fillRect(
        0, horizon, 160, 120 - horizon, 7
    )

    // Grid
    for (let i = -mapSize / 2;
        i <= mapSize / 2; i += 100) {

        line3D(
            vertex(i, 0, -mapSize / 2),
            vertex(i, 0, mapSize / 2),
            6
        )

        line3D(
            vertex(-mapSize / 2, 0, i),
            vertex(mapSize / 2, 0, i),
            6
        )
    }

    // Map boundary
    let r = mapSize / 2

    line3D(vertex(-r, 0, -r), vertex(r, 0, -r), 1)
    line3D(vertex(r, 0, -r), vertex(r, 0, r), 1)
    line3D(vertex(r, 0, r), vertex(-r, 0, r), 1)
    line3D(vertex(-r, 0, r), vertex(-r, 0, -r), 1)
}

// ---------- PLAYER MODEL ----------

function playerPart(
    list: Face[],
    x: number, y: number, z: number,
    w: number, h: number, d: number,
    front: number, side: number, top: number
) {
    let s = Math.sin(playerYaw)
    let c = Math.cos(playerYaw)

    addBox(
        list,
        playerX + x * c + z * s,
        playerY + y,
        playerZ - x * s + z * c,
        w, h, d,
        playerYaw,
        front, side, top
    )
}

function drawPlayer() {
    let model: Face[] = []

    if (posture == 1) {
        let crouchStride = 0
        let liftLeft = 0
        let liftRight = 0
        let bodyBob = 0
        if (walking) {
            crouchStride = Math.sin(walkCycle) * 3.5
            liftLeft = Math.max(0, Math.cos(walkCycle)) * 2.5
            liftRight = Math.max(0, -Math.cos(walkCycle)) * 2.5
            bodyBob = Math.abs(Math.sin(walkCycle)) * 0.6
        }
        // Both knees remain bent at rest; alternating steps while moving.
        playerPart(model, -3, 4, 2 + crouchStride * 0.5, 4, 5, 8, 8, 12, 8)
        playerPart(model, -3, liftLeft, 2 + crouchStride, 4, 5, 5, 8, 12, 8)
        playerPart(model, -3, liftLeft, 4 + crouchStride, 4, 2, 5, 15, 12, 11)
        playerPart(model, 3, 4, 2 - crouchStride * 0.5, 4, 5, 8, 8, 12, 8)
        playerPart(model, 3, liftRight, 2 - crouchStride, 4, 5, 5, 8, 12, 8)
        playerPart(model, 3, liftRight, 4 - crouchStride, 4, 2, 5, 15, 12, 11)

        // Upright torso
        playerPart(model, 0, 7 + bodyBob, 0,
            10, 9, 7, 2, 3, 3)

        // Left arm
        playerPart(model, -6, 10 + bodyBob, 4,
            3, 4, 8, 2, 3, 3)

        // Right arm
        playerPart(model, 6, 10 + bodyBob, 4,
            3, 4, 8, 2, 3, 3)

        // Head
        playerPart(model, 0, 16 + bodyBob, 1,
            8, 8, 8, 4, 14, 5)

        // Hair
        playerPart(model, 0, 24 + bodyBob, 1,
            8, 2, 8, 14, 15, 15)
        // Gun pushed forward in both hands
        if (gunEquipped && !inCar) {
            playerPart(model, 7, 12 + bodyBob, 9,
                3, 3, weaponLengths[weaponIndex],
                15, 12, 11)

            playerPart(model, 7, 10 + bodyBob, 5,
                3, 4, 4, 15, 15, 12)
        }

        for (let face of model) {
            queueFace(face)
        }

        return
    }

    if (posture == 2) {
        let stride = 0
        if (walking) {
            stride = Math.sin(walkCycle) * 3
        }

        // Horizontal torso
        playerPart(model, 0, 1, 0,
            10, 6, 12, 2, 3, 3)

        // Legs
        playerPart(model, -2.5, 0, -11 + stride,
            4, 4, 10, 8, 12, 8)

        playerPart(model, 2.5, 0, -11 - stride,
            4, 4, 10, 8, 12, 8)

        // Crawling arms
        playerPart(model, -7, 0, 5 - stride,
            3, 4, 10, 2, 3, 3)

        playerPart(model, 7, 0, 5 + stride,
            3, 4, 10, 2, 3, 3)

        // Head and hair
        playerPart(model, 0, 2, 10,
            8, 7, 8, 4, 14, 5)

        playerPart(model, 0, 9, 10,
            8, 2, 8, 14, 15, 15)

        if (gunEquipped) {
            playerPart(model, 6, 2, 16,
                3, 3, weaponLengths[weaponIndex],
                15, 12, 11)
        }

        for (let face of model) {
            queueFace(face)
        }

        return
    }


    // Standing walk and sprint animation
    let stride = 0
    let strideLength = 3

    if (browserEvents.Shift.isPressed()) {
        strideLength = 7
    }

    if (walking) {
        stride = Math.sin(walkCycle) * strideLength
    }

    // Legs
    playerPart(model,
        -2.5, 0, stride,
        4, 10, 5, 8, 12, 8)

    playerPart(model,
        2.5, 0, -stride,
        4, 10, 5, 8, 12, 8)

    // Torso
    playerPart(model,
        0, 10, 0,
        10, 11, 6, 2, 3, 3)

    // Arms
    playerPart(model,
        -7, 10, -stride,
        3, 10, 4, 2, 3, 3)

    playerPart(model,
        7, 10, stride,
        3, 10, 4, 2, 3, 3)

    // Head
    playerPart(model,
        0, 21, 0,
        8, 8, 8, 4, 14, 5)

    // Hair
    playerPart(model,
        0, 29, 0,
        8, 2, 8, 14, 15, 15)

    if (gunEquipped && !inCar) {
        playerPart(model, 7, 18, 8, 3, 3, weaponLengths[weaponIndex], 15, 12, 11)
        playerPart(model, 7, 14, 3, 3, 5, 4, 15, 15, 12)
    }
    for (let face of model) {
        queueFace(face)
    }

}

// ---------- COLLISION ----------

function canMove(x: number, z: number): boolean {
    let limit = mapSize / 2 - playerRadius

    if (Math.abs(x) > limit ||
        Math.abs(z) > limit) {
        return false
    }

    for (let obj of obstacles) {
        if (playerY < obj.h - 0.01) {
            if (
                Math.abs(x - obj.x) <
                obj.w / 2 + playerRadius &&
                Math.abs(z - obj.z) <
                obj.d / 2 + playerRadius
            ) {
                return false
            }
        }
    }
    if (!inCar && playerY < 25) {
        let dx = x - carX
        let dz = z - carZ

        let localX =
            dx * Math.cos(carYaw) -
            dz * Math.sin(carYaw)

        let localZ =
            dx * Math.sin(carYaw) +
            dz * Math.cos(carYaw)

        if (
            Math.abs(localX) < 14 + playerRadius &&
            Math.abs(localZ) < 21 + playerRadius
        ) {
            return false
        }
    }
    return true
}

// ---------- MOVEMENT ----------

function updatePlayer() {
    let forward = 0
    let sideways = 0

    if (controller.up.isPressed()) {
        forward += 1
    }

    if (controller.down.isPressed()) {
        forward -= 1
    }

    if (controller.right.isPressed()) {
        sideways += 1
    }

    if (controller.left.isPressed()) {
        sideways -= 1
    }

    walking = forward != 0 || sideways != 0

    if (!walking) {
        return
    }

    let length = Math.sqrt(
        forward * forward +
        sideways * sideways
    )

    forward /= length
    sideways /= length

    // Keep moving relative to the body during free look.
    let movementYaw = cameraYaw
    if (freeLook || freeLookReturning) {
        movementYaw = playerYaw
    }
    let dx = Math.sin(movementYaw) * forward + Math.cos(movementYaw) * sideways
    let dz = Math.cos(movementYaw) * forward - Math.sin(movementYaw) * sideways

    let speed = moveSpeed

    if (posture == 1) {
        speed = crouchSpeed
    } else if (posture == 2) {
        speed = crawlSpeed
    } else if (browserEvents.Shift.isPressed()) {
        speed = sprintSpeed
    }

    let newX = playerX + dx * speed
    let newZ = playerZ + dz * speed

    // Separate-axis collision allows wall sliding
    if (canMove(newX, playerZ)) {
        playerX = newX
    }

    if (canMove(playerX, newZ)) {
        playerZ = newZ
    }

    walkCycle += 0.35 * (speed / moveSpeed)
}

// ---------- MOUSE CONTROLS ----------

browserEvents.onMouseMove(function (x, y) {
    if (firstMouseMove) {
        lastMouseX = x
        lastMouseY = y
        firstMouseMove = false
    }
    let dx = x - lastMouseX
    let dy = y - lastMouseY
    if (dx != 0 || dy != 0) lastCameraMouseTime = game.runtime()
    let sensitivity = mouseSensitivity

    if (scoped) {
        sensitivity *= scopeSensitivity[weaponIndex]
    }

    if (!freeLookReturning || browserEvents.Shift.isPressed()) {
        targetYaw += dx * sensitivity
    }
    targetPitch += dy * sensitivity * 0.6
    targetPitch = Math.max(-1.4, Math.min(1.4, targetPitch))
    lastMouseX = x
    lastMouseY = y
})

browserEvents.onWheel(function (dx, dy, dz) {
    if (dy == 0) return
    if (scoped) return
    if (inCar || browserEvents.Shift.isPressed()) {
        targetCameraDistance = Math.max(0, Math.min(160, targetCameraDistance + (dy > 0 ? 8 : -8)))
        firstPerson = targetCameraDistance <= firstPersonThreshold
    } else {
        selectWeapon((weaponIndex + (dy > 0 ? 1 : 3)) % 4)
    }
})

browserEvents.onEvent(
    browserEvents.Event.PointerLeave,
    function () {
        firstMouseMove = true
    }
)

// ---------- CAMERA FOLLOW ----------

function shortestAngle(angle: number): number {
    while (angle > Math.PI) angle -= Math.PI * 2
    while (angle < -Math.PI) angle += Math.PI * 2
    return angle
}

function updateFreeLook() {
    if (firstPerson || inCar || scoped) {
        freeLook = false
        freeLookReturning = false
        return
    }
    if (browserEvents.Alt.isPressed()) {
        freeLook = true
        freeLookReturning = false
    } else if (freeLook) {
        freeLook = false
        freeLookReturning = true
    }
    if (freeLookReturning) {
        targetYaw += shortestAngle(playerYaw - targetYaw) * orbitReturnSpeed
        if (Math.abs(shortestAngle(playerYaw - targetYaw)) < 0.02 &&
            Math.abs(shortestAngle(playerYaw - cameraYaw)) < 0.03) {
            targetYaw += shortestAngle(playerYaw - targetYaw)
            freeLookReturning = false
        }
    }
}

function updatePlayerRotation() {
    if (inCar || freeLook || freeLookReturning) return
    playerYaw += shortestAngle(cameraYaw - playerYaw) * playerTurnSpeed
}

function updateCamera() {
    if (inCar) {
        if (
            game.runtime() - lastCameraMouseTime >
            carCameraDelay
        ) {
            let angleDiff = carYaw - targetYaw

            // Find the shortest rotation direction
            while (angleDiff > Math.PI) {
                angleDiff -= Math.PI * 2
            }

            while (angleDiff < -Math.PI) {
                angleDiff += Math.PI * 2
            }

            targetYaw += angleDiff * carCameraReturnSpeed
        }
    }
    cameraYaw += shortestAngle(targetYaw - cameraYaw) * 0.3
    let recoilPitch = Math.max(-1.4, Math.min(1.4, targetPitch - cameraRecoil))
    cameraPitch += (recoilPitch - cameraPitch) * 0.3
    cameraRecoil *= 1 - cameraRecoilReturn
    if (cameraRecoil < 0.001) cameraRecoil = 0

    cameraDistance +=
        (targetCameraDistance - cameraDistance) * 0.3

    sinYaw = Math.sin(cameraYaw)
    cosYaw = Math.cos(cameraYaw)
    sinPitch = Math.sin(cameraPitch)
    cosPitch = Math.cos(cameraPitch)

    if (firstPerson) {
        if (inCar) {
            // Driver's seat
            cameraX = carX + Math.sin(carYaw) * 3
            cameraZ = carZ + Math.cos(carYaw) * 3
            cameraY = 20
        } else {
            cameraX = playerX
            cameraZ = playerZ
            cameraY = playerY + eyeHeight

        }
    } else {
        let horizontalDistance =
            cameraDistance * cosPitch

        cameraX =
            playerX - sinYaw * horizontalDistance

        cameraZ =
            playerZ - cosYaw * horizontalDistance

        let followHeight = inCar ? 20 : eyeHeight - 11

        if (!inCar) {
            followHeight = Math.max(4, followHeight)
        }

        cameraY =
            cameraFollowY + followHeight +
            cameraDistance * sinPitch
        cameraY = Math.max(4, cameraY)
    }

    // Sprinting FOV effect
    let targetFocal = 100

    if (scoped) {
        targetFocal = 100 * scopeZoom[weaponIndex]
    } else if (browserEvents.Shift.isPressed() && walking) {
        targetFocal = 85
    }

    focalLength +=
        (targetFocal - focalLength) * 0.15
}

// ---------- MINIMAP ----------

function drawMinimap() {

    let size = 34
    let startX = 123
    let startY = 3
    let scale = size / mapSize

    canvas.fillRect(
        startX, startY, size, size, 15
    )

    canvas.drawRect(
        startX, startY, size, size, 1
    )
    let cx = startX + size / 2 + carX * scale
    let cz = startY + size / 2 - carZ * scale

    canvas.fillRect(
        Math.round(cx - 1),
        Math.round(cz - 1),
        3, 3, 5
    )
    for (let obj of obstacles) {
        let x = startX + size / 2 + obj.x * scale
        let y = startY + size / 2 - obj.z * scale

        canvas.fillRect(
            Math.round(x - obj.w * scale / 2),
            Math.round(y - obj.d * scale / 2),
            Math.max(1, Math.round(obj.w * scale)),
            Math.max(1, Math.round(obj.d * scale)),
            11
        )
    }

    let px = startX + size / 2 + playerX * scale
    let py = startY + size / 2 - playerZ * scale

    canvas.fillRect(
        Math.round(px - 1),
        Math.round(py - 1),
        3, 3, 2
    )

    canvas.drawLine(
        Math.round(px),
        Math.round(py),
        Math.round(px + Math.sin(cameraYaw) * 5),
        Math.round(py - Math.cos(cameraYaw) * 5),
        1
    )
}

// ---------- MAIN RENDER FUNCTION ----------

function renderWorld() {
    drawGround()

    renderQueue = []
    drawRoads()
    if (showCarHitbox) {
        drawCarHitbox()
    }
    renderQueue = []

    for (let face of world) {
        queueFace(face)
    }

    drawNPCs()
    drawLootAndBodies()

    // Hide car geometry when viewing
    // from inside the driver's seat
    if (!(inCar && firstPerson)) {
        drawCar()
    }

    // Hide player while driving
    if (!firstPerson && !inCar) {
        drawPlayer()
    }

    renderQueue.sort(function (a, b) {
        return b.depth - a.depth
    })

    for (let face of renderQueue) {
        fillPolygon(face.points, face.color)
    }
    drawBullets()
    drawNPCHealth()
    drawDriftSmoke()
    drawMinimap()

    canvas.print("3D EXPLORER", 3, 3, 1)

    if (inCar) {
        canvas.print(
            "SPEED: " +
            Math.round(Math.abs(carSpeed) * 10),
            3, 100, 1
        )

        canvas.print("F: EXIT CAR", 3, 111, 1)

        if (firstPerson) {
            // Simple dashboard
            canvas.fillRect(0, 108, 160, 12, 15)
            canvas.drawCircle(80, 119, 15, 11)
            canvas.print("F: EXIT", 3, 111, 1)
        }
    } else if (
        distanceToCar() < interactDistance
    ) {
        canvas.fillRect(32, 96, 96, 12, 15)
        canvas.print("F: ENTER CAR", 39, 98, 1)
    } else {
        canvas.print(
            "X:" + Math.round(playerX) +
            " Z:" + Math.round(playerZ),
            3, 111, 1
        )
    }

    // Crosshair
    canvas.drawLine(78, 60, 82, 60, 1)
    canvas.drawLine(80, 58, 80, 62, 1)
    drawFirstPersonGun()
    drawCombatHUD()
    drawDamageIndicator()
}

function carPart(
    list: Face[],
    x: number, y: number, z: number,
    w: number, h: number, d: number,
    front: number, side: number, top: number
) {
    let s = Math.sin(carYaw)
    let c = Math.cos(carYaw)

    addBox(
        list,
        carX + x * c + z * s,
        y,
        carZ - x * s + z * c,
        w, h, d,
        carYaw,
        front, side, top
    )
}

function drawCar() {
    let model: Face[] = []

    // Main body
    carPart(model,
        0, 5, 0,
        22, 8, 38,
        2, 2, 2)

    // Hood
    carPart(model,
        0, 13, 12,
        22, 3, 14,
        2, 2, 2)

    // Passenger cabin / windows
    carPart(model,
        0, 13, -3,
        18, 10, 18,
        9, 8, 9)

    // Roof
    carPart(model,
        0, 23, -3,
        20, 2, 19,
        2, 2, 2)

    // Front wheels
    carPart(model,
        -11, 0, 12,
        6, 10, 10,
        15, 15, 15)

    carPart(model,
        11, 0, 12,
        6, 10, 10,
        15, 15, 15)

    // Rear wheels
    carPart(model,
        -11, 0, -12,
        6, 10, 10,
        15, 15, 15)

    carPart(model,
        11, 0, -12,
        6, 10, 10,
        15, 15, 15)

    // Headlights
    carPart(model,
        -7, 9, 19,
        5, 3, 1,
        5, 5, 5)

    carPart(model,
        7, 9, 19,
        5, 3, 1,
        5, 5, 5)

    // Rear lights
    carPart(model,
        -7, 9, -19,
        5, 3, 1,
        3, 3, 3)

    carPart(model,
        7, 9, -19,
        5, 3, 1,
        3, 3, 3)

    // Bumpers
    carPart(model,
        0, 4, 19,
        24, 3, 3,
        11, 11, 13)

    carPart(model,
        0, 4, -19,
        24, 3, 3,
        11, 11, 13)

    for (let face of model) {
        queueFace(face)
    }
}
function distanceToCar(): number {
    let dx = playerX - carX
    let dz = playerZ - carZ

    return Math.sqrt(dx * dx + dz * dz)
}

function updateCarInteraction() {
    let pressingF = browserEvents.F.isPressed()

    if (pressingF && !lastF) {
        if (inCar) {
            exitCar()
        } else if (
            distanceToCar() < interactDistance &&
            grounded &&
            playerY < 5
        ) {
            enterCar()
        }
    }

    lastF = pressingF
}

function enterCar() {
    inCar = true

    playerX = carX
    playerZ = carZ
    playerY = 0

    velocityY = 0
    grounded = true
    walking = false
    cameraFollowY = 0

    targetYaw = carYaw

    if (!firstPerson) {
        targetCameraDistance = 100
    }
}

function exitCar() {
    // Stop the car before exiting
    carSpeed = 0
    carVX = 0
    carVZ = 0
    drifting = false
    let s = Math.sin(carYaw)
    let c = Math.cos(carYaw)

    // Check both sides of the vehicle
    for (let side = -1; side <= 1; side += 2) {
        let exitX = carX + c * 32 * side
        let exitZ = carZ - s * 32 * side

        if (canMove(exitX, exitZ)) {
            inCar = false

            playerX = exitX
            playerZ = exitZ
            playerY = 0

            grounded = true
            velocityY = 0
            cameraFollowY = 0

            return
        }
    }
}
function canCarMove(x: number, z: number): boolean {
    let c = Math.cos(carYaw)
    let s = Math.sin(carYaw)

    let ac = Math.abs(c)
    let as = Math.abs(s)

    let hw = carHalfWidth
    let hl = carHalfLength

    let extentX = hw * ac + hl * as
    let extentZ = hw * as + hl * ac

    // Map boundaries
    if (Math.abs(x) + extentX > mapSize / 2 ||
        Math.abs(z) + extentZ > mapSize / 2) {
        return false
    }

    for (let obj of obstacles) {
        let dx = obj.x - x
        let dz = obj.z - z

        let ow = obj.w / 2
        let od = obj.d / 2

        // World X axis
        if (Math.abs(dx) >= ow + extentX) {
            continue
        }

        // World Z axis
        if (Math.abs(dz) >= od + extentZ) {
            continue
        }

        // Car's local X axis
        let localX = dx * c - dz * s

        if (Math.abs(localX) >=
            hw + ow * ac + od * as) {
            continue
        }

        // Car's local Z axis
        let localZ = dx * s + dz * c

        if (Math.abs(localZ) >=
            hl + ow * as + od * ac) {
            continue
        }

        // All four axes overlap: collision
        return false
    }

    return true
}


function updateCar() {
    if (!inCar) {
        return
    }

    let throttle = controller.up.isPressed()
    let brake = controller.down.isPressed()
    let handbrake = browserEvents.Shift.isPressed()

    // Acceleration
    if (throttle) {
        carSpeed += carAcceleration
    }

    // Braking and reverse
    if (brake) {
        if (carSpeed > 0) {
            carSpeed = Math.max(0, carSpeed - carBrake)
        } else {
            carSpeed -= carAcceleration
        }
    }

    // Coasting
    if (!throttle && !brake) {
        carSpeed *= carFriction
    }

    carSpeed = Math.max(
        -carReverseSpeed,
        Math.min(carMaxSpeed, carSpeed)
    )

    // Steering
    let steering = 0

    if (controller.left.isPressed()) {
        steering -= 1
    }

    if (controller.right.isPressed()) {
        steering += 1
    }

    // Activate drifting
    drifting = handbrake && carSpeed > 2

    let turnMultiplier = 1
    let grip = normalGrip

    if (drifting) {
        turnMultiplier = driftTurnMultiplier
        grip = driftGrip
        carSpeed *= driftFriction
    }

    let turnAmount = Math.min(
        Math.abs(carSpeed) / 2, 1
    )

    let direction = carSpeed >= 0 ? 1 : -1
    let oldYaw = carYaw

    carYaw += steering *
        carTurnSpeed *
        turnMultiplier *
        turnAmount *
        direction

    // Prevent rotation through obstacles
    if (!canCarMove(carX, carZ)) {
        carYaw = oldYaw
    }

    // Camera follows steering
    targetYaw += carYaw - oldYaw

    // Desired movement direction
    let desiredVX = Math.sin(carYaw) * carSpeed
    let desiredVZ = Math.cos(carYaw) * carSpeed

    // Tire grip gradually redirects momentum
    carVX += (desiredVX - carVX) * grip
    carVZ += (desiredVZ - carVZ) * grip

    // Handbrake when not turning
    if (handbrake && steering == 0) {
        carSpeed *= 0.92
        carVX *= 0.95
        carVZ *= 0.95
    }

    // Stop tiny residual movements
    if (Math.abs(carSpeed) < 0.03) {
        carSpeed = 0
    }

    if (Math.abs(carVX) < 0.01) {
        carVX = 0
    }

    if (Math.abs(carVZ) < 0.01) {
        carVZ = 0
    }

    let newX = carX + carVX
    let newZ = carZ + carVZ

    // Collision detection and wall sliding
    if (canCarMove(newX, newZ)) {
        carX = newX
        carZ = newZ
    } else {
        if (canCarMove(newX, carZ)) {
            carX = newX
        } else {
            carVX = 0
        }

        if (canCarMove(carX, newZ)) {
            carZ = newZ
        } else {
            carVZ = 0
        }

        carSpeed *= 0.65
    }

    // Keep player inside vehicle
    playerX = carX
    playerZ = carZ
    playerY = 0
    playerYaw = carYaw
}

function drawRoads() {
    let roads: Face[] = []

    // North-south main road
    quad(roads,
        vertex(-28, 0.1, -mapSize / 2),
        vertex(28, 0.1, -mapSize / 2),
        vertex(28, 0.1, mapSize / 2),
        vertex(-28, 0.1, mapSize / 2),
        12)

    // East-west main road
    quad(roads,
        vertex(-mapSize / 2, 0.1, -28),
        vertex(mapSize / 2, 0.1, -28),
        vertex(mapSize / 2, 0.1, 28),
        vertex(-mapSize / 2, 0.1, 28),
        12)

    for (let face of roads) {
        queueFace(face)
    }

    for (let face of renderQueue) {
        fillPolygon(face.points, face.color)
    }

    renderQueue = []

    // Dashed road markings
    for (let i = -mapSize / 2 + 20; i < mapSize / 2 - 20; i += 35) {
        line3D(
            vertex(0, 0.2, i),
            vertex(0, 0.2, i + 18),
            5
        )

        line3D(
            vertex(i, 0.2, 0),
            vertex(i + 18, 0.2, 0),
            5
        )
    }
}
let showCarHitbox = false

function drawCarHitbox() {
    let c = Math.cos(carYaw)
    let s = Math.sin(carYaw)

    let corners: Vec3[] = []

    let xs = [
        -carHalfWidth,
        carHalfWidth,
        carHalfWidth,
        -carHalfWidth
    ]

    let zs = [
        -carHalfLength,
        -carHalfLength,
        carHalfLength,
        carHalfLength
    ]

    for (let i = 0; i < 4; i++) {
        corners.push(vertex(
            carX + xs[i] * c + zs[i] * s,
            0.5,
            carZ - xs[i] * s + zs[i] * c
        ))
    }

    for (let i = 0; i < 4; i++) {
        line3D(
            corners[i],
            corners[(i + 1) % 4],
            2
        )
    }
}
let carVX = 0
let carVZ = 0

let normalGrip = 0.3
let driftGrip = 0.02
let driftTurnMultiplier = 2
let driftFriction = 0.9

let drifting = false
function drawDriftSmoke() {
    if (!drifting || Math.abs(carSpeed) < 2) {
        return
    }

    let s = Math.sin(carYaw)
    let c = Math.cos(carYaw)

    for (let i = 0; i < 4; i++) {
        let side = i % 2 == 0 ? -1 : 1

        let x = carX + side * 11 * c
            - 15 * s - carVX * i

        let z = carZ - side * 11 * s
            - 15 * c - carVZ * i

        let p = cameraSpace(vertex(
            x + randint(-3, 3),
            3 + i * 0.8,
            z + randint(-3, 3)
        ))

        if (p.z > nearPlane) {
            let screen = project(p)

            let radius = Math.max(
                1, Math.min(7,
                    focalLength * (2 + i * 0.4) / p.z)
            )

            canvas.fillCircle(
                Math.round(screen.x),
                Math.round(screen.y),
                Math.round(radius),
                i < 4 ? 13 : 11
            )
        }
    }
}
function npcPart(
    list: Face[],
    npc: NPC3D,
    x: number, y: number, z: number,
    w: number, h: number, d: number,
    color: number
) {
    let s = Math.sin(npc.yaw)
    let c = Math.cos(npc.yaw)

    addBox(
        list,
        npc.x + x * c + z * s,
        y,
        npc.z - x * s + z * c,
        w, h, d,
        npc.yaw,
        color, color, color
    )
}

function drawNPCs() {
    for (let npc of npcs) {
        if (npc.health <= 0) {
            continue
        }

        let model: Face[] = []
        let shirt = npc.hostile ? 10 : 7
        let stride = 0

        if (npc.moving) {
            stride = Math.sin(npc.walkCycle) * 3
        }

        // Legs
        npcPart(model, npc,
            -2.5, 0, stride,
            4, 10, 5, 8)

        npcPart(model, npc,
            2.5, 0, -stride,
            4, 10, 5, 8)

        // Torso
        npcPart(model, npc,
            0, 10, 0,
            10, 11, 6, shirt)

        // Arms
        npcPart(model, npc,
            -7, 10, -stride,
            3, 10, 4, shirt)

        npcPart(model, npc,
            7, 10, stride,
            3, 10, 4, shirt)

        // Head
        npcPart(model, npc,
            0, 21, 0,
            8, 8, 8, 4)

        // Hair
        npcPart(model, npc,
            0, 29, 0,
            8, 2, 8, 14)

        // Enemy weapon
        if (npc.hostile) {
            npcPart(model, npc,
                7, 18, 6,
                3, 3, 11, 15)

            npcPart(model, npc,
                7, 14, 3,
                3, 4, 4, 12)
        }

        for (let face of model) {
            queueFace(face)
        }
    }
}
function spawnNPC(
    x: number,
    z: number,
    hostile: boolean
) {
    npcs.push(new NPC3D(
        x, z, hostile, x, z
    ))
}

function createNPCs() {
    // Friendly NPCs
    spawnNPC(-35, 65, false)
    spawnNPC(70, 30, false)
    spawnNPC(-200, 70, false)
    spawnNPC(240, 100, false)
    spawnNPC(350, -100, false)

    // Hostile NPCs
    spawnNPC(120, 200, true)
    spawnNPC(-160, 200, true)
    spawnNPC(200, -250, true)
    spawnNPC(-300, -150, true)
}
function canNPCMove(
    x: number,
    z: number
): boolean {
    let radius = 6

    if (
        Math.abs(x) > mapSize / 2 - radius ||
        Math.abs(z) > mapSize / 2 - radius
    ) {
        return false
    }

    for (let obj of obstacles) {
        if (
            Math.abs(x - obj.x) <
            obj.w / 2 + radius &&
            Math.abs(z - obj.z) <
            obj.d / 2 + radius
        ) {
            return false
        }
    }

    // Avoid the car
    let dx = x - carX
    let dz = z - carZ

    let localX =
        dx * Math.cos(carYaw) -
        dz * Math.sin(carYaw)

    let localZ =
        dx * Math.sin(carYaw) +
        dz * Math.cos(carYaw)

    if (
        Math.abs(localX) < carHalfWidth + radius &&
        Math.abs(localZ) < carHalfLength + radius
    ) {
        return false
    }

    return true
}

function moveNPC(
    npc: NPC3D,
    speed: number
) {
    let newX =
        npc.x + Math.sin(npc.yaw) * speed

    let newZ =
        npc.z + Math.cos(npc.yaw) * speed

    npc.moving = false

    if (Math.abs(newX - npc.x) > 0.001 && canNPCMove(newX, npc.z)) {
        npc.x = newX
        npc.moving = true
    }

    if (Math.abs(newZ - npc.z) > 0.001 && canNPCMove(npc.x, newZ)) {
        npc.z = newZ
        npc.moving = true
    }

    if (npc.moving) {
        npc.walkCycle += 0.25
    }
}
function shootGun() {
    let now = game.runtime()

    if (
        !gunEquipped ||
        reloading ||
        inCar ||
        playerHealth <= 0
    ) {
        return
    }

    if (now - lastShot < fireDelay) {
        return
    }

    if (ammo <= 0) {
        reloadGun()
        return
    }

    lastShot = now
    ammo -= 1

    // Camera aiming direction
    let aimX =
        Math.sin(cameraYaw) *
        Math.cos(cameraPitch)

    let aimY =
        -Math.sin(cameraPitch)

    let aimZ =
        Math.cos(cameraYaw) *
        Math.cos(cameraPitch)

    // Aim toward a distant point
    // at the center of the camera
    let targetX = cameraX + aimX * 500
    let targetY = cameraY + aimY * 500
    let targetZ = cameraZ + aimZ * 500

    let startX =
        playerX + Math.sin(cameraYaw) * 5

    let startY = playerY + eyeHeight - 3

    let startZ =
        playerZ + Math.cos(cameraYaw) * 5

    if (firstPerson) {
        let forwardOffset = 12
        let rightOffset = 8
        let downOffset = 6

        startX = cameraX
            + sinYaw * cosPitch * forwardOffset
            + cosYaw * rightOffset
            - sinYaw * sinPitch * downOffset

        startY = cameraY
            - sinPitch * forwardOffset
            - cosPitch * downOffset

        startZ = cameraZ
            + cosYaw * cosPitch * forwardOffset
            - sinYaw * rightOffset
            - cosYaw * sinPitch * downOffset
    }
    if (scoped) {
        startX = cameraX + aimX * 5
        startY = cameraY + aimY * 5
        startZ = cameraZ + aimZ * 5
    }
    let dx = targetX - startX
    let dy = targetY - startY
    let dz = targetZ - startZ

    let length = Math.sqrt(
        dx * dx + dy * dy + dz * dz
    )

    bullets.push(new Bullet3D(
        startX,
        startY,
        startZ,
        dx / length * bulletSpeed,
        dy / length * bulletSpeed,
        dz / length * bulletSpeed,
        gunDamage,
        false,
        45
    ))

    cameraRecoil = Math.min(0.25, cameraRecoil + weaponRecoil[weaponIndex])

    recoil = 5
    muzzleFlash = 3
}

function reloadGun() {
    if (
        reloading ||
        ammo == magazineSize ||
        reserveAmmo <= 0 ||
        !gunEquipped ||
        inCar
    ) {
        return
    }

    if (scoped) {
        exitScope()

        // Stay in first person while reloading
        firstPerson = true
        targetCameraDistance = 0
    }

    reloading = true
    reloadEnd = game.runtime() + reloadTime
}
function updateGun() {
    let pressingRight = browserEvents.MouseRight.isPressed()

    if (pressingRight && !lastRightClick) {
        toggleScope()
    }

    lastRightClick = pressingRight

    if (scoped && (inCar || !gunEquipped || reloading)) {
        exitScope()
    }
    if (!inCar) {
        if (browserEvents.One.isPressed() && weaponIndex != 0) selectWeapon(0)
        else if (browserEvents.Two.isPressed() && weaponIndex != 1) selectWeapon(1)
        else if (browserEvents.Three.isPressed() && weaponIndex != 2) selectWeapon(2)
        else if (browserEvents.Four.isPressed() && weaponIndex != 3) selectWeapon(3)
    }
    let pressingG = browserEvents.G.isPressed()
    let pressingR = browserEvents.R.isPressed()

    if (pressingG && !lastG && !inCar) {
        gunEquipped = !gunEquipped
    }

    if (pressingR && !lastR) {
        reloadGun()
    }

    lastG = pressingG
    lastR = pressingR

    if (
        reloading &&
        game.runtime() >= reloadEnd
    ) {
        let needed = magazineSize - ammo
        let amount = Math.min(
            needed, reserveAmmo
        )

        ammo += amount
        reserveAmmo -= amount
        reloading = false
    }

    if (browserEvents.MouseLeft.isPressed()) {
        shootGun()
    }

    recoil *= 0.7

    if (muzzleFlash > 0) {
        muzzleFlash -= 1
    }
}



function bulletHitsWorld(
    x: number,
    y: number,
    z: number
): boolean {
    if (y < 0) {
        return true
    }

    if (
        Math.abs(x) > mapSize / 2 ||
        Math.abs(z) > mapSize / 2
    ) {
        return true
    }

    // Buildings, trees and crates
    for (let obj of obstacles) {
        if (
            Math.abs(x - obj.x) < obj.w / 2 &&
            Math.abs(z - obj.z) < obj.d / 2 &&
            y < obj.h
        ) {
            return true
        }
    }

    // Car
    if (y < 25) {
        let dx = x - carX
        let dz = z - carZ

        let lx =
            dx * Math.cos(carYaw) -
            dz * Math.sin(carYaw)

        let lz =
            dx * Math.sin(carYaw) +
            dz * Math.cos(carYaw)

        if (
            Math.abs(lx) < carHalfWidth &&
            Math.abs(lz) < carHalfLength
        ) {
            return true
        }
    }

    return false
}

function updateBullets() {
    for (
        let i = bullets.length - 1;
        i >= 0;
        i--
    ) {
        let b = bullets[i]

        b.life -= 1

        let hit = false
        let steps = 12

        for (
            let step = 0;
            step < steps;
            step++
        ) {
            b.x += b.vx / steps
            b.y += b.vy / steps
            b.z += b.vz / steps

            if (bulletHitsWorld(b.x, b.y, b.z)) {
                hit = true
                break
            }

            if (!b.enemy) {
                for (let npc of npcs) {
                    if (npc.health <= 0) {
                        continue
                    }

                    if (
                        Math.abs(b.x - npc.x) < 7 &&
                        Math.abs(b.z - npc.z) < 7 &&
                        b.y >= 0 &&
                        b.y <= 31
                    ) {
                        damageNPC(npc, b.damage)
                        hit = true


                        break
                    }
                }
            } else {
                // Player hitbox
                if (
                    !inCar &&
                    Math.abs(b.x - playerX) < 7 &&
                    Math.abs(b.z - playerZ) < 7 &&
                    b.y >= playerY &&
                    b.y <= playerY + getPlayerHeight()
                ) {
                    playerHealth -= b.damage

                    damageSourceX = b.x - b.vx * 100
                    damageSourceZ = b.z - b.vz * 100

                    damageIndicatorEnd =
                        game.runtime() + damageIndicatorDuration

                    hit = true
                }
            }

            if (hit) {
                break
            }
        }

        if (hit || b.life <= 0) {
            bullets.removeAt(i)
        }
    }

    // Player respawn
    if (playerHealth <= 0) {
        playerHealth = 100

        playerX = 0
        playerY = 0
        playerZ = 0

        velocityY = 0
        grounded = true

        cameraFollowY = 0
        inCar = false

        bullets = []
    }
}
function npcShoot(npc: NPC3D) {
    let dx = playerX - npc.x
    let dy = playerY + getPlayerHeight() * 0.65 - 19
    let dz = playerZ - npc.z

    let length = Math.sqrt(
        dx * dx + dy * dy + dz * dz
    )

    if (length < 1) {
        return
    }

    let speed = 12

    bullets.push(new Bullet3D(
        npc.x + Math.sin(npc.yaw) * 8,
        19,
        npc.z + Math.cos(npc.yaw) * 8,
        dx / length * speed,
        dy / length * speed,
        dz / length * speed,
        8,
        true,
        45
    ))
}

function updateNPCs() {
    let now = game.runtime()

    for (let npc of npcs) {
        // Respawn
        if (npc.health <= 0) {
            if (
                now >= npc.respawnTime &&
                canNPCMove(npc.spawnX, npc.spawnZ)
            ) {
                npc.x = npc.spawnX
                npc.z = npc.spawnZ
                npc.health = 100
                npc.panicEnd = 0
                npc.knockX = 0
                npc.knockZ = 0
                npc.lastCarHit = -1000
                npc.nextShot = now + 1000
            }

            continue
        }

        let dx = playerX - npc.x
        let dz = playerZ - npc.z

        let distance = Math.sqrt(
            dx * dx + dz * dz
        )

        if (Math.abs(npc.knockX) + Math.abs(npc.knockZ) > 0.15) {
            if (canNPCMove(npc.x + npc.knockX, npc.z)) npc.x += npc.knockX
            if (canNPCMove(npc.x, npc.z + npc.knockZ)) npc.z += npc.knockZ
            npc.knockX *= 0.72
            npc.knockZ *= 0.72
            npc.moving = false
            continue
        }
        if (!npc.hostile && now < npc.panicEnd) {
            npc.yaw = Math.atan2(-dx, -dz)
            moveNPC(npc, 3.5)
            if (!npc.moving) {
                npc.yaw += Math.PI / 2
                moveNPC(npc, 3.5)
            }
            npc.walkCycle += 0.45
            continue
        }
        if (npc.hostile &&
            distance < enemyRange) {

            // Face the player
            npc.yaw = Math.atan2(dx, dz)

            if (distance > 65) {
                moveNPC(npc, enemySpeed)
            } else {
                npc.moving = false
            }

            if (
                distance < 200 &&
                now >= npc.nextShot
            ) {
                npcShoot(npc)

                npc.nextShot =
                    now + randint(900, 1700)
            }
        } else {
            // Random wandering
            if (now >= npc.nextTurn) {
                npc.yaw += randint(-180, 180) *
                    Math.PI / 180

                npc.nextTurn =
                    now + randint(1000, 3500)
            }

            moveNPC(npc, npcSpeed)

            if (!npc.moving) {
                npc.yaw += Math.PI / 2
            }
        }
    }
}
function drawFirstPersonGun() {
    if (!firstPerson || !gunEquipped || inCar) {
        return
    }
    if (scoped) {
        canvas.drawTransparentImage(
            scopeImages[weaponIndex], 0, 0
        )
        return
    }
    let bobX = 0
    let bobY = 0

    if (walking) {
        bobX = Math.sin(walkCycle) * 2
        bobY = Math.abs(Math.cos(walkCycle)) * 2
    }

    let x = 112 + Math.round(bobX)
    let y = 80 + Math.round(bobY + recoil)

    if (reloading) {
        y += 15
    }

    // Draw weapon image
    canvas.drawTransparentImage(
        gunImages[weaponIndex], x, y
    )

    // Calculate muzzle flash position
    let fx = x + muzzleOffsetX[weaponIndex]
    let fy = y + muzzleOffsetY[weaponIndex]

    // Draw muzzle flash
    if (muzzleFlash > 0) {
        canvas.fillCircle(fx, fy, 7, 4)
        canvas.fillCircle(fx, fy, 4, 5)
        canvas.fillCircle(fx, fy, 2, 1)
    }

    // Temporary debug dot
    // canvas.fillCircle(fx, fy, 1, 2)
}
function drawBullets() {
    for (let b of bullets) {
        let color = 5

        // Longer bullet trail
        line3D(
            vertex(
                b.x - b.vx * 0.6,
                b.y - b.vy * 0.6,
                b.z - b.vz * 0.6
            ),
            vertex(b.x, b.y, b.z),
            color
        )

        // Visible bullet head
        let p = cameraSpace(
            vertex(b.x, b.y, b.z)
        )

        if (p.z > nearPlane) {
            let screen = project(p)
            let x = Math.round(screen.x)
            let y = Math.round(screen.y)

            canvas.fillCircle(x, y, 2, color)
            canvas.fillCircle(x, y, 1, 1)
        }
    }
}

function drawNPCHealth() {
    for (let npc of npcs) {
        if (npc.health <= 0) {
            continue
        }

        let p = cameraSpace(
            vertex(npc.x, 35, npc.z)
        )

        if (p.z <= nearPlane || !npcVisible(npc)) {
            continue
        }

        let screen = project(p)

        let x = Math.round(screen.x)
        let y = Math.round(screen.y)

        if (
            x < 0 || x > 159 ||
            y < 0 || y > 119
        ) {
            continue
        }

        let width = Math.max(
            5,
            Math.min(20, Math.round(800 / p.z))
        )

        canvas.fillRect(
            x - width / 2 - 1,
            y - 1,
            width + 2, 5, 15
        )

        canvas.fillRect(
            x - width / 2,
            y,
            width, 3, 2
        )

        canvas.fillRect(
            x - width / 2,
            y,
            Math.round(
                width * npc.health / 100
            ),
            3, 7
        )
        if (game.runtime() < npc.panicEnd) canvas.print("!", x - 2, y - 10, 5)
    }
}
function drawCombatHUD() {
    // Health bar
    canvas.fillRect(3, 13, 52, 7, 15)

    canvas.fillRect(
        4, 14,
        Math.max(0,
            Math.round(playerHealth / 2)),
        5, 2
    )

    canvas.print(
        "HP:" + playerHealth,
        3, 23, 1
    )

    canvas.print(
        "KILLS:" + kills,
        3, 33, 1
    )

    if (gunEquipped && !inCar) {
        canvas.print(weaponNames[weaponIndex], 102, 99, 1)
        canvas.fillRect(
            102, 108, 58, 12, 15
        )

        canvas.print(
            ammo + "/" + reserveAmmo,
            106, 110, 1
        )
    }

    if (reloading && !inCar) {
        canvas.print(
            "RELOADING",
            48, 78, 1
        )

        let progress = 1 -
            (reloadEnd - game.runtime()) /
            reloadTime

        progress = Math.max(
            0, Math.min(1, progress)
        )

        canvas.fillRect(
            49, 88, 62, 6, 15
        )

        canvas.fillRect(
            50, 89,
            Math.round(progress * 60),
            4, 5
        )
    }
}

// ---------- WEAPONS, NPC REACTIONS AND LOOT ----------
let weaponIndex = 0
let weaponNames = ["PISTOL", "SMG", "RIFLE", "HEAVY"]
let weaponMagazines = [12, 30, 25, 5]
let weaponDamage = [25, 12, 35, 70]
let weaponDelays = [180, 80, 150, 750]
let weaponReloads = [1200, 1500, 1800, 2100]
let weaponLengths = [13, 19, 25, 30]
let weaponAmmo = [12, 30, 25, 5]
let weaponReserve = [120, 180, 125, 25]

function selectWeapon(index: number) {
    exitScope()
    if (index < 0 || index >= weaponNames.length) return
    gunEquipped = true
    if (index == weaponIndex) return
    weaponAmmo[weaponIndex] = ammo
    weaponReserve[weaponIndex] = reserveAmmo
    weaponIndex = index
    magazineSize = weaponMagazines[index]
    gunDamage = weaponDamage[index]
    fireDelay = weaponDelays[index]
    reloadTime = weaponReloads[index]
    ammo = weaponAmmo[index]
    reserveAmmo = weaponReserve[index]
    reloading = false
    recoil = 0
    muzzleFlash = 0
}

function getGroundHeight(x: number, z: number, maxHeight: number): number {
    let height = 0
    for (let obj of obstacles) {
        if (Math.abs(x - obj.x) < obj.w / 2 + playerRadius &&
            Math.abs(z - obj.z) < obj.d / 2 + playerRadius &&
            obj.h <= maxHeight + 0.01) {
            height = Math.max(height, obj.h)
        }
    }
    return height
}

// Segment / box intersection, using three-axis slab clipping.
function segmentBox(ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    minX: number, minY: number, minZ: number,
    maxX: number, maxY: number, maxZ: number): boolean {
    let starts = [ax, ay, az]
    let ends = [bx, by, bz]
    let lows = [minX, minY, minZ]
    let highs = [maxX, maxY, maxZ]
    let lo = 0
    let hi = 1
    for (let i = 0; i < 3; i++) {
        let d = ends[i] - starts[i]
        if (Math.abs(d) < 0.00001) {
            if (starts[i] < lows[i] || starts[i] > highs[i]) return false
        } else {
            let a = (lows[i] - starts[i]) / d
            let b = (highs[i] - starts[i]) / d
            lo = Math.max(lo, Math.min(a, b))
            hi = Math.min(hi, Math.max(a, b))
            if (lo > hi) return false
        }
    }
    return true
}

function npcVisible(npc: NPC3D): boolean {
    for (let obj of obstacles) {
        if (segmentBox(cameraX, cameraY, cameraZ, npc.x, 23, npc.z,
            obj.x - obj.w / 2, 0, obj.z - obj.d / 2,
            obj.x + obj.w / 2, obj.h, obj.z + obj.d / 2)) return false
    }
    if (!(inCar && firstPerson)) {
        let c = Math.cos(carYaw)
        let s = Math.sin(carYaw)
        let ax = cameraX - carX
        let az = cameraZ - carZ
        let bx = npc.x - carX
        let bz = npc.z - carZ
        if (segmentBox(ax * c - az * s, cameraY, ax * s + az * c,
            bx * c - bz * s, 23, bx * s + bz * c,
            -carHalfWidth, 0, -carHalfLength, carHalfWidth, 25, carHalfLength)) return false
    }
    return true
}

class FallenNPC {
    constructor(public x: number, public z: number, public yaw: number,
        public hostile: boolean, public expires: number) { }
}
class Loot3D {
    constructor(public x: number, public z: number, public kind: number,
        public expires: number) { }
}
let bodies: FallenNPC[] = []
let loot: Loot3D[] = []
let coins = 0

function damageNPC(npc: NPC3D, amount: number) {
    if (npc.health <= 0) return
    npc.health = Math.max(0, npc.health - amount)
    if (npc.health > 0) {
        if (!npc.hostile) npc.panicEnd = game.runtime() + 8000
        return
    }
    let now = game.runtime()
    npc.respawnTime = now + 10000
    if (npc.hostile) kills += 1
    bodies.push(new FallenNPC(npc.x, npc.z, npc.yaw, npc.hostile, now + 30000))
    loot.push(new Loot3D(npc.x, npc.z, randint(0, 2), now + 45000))
    if (bodies.length > 24) bodies.removeAt(0)
    if (loot.length > 32) loot.removeAt(0)
}

function checkCarNPCCollision(oldX: number, oldZ: number) {
    let dx = carX - oldX
    let dz = carZ - oldZ
    let speed = Math.sqrt(dx * dx + dz * dz)
    if (speed < 1.5) return
    let c = Math.cos(carYaw)
    let s = Math.sin(carYaw)
    let now = game.runtime()
    for (let npc of npcs) {
        if (npc.health <= 0 || now - npc.lastCarHit < 700) continue
        let ax = oldX - npc.x
        let az = oldZ - npc.z
        let bx = carX - npc.x
        let bz = carZ - npc.z
        if (!segmentBox(ax * c - az * s, 0, ax * s + az * c,
            bx * c - bz * s, 0, bx * s + bz * c,
            -carHalfWidth - 6, -1, -carHalfLength - 6,
            carHalfWidth + 6, 1, carHalfLength + 6)) continue
        npc.lastCarHit = now
        npc.knockX = dx / speed * Math.min(6, speed * 0.7)
        npc.knockZ = dz / speed * Math.min(6, speed * 0.7)
        // Move the NPC clear of the car before normal movement resumes.
        let pushX = npc.x + npc.knockX * 3
        let pushZ = npc.z + npc.knockZ * 3
        if (canNPCMove(pushX, pushZ)) {
            npc.x = pushX
            npc.z = pushZ
        }
        damageNPC(npc, Math.round(speed * 12))
        carSpeed *= 0.9
        carVX *= 0.9
        carVZ *= 0.9
    }
}

function drawLootAndBodies() {
    let model: Face[] = []
    for (let body of bodies) {
        let s = Math.sin(body.yaw)
        let c = Math.cos(body.yaw)
        let shirt = body.hostile ? 10 : 7
        // Simple non-graphic fallen character lying flat.
        addBox(model, body.x, 0, body.z, 11, 5, 12, body.yaw, shirt, shirt, shirt)
        addBox(model, body.x + s * 10, 0, body.z + c * 10, 8, 5, 8, body.yaw, 4, 14, 5)
        addBox(model, body.x - s * 10, 0, body.z - c * 10, 9, 4, 10, body.yaw, 8, 12, 8)
        addBox(model, body.x + c * 8, 0, body.z - s * 8, 4, 4, 12, body.yaw, shirt, shirt, shirt)
        addBox(model, body.x - c * 8, 0, body.z + s * 8, 4, 4, 12, body.yaw, shirt, shirt, shirt)
    }
    for (let item of loot) {
        let y = 3 + Math.sin(game.runtime() / 200) * 2
        let color = item.kind == 0 ? 5 : item.kind == 1 ? 11 : 7
        addBox(model, item.x, y, item.z, 6, 6, 6, game.runtime() / 500, color, color, color)
    }
    for (let face of model) queueFace(face)
}

function updateLoot() {
    let now = game.runtime()
    for (let i = bodies.length - 1; i >= 0; i--) {
        if (now >= bodies[i].expires) bodies.removeAt(i)
    }
    for (let i = loot.length - 1; i >= 0; i--) {
        let item = loot[i]
        if (now >= item.expires) {
            loot.removeAt(i)
            continue
        }
        if (!inCar && playerY < 12 && Math.abs(playerX - item.x) < 15 && Math.abs(playerZ - item.z) < 15) {
            if (item.kind == 0) coins += 10
            else if (item.kind == 1) reserveAmmo += 12
            else playerHealth = Math.min(100, playerHealth + 25)
            loot.removeAt(i)
        }
    }
}

// ---------- INITIALIZATION (KEEP LAST) ----------
createWorld()
createNPCs()
updateCamera()
game.onUpdateInterval(33, function () {
    updateCarInteraction()
    updatePosture()
    updateFreeLook()
    if (inCar) {
        let oldX = carX
        let oldZ = carZ
        updateCar()
        checkCarNPCCollision(oldX, oldZ)
    } else {
        updatePlayer()
        updateJump()
    }
    updateNPCs()
    updateCamera()
    updatePlayerRotation()
    updateGun()
    updateBullets()
    updateLoot()
    renderWorld()
    canvas.print("$" + coins, 3, 43, 5)
})
function toggleScope() {
    if (!gunEquipped || inCar) {
        return
    }

    if (!scoped) {
        savedCameraDistance = targetCameraDistance
        savedFirstPerson = firstPerson

        scoped = true
        firstPerson = true
        targetCameraDistance = 0
    } else {
        exitScope()
    }
}

function exitScope() {
    if (!scoped) {
        return
    }

    scoped = false
    targetCameraDistance = savedCameraDistance
    firstPerson = savedFirstPerson
}
function drawDamageIndicator() {
    let remaining =
        damageIndicatorEnd - game.runtime()

    if (remaining <= 0) {
        return
    }

    let dx = damageSourceX - playerX
    let dz = damageSourceZ - playerZ

    let angle = Math.atan2(dx, dz) - cameraYaw

    let sx = Math.sin(angle)
    let sy = -Math.cos(angle)

    let x = 80 + sx * damageIndicatorRadius
    let y = 60 + sy * damageIndicatorRadius

    let size = damageIndicatorSize
    let color = remaining > 400 ? 2 : 4

    let tipX = x + sx * size
    let tipY = y + sy * size

    let leftX = x - sx * size / 2 - sy * size
    let leftY = y - sy * size / 2 + sx * size

    let rightX = x - sx * size / 2 + sy * size
    let rightY = y - sy * size / 2 - sx * size

    for (let i = -1; i <= 1; i++) {
        canvas.drawLine(
            Math.round(leftX) + i,
            Math.round(leftY),
            Math.round(tipX) + i,
            Math.round(tipY),
            color
        )

        canvas.drawLine(
            Math.round(rightX) + i,
            Math.round(rightY),
            Math.round(tipX) + i,
            Math.round(tipY),
            color
        )
    }
}
function updatePosture() {
    let pressingC = browserEvents.C.isPressed()
    let pressingX = browserEvents.Z.isPressed()

    if (inCar) {
        posture = 0
    } else if (grounded) {

        if (pressingC && !lastC) {
            posture = posture == 1 ? 0 : 1
        }

        if (pressingX && !lastX) {
            posture = posture == 2 ? 0 : 2
        }
    }

    lastC = pressingC
    lastX = pressingX

    let targetEyeHeight = standingEyeHeight

    if (posture == 1) {
        targetEyeHeight = crouchingEyeHeight
    }

    if (posture == 2) {
        targetEyeHeight = crawlingEyeHeight
    }

    eyeHeight += (targetEyeHeight - eyeHeight) * 0.25
}
function getPlayerHeight(): number {
    if (posture == 1) {
        return 27
    }

    if (posture == 2) {
        return 11
    }

    return 31
}