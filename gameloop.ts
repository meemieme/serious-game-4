// gameloop.ts - the per-frame update: time, weather, physics steps, checkpoints, camera, win.

function gameUpdate() {
    if (paused || won) return
    let dt = Math.min(0.05, control.eventContext().deltaTime)
    T += dt
    sniff = controller.A.isPressed()
    sfxLoop(dt)
    if (sniff) unlock(0)
    if (dX > 8950) unlock(11)
    if (dX > 10300) unlock(12)
    ping = Math.max(0, ping - dt); pingCd = Math.max(0, pingCd - dt)
    snapFlash = Math.max(0, snapFlash - dt); toastT = Math.max(0, toastT - dt)
    // weather cycle: rain every ~45 s for ~18 s
    rainT -= dt
    if (rainT <= 0) {
        rainOn = !rainOn
        rainT = rainOn ? 18 : 45
        if (rainOn) { unlock(9); say("It's raining!"); sfxRain() }
    }
    updateStreams(dt)
    acc += dt
    while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120 }
    for (let i = 0; i < CPX.length; i++) {
        if (onGround && dX >= CPX[i] && i > cpIndex && Math.abs(dY - CPY[i]) < 8) { cpIndex = i; sfxCheckpoint() }
    }
    for (let i = 0; i < TX.length; i++) {
        if (!TD[i] && dX > TX[i]) { TD[i] = true; say(TM[i]); sfxHint() }
    }
    camX += (dX - 320 + clamp(dVX * 0.25, -200, 300) - camX) * Math.min(1, dt * 4)
    camY += (clamp(dY - 440, -150, 0) - camY) * Math.min(1, dt * 3)
    if (dX > STX + 100) {
        won = true
        sfxWin()
        let secs = Math.round((game.runtime() - tStart) / 1000)
        let pct = surfT > 0 ? Math.round(coreT / surfT * 100) : 0
        game.splash("You found Arthur!", "Time " + secs + "s  Core " + pct + "%")
        game.splash("Data log", "Read what you collected")
        for (let k = 0; k < queue.length; k++) {
            let f = queue[k]
            game.showLongText(FT[f] + ": " + FS[f], DialogLayout.Top)
            game.showLongText("In the game: " + FG[f], DialogLayout.Top)
        }
        runQuiz()
        game.splash("Scent data collected", "" + gotCount + " of " + NFACTS)
        game.over(true)
    }
}