/* ========================================
   MAKECODE ARCADE - THIRD PERSON 3D ENGINE
   Requires: browser-events
   ======================================== */
let scopeImages: Image[] = [
    assets.image`pistolScope`,
    assets.image`smgScope`,
    assets.image`rifleScope`,
    assets.image`heavyRifleScope`,
    assets.image`rifleScope`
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

let scopeZoom = [2, 2.5, 3, 5, 2]
let scopeSensitivity = [0.8, 0.65, 0.5, 0.25, 0.65]

let savedCameraDistance = 85
let savedFirstPerson = false
let gunEquipped = true
let gunImages: Image[] = [
    assets.image`pistol`,
    assets.image`smg`,
    assets.image`rifle`,
    assets.image`heavyRifle`,
    assets.image`heavyRifle`
]
let muzzleOffsetX = [13, 8, 12, 10, 10]
let muzzleOffsetY = [10, 7, 9, 9, 9]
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
let angryEnemySpeed = 3.5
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
let jumpStrength = 4.5
// Falling: damage starts after a 35-unit drop, not after a normal jump.
let safeFallDistance = 35
let fallDamagePerUnit = 1
let fallPeakY = 0
// Civilian reaction to nearby combat (arcade game distances).
let gunfirePanicRadius = 130
let civilianPanicDuration = 8000
let civilianRunSpeed = 3.5
let grounded = true
let cameraFollowY = 0
let playerX = 0
let playerZ = 0
let playerYaw = 0
// Camera recoil and third-person free look
let cameraRecoil = 0
let cameraRecoilReturn = 0.15
let weaponRecoil = [0.035, 0.018, 0.055, 0.1, 0.15]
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
    public panicX = 0
    public panicZ = 0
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
            fallPeakY = playerY
            velocityY = jumpStrength
            grounded = false
        }
    }
)

