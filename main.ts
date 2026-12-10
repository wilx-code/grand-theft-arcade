













/* ========================================
   MAKECODE ARCADE - THIRD PERSON 3D ENGINE
   Requires: browser-events
   ======================================== */
let scopeImages: Image[] = [
    assets.image`pistolScope`,
    assets.image`smgScope`,
    assets.image`rifleScope`,
    assets.image`heavyRifleScope`,
    assets.image`rpgScope`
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
// Temporary extended scenery visibility during the arcade projectile effect.
let agmSceneryRenderDistance = 1600
let activeRenderDistance = renderDistance
// NPC overhead indicators never render farther than the world.
let npcIndicatorRenderDistance = 250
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
    assets.image`rpg`
]
let muzzleOffsetX = [13, 8, 12, 10, 19]
let muzzleOffsetY = [10, 7, 9, 9, -5]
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
// Parachute: one packed chute per pickup, consumed on deployment.
let hasParachute = false
let parachuteOpen = false
let parachuteFallSpeed = 1.1
let parachuteMinHeight = 12
let parachuteSteerSpeed = 2.0
let parachuteAirDrag = 0.88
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
    public trailX = 0
    public trailY = 0
    public trailZ = 0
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
    ) { this.trailX = x; this.trailY = y; this.trailZ = z }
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
class BreakableWall {
    public health = 100
    public faces: Face[] = []
    constructor(public solid: Solid) { }
}
let breakableWalls: BreakableWall[] = []
let buildingSolids: Solid[] = []
let wallRamMinSpeed = 2
let heliCrashSpeed = 7
let heliWreckGravity = 0.45
let wreckFallSpeed = 0
// Momentum retained by unoccupied vehicles.
let abandonedAirDrag = 0.995
let abandonedGroundDrag = 0.90
let bailoutVX = 0
let bailoutVZ = 0
let wreckFalling = false
let peekOffset = 0
let peekDistance = 9
let peekMaxAngle = 0.32
let peekSmooth = 0.25
let actualPeek = 0
let groundVehiclePitch = 0
let groundVehicleRoll = 0
let vehicleTiltReturn = 0.08

class Ramp {
    constructor(
        public x: number,
        public z: number,
        public w: number,
        public d: number,
        public h: number,
        public dir: number
    ) { }
}

let ramps: Ramp[] = []
// Raised solid boxes: unlike ordinary obstacles, these have empty space below.
class RaisedSolid {
    constructor(public x: number, public z: number, public w: number, public d: number, public bottom: number, public top: number) { }
}
let raisedSolids: RaisedSolid[] = []
class SupplyCache {
    public readyAt = 0
    constructor(public x: number, public z: number, public kind: number, public requiredPosture: number) { }
}
let supplyCaches: SupplyCache[] = []
let lastSupplyKey = false
let supplyMessageUntil = 0
let supplyMessage = ""
function bodyHeight(p: number): number {
    return p == 2 ? 11 : p == 1 ? 27 : 31
}
function raisedOverlap(x: number, y: number, z: number, radius: number, height: number): boolean {
    for (let b of raisedSolids) {
        if (Math.abs(x - b.x) < b.w / 2 + radius && Math.abs(z - b.z) < b.d / 2 + radius && y < b.top - 0.02 && y + height > b.bottom + 0.02) return true
    }
    return false
}
function raisedCeiling(x: number, z: number, y: number, height: number, nextY: number): number {
    let result = nextY
    for (let b of raisedSolids) {
        if (Math.abs(x - b.x) < b.w / 2 + playerRadius && Math.abs(z - b.z) < b.d / 2 + playerRadius && y + height <= b.bottom + 0.02 && result + height > b.bottom) result = Math.min(result, b.bottom - height)
    }
    return result
}


let vehicleVerticalVelocity = 0
let vehicleGrounded = true
let vehicleGravity = 0.42
let vehicleFallPeak = 0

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
        if (!inCar && !grounded && hasParachute && !parachuteOpen && velocityY <= 0 && playerY - getGroundHeight(playerX, playerZ, playerY) >= parachuteMinHeight) {
            hasParachute = false
            parachuteOpen = true
            velocityY = Math.max(-parachuteFallSpeed, velocityY)
            return
        }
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

        if (parachuteOpen) velocityY = Math.max(-parachuteFallSpeed, velocityY)
        let nextY = playerY + velocityY
        if (velocityY > 0) {
            let limited = raisedCeiling(playerX, playerZ, playerY, bodyHeight(posture), nextY)
            if (limited < nextY) velocityY = 0
            nextY = limited
        }
        playerY = nextY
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
                let damage = parachuteOpen ? 0 : Math.round(Math.max(0, drop - safeFallDistance) * fallDamagePerUnit)
                if (damage > 0) {
                    playerHealth = Math.max(0, playerHealth - damage)
                    explosionShake = Math.min(0.16, damage / 300)
                }
                parachuteOpen = false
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

    let solid = new Solid(x, z, w, d, h + 4)
    obstacles.push(solid)
    buildingSolids.push(solid)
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


function clamp01(v: number): number {
    return Math.max(0, Math.min(1, v))
}

function rampHeightAt(r: Ramp, x: number, z: number, margin: number): number {
    if (x < r.x - r.w / 2 - margin || x > r.x + r.w / 2 + margin ||
        z < r.z - r.d / 2 - margin || z > r.z + r.d / 2 + margin) {
        return -1
    }
    let tx = clamp01((x - (r.x - r.w / 2)) / r.w)
    let tz = clamp01((z - (r.z - r.d / 2)) / r.d)
    let t = 0
    if (r.dir == 0) t = tz
    else if (r.dir == 1) t = 1 - tz
    else if (r.dir == 2) t = tx
    else t = 1 - tx
    return t * r.h
}

// Ramp support is sampled at the actor centre, not an inflated rectangle.
function rampSurface(x: number, z: number): number {
    let h = -1
    for (let r of ramps) h = Math.max(h, rampHeightAt(r, x, z, 0))
    return h
}
// Earliest intersection with the solid wedge, including its sloping top.
function rampSegmentTime(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
    let best = 2
    for (let r of ramps) {
        let x0 = r.x - r.w / 2, x1 = r.x + r.w / 2
        let z0 = r.z - r.d / 2, z1 = r.z + r.d / 2
        if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(az, bz) < z0 || Math.min(az, bz) > z1 || Math.min(ay, by) > r.h || Math.max(ay, by) < 0) continue
        let ha = r.dir == 0 ? (az - z0) * r.h / r.d : r.dir == 1 ? (z1 - az) * r.h / r.d : r.dir == 2 ? (ax - x0) * r.h / r.w : (x1 - ax) * r.h / r.w
        let hb = r.dir == 0 ? (bz - z0) * r.h / r.d : r.dir == 1 ? (z1 - bz) * r.h / r.d : r.dir == 2 ? (bx - x0) * r.h / r.w : (x1 - bx) * r.h / r.w
        let a = [ax - x0, x1 - ax, az - z0, z1 - az, ay, ha - ay]
        let b = [bx - x0, x1 - bx, bz - z0, z1 - bz, by, hb - by]
        let lo = 0, hi = 1
        for (let j = 0; j < 6; j++) {
            let d = b[j] - a[j]
            if (Math.abs(d) < 0.000001) {
                if (a[j] < 0) { lo = 2; break }
            } else if (d > 0) lo = Math.max(lo, -a[j] / d)
            else hi = Math.min(hi, -a[j] / d)
            if (lo > hi) break
        }
        if (lo <= hi) best = Math.min(best, lo)
    }
    for (let b of raisedSolids) {
        let t = boxHitTime(ax, ay, az, bx, by, bz, b.x - b.w / 2, b.bottom, b.z - b.d / 2, b.x + b.w / 2, b.top, b.z + b.d / 2)
        if (t >= 0) best = Math.min(best, t)
    }
    return best <= 1 ? best : -1
}
// Slab intersection returning the first hit, used by camera and overhead geometry.
function boxHitTime(ax: number, ay: number, az: number, bx: number, by: number, bz: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number {
    let a = [ax, ay, az], d = [bx - ax, by - ay, bz - az], mn = [x0, y0, z0], mx = [x1, y1, z1]
    let lo = 0, hi = 1
    for (let i = 0; i < 3; i++) {
        if (Math.abs(d[i]) < 0.000001) {
            if (a[i] < mn[i] || a[i] > mx[i]) return -1
        } else {
            let t1 = (mn[i] - a[i]) / d[i], t2 = (mx[i] - a[i]) / d[i]
            lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2))
            if (lo > hi) return -1
        }
    }
    return lo
}

function rampRiseAllowed(x: number, z: number, nx: number, nz: number, y: number, onGround: boolean): boolean {
    let oldH = rampSurface(x, z)
    let newH = rampSurface(nx, nz)
    if (newH <= y + 0.05) return true
    if (!onGround) return false
    let travel = Math.sqrt((nx - x) * (nx - x) + (nz - z) * (nz - z))
    // Enter at the low end; reject sudden steps into a high side or back.
    let allowed = 0.05
    for (let r of ramps) {
        let h = rampHeightAt(r, nx, nz, 0)
        if (h < 0) continue
        let slope = r.h / (r.dir < 2 ? r.d : r.w)
        allowed = Math.max(allowed, travel * slope + 0.15)
    }
    return newH <= Math.max(y, Math.max(0, oldH)) + allowed
}
function movePlayerStep(nx: number, nz: number) {
    if (!rampRiseAllowed(playerX, playerZ, nx, nz, playerY, grounded)) return
    pushCharacterBarrels(playerX, playerZ, nx, playerY, nz, playerRadius)
    if (!canMove(nx, nz)) return
    let oldRamp = rampSurface(playerX, playerZ)
    let h = rampSurface(nx, nz)
    playerX = nx
    playerZ = nz
    if (grounded && h >= 0 && (h >= playerY || (oldRamp >= 0 && Math.abs(playerY - oldRamp) < 0.1))) playerY = h
}

function addRamp(x: number, z: number, w: number, d: number, h: number, dir: number) {
    let r = new Ramp(x, z, w, d, h, dir)
    ramps.push(r)
    let a = vertex(x - w / 2, 0, z - d / 2)
    let b = vertex(x + w / 2, 0, z - d / 2)
    let c = vertex(x + w / 2, 0, z + d / 2)
    let d0 = vertex(x - w / 2, 0, z + d / 2)
    let aa = vertex(a.x, rampHeightAt(r, a.x, a.z, 0), a.z)
    let bb = vertex(b.x, rampHeightAt(r, b.x, b.z, 0), b.z)
    let cc = vertex(c.x, rampHeightAt(r, c.x, c.z, 0), c.z)
    let dd = vertex(d0.x, rampHeightAt(r, d0.x, d0.z, 0), d0.z)
    let savedSize = wallSubdivisionSize
    wallSubdivisionSize = 28
    subdividedQuad(world, aa, bb, cc, dd, 11)
    // Same corner heights for visible sides and collision surface.
    if (aa.y > 0 || bb.y > 0) subdividedQuad(world, a, b, bb, aa, 12)
    if (bb.y > 0 || cc.y > 0) subdividedQuad(world, b, c, cc, bb, 12)
    if (cc.y > 0 || dd.y > 0) subdividedQuad(world, c, d0, dd, cc, 12)
    if (dd.y > 0 || aa.y > 0) subdividedQuad(world, d0, a, aa, dd, 12)
    wallSubdivisionSize = savedSize
}

function mapWall(x: number, z: number, w: number, d: number, h: number, color: number) {
    addBox(world, x, 0, z, w, h, d, 0, color, color, 12)
    obstacles.push(new Solid(x, z, w, d, h))
}
function mapRoof(x: number, z: number, w: number, d: number, clearance: number, thickness: number, color: number) {
    addBox(world, x, clearance, z, w, thickness, d, 0, color, color, 12)
    raisedSolids.push(new RaisedSolid(x, z, w, d, clearance, clearance + thickness))
}
// Open at both ends: walk into the entrance in the required posture.
function lowPassage(x: number, z: number, w: number, d: number, clearance: number, kind: number, required: number) {
    mapWall(x - w / 2 - 3, z, 6, d, clearance + 6, 13)
    mapWall(x + w / 2 + 3, z, 6, d, clearance + 6, 13)
    mapRoof(x, z, w, d, clearance, 6, 11)
    supplyCaches.push(new SupplyCache(x, z, kind, required))
}
// Independent sections: removing one does not rebuild static world chunks.
function breakableWall(x: number, z: number, w: number, d: number, h: number) {
    let o = new Solid(x, z, w, d, h)
    let b = new BreakableWall(o)
    obstacles.push(o)
    addBox(b.faces, x, 0, z, w, h, d, 0, 4, 14, 5)
    breakableWalls.push(b)
}
function hurtWall(b: BreakableWall, damage: number) {
    if (b.health <= 0) return
    b.health = Math.max(0, b.health - damage)
    if (b.health == 0) {
        let index = obstacles.indexOf(b.solid)
        if (index >= 0) obstacles.removeAt(index)
    }
}
function hitWallSegment(ax: number, ay: number, az: number, bx: number, by: number, bz: number, damage: number): boolean {
    let nearest = -1
    let best = 2
    for (let i = 0; i < breakableWalls.length; i++) {
        let b = breakableWalls[i]
        if (b.health <= 0) continue
        let o = b.solid
        let t = boxHitTime(ax, ay, az, bx, by, bz, o.x - o.w / 2, 0, o.z - o.d / 2, o.x + o.w / 2, o.h, o.z + o.d / 2)
        if (t >= 0 && t < best) { best = t; nearest = i }
    }
    if (nearest < 0) return false
    // Do not damage a wall through an earlier static obstacle.
    for (let o of obstacles) {
        if (o == breakableWalls[nearest].solid) continue
        let t = boxHitTime(ax, ay, az, bx, by, bz, o.x - o.w / 2, 0, o.z - o.d / 2, o.x + o.w / 2, o.h, o.z + o.d / 2)
        if (t >= 0 && t < best - 0.0001) return false
    }
    let rt = rampSegmentTime(ax, ay, az, bx, by, bz)
    if (rt >= 0 && rt < best) return false
    if (raisedOverlap(ax + (bx - ax) * best, ay + (by - ay) * best, az + (bz - az) * best, 0, 0.05)) return false
    hurtWall(breakableWalls[nearest], damage)
    return true
}
// ---------- DESIGNATED HELIPAD ----------
let helipadX = 100
let helipadZ = -440
let helipadSize = 150
let helipadFaces: Face[] = []

