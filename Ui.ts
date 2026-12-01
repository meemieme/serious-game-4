// ui.ts - banner messages, nose-fact unlocks, the HUD and the main draw function.

function say(m: string) { toast = m; toastT = 4 }

function unlock(i: number) {
    if (i < 0 || got[i]) return
    got[i] = true
    gotCount++
    queue.push(i)
    say("New data " + gotCount + "/" + NFACTS)
    sfxUnlock()
}

function drawHud(t: Image) {
    // top banner notification
    if (toastT > 0 && !paused) {
        t.fillRect(0, 0, 160, 10, 8)
        t.print(toast, Math.max(1, Math.floor((160 - toast.length * 6) / 2)), 1, 1)
    }
    // progress bar
    let pr = clamp((dX - 150) / (GOALX - 150), 0, 1)
    t.fillRect(8, 112, 90, 4, 8)
    t.fillRect(8, 112, Math.floor(90 * pr), 4, 5)
    t.fillRect(8 + Math.floor(90 * pr) - 1, 110, 3, 8, 4)
    // scent lock
    t.fillRect(106, 112, 46, 4, 8)
    let lk = surfing ? rho : 0
    t.fillRect(106, 112, Math.floor(46 * lk), 4, 5)
    t.print("LOCK", 106, 104, 15)
    t.print("TRAIL", 8, 104, 15)
    t.print("DATA " + gotCount + "/" + NFACTS, 104, 12, 15)
    if (rainOn) t.print("RAIN", 4, 12, 15)
}

// draws one whole frame: world, ribbons, bird, dog, rain, then the HUD on top
function drawAll(t: Image, cam: scene.Camera) {
    drawScene(t)
    drawRibbons(t)
    drawRepulsors(t)
    drawBird(t)
    drawDog(t)
    if (rainOn) {
        for (let i = 0; i < 40; i++) {
            let rx = (i * 37 + Math.floor(T * 60) * 3) % 160
            let ry = (i * 53 + Math.floor(T * 120)) % 120
            t.drawLine(rx, ry, rx - 1, ry + 3, 9)
        }
    }
    drawHud(t)
}