function updateJump() {
    let groundHeight = getGroundHeight(
        playerX, playerZ, playerY
    )

    if (grounded) fallPeakY = playerY
    // Begin falling when walking off an edge
    if (grounded && playerY > groundHeight + 0.01) {
        grounded = false
        velocityY = 0
    }

    if (!grounded) {
        let previousY = playerY

        playerY += velocityY
        fallPeakY = Math.max(fallPeakY, Math.max(previousY, playerY))
        velocityY -= gravity

        // Detect landing while falling
        if (velocityY <= 0) {
            groundHeight = getGroundHeight(
                playerX,
                playerZ,
                previousY
            )

            if (playerY <= groundHeight) {
                let drop = Math.max(0, fallPeakY - groundHeight)
                let damage = Math.round(Math.max(0, drop - safeFallDistance) * fallDamagePerUnit)
                if (damage > 0) {
                    playerHealth = Math.max(0, playerHealth - damage)
                    explosionShake = Math.min(0.16, damage / 300)
                }
                fallPeakY = groundHeight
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

    // Clip projected lines before passing coordinates to Arcade.
    let dx = p2.x - p1.x
    let dy = p2.y - p1.y
    let lo = 0
    let hi = 1
    if (Math.abs(dx) < 0.00001) {
        if (p1.x < 0 || p1.x > 159) return
    } else {
        let tx1 = -p1.x / dx
        let tx2 = (159 - p1.x) / dx
        lo = Math.max(lo, Math.min(tx1, tx2))
        hi = Math.min(hi, Math.max(tx1, tx2))
    }
    if (Math.abs(dy) < 0.00001) {
        if (p1.y < 0 || p1.y > 119) return
    } else {
        let ty1 = -p1.y / dy
        let ty2 = (119 - p1.y) / dy
        lo = Math.max(lo, Math.min(ty1, ty2))
        hi = Math.min(hi, Math.max(ty1, ty2))
    }
    if (lo > hi) return
    canvas.drawLine(
        Math.round(p1.x + dx * lo), Math.round(p1.y + dy * lo),
        Math.round(p1.x + dx * hi), Math.round(p1.y + dy * hi), color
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

// Stylized launcher held alongside the right shoulder.
function drawPlayerLauncher(model: Face[], y: number, z: number) {
    playerPart(model, 7, y, z, 5, 5, 27, 7, 6, 7)
    playerPart(model, 7, y - 0.5, z + 13, 6, 6, 4, 15, 12, 11)
    playerPart(model, 7, y, z - 13, 6, 5, 4, 15, 12, 11)
    playerPart(model, 7, y - 4, z + 3, 3, 5, 4, 15, 12, 11)
    playerPart(model, 7, y + 5, z + 2, 2, 2, 4, 15, 12, 11)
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
        if (gunEquipped && !inCar && weaponIndex == 4) {
            drawPlayerLauncher(model, 13 + bodyBob, 5)
        } else if (gunEquipped && !inCar) {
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

        if (gunEquipped && weaponIndex == 4) {
            drawPlayerLauncher(model, 4, 13)
        } else if (gunEquipped) {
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

    // Hold the launcher steady rather than swinging the arms.
    if (gunEquipped && weaponIndex == 4) {
        playerPart(model, 7, 13, 0, 3, 8, 4, 2, 3, 3)
        playerPart(model, 7, 16, 5, 3, 4, 10, 2, 3, 3)
        playerPart(model, 7, 16, 10, 3, 4, 4, 4, 14, 5)
        playerPart(model, -6, 13, 3, 3, 7, 8, 2, 3, 3)
        playerPart(model, 0, 15, 7, 12, 3, 3, 2, 3, 3)
        playerPart(model, 6, 15, 7, 3, 4, 3, 4, 14, 5)
    } else {
        playerPart(model, -7, 10, -stride, 3, 10, 4, 2, 3, 3)
        playerPart(model, 7, 10, stride, 3, 10, 4, 2, 3, 3)
    }

    // Head
    playerPart(model,
        0, 21, 0,
        8, 8, 8, 4, 14, 5)

    // Hair
    playerPart(model,
        0, 29, 0,
        8, 2, 8, 14, 15, 15)

    if (gunEquipped && !inCar && weaponIndex == 4) {
        drawPlayerLauncher(model, 20, 5)
    } else if (gunEquipped && !inCar) {
        playerPart(model, 7, 18, 8, 3, 3, weaponLengths[weaponIndex], 15, 12, 11)
        playerPart(model, 7, 14, 3, 3, 5, 4, 15, 15, 12)
    }
    for (let face of model) {
        queueFace(face)
    }

}

// ---------- COLLISION ----------

function canMove(x: number, z: number): boolean {
    if (barrelBlocksCharacter(x, playerY, z, playerRadius)) return false
    if (parkedVehicleAt(x, playerY, z, playerRadius)) return false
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
    if (!inCar && playerY < vehicleAltitude + vehicleHeights[vehicleKind] && playerY + 11 > vehicleAltitude &&
        vehiclePointOverlap(vehicleKind, carX, carZ, carYaw, x, z, playerRadius)) return false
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
    } else if (inCar && vehicleKind == 2 && firstPerson) {
        sensitivity /= tankZoomLevels[tankZoom]
    }

    if (!freeLookReturning || browserEvents.Alt.isPressed()) {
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
    if (inCar && vehicleKind == 3 && heliZoom && !browserEvents.Shift.isPressed()) {
        heliZoomLevel = Math.max(0, Math.min(2, heliZoomLevel + (dy < 0 ? 1 : -1)))
        return
    }
    if (inCar && vehicleKind == 2 && firstPerson && !browserEvents.Shift.isPressed()) {
        tankZoom = Math.max(0, Math.min(3, tankZoom + (dy < 0 ? 1 : -1)))
        return
    }
    if (inCar && vehicleKind == 3 && heliZoom) return
    if (inCar || browserEvents.Shift.isPressed()) {
        targetCameraDistance = Math.max(0, Math.min(160, targetCameraDistance + (dy > 0 ? 8 : -8)))
        firstPerson = targetCameraDistance <= firstPersonThreshold
    } else {
        selectWeapon((weaponIndex + (dy > 0 ? 1 : 4)) % 5)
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
    if (!inCar || vehicleKind != 3) heliZoom = false
    if (inCar && vehicleKind != 2 && vehicleKind != 3 && !heliZoom) {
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
    let viewYaw = targetYaw
    let viewPitch = targetPitch
    if (inCar && vehicleKind == 3 && heliZoom) {
        let focus = heliSightPoint()
        if (focus) {
            let dx = focus.x - (carX + Math.sin(carYaw) * 15)
            let dz = focus.z - (carZ + Math.cos(carYaw) * 15)
            viewYaw = Math.atan2(dx, dz)
            viewPitch = Math.atan2(vehicleAltitude + 27 - focus.y, Math.sqrt(dx * dx + dz * dz))
        }
    }
    cameraYaw += shortestAngle(viewYaw - cameraYaw) * 0.3
    let pitchLimit = inCar && vehicleKind == 3 && heliZoom ? Math.PI / 2 : 1.4
    let recoilPitch = Math.max(-pitchLimit, Math.min(pitchLimit, viewPitch - cameraRecoil))
    cameraPitch += (recoilPitch - cameraPitch) * 0.3
    cameraRecoil *= 1 - cameraRecoilReturn
    if (cameraRecoil < 0.001) cameraRecoil = 0

    cameraDistance +=
        (targetCameraDistance - cameraDistance) * 0.3

    let shakeYaw = (randint(-100, 100) / 100) * explosionShake
    let shakePitch = (randint(-100, 100) / 100) * explosionShake
    explosionShake *= 0.83
    sinYaw = Math.sin(cameraYaw + shakeYaw)
    cosYaw = Math.cos(cameraYaw + shakeYaw)
    sinPitch = Math.sin(cameraPitch + shakePitch)
    cosPitch = Math.cos(cameraPitch + shakePitch)

    if (firstPerson) {
        if (inCar) {
            // Driver's seat
            cameraX = carX + Math.sin(carYaw) * 3
            cameraZ = carZ + Math.cos(carYaw) * 3
            cameraY = 20 + vehicleAltitude
            if (vehicleKind == 2) {
                cameraX = carX + sinYaw * 9
                cameraZ = carZ + cosYaw * 9
                cameraY = 26
            } else if (vehicleKind == 3) {
                cameraX = carX + Math.sin(carYaw) * 15
                cameraZ = carZ + Math.cos(carYaw) * 15
                cameraY = vehicleAltitude + 27
            }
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

    if (inCar && vehicleKind == 3 && heliZoom) {
        targetFocal = 100 * heliZoomLevels[heliZoomLevel]
    } else if (inCar && vehicleKind == 2 && firstPerson) {
        targetFocal = 100 * tankZoomLevels[tankZoom]
    } else if (scoped) {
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

    for (let v of parkedVehicles) drawVehicleKind(v.kind, v.x, v.altitude, v.z, v.yaw, v.health)
    drawNPCs()
    drawExplosiveModels()
    drawLootAndBodies()

    // Hide car geometry when viewing
    // from inside the driver's seat
    if (!(inCar && firstPerson)) {
        drawCar()
    }

    // Hide player while driving
    if (!firstPerson && !inCar) {
        drawPlayer()
    } else if (!firstPerson && inCar && vehicleKind == 1 && carHealth > 0) {
        drawBikeRider()
    }

    renderQueue.sort(function (a, b) {
        return b.depth - a.depth
    })

    for (let face of renderQueue) {
        fillPolygon(face.points, face.color)
    }
    drawBullets()
    drawExplosionEffects()
    drawNPCHealth()
    drawDriftSmoke()
    if (inCar && firstPerson && vehicleKind == 2) {
        drawTankSight()
        return
    }
    if (inCar && firstPerson && vehicleKind == 3) {
        if (!heliZoom) drawHeliCockpit()
        drawHeliRocketSight()
        return
    }
    drawMinimap()
    if (inCar && vehicleKind == 3) drawHeliRocketSight()


    if (inCar) {
        canvas.print(
            "SPEED: " +
            Math.round(Math.abs(carSpeed) * 10),
            3, 100, 1
        )

        canvas.print(vehicleKind == 3 && vehicleAltitude > 1 ? "F: BAIL OUT" : "F: EXIT " + vehicleNames[vehicleKind], 3, 111, 1)

        if (firstPerson) {
            // Simple dashboard
            canvas.fillRect(0, 108, 160, 12, 15)
            canvas.drawCircle(80, 119, 15, 11)
            canvas.print("F: EXIT", 3, 111, 1)
        }
    } else if (
        canEnterCurrentVehicle() || nearestParked() >= 0
    ) {
        canvas.fillRect(32, 96, 96, 12, 15)
        canvas.print("F: ENTER " + vehicleNames[nearestParked() >= 0 ? parkedVehicles[nearestParked()].kind : vehicleKind], 35, 98, 1)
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
    if (vehicleKind != 0) { drawVehicleKind(vehicleKind, carX, vehicleAltitude, carZ, carYaw, carHealth); return }
    let model: Face[] = []
    if (carHealth <= 0) {
        carPart(model, 0, 2, 0, 22, 10, 38, 15, 11, 15)
        carPart(model, 0, 12, -3, 18, 6, 18, 11, 15, 11)
        for (let face of model) queueFace(face)
        return
    }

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
        } else if (grounded) {
            let pick = nearestParked()
            if (pick >= 0) selectParked(pick)
            if (canEnterCurrentVehicle()) enterCar()
        }
    }

    lastF = pressingF
}

function canEnterCurrentVehicle(): boolean {
    return grounded && carHealth > 0 && Math.abs(playerY - vehicleAltitude) <= 8 && distanceToCar() < interactDistance
}

function enterCar() {
    inCar = true

    playerX = carX
    playerZ = carZ
    playerY = vehicleAltitude
    fallPeakY = playerY

    velocityY = 0
    grounded = true
    walking = false
    cameraFollowY = playerY

    targetYaw = carYaw
    if (vehicleKind == 3) {
        heliHeading = carYaw
        heliPitch = 0
        heliRoll = 0
        heliCollective = 50
        heliVerticalVelocity = 0
        heliWasFreeLooking = false
        carVX = 0
        carVZ = 0
        carSpeed = 0
    }

    if (!firstPerson) {
        targetCameraDistance = vehicleKind == 3 ? 145 : 100
    }
}

function exitCar() {
    let exitY = vehicleAltitude
    let s = Math.sin(carYaw)
    let c = Math.cos(carYaw)
    let offset = Math.max(12, carHalfWidth + playerRadius + 3)
    let oldY = playerY
    playerY = exitY
    // Choose a clear side; leave the helicopter hovering where it was abandoned.
    for (let side = -1; side <= 1; side += 2) {
        let exitX = carX + c * offset * side
        let exitZ = carZ - s * offset * side
        if (canMove(exitX, exitZ)) {
            inCar = false
            carSpeed = 0
            carVX = 0
            carVZ = 0
            drifting = false
            playerX = exitX
            playerZ = exitZ
            playerY = exitY
            fallPeakY = exitY
            velocityY = 0
            grounded = exitY <= getGroundHeight(exitX, exitZ, exitY) + 0.01
            cameraFollowY = exitY
            if (heliZoom) {
                firstPerson = heliSavedFirstPerson
                targetCameraDistance = heliSavedDistance
                heliZoom = false
            }
            return
        }
    }
    playerY = oldY
}
function canCarMove(x: number, z: number): boolean {
    for (let v of parkedVehicles) {
        if (vehicleAltitude >= v.altitude + vehicleHeights[v.kind] ||
            vehicleAltitude + vehicleHeights[vehicleKind] <= v.altitude) continue
        let dx = v.x - x, dz = v.z - z
        let c1 = Math.cos(carYaw), s1 = Math.sin(carYaw)
        let c2 = Math.cos(v.yaw), s2 = Math.sin(v.yaw)
        let ac = Math.abs(c1 * c2 + s1 * s2), as = Math.abs(s1 * c2 - c1 * s2)
        let w = vehicleHalfWidths[v.kind], l = vehicleHalfLengths[v.kind]
        if (Math.abs(dx * c1 - dz * s1) >= carHalfWidth + w * ac + l * as) continue
        if (Math.abs(dx * s1 + dz * c1) >= carHalfLength + w * as + l * ac) continue
        if (Math.abs(dx * c2 - dz * s2) >= w + carHalfWidth * ac + carHalfLength * as) continue
        if (Math.abs(dx * s2 + dz * c2) >= l + carHalfWidth * as + carHalfLength * ac) continue
        return false
    }
    let c = Math.cos(carYaw)
    let s = Math.sin(carYaw)

    let ac = Math.abs(c)
    let as = Math.abs(s)

    let hw = carHalfWidth
    let hl = carHalfLength

    let extentX = hw * ac + hl * as
    let extentZ = hw * as + hl * ac

    if (vehicleAltitude < 16) {
        for (let b of explosiveBarrels) {
            if (b.alive && barrelOverlapsVehicle(b, x, z, carYaw, hw, hl)) return false
        }
    }

    // Map boundaries
    if (Math.abs(x) + extentX > mapSize / 2 ||
        Math.abs(z) + extentZ > mapSize / 2) {
        return false
    }

    for (let obj of obstacles) {
        if (vehicleKind == 3 && vehicleAltitude >= obj.h + 3) continue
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


function updateHeliFlight() {
    let freeView = browserEvents.Alt.isPressed() || heliZoom
    let yawInput = (browserEvents.E.isPressed() ? 1 : 0) - (browserEvents.Q.isPressed() ? 1 : 0)
    if (!freeView) {
        if (heliWasFreeLooking) targetYaw = carYaw
        targetYaw += yawInput * heliYawRate
        heliHeading = targetYaw
    } else {
        heliHeading += yawInput * heliYawRate
    }
    heliWasFreeLooking = freeView
    let oldYaw = carYaw
    carYaw += shortestAngle(heliHeading - carYaw) * 0.12
    if (!canCarMove(carX, carZ)) carYaw = oldYaw

    let forward = (controller.up.isPressed() ? 1 : 0) - (controller.down.isPressed() ? 1 : 0)
    let strafe = (controller.right.isPressed() ? 1 : 0) - (controller.left.isPressed() ? 1 : 0)
    heliPitch += (forward * heliMaxTilt - heliPitch) * heliStabilization
    heliRoll += (strafe * heliMaxTilt - heliRoll) * heliStabilization
    let liftInput = (browserEvents.Space.isPressed() ? 1 : 0) - (browserEvents.C.isPressed() ? 1 : 0)
    heliCollective = Math.max(0, Math.min(100, heliCollective + liftInput * heliCollectiveRate))
    if (browserEvents.Shift.isPressed()) heliCollective = 50
    let desiredVertical = (heliCollective - 50) / 50 * 3
    heliVerticalVelocity += (desiredVertical - heliVerticalVelocity) * 0.12
    let floor = 0
    let extentX = carHalfWidth * Math.abs(Math.cos(carYaw)) + carHalfLength * Math.abs(Math.sin(carYaw))
    let extentZ = carHalfWidth * Math.abs(Math.sin(carYaw)) + carHalfLength * Math.abs(Math.cos(carYaw))
    for (let obj of obstacles) {
        if (Math.abs(carX - obj.x) < obj.w / 2 + extentX && Math.abs(carZ - obj.z) < obj.d / 2 + extentZ && vehicleAltitude >= obj.h + 3) floor = Math.max(floor, obj.h + 3)
    }
    for (let b of explosiveBarrels) {
        if (b.alive && vehicleAltitude >= 16 && barrelOverlapsVehicle(b, carX, carZ, carYaw, carHalfWidth, carHalfLength)) floor = Math.max(floor, 16)
    }
    for (let v of parkedVehicles) {
        let top = v.altitude + vehicleHeights[v.kind]
        if (vehicleAltitude >= top && vehiclePointOverlap(v.kind, v.x, v.z, v.yaw, carX, carZ, carHalfLength)) floor = Math.max(floor, top)
    }
    let nextAltitude = Math.max(floor, Math.min(350, vehicleAltitude + heliVerticalVelocity))
    if (nextAltitude == floor || nextAltitude == 350) heliVerticalVelocity = 0
    let oldAltitude = vehicleAltitude
    vehicleAltitude = nextAltitude
    if (!canCarMove(carX, carZ)) { vehicleAltitude = oldAltitude; heliVerticalVelocity = 0 }

    let f = heliPitch / heliMaxTilt
    let r = heliRoll / heliMaxTilt
    let length = Math.max(1, Math.sqrt(f * f + r * r))
    let desiredVX = (Math.sin(carYaw) * f + Math.cos(carYaw) * r) * carMaxSpeed / length
    let desiredVZ = (Math.cos(carYaw) * f - Math.sin(carYaw) * r) * carMaxSpeed / length
    carVX += (desiredVX - carVX) * heliAcceleration
    carVZ += (desiredVZ - carVZ) * heliAcceleration
    if (vehicleAltitude > floor + 0.1) {
        if (canCarMove(carX + carVX, carZ)) carX += carVX
        else carVX = 0
        if (canCarMove(carX, carZ + carVZ)) carZ += carVZ
        else carVZ = 0
    } else { carVX = 0; carVZ = 0 }
    carSpeed = Math.sqrt(carVX * carVX + carVZ * carVZ)
    playerX = carX; playerZ = carZ; playerY = vehicleAltitude
    cameraFollowY = vehicleAltitude; playerYaw = carYaw
}

function updateCar() {
    if (!inCar || carHealth <= 0) {
        return
    }

    if (vehicleKind == 3) {
        updateHeliFlight()
        return
    }
    updateSpecialVehicle()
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
    drifting = handbrake && carSpeed > 2 && vehicleKind == 0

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
            stride = Math.sin(npc.walkCycle) * ((npc.hostile && npc.health < 100) || (!npc.hostile && game.runtime() < npc.panicEnd) ? 6 : 3)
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
    if (barrelBlocksCharacter(x, 0, z, radius)) return false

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

    if (parkedVehicleAt(x, 0, z, radius)) return false
    // Avoid the active vehicle only if it overlaps ground-level NPCs.
    if (vehicleAltitude < 31 && vehiclePointOverlap(vehicleKind, carX, carZ, carYaw, x, z, radius)) return false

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
        npc.walkCycle += 0.25 * (npc.hostile && npc.health < 100 ? speed / enemySpeed : 1)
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
    scareCivilians(playerX, playerY + eyeHeight, playerZ, gunfirePanicRadius)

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

    if (weaponIndex == 4) {
        explosives.push(new FlyingExplosive(startX, startY, startZ, dx / length * 18, dy / length * 18, dz / length * 18, 100, true, false))
    } else {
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

    }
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
        if (inCar && vehicleKind == 3) {
            if (!heliZoom) {
                heliSavedFirstPerson = firstPerson
                heliSavedDistance = targetCameraDistance
                heliZoom = true
                firstPerson = true
                targetCameraDistance = 0
            } else {
                heliZoom = false
                firstPerson = heliSavedFirstPerson
                targetCameraDistance = heliSavedDistance
            }
        } else if (inCar && vehicleKind == 2) {
            firstPerson = !firstPerson
            targetCameraDistance = firstPerson ? 0 : 100
        } else {
            toggleScope()
        }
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
        else if (browserEvents.Five.isPressed() && weaponIndex != 4) selectWeapon(4)
    }
    let pressingG = browserEvents.H.isPressed()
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
    if (parkedVehicleAt(x, y, z, 0)) return true
    if (y >= vehicleAltitude && y < vehicleAltitude + vehicleHeights[vehicleKind]) {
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

            if (hitExplosiveObjects(b.x, b.y, b.z, b.damage)) {
                hit = true
                break
            }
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
        grenadeAmmo = 8

        playerX = 0
        playerY = 0
        playerZ = 0

        velocityY = 0
        grounded = true
        fallPeakY = 0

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
    scareCivilians(npc.x, 19, npc.z, gunfirePanicRadius)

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

function scareCivilians(x: number, y: number, z: number, radius: number) {
    let until = game.runtime() + civilianPanicDuration
    for (let npc of npcs) {
        if (npc.hostile || npc.health <= 0) continue
        let dx = npc.x - x
        let dz = npc.z - z
        let dy = 15 - y
        if (dx * dx + dy * dy + dz * dz <= radius * radius) {
            npc.panicX = x
            npc.panicZ = z
            npc.panicEnd = until
        }
    }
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
            let away = Math.atan2(npc.x - npc.panicX, npc.z - npc.panicZ)
            npc.yaw = away
            moveNPC(npc, civilianRunSpeed)
            if (!npc.moving) {
                npc.yaw = away + Math.PI / 2
                moveNPC(npc, civilianRunSpeed)
            }
            if (!npc.moving) {
                npc.yaw = away - Math.PI / 2
                moveNPC(npc, civilianRunSpeed)
            }
            if (npc.moving) npc.walkCycle += 0.45
            continue
        }
        let angry = npc.hostile && npc.health < 100
        if (npc.hostile &&
            (angry || distance < enemyRange)) {

            // Face the player
            npc.yaw = Math.atan2(dx, dz)

            if (distance > 65) {
                moveNPC(npc, angry ? angryEnemySpeed : enemySpeed)
            } else {
                npc.moving = false
            }

            if (
                distance < 200 &&
                now >= npc.nextShot
            ) {
                if (distance > 80 && distance < 170 && randint(0, 4) == 0) {
                    throwEnemyGrenade(npc)
                } else {
                    npcShoot(npc)
                }

                npc.nextShot =
                    now + (angry ? randint(550, 900) : randint(900, 1700))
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
// Draw the fifth weapon procedurally, without a project image asset.
function drawLauncherSprite(x: number, y: number) {
    // The near end of the tube is wide; the far end tapers in perspective.
    for (let i = 0; i < 47; i++) {
        let cx = x + 19 + Math.round(i * 0.62)
        let cy = y - 5 + i
        let half = 5 + Math.round(i * 0.22)
        canvas.drawLine(cx - half - 1, cy, cx + half + 1, cy, 15)
        canvas.drawLine(cx - half, cy, cx + half, cy, 6)
        canvas.drawLine(cx - half + 1, cy, cx - 1, cy, 7)
        canvas.drawLine(cx - half + 2, cy, cx - half + 3, cy, 13)
        if (i < 5 || (i >= 20 && i <= 24) || i >= 41) {
            canvas.drawLine(cx - half, cy, cx + half, cy, 12)
            canvas.drawLine(cx - half, cy, cx - 1, cy, 11)
        }
    }
    canvas.fillRect(x + 20, y + 13, 6, 10, 15)
    canvas.drawRect(x + 20, y + 13, 6, 10, 12)
    canvas.fillRect(x + 13, y + 33, 12, 15, 14)
    canvas.fillRect(x + 15, y + 31, 10, 10, 4)
    canvas.fillRect(x + 35, y + 36, 12, 13, 14)
    canvas.fillRect(x + 35, y + 33, 10, 10, 4)
}

function drawFirstPersonGun() {
    if (!firstPerson || !gunEquipped || inCar) {
        return
    }
    if (scoped) {
        if (weaponIndex == 4) {
            canvas.drawLine(55, 60, 74, 60, 15)
            canvas.drawLine(86, 60, 105, 60, 15)
            canvas.drawLine(80, 42, 80, 54, 15)
            canvas.drawLine(80, 66, 80, 78, 15)
            canvas.drawCircle(80, 60, 7, 15)
        } else {
            canvas.drawTransparentImage(scopeImages[weaponIndex], 0, 0)
        }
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

    // Draw the launcher or the original weapon image.
    if (weaponIndex == 4) {
        x -= 12
        y -= 8
        drawLauncherSprite(x, y)
    } else {
        canvas.drawTransparentImage(gunImages[weaponIndex], x, y)
    }

    // Align the flash with the visible weapon.
    let fx = x + (weaponIndex == 4 ? 19 : muzzleOffsetX[weaponIndex])
    let fy = y + (weaponIndex == 4 ? -5 : muzzleOffsetY[weaponIndex])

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
let weaponNames = ["PISTOL", "SMG", "RIFLE", "HEAVY", "RPG"]
let weaponMagazines = [12, 30, 25, 5, 1]
let weaponDamage = [25, 12, 35, 70, 100]
let weaponDelays = [180, 80, 150, 750, 1000]
let weaponReloads = [1200, 1500, 1800, 2100, 2200]
let weaponLengths = [13, 19, 25, 30, 34]
let weaponAmmo = [12, 30, 25, 5, 1]
let weaponReserve = [120, 180, 125, 25, 8]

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
    if (maxHeight + 0.01 >= 16 && barrelBlocksCharacter(x, 0, z, playerRadius)) height = Math.max(height, 16)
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
            -carHalfWidth, vehicleAltitude, -carHalfLength, carHalfWidth, vehicleAltitude + vehicleHeights[vehicleKind], carHalfLength)) return false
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
        if (!npc.hostile) {
            npc.panicEnd = game.runtime() + civilianPanicDuration
            npc.panicX = playerX
            npc.panicZ = playerZ
        } else {
            npc.nextShot = Math.min(npc.nextShot, game.runtime() + 200)
        }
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
            else if (item.kind == 1) {
                reserveAmmo += 12
                grenadeAmmo = Math.min(8, grenadeAmmo + 1)
            }
            else playerHealth = Math.min(100, playerHealth + 25)
            loot.removeAt(i)
        }
    }
}

// ---------- EXPLOSIVE GAMEPLAY ----------
let grenadeAmmo = 8
let grenadeFuse = 60 // game updates, approximately 2 seconds
let grenadeRadius = 70
let rocketRadius = 90
let explosionShake = 0
let lastGrenadeKey = false
let carHealth = 150
let carRepairAt = 0

class FlyingExplosive {
    constructor(public x: number, public y: number, public z: number,
        public vx: number, public vy: number, public vz: number,
        public life: number, public rocket: boolean, public enemy: boolean) { }
}
class ExplosiveBarrel {
    public alive = true
    public health = 35
    constructor(public x: number, public z: number) { }
}
class BlastEffect {
    public age = 0
    constructor(public x: number, public y: number, public z: number,
        public radius: number) { }
}
class BlastParticle {
    public age = 0
    constructor(public x: number, public y: number, public z: number,
        public vx: number, public vy: number, public vz: number,
        public life: number, public smoke: boolean) { }
}
let explosives: FlyingExplosive[] = []
let explosiveBarrels: ExplosiveBarrel[] = []
let blastEffects: BlastEffect[] = []
let blastParticles: BlastParticle[] = []

// Live barrels block movement but are kept separate from static obstacles
// so projectile damage and chain reactions continue to work.
function barrelBlocksCharacter(x: number, y: number, z: number, radius: number): boolean {
    if (y >= 15.99) return false
    for (let b of explosiveBarrels) {
        if (b.alive && Math.abs(x - b.x) < 6.25 + radius && Math.abs(z - b.z) < 6.25 + radius) return true
    }
    return false
}

function barrelOverlapsVehicle(b: ExplosiveBarrel, x: number, z: number,
    yaw: number, hw: number, hl: number): boolean {
    let dx = b.x - x
    let dz = b.z - z
    let c = Math.cos(yaw)
    let s = Math.sin(yaw)
    let ac = Math.abs(c)
    let as = Math.abs(s)
    let r = 6.25
    if (Math.abs(dx) >= hw * ac + hl * as + r) return false
    if (Math.abs(dz) >= hw * as + hl * ac + r) return false
    if (Math.abs(dx * c - dz * s) >= hw + r * (ac + as)) return false
    if (Math.abs(dx * s + dz * c) >= hl + r * (ac + as)) return false
    return true
}

function createExplosiveBarrels() {
    explosiveBarrels.push(new ExplosiveBarrel(53, -40))
    explosiveBarrels.push(new ExplosiveBarrel(83, -40))
    explosiveBarrels.push(new ExplosiveBarrel(-55, 35))
    explosiveBarrels.push(new ExplosiveBarrel(-75, 35))
    explosiveBarrels.push(new ExplosiveBarrel(180, 70))
    explosiveBarrels.push(new ExplosiveBarrel(210, 70))
    explosiveBarrels.push(new ExplosiveBarrel(-260, -100))
}

function throwGrenade() {
    if (inCar || playerHealth <= 0 || grenadeAmmo <= 0) return
    grenadeAmmo -= 1
    let sy = Math.sin(cameraYaw)
    let cy = Math.cos(cameraYaw)
    let pitch = Math.max(-1, Math.min(0.8, cameraPitch))
    explosives.push(new FlyingExplosive(playerX + sy * 10,
        playerY + Math.max(5, eyeHeight - 3), playerZ + cy * 10,
        sy * 5 * Math.cos(pitch), 3.8 - Math.sin(pitch) * 4,
        cy * 5 * Math.cos(pitch), grenadeFuse, false, false))
}

function throwEnemyGrenade(npc: NPC3D) {
    let dx = playerX - npc.x
    let dz = playerZ - npc.z
    let distance = Math.sqrt(dx * dx + dz * dz)
    if (distance < 1) return
    explosives.push(new FlyingExplosive(npc.x + dx / distance * 10,
        19, npc.z + dz / distance * 10,
        dx / distance * 4, 4.5, dz / distance * 4, grenadeFuse, false, true))
}

function pointInCar(x: number, y: number, z: number): boolean {
    let dx = x - carX
    let dz = z - carZ
    let c = Math.cos(carYaw)
    let s = Math.sin(carYaw)
    return y >= vehicleAltitude && y < vehicleAltitude + vehicleHeights[vehicleKind] && Math.abs(dx * c - dz * s) < carHalfWidth &&
        Math.abs(dx * s + dz * c) < carHalfLength
}

function damageCar(amount: number) {
    if (carHealth <= 0) return
    carHealth = Math.max(0, carHealth - amount)
    if (carHealth > 0) return
    carRepairAt = game.runtime() + 20000
    carSpeed = 0
    carVX = 0
    carVZ = 0
    drifting = false
    let blastY = vehicleAltitude + 10
    if (inCar) {
        exitCar()
        if (inCar) {
            inCar = false
            playerX = carX
            playerZ = carZ
            playerY = vehicleAltitude + 25
            fallPeakY = playerY
            cameraFollowY = playerY
            grounded = false
            velocityY = 0
        }
    }
    explodeAt(carX, blastY, carZ, 100, 130, false)
}

function destroyBarrel(barrel: ExplosiveBarrel) {
    if (!barrel.alive) return
    barrel.alive = false
    explodeAt(barrel.x, 8, barrel.z, 65, 100, false)
}

function hitExplosiveObjects(x: number, y: number, z: number, damage: number): boolean {
    for (let v of parkedVehicles) {
        if (v.health > 0 && y >= v.altitude && y < v.altitude + vehicleHeights[v.kind] && vehiclePointOverlap(v.kind, v.x, v.z, v.yaw, x, z, 0)) {
            hurtParked(v, damage)
            return true
        }
    }
    for (let barrel of explosiveBarrels) {
        if (barrel.alive && y >= 0 && y <= 16 &&
            Math.abs(x - barrel.x) < 7 && Math.abs(z - barrel.z) < 7) {
            barrel.health -= damage
            if (barrel.health <= 0) destroyBarrel(barrel)
            return true
        }
    }
    if (pointInCar(x, y, z)) {
        damageCar(damage)
        return true
    }
    return false
}

function hurtParked(v: ParkedVehicle, damage: number) {
    if (v.health <= 0) return
    v.health = Math.max(0, v.health - damage)
    if (v.health == 0) {
        v.repairAt = game.runtime() + 20000
        explodeAt(v.x, v.altitude + 10, v.z, 80, 100, false)
    }
}
function explodeAt(x: number, y: number, z: number, radius: number, power: number, enemy: boolean) {
    scareCivilians(x, y, z, Math.max(gunfirePanicRadius, radius * 2))
    for (let v of parkedVehicles) {
        let dx = v.x - x, dz = v.z - z, dy = v.altitude + 10 - y
        let d = Math.sqrt(dx * dx + dz * dz + dy * dy)
        if (d < radius) hurtParked(v, Math.round(power * (1 - d / radius)))
    }
    blastEffects.push(new BlastEffect(x, y, z, radius))
    if (blastEffects.length > 12) blastEffects.removeAt(0)
    for (let i = 0; i < 20; i++) {
        let smoke = i >= 12
        blastParticles.push(new BlastParticle(x, y + 3, z,
            randint(-40, 40) / 10, randint(15, 65) / 10, randint(-40, 40) / 10,
            smoke ? randint(30, 48) : randint(10, 20), smoke))
    }
    while (blastParticles.length > 100) blastParticles.removeAt(0)
    for (let npc of npcs) {
        if (npc.health <= 0 || (enemy && npc.hostile)) continue
        let dx = npc.x - x
        let dz = npc.z - z
        let dy = 15 - y
        let d = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (d >= radius) continue
        let strength = 1 - d / radius
        let horizontal = Math.max(1, Math.sqrt(dx * dx + dz * dz))
        npc.knockX += dx / horizontal * strength * 9
        npc.knockZ += dz / horizontal * strength * 9
        damageNPC(npc, Math.max(1, Math.round(power * strength)))
        if (!npc.hostile && npc.health > 0) {
            npc.panicX = x
            npc.panicZ = z
        }
    }
    let px = playerX - x
    let pz = playerZ - z
    let py = playerY + getPlayerHeight() * 0.5 - y
    let pd = Math.sqrt(px * px + py * py + pz * pz)
    if (pd < radius * 2) explosionShake = Math.min(0.18,
        explosionShake + 0.18 * (1 - pd / (radius * 2)))
    if (!inCar && pd < radius) {
        playerHealth = Math.max(0, playerHealth - Math.round(power * (1 - pd / radius) * 0.65))
        damageSourceX = x
        damageSourceZ = z
        damageIndicatorEnd = game.runtime() + damageIndicatorDuration
    }
    // Mark each destroyed object before triggering its blast, preventing repeated chains.
    for (let barrel of explosiveBarrels) {
        if (!barrel.alive) continue
        let dx = barrel.x - x
        let dz = barrel.z - z
        let dy = 8 - y
        let d = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (d < radius) {
            barrel.health -= Math.round(power * (1 - d / radius))
            if (barrel.health <= 0) destroyBarrel(barrel)
        }
    }
    let cx = carX - x
    let cz = carZ - z
    let cy = vehicleAltitude + 10 - y
    let cd = Math.sqrt(cx * cx + cy * cy + cz * cz)
    if (carHealth > 0 && cd < radius) damageCar(Math.round(power * (1 - cd / radius)))
}

function explosiveTouchesNPC(x: number, y: number, z: number, enemy: boolean): boolean {
    if (enemy) return Math.abs(x - playerX) < 7 && Math.abs(z - playerZ) < 7 &&
        y >= playerY && y <= playerY + getPlayerHeight()
    for (let npc of npcs) {
        if (npc.health > 0 && Math.abs(x - npc.x) < 7 && Math.abs(z - npc.z) < 7 && y >= 0 && y <= 31) return true
    }
    return false
}

function touchesBarrel(x: number, y: number, z: number): boolean {
    for (let barrel of explosiveBarrels) {
        if (barrel.alive && y >= 0 && y <= 16 && Math.abs(x - barrel.x) < 7 && Math.abs(z - barrel.z) < 7) return true
    }
    return false
}

function updateExplosives() {
    for (let v of parkedVehicles) {
        if (v.health <= 0 && game.runtime() >= v.repairAt && Math.abs(v.x - playerX) + Math.abs(v.z - playerZ) > 80) v.health = vehicleHP[v.kind]
    }
    let pressing = browserEvents.G.isPressed()
    if (pressing && !lastGrenadeKey) throwGrenade()
    lastGrenadeKey = pressing
    if (carHealth <= 0 && game.runtime() >= carRepairAt && distanceToCar() > 55) {
        carHealth = vehicleHP[vehicleKind]
    }
    for (let i = explosives.length - 1; i >= 0; i--) {
        let e = explosives[i]
        e.life -= 1
        let detonate = e.life <= 0
        if (e.rocket) {
            for (let step = 0; step < 6; step++) {
                e.x += e.vx / 6
                e.y += e.vy / 6
                e.z += e.vz / 6
                if (bulletHitsWorld(e.x, e.y, e.z) || touchesBarrel(e.x, e.y, e.z) ||
                    explosiveTouchesNPC(e.x, e.y, e.z, e.enemy)) {
                    detonate = true
                    break
                }
            }
        } else {
            e.vy -= 0.25
            let nx = e.x + e.vx
            let nz = e.z + e.vz
            if (bulletHitsWorld(nx, Math.max(1, e.y), e.z) || touchesBarrel(nx, e.y, e.z)) e.vx *= -0.45
            else e.x = nx
            if (bulletHitsWorld(e.x, Math.max(1, e.y), nz) || touchesBarrel(e.x, e.y, nz)) e.vz *= -0.45
            else e.z = nz
            let ny = e.y + e.vy
            if (ny <= 1 || bulletHitsWorld(e.x, ny, e.z)) {
                e.vy = -e.vy * 0.35
                e.vx *= 0.7
                e.vz *= 0.7
                if (ny <= 1) e.y = 1
                if (Math.abs(e.vy) < 0.6) e.vy = 0
            } else e.y = ny
        }
        if (detonate) {
            explosives.removeAt(i)
            explodeAt(e.x, Math.max(1, e.y), e.z, e.rocket ? rocketRadius : grenadeRadius,
                e.rocket ? 135 : 110, e.enemy)
        }
    }
    for (let i = blastEffects.length - 1; i >= 0; i--) {
        blastEffects[i].age += 1
        if (blastEffects[i].age > 16) blastEffects.removeAt(i)
    }
    if (carHealth < 85 && game.runtime() % 3 == 0 && blastParticles.length < 95) {
        blastParticles.push(new BlastParticle(carX, 16, carZ, randint(-5, 5) / 10, 1.2, randint(-5, 5) / 10, 36, true))
        if (carHealth < 35) blastParticles.push(new BlastParticle(carX, 14, carZ, 0.3, 1.7, 0.3, 9, false))
    }
    for (let i = blastParticles.length - 1; i >= 0; i--) {
        let p = blastParticles[i]
        p.age += 1
        p.x += p.vx
        p.y += p.vy
        p.z += p.vz
        p.vx *= 0.95
        p.vz *= 0.95
        if (p.smoke) p.vy = Math.max(0.5, p.vy * 0.87)
        else p.vy -= 0.24
        if (p.age >= p.life || p.y < 0) blastParticles.removeAt(i)
    }
}

function drawExplosiveModels() {
    let model: Face[] = []
    for (let b of explosiveBarrels) {
        if (!b.alive) continue
        addBox(model, b.x, 0, b.z, 12, 16, 12, 0, 2, 2, 4)
        addBox(model, b.x, 6, b.z, 12.5, 4, 12.5, 0, 5, 5, 5)
    }
    for (let e of explosives) {
        addBox(model, e.x, e.y, e.z, e.rocket ? 4 : 5, 4, e.rocket ? 9 : 5,
            Math.atan2(e.vx, e.vz), e.rocket ? 4 : 7, 15, 5)
    }
    for (let f of model) queueFace(f)
}

function drawBlastDot(x: number, y: number, z: number, size: number, color: number) {
    let p = cameraSpace(vertex(x, y, z))
    if (p.z <= nearPlane || p.z > renderDistance) return
    let q = project(p)
    let r = Math.max(1, Math.min(40, Math.round(size * focalLength / p.z)))
    if (q.x + r < 0 || q.x - r > 159 || q.y + r < 0 || q.y - r > 119) return
    // Avoid drawing particles through buildings.
    for (let obj of obstacles) {
        if (segmentBox(cameraX, cameraY, cameraZ, x, y, z,
            obj.x - obj.w / 2, 0, obj.z - obj.d / 2,
            obj.x + obj.w / 2, obj.h, obj.z + obj.d / 2)) return
    }
    canvas.fillCircle(Math.round(q.x), Math.round(q.y), r, color)
}

function drawExplosionEffects() {
    for (let b of blastEffects) {
        if (b.age < 9) {
            let size = b.radius * (0.09 + b.age * 0.035)
            drawBlastDot(b.x, b.y + 6, b.z, size, 2)
            drawBlastDot(b.x, b.y + 6, b.z, size * 0.75, 4)
            drawBlastDot(b.x, b.y + 6, b.z, size * 0.38, b.age < 4 ? 1 : 5)
        }
    }
    for (let p of blastParticles) {
        let size = p.smoke ? 2 + p.age * 0.16 : 1.6
        drawBlastDot(p.x, p.y, p.z, size, p.smoke ? (p.age < 12 ? 13 : 12) : (p.age < 5 ? 5 : 4))
    }
}

// ---------- INITIALIZATION (KEEP LAST) ----------

// ---------- MULTIPLE VEHICLES ----------
class ParkedVehicle {
    constructor(public kind: number, public x: number, public z: number,
        public yaw: number, public health: number, public repairAt: number,
        public altitude: number = 0) { }
}
let parkedVehicles: ParkedVehicle[] = []
let vehicleKind = 0
let vehicleAltitude = 0
let tankNextShot = 0
let tankZoom = 1
let tankZoomLevels = [1.6, 2.5, 4, 6]
let vehicleNames = ["CAR", "BIKE", "TANK", "HELI", "TRUCK"]
let vehicleHP = [150, 75, 500, 200, 250]
// Body collision sizes; helicopter rotor blades are visual only.
let vehicleHalfWidths = [14, 4, 19, 18, 16]
let vehicleHalfLengths = [21, 14, 24, 57, 24]
let vehicleHeights = [25, 17, 25, 42, 25]
let heliModelScale = 1.5
// Arcade helicopter flight tuning
let heliAcceleration = 0.045
let heliStabilization = 0.10
let heliYawRate = 0.045
let heliMaxTilt = 0.28
let heliCollective = 50
let heliCollectiveRate = 2
let heliVerticalVelocity = 0
let heliPitch = 0
let heliRoll = 0
let heliHeading = 0
let heliWasFreeLooking = false
function vehiclePointOverlap(kind: number, cx: number, cz: number, yaw: number,
    x: number, z: number, margin: number): boolean {
    let dx = x - cx, dz = z - cz
    let c = Math.cos(yaw), s = Math.sin(yaw)
    let ex = Math.max(0, Math.abs(dx * c - dz * s) - vehicleHalfWidths[kind])
    let ez = Math.max(0, Math.abs(dx * s + dz * c) - vehicleHalfLengths[kind])
    if (margin == 0) return ex == 0 && ez == 0
    return ex * ex + ez * ez < margin * margin
}
function createVehicles() {
    for (let kind of [1, 1, 1, 2, 3, 4]) {
        for (let attempt = 0; attempt < 100; attempt++) {
            let x = randint(-450, 450)
            let z = randint(-450, 450)
            if (Math.abs(x) < 65 && Math.abs(z) < 65) continue
            if (!canNPCMove(x, z)) continue
            let clear = true
            for (let obj of obstacles) {
                if (Math.abs(x - obj.x) < obj.w / 2 + 40 && Math.abs(z - obj.z) < obj.d / 2 + 40) clear = false
            }
            if (barrelBlocksCharacter(x, 0, z, 40)) clear = false
            if (!clear) continue
            if (parkedVehicleAt(x, 0, z, 45)) continue
            parkedVehicles.push(new ParkedVehicle(kind, x, z, randint(0, 628) / 100, vehicleHP[kind], 0))
            break
        }
    }
}
function parkedVehicleAt(x: number, y: number, z: number, margin: number): boolean {
    for (let v of parkedVehicles) {
        if (y >= v.altitude && y < v.altitude + vehicleHeights[v.kind] && vehiclePointOverlap(v.kind, v.x, v.z, v.yaw, x, z, margin)) return true
    }
    return false
}
function nearestParked(): number {
    let best = -1
    let dist = interactDistance
    if (!grounded) return -1
    if (canEnterCurrentVehicle()) dist = Math.min(dist, distanceToCar())
    for (let i = 0; i < parkedVehicles.length; i++) {
        let v = parkedVehicles[i]
        let d = Math.sqrt((v.x - playerX) * (v.x - playerX) + (v.z - playerZ) * (v.z - playerZ))
        if (v.health > 0 && Math.abs(playerY - v.altitude) <= 8 && d < dist) { best = i; dist = d }
    }
    return best
}
function selectParked(i: number) {
    let v = parkedVehicles[i]
    parkedVehicles[i] = new ParkedVehicle(vehicleKind, carX, carZ, carYaw, carHealth, carRepairAt, vehicleAltitude)
    vehicleKind = v.kind
    carX = v.x; carZ = v.z; carYaw = v.yaw; carHealth = v.health; carRepairAt = v.repairAt
    carHalfWidth = vehicleHalfWidths[vehicleKind]
    carHalfLength = vehicleHalfLengths[vehicleKind]
    carMaxSpeed = [12, 16, 5, 18, 9][vehicleKind]
    carAcceleration = [0.05, 0.12, 0.06, 0.15, 0.05][vehicleKind]
    carTurnSpeed = [0.055, 0.085, 0.055, 0.065, 0.045][vehicleKind]
    vehicleAltitude = v.altitude
}
function vehicleBox(model: Face[], x: number, y: number, z: number, yaw: number,
    a: number, b: number, c: number, w: number, h: number, d: number, color: number) {
    addBox(model, x + a * Math.cos(yaw) + c * Math.sin(yaw), y + b,
        z - a * Math.sin(yaw) + c * Math.cos(yaw), w, h, d, yaw, color, color, color)
}
function heliScaledBox(model: Face[], x: number, y: number, z: number, yaw: number,
    a: number, b: number, c: number, w: number, h: number, d: number, color: number) {
    let k = heliModelScale
    vehicleBox(model, x, y, z, yaw, a * k, b * k, c * k, w * k, h * k, d * k, color)
}
function drawVehicleKind(kind: number, x: number, y: number, z: number, yaw: number, hp: number) {
    let m: Face[] = []
    if (hp <= 0) { vehicleBox(m, x, y, z, yaw, 0, 0, 0, 20, 7, 30, 15) }
    else if (kind == 1) {
        vehicleBox(m, x, y, z, yaw, 0, 0, 10, 4, 8, 8, 15)
        vehicleBox(m, x, y, z, yaw, 0, 0, -10, 4, 8, 8, 15)
        vehicleBox(m, x, y, z, yaw, 0, 7, 0, 7, 6, 20, 8)
        vehicleBox(m, x, y, z, yaw, 0, 13, -4, 6, 2, 9, 15)
        vehicleBox(m, x, y, z, yaw, 0, 15, 8, 12, 2, 2, 11)
    } else if (kind == 2) {
        for (let side of [-1, 1]) vehicleBox(m, x, y, z, yaw, side * 15, 0, 0, 9, 9, 46, 15)
        vehicleBox(m, x, y, z, yaw, 0, 6, 0, 29, 10, 42, 7)
        let turret = inCar && vehicleKind == 2 && x == carX && z == carZ ? cameraYaw : yaw
        vehicleBox(m, x, y, z, turret, 0, 16, 0, 21, 9, 23, 6)
        vehicleBox(m, x, y, z, turret, 0, 20, 20, 4, 4, 28, 7)
    } else if (kind == 3) {
        heliScaledBox(m, x, y, z, yaw, 0, 6, 3, 20, 15, 29, 8)
        heliScaledBox(m, x, y, z, yaw, 0, 12, 12, 18, 8, 12, 9)
        heliScaledBox(m, x, y, z, yaw, 0, 12, -23, 5, 5, 30, 8)
        heliScaledBox(m, x, y, z, yaw, 0, 22, 0, 3, 6, 3, 15)
        let rotor = yaw + (inCar && vehicleKind == 3 ? game.runtime() / 65 : 0)
        heliScaledBox(m, x, y, z, rotor, 0, 28, 0, 3, 1, 60, 15)
        heliScaledBox(m, x, y, z, rotor, 0, 28, 0, 60, 1, 3, 15)
        for (let side of [-1, 1]) heliScaledBox(m, x, y, z, yaw, side * 9, 0, 0, 3, 3, 30, 15)
    } else {
        vehicleBox(m, x, y, z, yaw, 0, 5, 0, kind == 4 ? 28 : 22, 10, 42, kind == 4 ? 4 : 2)
        vehicleBox(m, x, y, z, yaw, 0, 15, 5, 20, 10, 18, 9)
        for (let side of [-1, 1]) for (let end of [-1, 1]) vehicleBox(m, x, y, z, yaw, side * 12, 0, end * 14, 6, 10, 10, 15)
    }
    if (kind == 3 && hp > 0 && inCar && vehicleKind == 3 && x == carX && z == carZ) {
        let cy = Math.cos(yaw), sy = Math.sin(yaw)
        let cp = Math.cos(heliPitch), sp = Math.sin(heliPitch)
        let cr = Math.cos(heliRoll), sr = Math.sin(heliRoll)
        // Each box shares its corner vertices across faces. Rotate each once.
        let seen: Vec3[] = []
        for (let face of m) for (let v of face.vertices) {
            if (seen.indexOf(v) >= 0) continue
            seen.push(v)
            let dx = v.x - x, dz = v.z - z
            let lx = dx * cy - dz * sy, lz = dx * sy + dz * cy
            let ly = v.y - y - 18
            let py = ly * cp - lz * sp, pz = ly * sp + lz * cp
            let rx = lx * cr + py * sr, ry = py * cr - lx * sr
            v.x = x + rx * cy + pz * sy
            v.y = y + 18 + ry
            v.z = z - rx * sy + pz * cy
        }
    }
    for (let face of m) queueFace(face)
}
function updateSpecialVehicle() {
    if (vehicleKind == 2 && browserEvents.MouseLeft.isPressed() && game.runtime() >= tankNextShot) {
        tankNextShot = game.runtime() + 1100
        scareCivilians(carX, 22, carZ, gunfirePanicRadius)
        let sy = Math.sin(cameraYaw), cy = Math.cos(cameraYaw)
        explosives.push(new FlyingExplosive(carX + sy * 36, 22, carZ + cy * 36, sy * 18, -Math.sin(cameraPitch) * 10, cy * 18, 60, true, false))
    }
}

// ---------- VEHICLE RIDER AND FIRST PERSON INTERFACES ----------
function drawBikeRider() {
    let m: Face[] = []
    // Seated hips, upright body, arms reaching the handlebar.
    vehicleBox(m, carX, 0, carZ, carYaw, 0, 15, -4, 8, 4, 7, 8)
    for (let side of [-1, 1]) {
        vehicleBox(m, carX, 0, carZ, carYaw, side * 4, 12, 0, 4, 5, 10, 8)
        vehicleBox(m, carX, 0, carZ, carYaw, side * 5, 6, 3, 4, 8, 4, 8)
        vehicleBox(m, carX, 0, carZ, carYaw, side * 5, 6, 5, 4, 3, 6, 15)
        vehicleBox(m, carX, 0, carZ, carYaw, side * 6, 19, 5, 3, 4, 11, 2)
        vehicleBox(m, carX, 0, carZ, carYaw, side * 6, 17, 9, 3, 3, 3, 4)
    }
    vehicleBox(m, carX, 0, carZ, carYaw, 0, 18, -2, 10, 10, 7, 2)
    vehicleBox(m, carX, 0, carZ, carYaw, 0, 28, 0, 8, 8, 8, 4)
    vehicleBox(m, carX, 0, carZ, carYaw, 0, 36, 0, 8, 2, 8, 14)
    for (let face of m) queueFace(face)
}
function drawTankSight() {
    // Full-screen optical reticle, no infantry HUD or dashboard.
    let ink = 15
    canvas.drawLine(0, 60, 159, 60, ink)
    canvas.drawLine(80, 0, 80, 53, ink)
    canvas.drawLine(80, 67, 80, 119, ink)
    canvas.drawRect(77, 57, 7, 7, ink)
    for (let i = -8; i <= 8; i++) {
        if (i == 0) continue
        let x = 80 + i * 8
        let h = i % 2 == 0 ? 6 : 3
        canvas.drawLine(x, 60 - h, x, 60 + h, ink)
        if (i % 2 == 0) canvas.print("" + Math.abs(i * 4), x - 4, 47, ink)
    }
    for (let j = 1; j <= 4; j++) {
        let y = 64 + j * 7
        canvas.drawLine(75, y, 85, y, ink)
        canvas.print("" + (j * 4), 88, y - 3, ink)
    }
    canvas.print("" + tankZoomLevels[tankZoom] + "x", 4, 4, ink)
    canvas.print(game.runtime() >= tankNextShot ? "READY" : "LOAD", 126, 4, ink)
}
function cockpitGauge(x: number, y: number, value: number, name: string) {
    canvas.fillCircle(x, y, 10, 15)
    canvas.drawCircle(x, y, 10, 13)
    for (let i = 0; i < 7; i++) {
        let a = 2.35 + i * 0.52
        canvas.drawLine(x + Math.round(Math.cos(a) * 7), y + Math.round(Math.sin(a) * 7), x + Math.round(Math.cos(a) * 9), y + Math.round(Math.sin(a) * 9), 1)
    }
    let a = 2.35 + Math.max(0, Math.min(1, value)) * 4.0
    canvas.drawLine(x, y, x + Math.round(Math.cos(a) * 7), y + Math.round(Math.sin(a) * 7), 5)
    canvas.print(name, x - 9, y + 11, 1)
}
// ---------- ARCADE HELICOPTER ROCKETS ----------
let heliZoom = false
let heliZoomLevel = 0
let heliZoomLevels = [2, 3, 4]
let heliSavedFirstPerson = false
let heliSavedDistance = 100
let heliRocketDelay = 250
let heliNextRocket = 0
let heliRocketSide = 1
let heliRocketSpeed = 16

function heliRocketDirection(): Vec3 {
    // Fixed arcade firing direction, attached to the helicopter body.
    return vertex(Math.sin(carYaw) * 0.94, -0.34, Math.cos(carYaw) * 0.94)
}
function heliRocketOrigin(side: number): Vec3 {
    return vertex(carX + Math.sin(carYaw) * 18 + Math.cos(carYaw) * side * 9,
        Math.max(1, vehicleAltitude - 2), carZ + Math.cos(carYaw) * 18 - Math.sin(carYaw) * side * 9)
}
function updateHeliRockets() {
    if (!inCar || vehicleKind != 3 || carHealth <= 0 || vehicleAltitude < 12) return
    if (!browserEvents.MouseLeft.isPressed() || game.runtime() < heliNextRocket) return
    heliNextRocket = game.runtime() + heliRocketDelay
    scareCivilians(carX, vehicleAltitude, carZ, gunfirePanicRadius)
    let o = heliRocketOrigin(heliRocketSide)
    let d = heliRocketDirection()
    heliRocketSide = -heliRocketSide
    explosives.push(new FlyingExplosive(o.x, o.y, o.z,
        d.x * heliRocketSpeed, d.y * heliRocketSpeed, d.z * heliRocketSpeed, 60, true, false))
}
function heliSightPoint(): Vec3 {
    let o = heliRocketOrigin(heliRocketSide)
    let d = heliRocketDirection()
    let x = o.x
    let y = o.y
    let z = o.z
    // Preview the existing straight-line game projectile against map geometry.
    let hit = false
    for (let i = 0; i < 360; i++) {
        x += d.x * heliRocketSpeed / 6
        y += d.y * heliRocketSpeed / 6
        z += d.z * heliRocketSpeed / 6
        if (bulletHitsWorld(x, y, z) || touchesBarrel(x, y, z)) {
            hit = true
            break
        }
    }
    if (hit) return vertex(x, y, z)
    return null
}
function drawHeliRocketSight() {
    if (carHealth <= 0) return
    let point = heliSightPoint()
    let markerVisible = false
    if (point) {
        let p = cameraSpace(point)
        if (p.z > nearPlane) {
            let screen = project(p)
            let sx = Math.round(screen.x)
            let sy = Math.round(screen.y)
            let bottom = heliZoom ? 109 : firstPerson ? 94 : 98
            if (sx >= 9 && sx <= 150 && sy >= 10 && sy <= bottom) {
                markerVisible = true
                canvas.drawCircle(sx, sy, 6, 15)
                canvas.drawCircle(sx, sy, 5, 2)
                canvas.drawLine(sx - 9, sy, sx - 5, sy, 2)
                canvas.drawLine(sx + 5, sy, sx + 9, sy, 2)
                canvas.drawLine(sx, sy - 9, sx, sy - 5, 2)
                canvas.setPixel(sx, sy, 2)
            }
        }
    }
    if (heliZoom && !markerVisible) {
        canvas.drawLine(76, 60, 84, 60, 15)
        canvas.drawLine(80, 56, 80, 64, 15)
        canvas.print("OFF VIEW", 57, 101, 2)
    }
    if (heliZoom) canvas.print("ZOOM " + heliZoomLevels[heliZoomLevel] + "x", 3, 7, 2)
    canvas.print(vehicleAltitude < 12 ? "LIFT OFF" : game.runtime() >= heliNextRocket ? "RKT READY" : "RKT WAIT", 52, 7, 7)
}

function drawHeliCockpit() {
    // Thin windshield frame and compact overhead switches.
    canvas.fillRect(0, 0, 160, 4, 15)
    canvas.fillRect(0, 0, 2, 96, 15)
    canvas.fillRect(158, 0, 2, 96, 15)
    for (let i = 0; i < 8; i++) {
        canvas.setPixel(54 + i * 7, 2, i % 3 == 0 ? 5 : 7)
    }
    // Low-profile instrument strip: only the bottom 24 pixels.
    canvas.fillRect(0, 96, 160, 24, 11)
    canvas.drawLine(0, 96, 159, 96, 15)
    for (let i = 0; i < 2; i++) {
        let x = 12 + i * 19
        let value = i == 0 ? Math.abs(carSpeed) / 18 : vehicleAltitude / 350
        canvas.fillCircle(x, 105, 7, 15)
        canvas.drawCircle(x, 105, 7, 13)
        let a = 2.35 + Math.max(0, Math.min(1, value)) * 4
        canvas.drawLine(x, 105, x + Math.round(Math.cos(a) * 5), 105 + Math.round(Math.sin(a) * 5), 5)
        canvas.print(i == 0 ? "SPD" : "ALT", x - 7, 113, 1)
    }
    canvas.fillRect(43, 99, 23, 18, 15)
    canvas.fillRect(45, 101, 19, 7, 9)
    canvas.fillRect(45, 108, 19, 7, 14)
    canvas.drawLine(45, 108, 63, 108, 1)
    canvas.drawLine(50, 108, 59, 108, 5)
    canvas.fillRect(70, 98, 47, 21, 15)
    canvas.print("A:" + Math.round(vehicleAltitude), 72, 99, 7)
    canvas.print("C:" + heliCollective + "%", 72, 105, 7)
    canvas.print("HP:" + Math.round(carHealth), 72, 112, 7)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        let x = 120 + i * 6
        let y = 100 + j * 7
        canvas.fillRect(x, y, 4, 5, 15)
        canvas.setPixel(x + 1, y + 1, (i + j) % 3 == 0 ? 2 : 7)
    }
    let lever = 111 - Math.round(heliCollective * 11 / 100)
    canvas.drawLine(150, 119, 146, lever, 15)
    canvas.fillRect(143, lever, 7, 3, 12)
    canvas.drawLine(132, 119, 135, 113, 15)
    canvas.fillRect(132, 111, 6, 3, 15)
}

createWorld()
createExplosiveBarrels()
createVehicles()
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
        if (vehicleAltitude < 5) checkCarNPCCollision(oldX, oldZ)
    } else {
        updatePlayer()
        updateJump()
    }
    updateNPCs()
    updateCamera()
    updatePlayerRotation()
    updateGun()
    updateHeliRockets()
    updateExplosives()
    updateBullets()
    updateLoot()
    renderWorld()
    if (inCar && firstPerson && (vehicleKind == 2 || vehicleKind == 3)) return
    canvas.print("$" + coins, 3, 43, 5)
    canvas.print("G:" + grenadeAmmo, 3, 53, 5)
    if (inCar) canvas.print(vehicleNames[vehicleKind] + ":" + carHealth, 3, 63, 1)
    if (inCar && vehicleKind == 3) canvas.print("ALT:" + Math.round(vehicleAltitude), 3, 73, 1)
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