function helipadRect(x: number, z: number, w: number, d: number, y: number, color: number) {
    quad(helipadFaces,
        vertex(helipadX + x - w / 2, y, helipadZ + z - d / 2),
        vertex(helipadX + x + w / 2, y, helipadZ + z - d / 2),
        vertex(helipadX + x + w / 2, y, helipadZ + z + d / 2),
        vertex(helipadX + x - w / 2, y, helipadZ + z + d / 2), color)
}
function createHelipad() {
    let half = helipadSize / 2
    // Asphalt, perimeter, and a large white H, all flush with the ground.
    helipadRect(0, 0, helipadSize, helipadSize, 0.11, 15)
    helipadRect(0, 0, helipadSize - 8, helipadSize - 8, 0.12, 13)
    for (let side of [-1, 1]) {
        helipadRect(side * (half - 9), 0, 4, helipadSize - 14, 0.13, 5)
        helipadRect(0, side * (half - 9), helipadSize - 14, 4, 0.13, 5)
        helipadRect(side * 19, 0, 8, 54, 0.14, 1)
        for (let end of [-1, 1]) {
            helipadRect(side * (half - 17), end * (half - 17), 5, 5, 0.14, 7)
        }
    }
    helipadRect(0, 0, 46, 8, 0.14, 1)
}
function drawHelipad() {
    if (!sphereVisible(helipadX, 0, helipadZ, helipadSize)) return
    // Paint in layer order before rendering any 3D objects.
    for (let face of helipadFaces) queueFace(face)
    for (let face of renderQueue) fillPolygon(face.points, face.color)
    renderQueue = []
}

function createWorld() {
    // Buildings
    building(-90, 120, 55, 65, 60)
    building(105, 155, 70, 200, 55)
    building(-145, -85, 60, 400, 65)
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

    // Parachute crate beside the helipad, outside the landing surface.
    supplyCaches.push(new SupplyCache(195, -440, 3, 0))

    // Stunt ramps
    addRamp(-40, -220, 60, 100, 30, 0)
    addRamp(230, -20, 50, 60, 26, 2)
    addRamp(-260, 260, 70, 110, 34, 1)
    // Crouch-only maintenance passage and crawl-only drainage tunnel.
    lowPassage(-110, -270, 30, 78, 29, 0, 1)
    lowPassage(110, -260, 24, 76, 15, 1, 2)
    // Low service shelter with a separate supply cache.
    lowPassage(80, 310, 34, 65, 29, 2, 1)
    // Open-sided cover and a small maze of barricades.
    mapWall(-120, 330, 8, 62, 32, 13)
    mapWall(-75, 330, 8, 62, 32, 13)
    mapRoof(-97.5, 330, 37, 62, 34, 5, 11)
    mapWall(-175, 340, 8, 70, 20, 4)
    mapWall(-145, 375, 68, 8, 20, 4)
    mapWall(-210, 395, 8, 55, 20, 4)
    // Freestanding breachable barriers, with independent 30-unit panels.
    for (let i = 0; i < 4; i++) {
        breakableWall(300 + i * 30, 340, 30, 8, 30)
        breakableWall(-300, -40 + i * 30, 8, 30, 30)
    }
    for (let i = 0; i < 3; i++) breakableWall(-150 + i * 30, -350, 30, 8, 26)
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

function clipScreenEdge(points: Vec2[], edge: number): Vec2[] {
    let out: Vec2[] = []
    for (let i = 0; i < points.length; i++) {
        let a = points[i], b = points[(i + 1) % points.length]
        let da = edge == 0 ? a.x : edge == 1 ? 159 - a.x : edge == 2 ? a.y : 119 - a.y
        let db = edge == 0 ? b.x : edge == 1 ? 159 - b.x : edge == 2 ? b.y : 119 - b.y
        if (da >= 0) out.push(a)
        if ((da < 0 && db >= 0) || (da >= 0 && db < 0)) {
            let t = da / (da - db)
            out.push(new Vec2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t))
        }
    }
    return out
}
// Static geometry is grouped once; no per-frame rebuilding.
class WorldChunk {
    public faces: Face[] = []
    public minX = 100000
    public minY = 100000
    public minZ = 100000
    public maxX = -100000
    public maxY = -100000
    public maxZ = -100000
    public x = 0
    public y = 0
    public z = 0
    public radius = 0
    constructor(public ix: number, public iz: number) { }
}
let worldChunks: WorldChunk[] = []
let worldChunkSize = 100
function buildWorldChunks() {
    worldChunks = []
    for (let face of world) {
        let ix = Math.floor(face.vertices[0].x / worldChunkSize)
        let iz = Math.floor(face.vertices[0].z / worldChunkSize)
        let index = -1
        for (let i = 0; i < worldChunks.length; i++) {
            if (worldChunks[i].ix == ix && worldChunks[i].iz == iz) {
                index = i
                break
            }
        }
        if (index < 0) {
            worldChunks.push(new WorldChunk(ix, iz))
            index = worldChunks.length - 1
        }
        let chunk = worldChunks[index]
        chunk.faces.push(face)
        for (let v of face.vertices) {
            chunk.minX = Math.min(chunk.minX, v.x)
            chunk.minY = Math.min(chunk.minY, v.y)
            chunk.minZ = Math.min(chunk.minZ, v.z)
            chunk.maxX = Math.max(chunk.maxX, v.x)
            chunk.maxY = Math.max(chunk.maxY, v.y)
            chunk.maxZ = Math.max(chunk.maxZ, v.z)
        }
    }
    for (let chunk of worldChunks) {
        chunk.x = (chunk.minX + chunk.maxX) / 2
        chunk.y = (chunk.minY + chunk.maxY) / 2
        chunk.z = (chunk.minZ + chunk.maxZ) / 2
        let dx = chunk.maxX - chunk.x
        let dy = chunk.maxY - chunk.y
        let dz = chunk.maxZ - chunk.z
        chunk.radius = Math.sqrt(dx * dx + dy * dy + dz * dz)
    }
}
// Conservative frustum planes: keep objects touching the screen or near plane.
let frustumX = 0
let frustumY = 0
let frustumNormX = 0
let frustumNormY = 0
function updateRenderFrustum() {
    frustumX = 81 / focalLength
    frustumY = 61 / focalLength
    frustumNormX = Math.sqrt(1 + frustumX * frustumX)
    frustumNormY = Math.sqrt(1 + frustumY * frustumY)
}
function sphereVisible(x: number, y: number, z: number, r: number): boolean {
    let dx = x - cameraX, dy = y - cameraY, dz = z - cameraZ
    let rx = dx * cosYaw - dz * sinYaw
    let rz = dx * sinYaw + dz * cosYaw
    let ry = dy * cosPitch + rz * sinPitch
    let depth = rz * cosPitch - dy * sinPitch
    if (depth + r < nearPlane || depth - r >= activeRenderDistance) return false
    if (Math.abs(rx) - depth * frustumX > r * frustumNormX) return false
    if (Math.abs(ry) - depth * frustumY > r * frustumNormY) return false
    return true
}
function queueFace(face: Face) {
    let transformed: Vec3[] = []

    for (let v of face.vertices) {
        transformed.push(cameraSpace(v))
    }
    let tooFar = true
    let allBehind = true
    let needsNearClip = false
    for (let v of transformed) {
        if (v.z < activeRenderDistance) tooFar = false
        if (v.z >= nearPlane) allBehind = false
        else needsNearClip = true
    }
    if (tooFar || allBehind) return
    let clipped = transformed
    if (needsNearClip) clipped = clipFace(transformed)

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
    if (minX < 0) points = clipScreenEdge(points, 0)
    if (maxX > 159) points = clipScreenEdge(points, 1)
    if (minY < 0) points = clipScreenEdge(points, 2)
    if (maxY > 119) points = clipScreenEdge(points, 3)
    if (points.length < 3) return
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

// Rotate around the player's feet toward the peek direction.
function peekPlayerPoint(x: number, y: number, z: number): Vec3 {
    let angle = peekMaxAngle * Math.max(-1, Math.min(1, actualPeek / Math.max(0.01, peekDistance)))
    let c = Math.cos(angle)
    let s = Math.sin(angle)
    let rightX = Math.cos(cameraYaw)
    let rightZ = -Math.sin(cameraYaw)
    let dx = x - playerX
    let dz = z - playerZ
    let height = y - playerY
    let lateral = dx * rightX + dz * rightZ
    let rotated = lateral * c + height * s
    return vertex(x + (rotated - lateral) * rightX,
        playerY + height * c - lateral * s,
        z + (rotated - lateral) * rightZ)
}
function playerPart(
    list: Face[],
    x: number, y: number, z: number,
    w: number, h: number, d: number,
    front: number, side: number, top: number,
    sole: number = 999, hip: number = 10
) {
    let s = Math.sin(playerYaw)
    let c = Math.cos(playerYaw)
    let start = list.length
    addBox(list, playerX + x * c + z * s, playerY + y,
        playerZ - x * s + z * c, w, h, d, playerYaw, front, side, top)
    if (Math.abs(actualPeek) > 0.001) {
        let seen: Vec3[] = []
        for (let i = start; i < list.length; i++) {
            for (let v of list[i].vertices) {
                if (seen.indexOf(v) >= 0) continue
                seen.push(v)
                let p = peekPlayerPoint(v.x, v.y, v.z)
                // Stretch/compress the leg vertically, keeping its upper joint
                // attached to the leaning body and its sole planted.
                if (sole >= 0 && sole != 999 && grounded) {
                    let base = peekPlayerPoint(v.x, playerY + sole, v.z)
                    let weight = Math.max(0, Math.min(1, (hip - (v.y - playerY)) / Math.max(0.01, hip - sole)))
                    let floor = playerY
                    for (let r of ramps) {
                        let rh = rampHeightAt(r, base.x, base.z, 0)
                        if (rh >= 0 && Math.abs(rh - playerY) < 8) floor = rh
                    }
                    p.y += (floor + sole - base.y) * weight
                }
                v.x = p.x; v.y = p.y; v.z = p.z
            }
        }
    }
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
        playerPart(model, -3, 4, 2 + crouchStride * 0.5, 4, 5, 8, 8, 12, 8, liftLeft, 9)
        playerPart(model, -3, liftLeft, 2 + crouchStride, 4, 5, 5, 8, 12, 8, liftLeft, 9)
        playerPart(model, -3, liftLeft, 4 + crouchStride, 4, 2, 5, 15, 12, 11, liftLeft, 9)
        playerPart(model, 3, 4, 2 - crouchStride * 0.5, 4, 5, 8, 8, 12, 8, liftRight, 9)
        playerPart(model, 3, liftRight, 2 - crouchStride, 4, 5, 5, 8, 12, 8, liftRight, 9)
        playerPart(model, 3, liftRight, 4 - crouchStride, 4, 2, 5, 15, 12, 11, liftRight, 9)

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
        4, 10, 5, 8, 12, 8, 0, 10)

    playerPart(model,
        2.5, 0, -stride,
        4, 10, 5, 8, 12, 8, 0, 10)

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
    if (raisedOverlap(x, playerY, z, playerRadius, bodyHeight(posture))) return false
    // Check the ramp side against the player's radius, without inflating its support surface.
    for (let r of ramps) {
        let h = rampHeightAt(r, x, z, 0)
        if (h < 0 && rampHeightAt(r, x, z, playerRadius) > playerY + 2) return false
    }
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
    if (!inCar && vehicleBodyHit(vehicleKind, carX, vehicleAltitude, carZ, carYaw, x, playerY, z, playerRadius, bodyHeight(posture))) return false
    return true
}

// ---------- MOVEMENT ----------

function updatePlayer() {
    // A rider bailing out in midair inherits the vehicle velocity.
    if (grounded) { bailoutVX = 0; bailoutVZ = 0 }
    else if (Math.abs(bailoutVX) + Math.abs(bailoutVZ) > 0.01) {
        for (let step = 0; step < 4; step++) {
            let oldX = playerX, oldZ = playerZ
            movePlayerStep(playerX + bailoutVX / 4, playerZ)
            if (playerX == oldX) bailoutVX = 0
            movePlayerStep(playerX, playerZ + bailoutVZ / 4)
            if (playerZ == oldZ) bailoutVZ = 0
        }
        let drag = parachuteOpen ? parachuteAirDrag : abandonedAirDrag
        bailoutVX *= drag; bailoutVZ *= drag
    }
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

    if (parachuteOpen) speed = parachuteSteerSpeed
    let newX = playerX + dx * speed
    let newZ = playerZ + dz * speed

    // Separate-axis collision allows wall sliding
    movePlayerStep(newX, playerZ)
    movePlayerStep(playerX, newZ)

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
    if (inCar && vehicleKind == 3 && heliZoom && heliWeaponMode == 0) {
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
                cameraY = vehicleAltitude + 26
            } else if (vehicleKind == 3) {
                cameraX = carX + Math.sin(carYaw) * 15
                cameraZ = carZ + Math.cos(carYaw) * 15
                cameraY = vehicleAltitude + 27
            }
        } else {
            cameraX = playerX
            cameraZ = playerZ
            cameraY = playerY + Math.min(eyeHeight, bodyHeight(posture) - 2)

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

    if (!firstPerson) constrainOrbitCamera()
    updatePeekCamera()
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

// Infantry-only shoulder peek; body and vehicle controls remain unchanged.
function solidRayTime(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
    let best = 1
    for (let o of obstacles) {
        let t = boxHitTime(ax, ay, az, bx, by, bz, o.x - o.w / 2, 0, o.z - o.d / 2, o.x + o.w / 2, o.h, o.z + o.d / 2)
        if (t >= 0) best = Math.min(best, t)
    }
    for (let o of raisedSolids) {
        let t = boxHitTime(ax, ay, az, bx, by, bz, o.x - o.w / 2, o.bottom, o.z - o.d / 2, o.x + o.w / 2, o.top, o.z + o.d / 2)
        if (t >= 0) best = Math.min(best, t)
    }
    let rt = rampSegmentTime(ax, ay, az, bx, by, bz)
    if (rt >= 0) best = Math.min(best, rt)
    return best
}
function updatePeekCamera() {
    let desired = 0
    actualPeek = 0
    if (inCar) { peekOffset = 0; return }
    if (posture != 2) desired = ((browserEvents.E.isPressed() ? 1 : 0) - (browserEvents.Q.isPressed() ? 1 : 0)) * peekDistance
    peekOffset += (desired - peekOffset) * peekSmooth
    if (Math.abs(peekOffset) < 0.02) { peekOffset = 0; return }
    let dx = Math.cos(cameraYaw) * peekOffset
    let dz = -Math.sin(cameraYaw) * peekOffset
    let y = playerY + Math.min(eyeHeight, bodyHeight(posture) - 1)
    let hit = solidRayTime(playerX, y, playerZ, playerX + dx, y, playerZ + dz)
    hit = Math.min(hit, solidRayTime(cameraX, cameraY, cameraZ, cameraX + dx, cameraY, cameraZ + dz))
    if (hit < 1) hit = Math.max(0, hit - 0.1)
    actualPeek = peekOffset * hit
    cameraX += dx * hit
    cameraZ += dz * hit
}
// Pull the third-person camera in before it enters solid geometry.
function constrainOrbitCamera() {
    let ax = playerX, ay = playerY + (inCar ? 20 : Math.max(5, eyeHeight - 3)), az = playerZ
    if (!inCar) ay = Math.min(ay, playerY + bodyHeight(posture) - 1)
    let dx = cameraX - ax, dy = cameraY - ay, dz = cameraZ - az
    let dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
    if (dist < 0.01) return
    let hit = 1
    let t = rampSegmentTime(ax, ay, az, cameraX, cameraY, cameraZ)
    if (t >= 0) hit = Math.min(hit, t)
    for (let o of obstacles) {
        t = boxHitTime(ax, ay, az, cameraX, cameraY, cameraZ, o.x - o.w / 2, 0, o.z - o.d / 2, o.x + o.w / 2, o.h, o.z + o.d / 2)
        if (t >= 0) hit = Math.min(hit, t)
    }
    if (hit < 1) {
        hit = Math.max(0, hit - 3 / dist)
        cameraX = ax + dx * hit; cameraY = ay + dy * hit; cameraZ = az + dz * hit
    }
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

    for (let c of supplyCaches) {
        canvas.fillRect(Math.round(startX + size / 2 + c.x * scale), Math.round(startY + size / 2 - c.z * scale), 2, 2, c.kind == 3 ? 9 : 5)
    }
    // Cyan landing-zone marker; independent of helicopter position.
    let hx = Math.round(startX + size / 2 + helipadX * scale)
    let hz = Math.round(startY + size / 2 - helipadZ * scale)
    canvas.drawRect(hx - 1, hz - 1, 3, 3, 9)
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
    activeRenderDistance = renderDistance
    for (let e of explosives) {
        if (e.guidedGame) {
            activeRenderDistance = Math.max(renderDistance, agmSceneryRenderDistance)
            break
        }
    }
    updateRenderFrustum()
    drawGround()

    renderQueue = []
    drawRoads()
    drawHelipad()
    if (showCarHitbox) {
        drawCarHitbox()
    }
    renderQueue = []

    for (let chunk of worldChunks) {
        if (!sphereVisible(chunk.x, chunk.y, chunk.z, chunk.radius)) continue
        for (let face of chunk.faces) queueFace(face)
    }

    for (let b of breakableWalls) {
        if (b.health <= 0) continue
        let o = b.solid
        if (!sphereVisible(o.x, o.h / 2, o.z, 24)) continue
        for (let face of b.faces) queueFace(face)
    }
    for (let v of parkedVehicles) drawVehicleKind(v.kind, v.x, v.altitude, v.z, v.yaw, v.health)
    drawNPCs()
    drawExplosiveModels()
    drawLootAndBodies()
    if (parachuteOpen && !inCar) drawParachute()

    // Hide car geometry when viewing
    // from inside the driver's seat
    if (!(inCar && firstPerson)) {
        drawCar()
    }

    // Hide player while driving
    if (!firstPerson && !inCar) {
        // Avoid seeing the inside of the player model when the camera is pulled close.
        let dx = cameraX - playerX, dz = cameraZ - playerZ
        if (dx * dx + dz * dz > 100 || cameraY > playerY + bodyHeight(posture) + 3) drawPlayer()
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
    drawAGMVisuals()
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
        vehicleAltitude + y,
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
        tiltCurrentGroundModel(model)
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

    tiltCurrentGroundModel(model)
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
    vehicleGrounded = vehicleAltitude <= wreckFloor(carX, carZ, vehicleAltitude) + 0.01
    vehicleVerticalVelocity = wreckFallSpeed
    wreckFallSpeed = 0
    bailoutVX = 0; bailoutVZ = 0
    carSpeed = carVX * Math.sin(carYaw) + carVZ * Math.cos(carYaw)

    playerX = carX
    playerZ = carZ
    playerY = vehicleAltitude
    fallPeakY = playerY

    velocityY = 0
    grounded = true
    walking = false
    cameraFollowY = playerY

    targetYaw = carYaw
    let tilt = groundTiltAt(carX, carZ, vehicleAltitude, carYaw)
    groundVehiclePitch = tilt.x; groundVehicleRoll = tilt.y
    if (vehicleKind == 3) {
        heliHeading = carYaw
        heliPitch = 0
        targetPitch = 0
        heliRoll = 0
        heliLiftInput = 0
        heliVerticalVelocity = vehicleVerticalVelocity
        heliWasFreeLooking = false
        heliHoverEnabled = false
        heliHoverLastH = browserEvents.H.isPressed()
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
    // Choose a clear side and preserve the vehicle momentum.
    for (let side = -1; side <= 1; side += 2) {
        let exitX = carX + c * offset * side
        let exitZ = carZ - s * offset * side
        if (rampSurface(exitX, exitZ) <= exitY + 0.05 && canMove(exitX, exitZ)) {
            inCar = false
            if (!wreckFalling) wreckFallSpeed = vehicleKind == 3 ? heliVerticalVelocity : (vehicleGrounded ? 0 : vehicleVerticalVelocity)
            drifting = false
            playerX = exitX
            playerZ = exitZ
            playerY = exitY
            fallPeakY = exitY
            grounded = exitY <= getGroundHeight(exitX, exitZ, exitY) + 0.01
            velocityY = grounded ? 0 : wreckFallSpeed
            bailoutVX = grounded ? 0 : carVX
            bailoutVZ = grounded ? 0 : carVZ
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
// Same separating-axis test used by the regular vehicle collision.
function vehicleFootprintOverlapsSolid(o: Solid, x: number, z: number): boolean {
    if (vehicleKind == 3 && heliDetailed(x, z)) {
        let c = Math.cos(carYaw), sn = Math.sin(carYaw), k = heliModelScale
        for (let p of heliBodyParts) {
            let dx = o.x - x - (p[0] * c + p[2] * sn) * k
            let dz = o.z - z - (-p[0] * sn + p[2] * c) * k
            let hw = p[3] * k / 2, hl = p[5] * k / 2, ow = o.w / 2, od = o.d / 2
            let ac = Math.abs(c), as = Math.abs(sn)
            if (Math.abs(dx) >= ow + hw * ac + hl * as || Math.abs(dz) >= od + hw * as + hl * ac) continue
            if (Math.abs(dx * c - dz * sn) >= hw + ow * ac + od * as || Math.abs(dx * sn + dz * c) >= hl + ow * as + od * ac) continue
            return true
        }
        return false
    }
    let c = Math.cos(carYaw), s = Math.sin(carYaw)
    let ac = Math.abs(c), as = Math.abs(s)
    let dx = o.x - x, dz = o.z - z, ow = o.w / 2, od = o.d / 2
    if (Math.abs(dx) >= ow + carHalfWidth * ac + carHalfLength * as) return false
    if (Math.abs(dz) >= od + carHalfWidth * as + carHalfLength * ac) return false
    if (Math.abs(dx * c - dz * s) >= carHalfWidth + ow * ac + od * as) return false
    if (Math.abs(dx * s + dz * c) >= carHalfLength + ow * as + od * ac) return false
    return true
}
function vehicleOverlapsSolid(o: Solid, x: number, z: number): boolean {
    return vehicleAltitude < o.h - 0.01 && vehicleFootprintOverlapsSolid(o, x, z)
}
function ramBreakableWalls(x: number, z: number) {
    let speed = Math.sqrt(carVX * carVX + carVZ * carVZ)
    if (speed < wallRamMinSpeed) return
    let scale = [1, 0.45, 5, 1, 1.6][vehicleKind]
    for (let b of breakableWalls) {
        if (b.health > 0 && vehicleOverlapsSolid(b.solid, x, z)) {
            hurtWall(b, Math.round(speed * speed * scale))
        }
    }
}
function heliBuildingImpact(x: number, z: number, speed: number): boolean {
    if (speed < heliCrashSpeed) return false
    for (let o of buildingSolids) {
        // A crash must be a new side contact, not an existing overlap
        // or a helicopter resting on the roof.
        if (vehicleOverlapsSolid(o, x, z) && !vehicleOverlapsSolid(o, carX, carZ)) {
            damageCar(carHealth)
            return true
        }
    }
    return false
}
// Intersect the rotated vehicle footprint with the ramp rectangle.
// The highest point of the clipped polygon is the highest solid under it.
function rampFootprintHeight(r: Ramp, x: number, z: number, yaw: number, hw: number, hl: number): number {
    let c = Math.cos(yaw), sn = Math.sin(yaw)
    let ex = hw * Math.abs(c) + hl * Math.abs(sn)
    let ez = hw * Math.abs(sn) + hl * Math.abs(c)
    if (Math.abs(x - r.x) >= r.w / 2 + ex || Math.abs(z - r.z) >= r.d / 2 + ez) return -1
    let points: Vec2[] = []
    for (let i = 0; i < 4; i++) {
        let a = i == 0 || i == 3 ? -hw : hw
        let b = i < 2 ? -hl : hl
        points.push(new Vec2(x + a * c + b * sn, z - a * sn + b * c))
    }
    for (let edge = 0; edge < 4; edge++) {
        let out: Vec2[] = []
        for (let i = 0; i < points.length; i++) {
            let a = points[i], b = points[(i + 1) % points.length]
            let da = edge == 0 ? a.x - r.x + r.w / 2 : edge == 1 ? r.x + r.w / 2 - a.x : edge == 2 ? a.y - r.z + r.d / 2 : r.z + r.d / 2 - a.y
            let db = edge == 0 ? b.x - r.x + r.w / 2 : edge == 1 ? r.x + r.w / 2 - b.x : edge == 2 ? b.y - r.z + r.d / 2 : r.z + r.d / 2 - b.y
            if (da >= 0) out.push(a)
            if ((da < 0 && db >= 0) || (da >= 0 && db < 0)) {
                let t = da / (da - db)
                out.push(new Vec2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t))
            }
        }
        points = out
        if (points.length == 0) return -1
    }
    let h = -1
    for (let pt of points) h = Math.max(h, rampHeightAt(r, pt.x, pt.y, 0.001))
    return h
}
function rampApproachHeight(r: Ramp, x: number, z: number): number {
    if (r.dir == 0) return (z - r.z + r.d / 2) * r.h / r.d
    if (r.dir == 1) return (r.z + r.d / 2 - z) * r.h / r.d
    if (r.dir == 2) return (x - r.x + r.w / 2) * r.h / r.w
    return (r.x + r.w / 2 - x) * r.h / r.w
}
function vehicleRampClear(x: number, z: number, nx: number, nz: number, y: number, yaw: number, hw: number, hl: number, onGround: boolean): boolean {
    for (let r of ramps) {
        let high = rampFootprintHeight(r, nx, nz, yaw, hw, hl)
        if (high <= y + 0.05) continue
        if (!onGround) return false
        let oldH = rampHeightAt(r, x, z, 0)
        let newH = rampHeightAt(r, nx, nz, 0)
        let lateral = r.dir < 2 ? Math.abs(nx - r.x) : Math.abs(nz - r.z)
        let half = r.dir < 2 ? r.w / 2 : r.d / 2
        // A grounded vehicle can straddle the slope when entering from its low end,
        // or while its centre is already supported by this same ramp.
        let lowEntry = rampApproachHeight(r, x, z) <= 0.05 && lateral <= half
        let supported = oldH >= 0 && Math.abs(oldH - y) < 0.15
        if (supported && (newH >= 0 || rampApproachHeight(r, nx, nz) >= r.h - 0.05 || rampApproachHeight(r, nx, nz) <= 0.05)) continue
        if (lowEntry && rampRiseAllowed(x, z, nx, nz, y, true)) continue
        return false
    }
    return true
}
function heliRampFloor(x: number, z: number, y: number, yaw: number, hw: number, hl: number): number {
    let floor = 0
    for (let r of ramps) {
        let h = rampFootprintHeight(r, x, z, yaw, hw, hl)
        if (h >= 0 && h <= y + 0.05) floor = Math.max(floor, h)
    }
    return floor
}

function canCarMove(x: number, z: number): boolean {
    let ex = carHalfWidth * Math.abs(Math.cos(carYaw)) + carHalfLength * Math.abs(Math.sin(carYaw))
    let ez = carHalfWidth * Math.abs(Math.sin(carYaw)) + carHalfLength * Math.abs(Math.cos(carYaw))
    for (let b of raisedSolids) {
        if (Math.abs(x - b.x) < b.w / 2 + ex && Math.abs(z - b.z) < b.d / 2 + ez && vehicleAltitude < b.top - 0.01 && vehicleAltitude + vehicleHeights[vehicleKind] > b.bottom) return false
    }
    if (!vehicleRampClear(carX, carZ, x, z, vehicleAltitude, carYaw, carHalfWidth, carHalfLength, vehicleKind != 3 && vehicleGrounded)) return false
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

    for (let b of explosiveBarrels) {
        if (b.alive && vehicleAltitude < b.y + barrelHeight(b) && vehicleAltitude + vehicleHeights[vehicleKind] > b.y && barrelOverlapsVehicle(b, x, z, carYaw, hw, hl)) return false
    }

    // Map boundaries
    if (Math.abs(x) + extentX > mapSize / 2 ||
        Math.abs(z) + extentZ > mapSize / 2) {
        return false
    }

    for (let obj of obstacles) {
        if (vehicleAltitude >= obj.h - 0.01) continue
        if (vehicleKind == 3 && heliDetailed(x, z)) {
            if (vehicleFootprintOverlapsSolid(obj, x, z)) return false
            continue
        }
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
    let yawInput = (controller.right.isPressed() ? 1 : 0) - (controller.left.isPressed() ? 1 : 0)
    if (!freeView) {
        if (heliWasFreeLooking) {
            targetYaw = carYaw
        }
        targetYaw += yawInput * heliYawRate
        heliHeading = targetYaw
    } else {
        heliHeading += yawInput * heliYawRate
    }
    heliWasFreeLooking = freeView
    let oldYaw = carYaw
    carYaw += shortestAngle(heliHeading - carYaw) * 0.12
    if (!canCarMove(carX, carZ)) carYaw = oldYaw

    // Direct arcade flight controls; mouse pitch is camera-only.
    let forward = (controller.up.isPressed() ? 1 : 0) - (controller.down.isPressed() ? 1 : 0)
    let strafe = (browserEvents.E.isPressed() ? 1 : 0) - (browserEvents.Q.isPressed() ? 1 : 0)
    let liftInput = (browserEvents.Space.isPressed() ? 1 : 0) - (browserEvents.C.isPressed() ? 1 : 0)
    let hoverKey = browserEvents.H.isPressed()
    if (hoverKey && !heliHoverLastH) {
        heliHoverEnabled = !heliHoverEnabled
        heliHoverAltitude = vehicleAltitude
    }
    heliHoverLastH = hoverKey
    if (liftInput != 0 || forward != 0 || strafe != 0) heliHoverEnabled = false
    if (browserEvents.Shift.isPressed()) {
        if (!heliHoverEnabled) heliHoverAltitude = vehicleAltitude
        heliHoverEnabled = true
    }
    if (heliHoverEnabled) {
        forward = 0
        strafe = 0
        liftInput = 0
    }
    heliLiftInput = liftInput
    // Model tilt is visual only, independent of lift and thrust.
    heliPitch += (forward * heliMaxTilt - heliPitch) * heliStabilization
    heliRoll += (strafe * heliMaxTilt - heliRoll) * heliStabilization
    let desiredVertical = liftInput * heliClimbSpeed
    if (heliHoverEnabled) {
        desiredVertical = Math.max(-1.5, Math.min(1.5, (heliHoverAltitude - vehicleAltitude) * heliHoverHeightGain))
    }
    if (liftInput == 0 && !heliHoverEnabled) heliVerticalVelocity = 0
    else heliVerticalVelocity += (desiredVertical - heliVerticalVelocity) * 0.12
    let floor = 0
    floor = Math.max(floor, heliRampFloor(carX, carZ, vehicleAltitude, carYaw, carHalfWidth, carHalfLength))
    let extentX = carHalfWidth * Math.abs(Math.cos(carYaw)) + carHalfLength * Math.abs(Math.sin(carYaw))
    let extentZ = carHalfWidth * Math.abs(Math.sin(carYaw)) + carHalfLength * Math.abs(Math.cos(carYaw))
    // Use the same footprint and roof height as canCarMove. No extra
    // three-unit gap: touching a roof is a landing, not a side impact.
    for (let obj of obstacles) {
        if (vehicleAltitude >= obj.h - 0.01 && vehicleFootprintOverlapsSolid(obj, carX, carZ)) floor = Math.max(floor, obj.h)
    }
    for (let obj of raisedSolids) {
        if (vehicleAltitude >= obj.top - 0.01 && Math.abs(carX - obj.x) < obj.w / 2 + extentX && Math.abs(carZ - obj.z) < obj.d / 2 + extentZ) floor = Math.max(floor, obj.top)
    }
    for (let b of explosiveBarrels) {
        if (b.alive && vehicleAltitude >= b.y + barrelHeight(b) && barrelOverlapsVehicle(b, carX, carZ, carYaw, carHalfWidth, carHalfLength)) floor = Math.max(floor, b.y + barrelHeight(b))
    }
    for (let v of parkedVehicles) {
        let top = v.altitude + vehicleHeights[v.kind]
        if (vehicleAltitude >= top && vehiclePointOverlap(v.kind, v.x, v.z, v.yaw, carX, carZ, carHalfLength)) floor = Math.max(floor, top)
    }
    if (heliHoverEnabled) heliHoverAltitude = Math.max(floor, heliHoverAltitude)
    let nextAltitude = Math.max(floor, Math.min(500, vehicleAltitude + heliVerticalVelocity))
    if (nextAltitude == floor || nextAltitude == 500) heliVerticalVelocity = 0
    let oldAltitude = vehicleAltitude
    vehicleAltitude = nextAltitude
    if (!canCarMove(carX, carZ)) { vehicleAltitude = oldAltitude; heliVerticalVelocity = 0 }

    // Keyboard direction sets target velocity, independent of camera and model tilt.
    let length = Math.max(1, Math.sqrt(forward * forward + strafe * strafe))
    let forwardThrust = forward / length * carMaxSpeed
    let sideThrust = strafe / length * carMaxSpeed
    if (heliHoverEnabled) {
        carVX *= 1 - heliHoverBrake
        carVZ *= 1 - heliHoverBrake
        if (Math.abs(carVX) < 0.03) carVX = 0
        if (Math.abs(carVZ) < 0.03) carVZ = 0
    } else {
        carVX += (Math.sin(carYaw) * forwardThrust + Math.cos(carYaw) * sideThrust - carVX) * heliAcceleration
        carVZ += (Math.cos(carYaw) * forwardThrust - Math.sin(carYaw) * sideThrust - carVZ) * heliAcceleration
    }
    let horizontalSpeed = Math.sqrt(carVX * carVX + carVZ * carVZ)
    if (horizontalSpeed > carMaxSpeed) {
        carVX *= carMaxSpeed / horizontalSpeed
        carVZ *= carMaxSpeed / horizontalSpeed
    }
    if (vehicleAltitude > floor + 0.1) {
        // Only a blocked horizontal step can trigger a side-impact crash.
        // Use the blocked axis speed rather than total flight speed.
        // Substeps reduce tunnelling at maximum speed.
        for (let step = 0; step < 4; step++) {
            let nx = carX + carVX / 4
            if (canCarMove(nx, carZ)) carX = nx
            else {
                if (heliBuildingImpact(nx, carZ, Math.abs(carVX))) return
                carVX = 0
            }
            let nz = carZ + carVZ / 4
            if (canCarMove(carX, nz)) carZ = nz
            else {
                if (heliBuildingImpact(carX, nz, Math.abs(carVZ))) return
                carVZ = 0
            }
        }
    } else {
        // Touchdown: stop horizontal motion and settle without a crash.
        carVX = 0; carVZ = 0
        heliVerticalVelocity = 0
        vehicleGrounded = true
        heliPitch = 0; heliRoll = 0
    }
    if (vehicleAltitude > floor + 0.1) vehicleGrounded = false
    carSpeed = Math.sqrt(carVX * carVX + carVZ * carVZ)
    playerX = carX; playerZ = carZ; playerY = vehicleAltitude
    cameraFollowY = vehicleAltitude; playerYaw = carYaw
}

function groundTiltAt(x: number, z: number, y: number, yaw: number): Vec2 {
    for (let r of ramps) {
        let h = rampHeightAt(r, x, z, 0)
        if (h < 0 || Math.abs(h - y) > 1) continue
        let gx = r.dir == 2 ? r.h / r.w : r.dir == 3 ? -r.h / r.w : 0
        let gz = r.dir == 0 ? r.h / r.d : r.dir == 1 ? -r.h / r.d : 0
        let forward = gx * Math.sin(yaw) + gz * Math.cos(yaw)
        let side = gx * Math.cos(yaw) - gz * Math.sin(yaw)
        return new Vec2(Math.atan2(forward, 1), Math.atan2(side, Math.sqrt(1 + forward * forward)))
    }
    return new Vec2(0, 0)
}
function tiltGroundModel(model: Face[], x: number, y: number, z: number, yaw: number, pitch: number, roll: number) {
    if (Math.abs(pitch) + Math.abs(roll) < 0.0001) return
    let cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll)
    let seen: Vec3[] = []
    for (let face of model) for (let v of face.vertices) {
        if (seen.indexOf(v) >= 0) continue
        seen.push(v)
        let dx = v.x - x, dz = v.z - z, ly = v.y - y
        let lx = dx * cy - dz * sy, lz = dx * sy + dz * cy
        let rx = lx * cr - ly * sr, ry = lx * sr + ly * cr
        let py = ry * cp + lz * sp, pz = lz * cp - ry * sp
        v.x = x + rx * cy + pz * sy
        v.y = y + py
        v.z = z - rx * sy + pz * cy
    }
}
function tiltCurrentGroundModel(model: Face[]) {
    tiltGroundModel(model, carX, vehicleAltitude, carZ, carYaw, groundVehiclePitch, groundVehicleRoll)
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
    let wasGrounded = vehicleGrounded
    let previousAltitude = vehicleAltitude

    if (throttle && vehicleGrounded) {
        carSpeed += carAcceleration
    }

    if (brake && vehicleGrounded) {
        if (carSpeed > 0) {
            carSpeed = Math.max(0, carSpeed - carBrake)
        } else {
            carSpeed -= carAcceleration
        }
    }

    if (!throttle && !brake && vehicleGrounded) {
        carSpeed *= carFriction
    }

    carSpeed = Math.max(
        -carReverseSpeed,
        Math.min(carMaxSpeed, carSpeed)
    )

    let steering = 0
    if (controller.left.isPressed()) {
        steering -= 1
    }
    if (controller.right.isPressed()) {
        steering += 1
    }

    drifting = handbrake && carSpeed > 2 && vehicleKind == 0 && vehicleGrounded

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

    carYaw += (vehicleGrounded ? steering : 0) *
        carTurnSpeed *
        turnMultiplier *
        turnAmount *
        direction

    if (!canCarMove(carX, carZ)) {
        carYaw = oldYaw
    }

    targetYaw += carYaw - oldYaw

    let desiredVX = Math.sin(carYaw) * carSpeed
    let desiredVZ = Math.cos(carYaw) * carSpeed

    if (vehicleGrounded) {
        carVX += (desiredVX - carVX) * grip
        carVZ += (desiredVZ - carVZ) * grip
    }

    if (handbrake && steering == 0 && vehicleGrounded) {
        carSpeed *= 0.92
        carVX *= 0.95
        carVZ *= 0.95
    }

    if (Math.abs(carSpeed) < 0.03) {
        carSpeed = 0
    }

    if (Math.abs(carVX) < 0.01) {
        carVX = 0
    }

    if (Math.abs(carVZ) < 0.01) {
        carVZ = 0
    }

    // Small horizontal steps prevent skipping through the ramp's high edge.
    let steps = Math.max(1, Math.ceil(Math.max(Math.abs(carVX), Math.abs(carVZ)) / 2))
    let launchVelocity = vehicleVerticalVelocity
    let movedOnSlope = false
    for (let step = 0; step < steps; step++) {
        let nx = carX + carVX / steps
        let nz = carZ + carVZ / steps
        let previousRamp = rampSurface(carX, carZ)
        ramBreakableWalls(nx, nz)
        pushVehicleBarrels(carX, carZ, nx, nz, vehicleAltitude, carYaw, carHalfWidth, carHalfLength, Math.abs(carSpeed), vehicleKind)
        if (canCarMove(nx, nz)) {
            carX = nx; carZ = nz
        } else {
            if (canCarMove(nx, carZ)) carX = nx
            else carVX = 0
            if (canCarMove(carX, nz)) carZ = nz
            else carVZ = 0
            carSpeed *= 0.9
        }
        if (vehicleGrounded) {
            let rh = rampSurface(carX, carZ)
            let support = getVehicleGroundHeight(carX, carZ, vehicleAltitude + 0.05)
            if (rh >= 0 && (rh >= vehicleAltitude || (previousRamp >= 0 && Math.abs(vehicleAltitude - previousRamp) < 0.1))) {
                support = Math.max(support, rh)
            }
            if (support < vehicleAltitude - 0.05 && rh < 0) {
                vehicleGrounded = false
                vehicleVerticalVelocity = Math.max(0, launchVelocity)
            } else {
                let rise = support - vehicleAltitude
                if (Math.abs(rise) > 0.001) {
                    launchVelocity = rise * steps
                    movedOnSlope = true
                }
                vehicleAltitude = support
            }
        }
    }
    if (vehicleGrounded) {
        vehicleVerticalVelocity = movedOnSlope ? Math.max(0, launchVelocity) : 0
        vehicleFallPeak = vehicleAltitude
    } else {
        let previousY = vehicleAltitude
        vehicleAltitude += vehicleVerticalVelocity
        vehicleFallPeak = Math.max(vehicleFallPeak, vehicleAltitude)
        vehicleVerticalVelocity -= vehicleGravity
        let ground = getVehicleGroundHeight(carX, carZ, previousY + 0.05)
        if (vehicleVerticalVelocity <= 0 && vehicleAltitude <= ground) {
            let impact = Math.max(0, -vehicleVerticalVelocity)
            vehicleAltitude = ground
            vehicleGrounded = true
            vehicleVerticalVelocity = 0
            if (impact > 3.5) {
                carSpeed *= 0.8; carVX *= 0.8; carVZ *= 0.8
            }
            if (impact > 6) {
                damageCar(Math.round((impact - 5) * 8))
                explosionShake = Math.max(explosionShake, Math.min(0.12, impact / 80))
                if (!inCar) return
            }
        }
    }

    if (vehicleAltitude < 0) vehicleAltitude = 0
    if (vehicleGrounded) {
        let tilt = groundTiltAt(carX, carZ, vehicleAltitude, carYaw)
        groundVehiclePitch = tilt.x
        groundVehicleRoll = tilt.y
    } else {
        // Keep the takeoff attitude, then slowly level in the air.
        groundVehiclePitch *= 1 - vehicleTiltReturn
        groundVehicleRoll *= 1 - vehicleTiltReturn
    }
    if (!wasGrounded && vehicleGrounded && previousAltitude - vehicleAltitude > 10) {
        carSpeed *= 0.85
    }

    playerX = carX
    playerZ = carZ
    playerY = vehicleAltitude
    cameraFollowY += (vehicleAltitude - cameraFollowY) * 0.25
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
        if (!sphereVisible(npc.x, 16, npc.z, 25)) continue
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
    if (raisedOverlap(x, 0, z, radius, 31)) return false
    // NPCs have no vertical movement: route around the entire ramp footprint.
    for (let r of ramps) {
        if (rampHeightAt(r, x, z, radius) >= 0) return false
    }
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
    pushCharacterBarrels(npc.x, npc.z, newX, 0, npc.z, 6)

    if (Math.abs(newX - npc.x) > 0.001 && canNPCMove(newX, npc.z)) {
        npc.x = newX
        npc.moving = true
    }

    pushCharacterBarrels(npc.x, npc.z, npc.x, 0, newZ, 6)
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

    // Match the rendered camera basis, including camera shake.
    let aimX = sinYaw * cosPitch
    let aimY = -sinPitch
    let aimZ = cosYaw * cosPitch
    let targetX = cameraX + aimX * 500
    let targetY = cameraY + aimY * 500
    let targetZ = cameraZ + aimZ * 500
    // Aim at the first solid surface under the crosshair, not through it.
    let aimHit = solidRayTime(cameraX, cameraY, cameraZ, targetX, targetY, targetZ)
    if (aimHit < 1 && aimHit > 0.03) {
        targetX = cameraX + aimX * 500 * aimHit
        targetY = cameraY + aimY * 500 * aimHit
        targetZ = cameraZ + aimZ * 500 * aimHit
    }
    let gunY = posture == 2 ? 3.5 : posture == 1 ? 13.5 : 19.5
    let gunX = posture == 2 ? 6 : 7
    let gunZ = (posture == 2 ? 16 : posture == 1 ? 9 : 8) + weaponLengths[weaponIndex] / 2
    if (posture == 1 && walking) gunY += Math.abs(Math.sin(walkCycle)) * 0.6
    if (weaponIndex == 4) { gunX = 7; gunY = posture == 2 ? 6 : posture == 1 ? 15.5 : 22.5; gunZ = (posture == 2 ? 13 : 5) + 15 }
    let muzzle = peekPlayerPoint(playerX + Math.cos(playerYaw) * gunX + Math.sin(playerYaw) * gunZ,
        playerY + gunY, playerZ - Math.sin(playerYaw) * gunX + Math.cos(playerYaw) * gunZ)
    let startX = muzzle.x
    let startY = muzzle.y
    let startZ = muzzle.z
    if (firstPerson) {
        // Unproject the same pixel used by the first-person muzzle flash.
        let depth = 12
        let px = 112 + muzzleOffsetX[weaponIndex] + (walking ? Math.round(Math.sin(walkCycle) * 2) : 0)
        let py = 80 + muzzleOffsetY[weaponIndex] + Math.round((walking ? Math.abs(Math.cos(walkCycle)) * 2 : 0) + 5)
        let right = scoped ? 0 : (px - 80) * depth / focalLength
        let up = scoped ? 0 : (60 - py) * depth / focalLength
        startX = cameraX + aimX * depth + cosYaw * right + sinYaw * sinPitch * up
        startY = cameraY + aimY * depth + cosPitch * up
        startZ = cameraZ + aimZ * depth - sinYaw * right + cosYaw * sinPitch * up
    }
    // Never allow the visible muzzle to spawn a projectile beyond intervening cover.
    let bodyY = playerY + Math.min(eyeHeight, bodyHeight(posture) - 2)
    let muzzleHit = solidRayTime(playerX, bodyY, playerZ, startX, startY, startZ)
    if (muzzleHit < 1) {
        let t = Math.max(0, muzzleHit - 0.02)
        startX = playerX + (startX - playerX) * t
        startY = bodyY + (startY - bodyY) * t
        startZ = playerZ + (startZ - playerZ) * t
    }
    let dx = targetX - startX
    let dy = targetY - startY
    let dz = targetZ - startZ
    if (dx * aimX + dy * aimY + dz * aimZ < 1) { dx = aimX * 500; dy = aimY * 500; dz = aimZ * 500 }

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

    if (raisedOverlap(x, y, z, 0, 0.05)) return true
    let rampH = rampSurface(x, z)
    if (rampH >= 0 && y <= rampH) return true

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
    if (pointInCar(x, y, z)) return true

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
        b.trailX = b.x; b.trailY = b.y; b.trailZ = b.z

        let hit = false
        let steps = 12

        for (
            let step = 0;
            step < steps;
            step++
        ) {
            let nx = b.x + b.vx / steps, ny = b.y + b.vy / steps, nz = b.z + b.vz / steps
            if (rampSegmentTime(b.x, b.y, b.z, nx, ny, nz) >= 0) {
                hit = true
                break
            }
            if (hitWallSegment(b.x, b.y, b.z, nx, ny, nz, b.damage)) {
                hit = true
                break
            }
            b.x = nx; b.y = ny; b.z = nz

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
        let body = new FallenNPC(playerX, playerZ, playerYaw, false, game.runtime() + 30000)
        body.y = playerY
        body.vy = velocityY
        bodies.push(body)
        if (bodies.length > 24) bodies.removeAt(0)
        if (inCar) wreckFallSpeed = vehicleKind == 3 ? heliVerticalVelocity : vehicleVerticalVelocity
        bailoutVX = 0; bailoutVZ = 0
        playerHealth = 100
        hasParachute = false
        parachuteOpen = false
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
        canvas.drawTransparentImage(scopeImages[weaponIndex], 0, 0)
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

    canvas.drawTransparentImage(gunImages[weaponIndex], x, y)

    let fx = x + muzzleOffsetX[weaponIndex]
    let fy = y + muzzleOffsetY[weaponIndex]

    if (muzzleFlash > 0) {
        canvas.fillCircle(fx, fy, 7, 4)
        canvas.fillCircle(fx, fy, 4, 5)
        canvas.fillCircle(fx, fy, 2, 1)
    }
}
function drawBullets() {
    for (let b of bullets) {
        let color = 5

        // Longer bullet trail
        line3D(
            vertex(
                b.trailX, b.trailY, b.trailZ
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

        let limit = Math.min(renderDistance, npcIndicatorRenderDistance)
        let dx = npc.x - cameraX
        let dy = 35 - cameraY
        let dz = npc.z - cameraZ
        if (dx * dx + dy * dy + dz * dz > limit * limit) continue
        if (p.z <= nearPlane || p.z >= renderDistance) continue

        let screen = project(p)

        let x = Math.round(screen.x)
        let y = Math.round(screen.y)

        if (
            x < 0 || x > 159 ||
            y < 0 || y > 119
        ) {
            continue
        }

        // Only ray-test cover after distance and screen culling.
        if (!npcVisible(npc)) continue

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
let weaponNames = ["PISTOL", "SMG", "RIFLE", "SNIPER", "JAVELIN"]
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
    for (let r of ramps) {
        let rh = rampHeightAt(r, x, z, 0)
        if (rh >= 0 && rh <= maxHeight + 0.01) {
            height = Math.max(height, rh)
        }
    }
    for (let b of explosiveBarrels) {
        let top = b.y + barrelHeight(b)
        if (b.alive && top <= maxHeight + 0.01 && Math.abs(x - b.x) < barrelRadius(b) && Math.abs(z - b.z) < barrelRadius(b)) height = Math.max(height, top)
    }
    for (let b of raisedSolids) {
        if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2 && b.top <= maxHeight + 0.01) height = Math.max(height, b.top)
    }
    return height
}

function getVehicleGroundHeight(x: number, z: number, maxHeight: number): number {
    let margin = Math.max(carHalfWidth, carHalfLength) * 0.35
    let height = 0
    for (let obj of obstacles) {
        if (Math.abs(x - obj.x) < obj.w / 2 + margin &&
            Math.abs(z - obj.z) < obj.d / 2 + margin &&
            obj.h <= maxHeight + 0.01) {
            height = Math.max(height, obj.h)
        }
    }
    for (let r of ramps) {
        let rh = rampHeightAt(r, x, z, 0)
        if (rh >= 0 && rh <= maxHeight + 0.01) {
            height = Math.max(height, rh)
        }
    }
    for (let b of explosiveBarrels) {
        let top = b.y + barrelHeight(b)
        if (b.alive && top <= maxHeight + 0.01 && Math.abs(x - b.x) < barrelRadius(b) && Math.abs(z - b.z) < barrelRadius(b)) height = Math.max(height, top)
    }
    for (let b of raisedSolids) {
        if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2 && b.top <= maxHeight + 0.01) height = Math.max(height, b.top)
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
    if (rampSegmentTime(cameraX, cameraY, cameraZ, npc.x, 23, npc.z) >= 0) return false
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
    public y = 0
    public vy = 0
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
    let body = new FallenNPC(npc.x, npc.z, npc.yaw, npc.hostile, now + 30000)
    body.y = 0
    body.vy = Math.min(3, Math.sqrt(npc.knockX * npc.knockX + npc.knockZ * npc.knockZ) * 0.4)
    bodies.push(body)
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

function updateSupplyCaches() {
    let pressing = browserEvents.T.isPressed()
    if (!inCar && pressing && !lastSupplyKey) {
        for (let c of supplyCaches) {
            if (Math.abs(playerX - c.x) < 12 && Math.abs(playerZ - c.z) < 12 && playerY < 3 && posture >= c.requiredPosture && game.runtime() >= c.readyAt) {
                if (c.kind == 0) { reserveAmmo += 60; supplyMessage = "AMMO +60" }
                else if (c.kind == 1) { grenadeAmmo = Math.min(8, grenadeAmmo + 4); coins += 20; supplyMessage = "SUPPLIES +$20" }
                else if (c.kind == 3) {
                    if (hasParachute || parachuteOpen) { supplyMessage = "ALREADY EQUIPPED"; supplyMessageUntil = game.runtime() + 1800; break }
                    hasParachute = true
                    supplyMessage = "PARACHUTE +1"
                }
                else { playerHealth = Math.min(100, playerHealth + 40); supplyMessage = "HEALTH +40" }
                c.readyAt = game.runtime() + 30000
                supplyMessageUntil = game.runtime() + 1800
                break
            }
        }
    }
    lastSupplyKey = pressing
}
function drawSupplyPrompt() {
    if (inCar) return
    if (game.runtime() < supplyMessageUntil) { canvas.print(supplyMessage, 34, 85, 1); return }
    for (let c of supplyCaches) {
        if (Math.abs(playerX - c.x) < 12 && Math.abs(playerZ - c.z) < 12 && playerY < 3 && posture >= c.requiredPosture) {
            canvas.print(game.runtime() >= c.readyAt ? (c.kind == 3 ? "T: PARACHUTE" : "T: SUPPLIES") : "RESTOCKING", 36, 85, 1)
            return
        }
    }
}
// Lightweight octagonal canopy; no additional image assets.
function drawParachute() {
    let m: Face[] = []
    let y = playerY + 53
    let top = vertex(playerX, y + 13, playerZ)
    let harness = vertex(playerX, playerY + 24, playerZ)
    for (let i = 0; i < 8; i++) {
        let a = i * Math.PI / 4
        let b = (i + 1) * Math.PI / 4
        let p = vertex(playerX + Math.cos(a) * 23, y, playerZ + Math.sin(a) * 23)
        let q = vertex(playerX + Math.cos(b) * 23, y, playerZ + Math.sin(b) * 23)
        triangle(m, p, q, top, i % 2 == 0 ? 1 : 9)
        // Narrow suspension straps rendered in the same depth queue.
        if (i % 2 == 0) triangle(m, p, vertex(p.x + 0.65, p.y, p.z + 0.65), harness, 15)
    }
    for (let face of m) queueFace(face)
}
function drawLootAndBodies() {
    let model: Face[] = []
    for (let c of supplyCaches) {
        if (!sphereVisible(c.x, 4, c.z, 9)) continue
        addBox(model, c.x, 1, c.z, 8, 5, 8, 0, game.runtime() >= c.readyAt ? (c.kind == 3 ? 9 : 5) : 13, 12, 11)
        if (c.kind == 3) addBox(model, c.x, 6, c.z, 5, 1, 5, 0, 1, 1, 1)
    }
    for (let body of bodies) {
        if (!sphereVisible(body.x, body.y + 3, body.z, 23)) continue
        let s = Math.sin(body.yaw)
        let c = Math.cos(body.yaw)
        let shirt = body.hostile ? 10 : 7
        // Simple non-graphic fallen character lying flat.
        addBox(model, body.x, body.y, body.z, 11, 5, 12, body.yaw, shirt, shirt, shirt)
        addBox(model, body.x + s * 10, body.y, body.z + c * 10, 8, 5, 8, body.yaw, 4, 14, 5)
        addBox(model, body.x - s * 10, body.y, body.z - c * 10, 9, 4, 10, body.yaw, 8, 12, 8)
        addBox(model, body.x + c * 8, body.y, body.z - s * 8, 4, 4, 12, body.yaw, shirt, shirt, shirt)
        addBox(model, body.x - c * 8, body.y, body.z + s * 8, 4, 4, 12, body.yaw, shirt, shirt, shirt)
    }
    for (let item of loot) {
        if (!sphereVisible(item.x, 6, item.z, 8)) continue
        let y = 3 + Math.sin(game.runtime() / 200) * 2
        let color = item.kind == 0 ? 5 : item.kind == 1 ? 11 : 7
        addBox(model, item.x, y, item.z, 6, 6, 6, game.runtime() / 500, color, color, color)
    }
    for (let face of model) queueFace(face)
}

function updateLoot() {
    let now = game.runtime()
    for (let i = bodies.length - 1; i >= 0; i--) {
        let body = bodies[i]
        if (now >= body.expires) { bodies.removeAt(i); continue }
        let floor = wreckFloor(body.x, body.z, body.y)
        if (body.y > floor + 0.01 || body.vy > 0) {
            body.vy -= gravity
            body.y = Math.max(floor, body.y + body.vy)
            if (body.y <= floor) body.vy = 0
        }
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
    public guidedGame = false
    public smokeTrail: Vec3[] = []
    public heliRound = false
    public trailX = 0
    public trailY = 0
    public trailZ = 0
    constructor(public x: number, public y: number, public z: number,
        public vx: number, public vy: number, public vz: number,
        public life: number, public rocket: boolean, public enemy: boolean) { }
}
class ExplosiveBarrel {
    public alive = true
    public health = 35
    public y = 0
    public vx = 0
    public vz = 0
    public vy = 0
    public roll = 0
    public heading = 0
    public tipped = false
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
// Barrel position is the bottom of its collision volume.
let barrelDrag = 0.94
let barrelBounce = 0.35
let barrelGravity = 0.42
function barrelRadius(b: ExplosiveBarrel): number { return b.tipped ? 8 : 6.25 }
function barrelHeight(b: ExplosiveBarrel): number { return b.tipped ? 12 : 16 }
function barrelBlocksCharacter(x: number, y: number, z: number, radius: number): boolean {
    for (let b of explosiveBarrels) {
        if (!b.alive || y >= b.y + barrelHeight(b) - 0.01 || y + 11 <= b.y) continue
        let dx = x - b.x, dz = z - b.z, r = radius + barrelRadius(b)
        if (dx * dx + dz * dz < r * r) return true
    }
    return false
}
function barrelFloor(x: number, z: number, y: number): number {
    let h = 0
    let rh = rampSurface(x, z)
    if (rh >= 0 && rh <= y + 0.05) h = Math.max(h, rh)
    for (let o of obstacles) if (Math.abs(x - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2 && o.h <= y + 0.05) h = Math.max(h, o.h)
    for (let o of raisedSolids) if (Math.abs(x - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2 && o.top <= y + 0.05) h = Math.max(h, o.top)
    return h
}
function barrelCanMove(b: ExplosiveBarrel, x: number, z: number): boolean {
    let r = barrelRadius(b)
    if (Math.abs(x) + r > mapSize / 2 || Math.abs(z) + r > mapSize / 2) return false
    if (!rampRiseAllowed(b.x, b.z, x, z, b.y, b.y <= barrelFloor(b.x, b.z, b.y) + 0.05)) return false
    for (let o of obstacles) if (b.y < o.h - 0.01 && Math.abs(x - o.x) < o.w / 2 + r && Math.abs(z - o.z) < o.d / 2 + r) return false
    if (raisedOverlap(x, b.y, z, r, barrelHeight(b))) return false
    for (let o of explosiveBarrels) {
        if (o == b || !o.alive || b.y >= o.y + barrelHeight(o) || b.y + barrelHeight(b) <= o.y) continue
        let dx = x - o.x, dz = z - o.z, rr = r + barrelRadius(o)
        if (dx * dx + dz * dz < rr * rr) return false
    }
    // Do not let a freely rolling barrel pass through actors or parked cars.
    // Permit motion away from an existing overlap so contacts cannot lock up.
    if (!inCar && b.y < playerY + bodyHeight(posture) && b.y + barrelHeight(b) > playerY && barrelApproaches(b, x, z, playerX, playerZ, r + playerRadius)) return false
    for (let npc of npcs) {
        if (npc.health > 0 && b.y < 31 && b.y + barrelHeight(b) > 0 && barrelApproaches(b, x, z, npc.x, npc.z, r + 6)) return false
    }
    if (b.y < vehicleAltitude + vehicleHeights[vehicleKind] && b.y + barrelHeight(b) > vehicleAltitude && vehiclePointOverlap(vehicleKind, carX, carZ, carYaw, x, z, r) && barrelApproaches(b, x, z, carX, carZ, 100)) return false
    for (let v of parkedVehicles) {
        if (b.y < v.altitude + vehicleHeights[v.kind] && b.y + barrelHeight(b) > v.altitude && vehiclePointOverlap(v.kind, v.x, v.z, v.yaw, x, z, r) && barrelApproaches(b, x, z, v.x, v.z, 100)) return false
    }
    return true
}
function barrelApproaches(b: ExplosiveBarrel, x: number, z: number, cx: number, cz: number, r: number): boolean {
    let dx = x - cx, dz = z - cz, ox = b.x - cx, oz = b.z - cz
    let d = dx * dx + dz * dz
    return d < r * r && d < ox * ox + oz * oz
}
function moveBarrel(b: ExplosiveBarrel, dx: number, dz: number): boolean {
    let nx = b.x + dx, nz = b.z + dz
    if (!barrelCanMove(b, nx, nz)) return false
    let groundedBarrel = b.y <= barrelFloor(b.x, b.z, b.y) + 0.05
    let rh = rampSurface(nx, nz)
    b.x = nx; b.z = nz
    if (groundedBarrel && rh >= 0) b.y = rh
    let distance = Math.sqrt(dx * dx + dz * dz)
    if (distance > 0.001) { b.heading = Math.atan2(dx, dz); b.roll += distance / 6 }
    return true
}
function pushBarrel(b: ExplosiveBarrel, dx: number, dz: number, impulse: number): boolean {
    let d = Math.sqrt(dx * dx + dz * dz)
    if (d < 0.001) return false
    if (!moveBarrel(b, dx, dz)) return false
    // Contact transfers momentum, never health damage.
    b.vx += dx / d * impulse; b.vz += dz / d * impulse
    if (impulse > 0.7 || b.vx * b.vx + b.vz * b.vz > 0.7) b.tipped = true
    return true
}
function pushCharacterBarrels(ox: number, oz: number, x: number, y: number, z: number, radius: number) {
    let dx = x - ox, dz = z - oz, d = Math.sqrt(dx * dx + dz * dz)
    if (d < 0.001) return
    for (let b of explosiveBarrels) {
        if (!b.alive || y >= b.y + barrelHeight(b) || y + 11 <= b.y) continue
        let bx = b.x - x, bz = b.z - z, r = radius + barrelRadius(b) + 0.1
        if (bx * bx + bz * bz >= r * r || dx * (b.x - ox) + dz * (b.z - oz) <= 0) continue
        pushBarrel(b, dx * 1.25, dz * 1.25, d * 0.30)
    }
}
function pushVehicleBarrels(ox: number, oz: number, x: number, z: number, y: number, yaw: number, hw: number, hl: number, speed: number, kind: number) {
    let dx = x - ox, dz = z - oz, d = Math.sqrt(dx * dx + dz * dz)
    if (d < 0.001) return
    for (let b of explosiveBarrels) {
        if (!b.alive || y >= b.y + barrelHeight(b) || y + vehicleHeights[kind] <= b.y) continue
        if (!barrelOverlapsVehicle(b, x, z, yaw, hw, hl)) continue
        pushBarrel(b, dx * 1.4, dz * 1.4, Math.min(3, speed * 0.24))
    }
}
function updateBarrelPhysics() {
    for (let b of explosiveBarrels) {
        if (!b.alive) continue
        let floor = barrelFloor(b.x, b.z, b.y)
        let onGround = b.y <= floor + 0.05 && b.vy <= 0
        if (onGround && rampSurface(b.x, b.z) > 0) {
            for (let r of ramps) {
                if (rampHeightAt(r, b.x, b.z, 0) < 0) continue
                let force = barrelGravity * r.h / (r.dir < 2 ? r.d : r.w)
                if (r.dir == 0) b.vz -= force
                else if (r.dir == 1) b.vz += force
                else if (r.dir == 2) b.vx -= force
                else b.vx += force
                b.tipped = true
            }
        }
        let speed = Math.sqrt(b.vx * b.vx + b.vz * b.vz)
        if (speed > 12) { b.vx *= 12 / speed; b.vz *= 12 / speed }
        if (speed > 0.03) {
            let steps = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vz)) / 2))
            for (let step = 0; step < steps; step++) {
                if (Math.abs(b.vx) > 0.01 && !moveBarrel(b, b.vx / steps, 0)) b.vx *= -barrelBounce
                if (Math.abs(b.vz) > 0.01 && !moveBarrel(b, 0, b.vz / steps)) b.vz *= -barrelBounce
            }
        }
        floor = barrelFloor(b.x, b.z, b.y)
        if (b.y > floor + 0.05 || b.vy > 0) {
            b.vy -= barrelGravity
            b.y += b.vy
            if (b.y <= floor) { b.y = floor; b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * barrelBounce : 0 }
        } else { b.y = floor; b.vy = 0 }
        let drag = b.y <= floor + 0.05 ? barrelDrag : 0.995
        b.vx *= drag; b.vz *= drag
        if (Math.abs(b.vx) < 0.03) b.vx = 0
        if (Math.abs(b.vz) < 0.03) b.vz = 0
    }
}

function barrelOverlapsVehicle(b: ExplosiveBarrel, x: number, z: number,
    yaw: number, hw: number, hl: number): boolean {
    let dx = b.x - x
    let dz = b.z - z
    let c = Math.cos(yaw)
    let s = Math.sin(yaw)
    let ac = Math.abs(c)
    let as = Math.abs(s)
    let r = barrelRadius(b)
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
    return vehicleBodyHit(vehicleKind, carX, vehicleAltitude, carZ, carYaw, x, y, z, 0, 0)
}

function damageCar(amount: number) {
    if (carHealth <= 0) return
    carHealth = Math.max(0, carHealth - amount)
    if (carHealth > 0) return
    carRepairAt = game.runtime() + 20000
    if (vehicleKind == 3) {
        wreckFallSpeed = Math.min(0, heliVerticalVelocity)
        wreckFalling = vehicleAltitude > wreckFloor(carX, carZ, vehicleAltitude) + 0.01
    }
    if (vehicleKind != 3 && inCar) wreckFallSpeed = vehicleVerticalVelocity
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
            velocityY = wreckFallSpeed
            bailoutVX = carVX; bailoutVZ = carVZ
        }
    }
    explodeAt(carX, blastY, carZ, 100, 130, false)
}

function destroyBarrel(barrel: ExplosiveBarrel) {
    if (!barrel.alive) return
    barrel.alive = false
    explodeAt(barrel.x, barrel.y + barrelHeight(barrel) / 2, barrel.z, 65, 100, false)
}

function hitExplosiveObjects(x: number, y: number, z: number, damage: number): boolean {
    for (let v of parkedVehicles) {
        if (v.health > 0 && vehicleBodyHit(v.kind, v.x, v.altitude, v.z, v.yaw, x, y, z, 0, 0)) {
            hurtParked(v, damage)
            return true
        }
    }
    for (let barrel of explosiveBarrels) {
        if (barrel.alive && y >= barrel.y && y <= barrel.y + barrelHeight(barrel) &&
            Math.abs(x - barrel.x) < barrelRadius(barrel) && Math.abs(z - barrel.z) < barrelRadius(barrel)) {
            let dx = barrel.x - x, dz = barrel.z - z
            let length = Math.max(1, Math.sqrt(dx * dx + dz * dz))
            barrel.vx += dx / length * damage * 0.035
            barrel.vz += dz / length * damage * 0.035
            if (barrel.vx * barrel.vx + barrel.vz * barrel.vz > 0.7) barrel.tipped = true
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
        if (v.kind == 3) v.wreckFalling = v.altitude > wreckFloor(v.x, v.z, v.altitude) + 0.01
        explodeAt(v.x, v.altitude + 10, v.z, 80, 100, false)
    }
}
function explodeAt(x: number, y: number, z: number, radius: number, power: number, enemy: boolean) {
    scareCivilians(x, y, z, Math.max(gunfirePanicRadius, radius * 2))
    for (let b of breakableWalls) {
        if (b.health <= 0) continue
        let o = b.solid
        let dx = Math.max(0, Math.abs(x - o.x) - o.w / 2)
        let dz = Math.max(0, Math.abs(z - o.z) - o.d / 2)
        let dy = Math.max(0, Math.max(-y, y - o.h))
        let d = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (d < radius) hurtWall(b, Math.round(power * (1 - d / radius)))
    }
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
        let dy = barrel.y + barrelHeight(barrel) / 2 - y
        let d = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (d < radius) {
            let kick = power * (1 - d / radius) * 0.06
            barrel.vx += dx / Math.max(1, d) * kick; barrel.vz += dz / Math.max(1, d) * kick
            barrel.vy += kick * 0.35; barrel.tipped = true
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
        if (barrel.alive && y >= barrel.y && y <= barrel.y + barrelHeight(barrel) && Math.abs(x - barrel.x) < barrelRadius(barrel) && Math.abs(z - barrel.z) < barrelRadius(barrel)) return true
    }
    return false
}

// Earliest contact with static world geometry along a projectile segment.
function projectileSolidTime(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
    let best = 2
    for (let o of obstacles) {
        let t = boxHitTime(ax, ay, az, bx, by, bz, o.x - o.w / 2, 0, o.z - o.d / 2, o.x + o.w / 2, o.h, o.z + o.d / 2)
        if (t >= 0 && t < best) best = t
    }
    for (let o of raisedSolids) {
        let t = boxHitTime(ax, ay, az, bx, by, bz, o.x - o.w / 2, o.bottom, o.z - o.d / 2, o.x + o.w / 2, o.top, o.z + o.d / 2)
        if (t >= 0 && t < best) best = t
    }
    let rt = rampSegmentTime(ax, ay, az, bx, by, bz)
    if (rt >= 0 && rt < best) best = rt
    return best <= 1 ? best : -1
}
// Wrecks settle on the first surface below them, including rooftops.
function wreckFloor(x: number, z: number, y: number): number {
    let floor = 0
    let rh = rampSurface(x, z)
    if (rh >= 0 && rh <= y + 0.01) floor = Math.max(floor, rh)
    for (let o of obstacles) {
        if (Math.abs(x - o.x) < o.w / 2 + 8 && Math.abs(z - o.z) < o.d / 2 + 8 && o.h <= y + 0.01) floor = Math.max(floor, o.h)
    }
    for (let o of raisedSolids) {
        if (Math.abs(x - o.x) < o.w / 2 + 8 && Math.abs(z - o.z) < o.d / 2 + 8 && o.top <= y + 0.01) floor = Math.max(floor, o.top)
    }
    return floor
}
// Conservative footprint collision for vehicles not currently selected.
function parkedCanCoast(v: ParkedVehicle, x: number, z: number): boolean {
    let c = Math.abs(Math.cos(v.yaw)), sn = Math.abs(Math.sin(v.yaw))
    let hw = vehicleHalfWidths[v.kind], hl = vehicleHalfLengths[v.kind]
    let ex = hw * c + hl * sn, ez = hw * sn + hl * c
    if (Math.abs(x) + ex > mapSize / 2 || Math.abs(z) + ez > mapSize / 2) return false
    if (!vehicleRampClear(v.x, v.z, x, z, v.altitude, v.yaw, hw, hl, v.kind != 3 && v.altitude <= wreckFloor(v.x, v.z, v.altitude) + 0.01)) return false
    for (let o of obstacles) {
        if (v.altitude < o.h - 0.01 && Math.abs(x - o.x) < o.w / 2 + ex && Math.abs(z - o.z) < o.d / 2 + ez) return false
    }
    for (let o of raisedSolids) {
        if (v.altitude < o.top - 0.01 && v.altitude + vehicleHeights[v.kind] > o.bottom && Math.abs(x - o.x) < o.w / 2 + ex && Math.abs(z - o.z) < o.d / 2 + ez) return false
    }
    for (let o of parkedVehicles) {
        if (o == v || v.altitude >= o.altitude + vehicleHeights[o.kind] || v.altitude + vehicleHeights[v.kind] <= o.altitude) continue
        if (Math.abs(x - o.x) < ex + vehicleHalfWidths[o.kind] && Math.abs(z - o.z) < ez + vehicleHalfLengths[o.kind]) return false
    }
    if (v.altitude < vehicleAltitude + vehicleHeights[vehicleKind] && v.altitude + vehicleHeights[v.kind] > vehicleAltitude && vehiclePointOverlap(vehicleKind, carX, carZ, carYaw, x, z, Math.max(hw, hl))) return false
    for (let barrel of explosiveBarrels) {
        if (barrel.alive && v.altitude < barrel.y + barrelHeight(barrel) && v.altitude + vehicleHeights[v.kind] > barrel.y && barrelOverlapsVehicle(barrel, x, z, v.yaw, hw, hl)) return false
    }
    return true
}
function updateHeliWreck() {
    if (inCar) return
    let oldFloor = wreckFloor(carX, carZ, vehicleAltitude)
    vehicleGrounded = vehicleAltitude <= oldFloor + 0.01 && wreckFallSpeed <= 0
    // Move in small steps before gravity; stop the blocked velocity component.
    for (let step = 0; step < 4; step++) {
        if (Math.abs(carVX) > 0.01) {
            pushVehicleBarrels(carX, carZ, carX + carVX / 4, carZ, vehicleAltitude, carYaw, carHalfWidth, carHalfLength, Math.abs(carVX), vehicleKind)
            if (canCarMove(carX + carVX / 4, carZ)) carX += carVX / 4
            else carVX = 0
        }
        if (Math.abs(carVZ) > 0.01) {
            pushVehicleBarrels(carX, carZ, carX, carZ + carVZ / 4, vehicleAltitude, carYaw, carHalfWidth, carHalfLength, Math.abs(carVZ), vehicleKind)
            if (canCarMove(carX, carZ + carVZ / 4)) carZ += carVZ / 4
            else carVZ = 0
        }
    }
    let rh = rampSurface(carX, carZ)
    if (vehicleGrounded && rh > vehicleAltitude && vehicleKind != 3) vehicleAltitude = rh
    let floor = wreckFloor(carX, carZ, vehicleAltitude)
    if (vehicleKind == 3) floor = Math.max(floor, heliRampFloor(carX, carZ, vehicleAltitude, carYaw, carHalfWidth, carHalfLength))
    if (vehicleAltitude > floor + 0.01 || wreckFallSpeed > 0 || wreckFalling) {
        wreckFallSpeed -= vehicleKind == 3 ? heliWreckGravity : vehicleGravity
        vehicleAltitude = Math.max(floor, vehicleAltitude + wreckFallSpeed)
    }
    if (vehicleAltitude <= floor + 0.01 && wreckFallSpeed <= 0) {
        let crash = wreckFalling && vehicleKind == 3 && carHealth <= 0
        wreckFalling = false; wreckFallSpeed = 0
        vehicleGrounded = true; vehicleVerticalVelocity = 0
        if (crash) explodeAt(carX, vehicleAltitude + 6, carZ, 70, 90, false)
    } else vehicleGrounded = false
    let drag = vehicleGrounded ? abandonedGroundDrag : abandonedAirDrag
    carVX *= drag; carVZ *= drag
    if (Math.abs(carVX) < 0.03) carVX = 0
    if (Math.abs(carVZ) < 0.03) carVZ = 0
    carSpeed = carVX * Math.sin(carYaw) + carVZ * Math.cos(carYaw)
}
function updateExplosives() {
    updateHeliWreck()
    for (let v of parkedVehicles) {
        let onGround = v.altitude <= wreckFloor(v.x, v.z, v.altitude) + 0.01 && v.wreckFallSpeed <= 0
        for (let step = 0; step < 4; step++) {
            if (Math.abs(v.vx) > 0.01) {
                pushVehicleBarrels(v.x, v.z, v.x + v.vx / 4, v.z, v.altitude, v.yaw, vehicleHalfWidths[v.kind], vehicleHalfLengths[v.kind], Math.abs(v.vx), v.kind)
                if (parkedCanCoast(v, v.x + v.vx / 4, v.z)) v.x += v.vx / 4
                else v.vx = 0
            }
            if (Math.abs(v.vz) > 0.01) {
                pushVehicleBarrels(v.x, v.z, v.x, v.z + v.vz / 4, v.altitude, v.yaw, vehicleHalfWidths[v.kind], vehicleHalfLengths[v.kind], Math.abs(v.vz), v.kind)
                if (parkedCanCoast(v, v.x, v.z + v.vz / 4)) v.z += v.vz / 4
                else v.vz = 0
            }
        }
        let rh = rampSurface(v.x, v.z)
        if (onGround && v.kind != 3 && rh > v.altitude) v.altitude = rh
        let floor = wreckFloor(v.x, v.z, v.altitude)
        if (v.kind == 3) floor = Math.max(floor, heliRampFloor(v.x, v.z, v.altitude, v.yaw, vehicleHalfWidths[v.kind], vehicleHalfLengths[v.kind]))
        if (v.altitude > floor + 0.01 || v.wreckFallSpeed > 0 || v.wreckFalling) {
            v.wreckFallSpeed -= v.kind == 3 ? heliWreckGravity : vehicleGravity
            v.altitude = Math.max(floor, v.altitude + v.wreckFallSpeed)
        }
        if (v.altitude <= floor + 0.01 && v.wreckFallSpeed <= 0) {
            let crash = v.wreckFalling && v.kind == 3 && v.health <= 0
            v.wreckFalling = false; v.wreckFallSpeed = 0
            if (crash) explodeAt(v.x, v.altitude + 6, v.z, 70, 90, false)
        }
        let drag = v.altitude <= floor + 0.01 && v.wreckFallSpeed <= 0 ? abandonedGroundDrag : abandonedAirDrag
        v.vx *= drag; v.vz *= drag
        if (Math.abs(v.vx) < 0.03) v.vx = 0
        if (Math.abs(v.vz) < 0.03) v.vz = 0
        if (!v.wreckFalling && v.altitude <= wreckFloor(v.x, v.z, v.altitude) + 0.01 && v.health <= 0 && game.runtime() >= v.repairAt && Math.abs(v.x - playerX) + Math.abs(v.z - playerZ) > 80) v.health = vehicleHP[v.kind]
    }
    let pressing = browserEvents.G.isPressed()
    if (pressing && !lastGrenadeKey) throwGrenade()
    lastGrenadeKey = pressing
    if (!wreckFalling && vehicleAltitude <= wreckFloor(carX, carZ, vehicleAltitude) + 0.01 && carHealth <= 0 && game.runtime() >= carRepairAt && distanceToCar() > 55) {
        carHealth = vehicleHP[vehicleKind]
    }
    for (let i = explosives.length - 1; i >= 0; i--) {
        let e = explosives[i]
        e.life -= 1
        let detonate = e.life <= 0
        if (e.rocket) {
            if (e.heliRound) {
                e.trailX = e.x; e.trailY = e.y; e.trailZ = e.z
                if (e.guidedGame) {
                    e.smokeTrail.push(vertex(e.x, e.y, e.z))
                    if (e.smokeTrail.length > heliAGMTrailLength) e.smokeTrail.removeAt(0)
                    if (inCar && vehicleKind == 3 && heliWeaponMode == 1) {
                        e.vx += (sinYaw * cosPitch * heliAGMSpeed - e.vx) * 0.12
                        e.vy += (-sinPitch * heliAGMSpeed - e.vy) * 0.12
                        e.vz += (cosYaw * cosPitch * heliAGMSpeed - e.vz) * 0.12
                    }
                }
            }
            for (let step = 0; step < 6; step++) {
                let nx = e.x + e.vx / 6, ny = e.y + e.vy / 6, nz = e.z + e.vz / 6
                let t = projectileSolidTime(e.x, e.y, e.z, nx, ny, nz)
                if (t >= 0) {
                    e.x += (nx - e.x) * t; e.y += (ny - e.y) * t; e.z += (nz - e.z) * t
                    detonate = true
                    break
                }
                e.x = nx; e.y = ny; e.z = nz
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
            if (rampSegmentTime(e.x, e.y, e.z, nx, e.y, e.z) >= 0 || bulletHitsWorld(nx, Math.max(1, e.y), e.z) || touchesBarrel(nx, e.y, e.z)) e.vx *= -0.45
            else e.x = nx
            if (rampSegmentTime(e.x, e.y, e.z, e.x, e.y, nz) >= 0 || bulletHitsWorld(e.x, Math.max(1, e.y), nz) || touchesBarrel(e.x, e.y, nz)) e.vz *= -0.45
            else e.z = nz
            let ny = e.y + e.vy
            let rh = rampSurface(e.x, e.z)
            let floor = Math.max(1, rh + 1)
            if (rh >= 0 && e.y >= rh && ny <= floor && e.vy <= 0) {
                e.y = floor
                e.vy = -e.vy * 0.35
                e.vx *= 0.7; e.vz *= 0.7
                if (Math.abs(e.vy) < 0.6) e.vy = 0
            } else if (ny <= 1 || rampSegmentTime(e.x, e.y, e.z, e.x, ny, e.z) >= 0 || bulletHitsWorld(e.x, ny, e.z)) {
                e.vy = -e.vy * 0.35
                e.vx *= 0.7
                e.vz *= 0.7
                if (ny <= 1) e.y = 1
                if (Math.abs(e.vy) < 0.6) e.vy = 0
            } else e.y = ny
        }
        if (detonate) {
            explosives.removeAt(i)
            explodeAt(e.x, Math.max(1, e.y), e.z, e.guidedGame ? rocketRadius * 1.3 : e.rocket ? rocketRadius : grenadeRadius,
                e.guidedGame ? 200 : e.rocket ? 135 : 110, e.enemy)
        }
    }
    for (let i = blastEffects.length - 1; i >= 0; i--) {
        blastEffects[i].age += 1
        if (blastEffects[i].age > 16) blastEffects.removeAt(i)
    }
    if (carHealth < 85 && game.runtime() % 3 == 0 && blastParticles.length < 95) {
        blastParticles.push(new BlastParticle(carX, vehicleAltitude + 16, carZ, randint(-5, 5) / 10, 1.2, randint(-5, 5) / 10, 36, true))
        if (carHealth < 35) blastParticles.push(new BlastParticle(carX, vehicleAltitude + 14, carZ, 0.3, 1.7, 0.3, 9, false))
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
        if (!b.alive || !sphereVisible(b.x, b.y + barrelHeight(b) / 2, b.z, 14)) continue
        let rings: Vec3[][] = []
        let levels = [-8, -2, 2, 8]
        for (let level of levels) {
            let ring: Vec3[] = []
            for (let i = 0; i < 8; i++) {
                let a = i * Math.PI / 4 + (b.tipped ? b.roll : 0)
                let u = 6 * Math.cos(a), v = 6 * Math.sin(a)
                if (b.tipped) {
                    let c = Math.cos(b.heading), sn = Math.sin(b.heading)
                    ring.push(vertex(b.x + level * c + u * sn, b.y + 6 + v, b.z - level * sn + u * c))
                } else ring.push(vertex(b.x + u, b.y + 8 + level, b.z + v))
            }
            rings.push(ring)
        }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
            let k = (i + 1) % 8
            quad(model, rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i], j == 1 ? 5 : (i % 2 == 0 ? 2 : 14))
        }
        model.push(new Face(rings[0], 4))
        model.push(new Face(rings[3], 4))
    }
    for (let e of explosives) {
        if (!sphereVisible(e.x, e.y + 2, e.z, 7)) continue
        if (e.heliRound && !e.guidedGame) {
            let dx = e.x - e.trailX, dy = e.y - e.trailY, dz = e.z - e.trailZ
            if (dx * dx + dy * dy + dz * dz > 0.01) {
                addBox(model, e.trailX, e.trailY, e.trailZ, 3, 3, 3, 0, 13, 13, 12)
            }
        }
        addBox(model, e.x, e.y, e.z, e.rocket ? 4 : 5, 4, e.rocket ? 9 : 5,
            Math.atan2(e.vx, e.vz), e.guidedGame ? 5 : e.rocket ? 4 : 7, 15, 5)
    }
    for (let f of model) queueFace(f)
}

function drawBlastDot(x: number, y: number, z: number, size: number, color: number) {
    let p = cameraSpace(vertex(x, y, z))
    if (p.z <= nearPlane || p.z > activeRenderDistance) return
    let q = project(p)
    let r = Math.max(1, Math.min(40, Math.round(size * focalLength / p.z)))
    if (q.x + r < 0 || q.x - r > 159 || q.y + r < 0 || q.y - r > 119) return
    // Avoid drawing particles through buildings and ramps.
    if (rampSegmentTime(cameraX, cameraY, cameraZ, x, y, z) >= 0) return
    for (let obj of obstacles) {
        if (segmentBox(cameraX, cameraY, cameraZ, x, y, z,
            obj.x - obj.w / 2, 0, obj.z - obj.d / 2,
            obj.x + obj.w / 2, obj.h, obj.z + obj.d / 2)) return
    }
    canvas.fillCircle(Math.round(q.x), Math.round(q.y), r, color)
}

// Screen-space smoke puffs use existing visibility/occlusion checks.
function drawAGMVisuals() {
    for (let e of explosives) {
        if (!e.guidedGame) continue
        for (let i = 0; i < e.smokeTrail.length; i++) {
            let p = e.smokeTrail[i]
            let age = e.smokeTrail.length - 1 - i
            drawBlastDot(p.x, p.y, p.z, 2 + age * 0.12, age < 5 ? 1 : age < 12 ? 13 : 12)
        }
        drawBlastDot(e.x, e.y + 1, e.z, 3, 4)
        drawBlastDot(e.x, e.y + 2, e.z, 1.7, 5)
    }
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
    public vx = 0
    public vz = 0
    public wreckFallSpeed = 0
    public wreckFalling = false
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
let vehicleHalfWidths = [14, 4, 19, 21, 16]
let vehicleHalfLengths = [21, 14, 24, 55, 24]
let vehicleHeights = [25, 17, 25, 42, 25]
let heliModelScale = 1.5
// Arcade helicopter flight tuning
let heliAcceleration = 0.008
let heliHoverBrake = 0.08
let heliHoverEnabled = false
let heliHoverAltitude = 0
let heliHoverLastH = false
let heliHoverHeightGain = 0.15
let heliStabilization = 0.10
let heliYawRate = 0.045
let heliMaxTilt = 0.28
let heliClimbSpeed = 3
let heliLiftInput = 0
let heliVerticalVelocity = 0
let heliPitch = 0
let heliRoll = 0
let heliHeading = 0
let heliWasFreeLooking = false
// Cobra-inspired body parts, shared by rendering and near-field collision.
// Rotor blades are visual only. All dimensions are scaled by heliModelScale.
let heliDetailDistance = 180
let heliBodyParts: number[][] = [
    [0, 6, 4, 9, 11, 28, 8],
    [0, 7, 20, 7, 8, 8, 8],
    [0, 10, 15, 8, 9, 9, 9],
    [0, 14, 6, 8, 9, 10, 9],
    [0, 13, -7, 10, 10, 14, 8],
    [0, 13, -20, 6, 6, 14, 8],
    [0, 14, -31, 3, 4, 10, 8],
    [0, 14, -34, 3, 14, 5, 8],
    [0, 9, -4, 28, 2, 8, 8],
    [-5, 0, 3, 2, 2, 29, 15],
    [5, 0, 3, 2, 2, 29, 15],
    [-5, 2, 0, 2, 5, 3, 15],
    [5, 2, 0, 2, 5, 3, 15],
    [0, 23, 0, 3, 5, 3, 15]
]
function heliDetailed(cx: number, cz: number): boolean {
    let dx = cx - playerX, dz = cz - playerZ
    return dx * dx + dz * dz <= heliDetailDistance * heliDetailDistance
}
function heliLocalHit(cx: number, cy: number, cz: number, yaw: number, x: number, y: number, z: number, margin: number, height: number): boolean {
    let dx = x - cx, dz = z - cz
    let lx = dx * Math.cos(yaw) - dz * Math.sin(yaw)
    let lz = dx * Math.sin(yaw) + dz * Math.cos(yaw)
    let k = heliModelScale
    for (let p of heliBodyParts) {
        if (height >= 0 && (y + height < cy + p[1] * k || y >= cy + (p[1] + p[4]) * k)) continue
        let ex = Math.max(0, Math.abs(lx - p[0] * k) - p[3] * k / 2)
        let ez = Math.max(0, Math.abs(lz - p[2] * k) - p[5] * k / 2)
        if (margin == 0 ? ex == 0 && ez == 0 : ex * ex + ez * ez < margin * margin) return true
    }
    return false
}
function vehicleBodyHit(kind: number, cx: number, cy: number, cz: number, yaw: number, x: number, y: number, z: number, margin: number, height: number): boolean {
    if (y + height < cy || y >= cy + vehicleHeights[kind]) return false
    if (kind == 3 && heliDetailed(cx, cz)) return heliLocalHit(cx, cy, cz, yaw, x, y, z, margin, height)
    return vehiclePointOverlap(kind, cx, cz, yaw, x, z, margin)
}
function vehiclePointOverlap(kind: number, cx: number, cz: number, yaw: number,
    x: number, z: number, margin: number): boolean {
    if (kind == 3 && heliDetailed(cx, cz)) return heliLocalHit(cx, 0, cz, yaw, x, 0, z, margin, -1)
    let dx = x - cx, dz = z - cz
    let c = Math.cos(yaw), s = Math.sin(yaw)
    let ex = Math.max(0, Math.abs(dx * c - dz * s) - vehicleHalfWidths[kind])
    let ez = Math.max(0, Math.abs(dx * s + dz * c) - vehicleHalfLengths[kind])
    if (margin == 0) return ex == 0 && ez == 0
    return ex * ex + ez * ez < margin * margin
}
function createVehicles() {
    // One helicopter, always parked at the designated landing area.
    parkedVehicles.push(new ParkedVehicle(3, helipadX, helipadZ, 0, vehicleHP[3], 0))
    for (let kind of [1, 1, 1, 2, 4]) {
        for (let attempt = 0; attempt < 100; attempt++) {
            let x = randint(-450, 450)
            let z = randint(-450, 450)
            // Keep randomly spawned ground vehicles away from the pad.
            if (Math.abs(x - helipadX) < helipadSize / 2 + 40 && Math.abs(z - helipadZ) < helipadSize / 2 + 40) continue
            if (Math.abs(x) < 65 && Math.abs(z) < 65) continue
            if (!canNPCMove(x, z) || rampSurface(x, z) >= 0) continue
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
        if (vehicleBodyHit(v.kind, v.x, v.altitude, v.z, v.yaw, x, y, z, margin, margin > 0 ? 11 : 0)) return true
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
    parkedVehicles[i].vx = carVX
    parkedVehicles[i].vz = carVZ
    carVX = v.vx; carVZ = v.vz
    parkedVehicles[i].wreckFallSpeed = wreckFallSpeed
    parkedVehicles[i].wreckFalling = wreckFalling
    wreckFallSpeed = v.wreckFallSpeed
    wreckFalling = v.wreckFalling
    vehicleKind = v.kind
    carX = v.x; carZ = v.z; carYaw = v.yaw; carHealth = v.health; carRepairAt = v.repairAt
    carHalfWidth = vehicleHalfWidths[vehicleKind]
    carHalfLength = vehicleHalfLengths[vehicleKind]
    carMaxSpeed = [12, 16, 5, 18, 9][vehicleKind]
    carAcceleration = [0.05, 0.12, 0.06, 0.15, 0.05][vehicleKind]
    carTurnSpeed = [0.055, 0.085, 0.055, 0.065, 0.045][vehicleKind]
    vehicleAltitude = v.altitude
    vehicleVerticalVelocity = 0
    vehicleGrounded = vehicleKind == 3 ? false : true
    vehicleFallPeak = vehicleAltitude
    let tilt = groundTiltAt(carX, carZ, vehicleAltitude, carYaw)
    groundVehiclePitch = tilt.x; groundVehicleRoll = tilt.y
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
    if (!sphereVisible(x, y + 20, z, kind == 3 ? 85 : 42)) return
    let m: Face[] = []
    if (hp <= 0 && kind == 3) {
        heliScaledBox(m, x, y, z, yaw, 0, 2, 3, 20, 12, 29, 15)
        heliScaledBox(m, x, y, z, yaw, 0, 5, -23, 5, 4, 30, 11)
        heliScaledBox(m, x, y, z, yaw, 0, 14, 0, 3, 2, 34, 15)
    } else if (hp <= 0) { vehicleBox(m, x, y, z, yaw, 0, 0, 0, 20, 7, 30, 15) }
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
        for (let p of heliBodyParts) heliScaledBox(m, x, y, z, yaw, p[0], p[1], p[2], p[3], p[4], p[5], p[6])
        for (let side of [-1, 1]) {
            heliScaledBox(m, x, y, z, yaw, side * 10, 5, -4, 5, 4, 10, 15)
            heliScaledBox(m, x, y, z, yaw, side * 13, 6, -4, 2, 2, 12, 12)
        }
        let rotor = yaw + (inCar && vehicleKind == 3 && x == carX && z == carZ ? game.runtime() / 65 : 0)
        heliScaledBox(m, x, y, z, rotor, 0, 28, 0, 2, 1, 64, 15)
        // Small tail rotor, on the left side of the fin.
        heliScaledBox(m, x, y, z, yaw, -2, 19, -34, 1, 9, 2, 15)
        heliScaledBox(m, x, y, z, yaw, -2, 23, -34, 1, 1, 9, 15)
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
    if (kind != 3) {
        if (kind == vehicleKind && x == carX && z == carZ) tiltCurrentGroundModel(m)
        else {
            let tilt = groundTiltAt(x, z, y, yaw)
            tiltGroundModel(m, x, y, z, yaw, tilt.x, tilt.y)
        }
    }
    for (let face of m) queueFace(face)
}
function updateSpecialVehicle() {
    if (vehicleKind == 2 && browserEvents.MouseLeft.isPressed() && game.runtime() >= tankNextShot) {
        tankNextShot = game.runtime() + 1100
        scareCivilians(carX, vehicleAltitude + 22, carZ, gunfirePanicRadius)
        let sy = Math.sin(cameraYaw), cy = Math.cos(cameraYaw)
        let y = vehicleAltitude + 22
        let mx = carX + sy * 36, mz = carZ + cy * 36
        let t = projectileSolidTime(carX, y, carZ, mx, y, mz)
        if (t >= 0) {
            explodeAt(carX + (mx - carX) * t, y, carZ + (mz - carZ) * t, rocketRadius, 160, false)
        } else {
            explosives.push(new FlyingExplosive(mx, y, mz, sy * 18, -Math.sin(cameraPitch) * 10, cy * 18, 60, true, false))
        }
    }
}

// ---------- VEHICLE RIDER AND FIRST PERSON INTERFACES ----------
function drawBikeRider() {
    let m: Face[] = []
    let y = vehicleAltitude

    // Seated hips
    vehicleBox(m, carX, y, carZ, carYaw,
        0, 15, -4, 8, 4, 7, 8)

    for (let side of [-1, 1]) {
        // Thighs
        vehicleBox(m, carX, y, carZ, carYaw,
            side * 4, 12, 0, 4, 5, 10, 8)

        // Lower legs
        vehicleBox(m, carX, y, carZ, carYaw,
            side * 5, 6, 3, 4, 8, 4, 8)

        // Feet
        vehicleBox(m, carX, y, carZ, carYaw,
            side * 5, 6, 5, 4, 3, 6, 15)

        // Arms
        vehicleBox(m, carX, y, carZ, carYaw,
            side * 6, 19, 5, 3, 4, 11, 2)

        // Hands
        vehicleBox(m, carX, y, carZ, carYaw,
            side * 6, 17, 9, 3, 3, 3, 4)
    }

    // Torso
    vehicleBox(m, carX, y, carZ, carYaw,
        0, 18, -2, 10, 10, 7, 2)

    // Head
    vehicleBox(m, carX, y, carZ, carYaw,
        0, 28, 0, 8, 8, 8, 4)

    // Hair
    vehicleBox(m, carX, y, carZ, carYaw,
        0, 36, 0, 8, 2, 8, 14)

    tiltCurrentGroundModel(m)
    for (let face of m) {
        queueFace(face)
    }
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
let heliRocketSpeed = 50
// Slower fictional game projectile and bounded visual trail.
let heliAGMSpeed = 8
let heliAGMTrailLength = 18
let heliWeaponMode = 0
let heliRocketAmmo = 38
let heliAGMAmmo = 4
let heliNextRearm = 0
let heliRearming = false


function heliRocketDirection(): Vec3 {
    // Fixed arcade firing direction, attached to the helicopter body.
    return vertex(Math.sin(carYaw) * 0.94, -0.34, Math.cos(carYaw) * 0.94)
}
function heliRocketOrigin(side: number): Vec3 {
    return vertex(carX + Math.sin(carYaw) * 18 + Math.cos(carYaw) * side * 9,
        Math.max(1, vehicleAltitude - 2), carZ + Math.cos(carYaw) * 18 - Math.sin(carYaw) * side * 9)
}
function updateHeliRockets() {
    heliRearming = false
    if (!inCar || vehicleKind != 3 || carHealth <= 0) return
    if (browserEvents.One.isPressed()) heliWeaponMode = 0
    if (browserEvents.Two.isPressed()) heliWeaponMode = 1
    if (vehicleAltitude <= 0.1 && Math.abs(carVX) + Math.abs(carVZ) < 0.5 &&
        Math.abs(carX - helipadX) < helipadSize / 2 - 20 && Math.abs(carZ - helipadZ) < helipadSize / 2 - 20) {
        if (heliRocketAmmo < 38 || heliAGMAmmo < 4) {
            heliRearming = true
            if (game.runtime() >= heliNextRearm) {
                heliRocketAmmo = Math.min(38, heliRocketAmmo + 2)
                heliAGMAmmo = Math.min(4, heliAGMAmmo + 1)
                heliNextRearm = game.runtime() + 700
            }
        }
    }
    if (vehicleAltitude < 12 || !browserEvents.MouseLeft.isPressed() || game.runtime() < heliNextRocket) return
    if (heliWeaponMode == 0 && heliRocketAmmo <= 0 || heliWeaponMode == 1 && heliAGMAmmo <= 0) return
    let o = heliRocketOrigin(heliRocketSide)
    let d = heliRocketDirection()
    heliRocketSide = -heliRocketSide
    let e = new FlyingExplosive(o.x, o.y, o.z, d.x * heliRocketSpeed, d.y * heliRocketSpeed, d.z * heliRocketSpeed, 60, true, false)
    e.heliRound = true
    e.trailX = o.x; e.trailY = o.y; e.trailZ = o.z
    if (heliWeaponMode == 1) {
        heliAGMAmmo -= 1
        heliNextRocket = game.runtime() + 1300
        e.guidedGame = true
        e.life = 180
        e.vx = d.x * heliAGMSpeed
        e.vy = d.y * heliAGMSpeed
        e.vz = d.z * heliAGMSpeed
    } else {
        heliRocketAmmo -= 1
        heliNextRocket = game.runtime() + heliRocketDelay
    }
    scareCivilians(carX, vehicleAltitude, carZ, gunfirePanicRadius)
    explosives.push(e)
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
        let nx = x + d.x * heliRocketSpeed / 6, ny = y + d.y * heliRocketSpeed / 6, nz = z + d.z * heliRocketSpeed / 6
        let t = rampSegmentTime(x, y, z, nx, ny, nz)
        if (t >= 0) return vertex(x + (nx - x) * t, y + (ny - y) * t, z + (nz - z) * t)
        x = nx; y = ny; z = nz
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
    let point = heliWeaponMode == 0 ? heliSightPoint() : null
    if (heliWeaponMode == 1) {
        // Black outline
        canvas.drawCircle(80, 60, 7, 15)
        canvas.drawLine(69, 60, 77, 60, 15)
        canvas.drawLine(83, 60, 91, 60, 15)
        canvas.drawLine(80, 49, 80, 57, 15)
        canvas.drawLine(80, 63, 80, 71, 15)

        // Inner AGM crosshair
        canvas.drawCircle(80, 60, 6, 7)
        canvas.drawLine(70, 60, 76, 60, 7)
        canvas.drawLine(84, 60, 90, 60, 7)
        canvas.drawLine(80, 50, 80, 56, 7)
        canvas.drawLine(80, 64, 80, 70, 7)

        // Center dot
        canvas.fillCircle(80, 60, 1, 2)
    }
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
    if (heliHoverEnabled) canvas.print("HOVER", 3, 17, 7)
    if (heliZoom) canvas.print("ZOOM " + heliZoomLevels[heliZoomLevel] + "x", 3, 7, 2)
    canvas.print(heliWeaponMode == 0 ? "RKT:" + heliRocketAmmo : "AGM:" + heliAGMAmmo, 58, 7, 7)
    canvas.print(heliRearming ? "REARM" : vehicleAltitude < 12 ? "GROUND" : game.runtime() < heliNextRocket ? "WAIT" : "READY", 120, 7, 7)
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
    canvas.print(heliLiftInput > 0 ? "UP" : heliLiftInput < 0 ? "DOWN" : "LEVEL", 72, 105, 7)
    canvas.print("HP:" + Math.round(carHealth), 72, 112, 7)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        let x = 120 + i * 6
        let y = 100 + j * 7
        canvas.fillRect(x, y, 4, 5, 15)
        canvas.setPixel(x + 1, y + 1, (i + j) % 3 == 0 ? 2 : 7)
    }
    let lever = 111 - Math.round((heliLiftInput + 1) * 5.5)
    canvas.drawLine(150, 119, 146, lever, 15)
    canvas.fillRect(143, lever, 7, 3, 12)
    canvas.drawLine(132, 119, 135, 113, 15)
    canvas.fillRect(132, 111, 6, 3, 15)
}

createWorld()
createHelipad()
buildWorldChunks()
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
        if (inCar && vehicleAltitude < 5) checkCarNPCCollision(oldX, oldZ)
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
    updateBarrelPhysics()
    updateLoot()
    updateSupplyCaches()
    renderWorld()
    drawSupplyPrompt()
    if (inCar && firstPerson && (vehicleKind == 2 || vehicleKind == 3)) return
    canvas.print("$" + coins, 3, 43, 5)
    canvas.print("G:" + grenadeAmmo, 3, 53, 5)
    if (!inCar && parachuteOpen) canvas.print("CHUTE OPEN", 3, 63, 1)
    else if (!inCar && hasParachute) canvas.print(!grounded && velocityY <= 0 && playerY - getGroundHeight(playerX, playerZ, playerY) >= parachuteMinHeight ? "SPACE: CHUTE" : "CHUTE: 1", 3, 63, 9)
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
            let next = posture == 1 ? 0 : 1
            if (!raisedOverlap(playerX, playerY, playerZ, playerRadius, bodyHeight(next))) posture = next
        }

        if (pressingX && !lastX) {
            let next = posture == 2 ? 0 : 2
            if (!raisedOverlap(playerX, playerY, playerZ, playerRadius, bodyHeight(next))) posture = next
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






