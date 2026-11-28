namespace SpriteKind {
    export const Ignore = SpriteKind.create()
    export const plant = SpriteKind.create()
    export const baby = SpriteKind.create()
    export const ReleasedBaby = SpriteKind.create()
    export const JumpingBaby = SpriteKind.create()
    export const Token = SpriteKind.create()
    export const Screen = SpriteKind.create()
    export const LevelNode = SpriteKind.create()
    export const Cutscene = SpriteKind.create()
    export const Results = SpriteKind.create()
    export const GateAnimation = SpriteKind.create()
    export const BabyPart = SpriteKind.create()
    export const NPC = SpriteKind.create()
    export const EndingCamera = SpriteKind.create()
    export const HomeBaby = SpriteKind.create()
    export const Shopkeeper = SpriteKind.create()
}
interface BabyShrewRig {
    body: Sprite
    head: Sprite
    angle: number
}
interface CharacterFacingState {
    sprite: Sprite
    normalImage: Image
    flippedImage: Image
    flipped: boolean
}
interface HomeBabyState {
    sprite: Sprite
    targetX: number
    targetY: number
    speed: number
    nextDecisionAt: number
    followSprite: Sprite
    followOffsetX: number
    followOffsetY: number
    followUntil: number
    isJumping: boolean
    isEasing: boolean
    easeId: number
}
interface GameTextEntry {
    text: string
    x: number
    y: number
    color: number
    alignment: number
    tokenBox: boolean
    tokenOwned: boolean
    maxWidth: number
}
interface WorldProgress {
    levelsBeaten: number
    times: number[]
    tokens: boolean[]
}
interface GateRockLayout {
    locations: tiles.Location[]
    originalTiles: Image[]
    originalWalls: boolean[]
}
interface GateBabySwarmState {
    rockSprites: Sprite[]
    rockLocations: tiles.Location[]
    rockOriginalTiles: Image[]
    rockOriginalWalls: boolean[]
    rockTargetXs: number[]
    rockTargetYs: number[]
    availableRockIndexes: number[]
    randomShrewImages: Image[]
    camera: Sprite
    babyCount: number
    babiesSpawned: number
    babiesFinished: number
    rocksRemaining: number
    nextRockHitAt: number
    finished: boolean
}
interface CharacterDialogLine {
    text: string
    speaker: string
    portrait: Image
}
function makeCharacterDialogLine(text: string, speaker: string, portrait: Image): CharacterDialogLine {
    return {
        text: text,
        speaker: speaker,
        portrait: portrait
    }
}
function createFancyTextSprite(text: string, color: number) {
    let textSprite = fancyText.create(text, 0, color, customFont.shrewey)
    textSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    textSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    textSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    textSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    textSprite.z = 30000001
    return textSprite
}
function addGameText(text: string, x: number, y: number, color: number, alignment: number, maxWidth: number, tokenBox: boolean) {
    gameTextEntries.push({
        text: text,
        x: x,
        y: y,
        color: color,
        alignment: alignment,
        tokenBox: tokenBox,
        tokenOwned: !!activeLevelTokens[selectedLevelIndex],
        maxWidth: maxWidth
    })
}
function showCharacterDialog(text: string, speakerName: string, portraitImage: Image) {
    if (dialogActive) {
        return
    }
    let pauseLevelTimer = activeZoneName != "" && !hubMode &&
        !levelMapMode && !levelIntroMode && !resultsMode && !levelCompletePending
    let restoreMovement = !!mainMoverControl && !endingMode && menuScreen == "" &&
        !levelMapMode && !levelIntroMode && !resultsMode
    dialogActive = true
    if (pauseLevelTimer) {
        dialogPauseStartedAt = game.runtime()
        dialogPauseActive = true
    }
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    dialogSpeakerName = speakerName
    dialogLineSpritesText = wrapCharacterDialogText(text)
    dialogPortraitSprite = sprites.create(portraitImage, SpriteKind.Screen)
    dialogPortraitSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    dialogPortraitSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    dialogPortraitSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    dialogPortraitSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    dialogPortraitSprite.setPosition(136, 90)
    dialogPortraitSprite.z = 30000020
    while (controller.A.isPressed()) {
        pause(10)
    }
    for (let pageIndex = 0; pageIndex < dialogLineSpritesText.length; pageIndex++) {
        dialogVisibleLines = dialogLineSpritesText[pageIndex]
        dialogVisibleCharacters = 0
        dialogRenderedKey = ""
        let pageCharacterCount = 0
        for (let line of dialogVisibleLines) {
            pageCharacterCount += line.length
        }
        while (dialogVisibleCharacters < pageCharacterCount) {
            if (controller.A.isPressed()) {
                dialogVisibleCharacters = pageCharacterCount
                break
            }
            dialogVisibleCharacters++
            pause(30)
        }
        while (controller.A.isPressed()) {
            pause(10)
        }
        while (!controller.A.isPressed()) {
            pause(10)
        }
        while (controller.A.isPressed()) {
            pause(10)
        }
    }
    dialogVisibleLines = []
    clearCharacterDialogTextSprites()
    sprites.destroy(dialogPortraitSprite)
    dialogPortraitSprite = null
    if (dialogPauseActive) {
        levelStartTime += game.runtime() - dialogPauseStartedAt
        dialogPauseActive = false
        dialogPauseStartedAt = 0
    }
    dialogActive = false
    if (restoreMovement && mainMoverControl && menuScreen == "" &&
        !levelMapMode && !levelIntroMode && !resultsMode) {
        controller.moveSprite(mainMoverControl, 90, 60)
        mainMoverControl.setVelocity(0, 0)
    }
}
function measureCharacterDialogText(text: string): number {
    let textSprite = fancyText.create(text, 0, 15, customFont.shrewey)
    let textWidth = textSprite.width
    sprites.destroy(textSprite)
    return textWidth
}
function wrapCharacterDialogText(text: string): string[][] {
    let maxTextWidth = 100
    let wrappedLines: string[] = []
    let currentLine = ""
    let words = text.split(" ")
    for (let word of words) {
        let candidate = currentLine == "" ? word : currentLine + " " + word
        if (measureCharacterDialogText(candidate) <= maxTextWidth) {
            currentLine = candidate
        } else if (currentLine != "") {
            wrappedLines.push(currentLine)
            currentLine = word
        } else {
            let partialWord = ""
            for (let characterIndex = 0; characterIndex < word.length; characterIndex++) {
                let candidateCharacter = partialWord + word.charAt(characterIndex)
                if (partialWord != "" && measureCharacterDialogText(candidateCharacter) > maxTextWidth) {
                    wrappedLines.push(partialWord)
                    partialWord = word.charAt(characterIndex)
                } else {
                    partialWord = candidateCharacter
                }
            }
            currentLine = partialWord
        }
    }
    if (currentLine != "") {
        wrappedLines.push(currentLine)
    }
    let pages: string[][] = []
    for (let lineIndex = 0; lineIndex < wrappedLines.length; lineIndex += 3) {
        let page: string[] = []
        for (let pageLine = lineIndex; pageLine < Math.min(lineIndex + 3, wrappedLines.length); pageLine++) {
            page.push(wrappedLines[pageLine])
        }
        pages.push(page)
    }
    return pages
}
function clearCharacterDialogTextSprites() {
    if (dialogSpeakerSprite) {
        sprites.destroy(dialogSpeakerSprite)
        dialogSpeakerSprite = null
    }
    for (let textSprite of dialogTextSprites) {
        sprites.destroy(textSprite)
    }
    dialogTextSprites = []
    dialogRenderedKey = ""
}
function updateCharacterDialogTextSprites() {
    let key = dialogSpeakerName + "|" + dialogVisibleCharacters + "|" + dialogVisibleLines.join("|")
    if (key == dialogRenderedKey) {
        return
    }
    clearCharacterDialogTextSprites()
    dialogRenderedKey = key
    dialogSpeakerSprite = fancyText.create(dialogSpeakerName, 0, 15, customFont.shrewey)
    dialogSpeakerSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    dialogSpeakerSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    dialogSpeakerSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    dialogSpeakerSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    dialogSpeakerSprite.z = 30000011
    dialogSpeakerSprite.setPosition(
        12 + dialogSpeakerSprite.width / 2,
        68 + dialogSpeakerSprite.height / 2
    )
    let remainingCharacters = dialogVisibleCharacters
    for (let lineIndex = 0; lineIndex < dialogVisibleLines.length; lineIndex++) {
        let line = dialogVisibleLines[lineIndex]
        let visibleCount = Math.min(line.length, remainingCharacters)
        remainingCharacters -= visibleCount
        if (visibleCount > 0) {
            let textSprite = fancyText.create(line.substr(0, visibleCount), 0, 15, customFont.shrewey)
            textSprite.setFlag(SpriteFlag.RelativeToCamera, true)
            textSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
            textSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
            textSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
            textSprite.z = 30000011
            textSprite.setPosition(
                12 + textSprite.width / 2,
                82 + lineIndex * 10 + textSprite.height / 2
            )
            dialogTextSprites.push(textSprite)
        }
    }
}
function drawCharacterDialogUI() {
    if (!dialogActive) {
        return
    }
    uiCanvas.image.fillRect(4, 63, 152, 54, 1)
    uiCanvas.image.drawRect(4, 63, 152, 54, 15)
    uiCanvas.image.drawRect(6, 65, 148, 50, 7)
    updateCharacterDialogTextSprites()
}
function drawLevelClock() {
    let showClock = activeZoneName != "" && !hubMode &&
        !levelMapMode && !levelIntroMode && !resultsMode && menuScreen == ""
    if (!showClock) {
        if (levelClockSprite) {
            sprites.destroy(levelClockSprite)
            levelClockSprite = null
            levelClockLabel = ""
        }
        return
    }
    let now = game.runtime()
    let elapsedMilliseconds = levelTimerFrozen
        ? levelCompletionTimeSeconds * 1000
        : now - levelStartTime
    if (!levelTimerFrozen && menuPauseStartedAt > 0) {
        elapsedMilliseconds -= now - menuPauseStartedAt
    }
    if (!levelTimerFrozen && dialogPauseActive) {
        elapsedMilliseconds -= now - dialogPauseStartedAt
    }
    let elapsedSeconds = Math.max(0, Math.idiv(elapsedMilliseconds, 1000))
    let minutes = Math.idiv(elapsedSeconds, 60)
    let seconds = elapsedSeconds % 60
    let label = (dialogActive ? "PAUSED " : "") +
        (minutes < 10 ? "0" : "") + minutes + ":" +
        (seconds < 10 ? "0" : "") + seconds
    if (label != levelClockLabel) {
        if (levelClockSprite) {
            sprites.destroy(levelClockSprite)
        }
        levelClockLabel = label
        levelClockSprite = fancyText.create(label, 0, dialogActive ? 6 : 15, customFont.shrewey)
        levelClockSprite.setFlag(SpriteFlag.RelativeToCamera, true)
        levelClockSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
        levelClockSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
        levelClockSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
        levelClockSprite.z = 30000010
    }
    let clockX = scene.screenWidth() - levelClockSprite.width - 6
    let clockY = 3
    levelClockSprite.setPosition(
        clockX + levelClockSprite.width / 2,
        clockY + levelClockSprite.height / 2
    )
}
function playRandomEndOfLevelConversation() {
    let momHappy = shrewMomPortrait[0]
    let momMad = shrewMomPortrait[1]
    let momSurprised = shrewMomPortrait[2]
    let conversations: CharacterDialogLine[][] = [
        [
            makeCharacterDialogLine("I've been lookin all over for you boys!", "Mrs Shrew", momMad),
            makeCharacterDialogLine("Sorry, Mom.", "Babies", babyPortrait),
            makeCharacterDialogLine("Let's get ready for your party.", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("YAY!!!", "Babies", babyPortrait)
        ],
        [
            makeCharacterDialogLine("You're all grounded.", "Mrs Shrew", momMad),
            makeCharacterDialogLine("Awwww, why!?", "Babies", babyPortrait),
            makeCharacterDialogLine("Because I said so.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("Why did y'all run off like that!?", "Mrs Shrew", momMad),
            makeCharacterDialogLine("We wanted to get Archie a gift.", "Babies", babyPortrait),
            makeCharacterDialogLine("What about the one we picked out at Chewy's Gift Shop?", "Mrs Shrew", momSurprised),
            makeCharacterDialogLine("Oh yeah...", "Babies", babyPortrait)
        ],
        [
            makeCharacterDialogLine("You're all grounded.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("Sorry we ran off, Mommy.", "Babies", babyPortrait),
            makeCharacterDialogLine("I forgive you.", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("Mommy, can we get...", "Babies", babyPortrait),
            makeCharacterDialogLine("Don't start.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("I'm so glad you girls are safe!", "Mrs Shrew", momSurprised),
            makeCharacterDialogLine("Are we going to be late to the party, Mom?", "Babies", babyPortrait),
            makeCharacterDialogLine("Not if we hurry. Let's go!", "Mrs Shrew", momHappy)
        ],
        [
            makeCharacterDialogLine("There y'all are!", "Mrs Shrew", momSurprised),
            makeCharacterDialogLine("There YOU ALL are!", "Babies", babyPortrait),
            makeCharacterDialogLine("Please don't run off again.", "Mrs Shrew", momMad),
            makeCharacterDialogLine("Please DO NOT run off again.", "Babies", babyPortrait),
            makeCharacterDialogLine("Try me.", "Mrs Shrew", momMad),
            makeCharacterDialogLine(". . .", "Babies", babyPortrait)
        ],
        [
            makeCharacterDialogLine("Everybody here?", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("One, two, three, four, five!", "Babies", babyPortrait),
            makeCharacterDialogLine("Good. Now stay where I can see you.", "Mrs Shrew", momHappy)
        ],
        [
            makeCharacterDialogLine("Can we have a party before the party?", "Babies", babyPortrait),
            makeCharacterDialogLine("That's what we call getting ready!", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("I said stay where I could see you.", "Mrs Shrew", momMad),
            makeCharacterDialogLine("You can see us now!", "Babies", babyPortrait),
            makeCharacterDialogLine("No TV for any of you.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("We brought you something!", "Babies", babyPortrait),
            makeCharacterDialogLine("Is it your brushed teeth and combed hair?", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("...", "Babies", babyPortrait),
            makeCharacterDialogLine("As I thought.", "Mrs Shrew", momSurprised),
        ],
        [
            makeCharacterDialogLine("Did anyone get hurt?", "Mrs Shrew", momSurprised),
            makeCharacterDialogLine("Nope! Nope! Nu-uh! Nope! Nada!", "Babies", babyPortrait),
            makeCharacterDialogLine("Did anyone get muddy?", "Mrs Shrew", momMad),
            makeCharacterDialogLine("...", "Babies", babyPortrait)
        ],
        [
            makeCharacterDialogLine("We were practicing our surprise!", "Babies", babyPortrait),
            makeCharacterDialogLine("And the surprise was you disappearing?", "Mrs Shrew", momSurprised)
        ],
        [
            makeCharacterDialogLine("Next time, tell me before you go adventuring.", "Mrs Shrew", momMad),
            makeCharacterDialogLine("Can we go adventuring together?", "Babies", babyPortrait),
            makeCharacterDialogLine("That's a much better idea.", "Mrs Shrew", momHappy)
        ],
        [
            makeCharacterDialogLine("Are you all ready?", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("Ready!", "Babies", babyPortrait),
            makeCharacterDialogLine("Then it's party time!", "Mrs Shrew", momHappy)
        ],
        [
            makeCharacterDialogLine("Mom, which one of us is your favorite?", "Babies", babyPortrait),
            makeCharacterDialogLine("The one listening right now.", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("That's all of us!", "Babies", babyPortrait),
            makeCharacterDialogLine("Convenient.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("Don't scare me like that again.", "Mrs Shrew", momMad),
            makeCharacterDialogLine("Okay, next time we'll be sneakier.", "Babies", babyPortrait),
            makeCharacterDialogLine("That's not what I meant.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("Did you learn anything from all this?", "Mrs Shrew", momSurprised),
            makeCharacterDialogLine("Yes, we did, mommy!", "Babies", babyPortrait),
            makeCharacterDialogLine("What did you learn?", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("We should bring snacks next time!", "Babies", babyPortrait),
            makeCharacterDialogLine("There won't BE a next time.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("What were y'all thinking, running off?", "Mrs Shrew", momMad),
            makeCharacterDialogLine(". . .", "Babies", babyPortrait),
            makeCharacterDialogLine("Right.", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("Why did y'all run off like that?", "Mrs Shrew", momMad),
            makeCharacterDialogLine("We were playing follow the leader...", "Babies", babyPortrait),
            makeCharacterDialogLine("when brother brought us here.", "Babies", babyPortrait),
            makeCharacterDialogLine("Ok. I'm just glad y'all are safe.", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("WE FOUND A STICK!", "Babies", babyPortrait),
            makeCharacterDialogLine(". . .", "Mrs Shrew", momMad)
        ],
        [
            makeCharacterDialogLine("Can we still go to Archie's Party?", "Babies", babyPortrait),
            makeCharacterDialogLine("Yes, we're still going.", "Mrs Shrew", momHappy),
            makeCharacterDialogLine("Can we wander off again?", "Babies", babyPortrait),
            makeCharacterDialogLine("What do you think?", "Mrs Shrew", momMad),
            makeCharacterDialogLine("YAY!!! Come on guys, lets...", "Babies", babyPortrait),
            makeCharacterDialogLine("Nope. Wrong idea.", "Mrs Shrew", momMad)
        ],
    ]
    let conversation = conversations[randint(0, conversations.length - 1)]
    for (let line of conversation) {
        showCharacterDialog(line.text, line.speaker, line.portrait)
    }
}
function clearGameTextSprites() {
    for (let textSprite of gameTextSprites) {
        sprites.destroy(textSprite)
    }
    gameTextSprites = []
    gameTextKey = ""
}
function renderGameText() {
    let key = ""
    for (let entry of gameTextEntries) {
        key += entry.text + "|" + entry.x + "|" + entry.y + "|" + entry.color + "|" +
            entry.alignment + "|" + entry.maxWidth + "|" + entry.tokenBox + "|" + entry.tokenOwned + ";"
    }
    if (key != gameTextKey) {
        clearGameTextSprites()
        gameTextKey = key
        for (let entry of gameTextEntries) {
            let textSprite = createFancyTextSprite(entry.text, entry.color)
            textSprite.setPosition(
                Math.idiv(scene.screenWidth(), 2),
                entry.y + textSprite.height / 2
            )
            gameTextSprites.push(textSprite)
        }
    }
    for (let index = 0; index < gameTextEntries.length; index++) {
        if (gameTextEntries[index].tokenBox) {
            let labelSprite = gameTextSprites[index]
            let tokenImage = assets.image`coin`
            let tokenBoxX = labelSprite.x + labelSprite.width / 2 + 3
            let tokenBoxY = labelSprite.y - labelSprite.height / 2
            uiCanvas.image.drawRect(tokenBoxX, tokenBoxY, tokenImage.width + 2, tokenImage.height + 2, 1)
            if (gameTextEntries[index].tokenOwned) {
                uiCanvas.image.drawImage(tokenImage, tokenBoxX + 1, tokenBoxY + 1)
            }
        }
    }
    gameTextEntries = []
}
function clearLevelNodeTextSprites() {
    for (let textSprite of levelNodeTextSprites) {
        sprites.destroy(textSprite)
    }
    levelNodeTextSprites = []
}
function clearResultTextSprites() {
    for (let textSprite of resultTextSprites) {
        sprites.destroy(textSprite)
    }
    resultTextSprites = []
    resultTextOffsetsX = []
    resultTextOffsetsY = []
}
function addResultText(text: string, offsetX: number, offsetY: number) {
    let textSprite = createFancyTextSprite(text, 1)
    textSprite.z = 20000001
    resultTextSprites.push(textSprite)
    resultTextOffsetsX.push(offsetX)
    resultTextOffsetsY.push(offsetY)
    positionResultText()
}
function positionResultText() {
    if (!resultCard) {
        return
    }
    for (let index = 0; index < resultTextSprites.length; index++) {
        resultTextSprites[index].setPosition(
            resultCard.x + resultTextOffsetsX[index],
            resultCard.y + resultTextOffsetsY[index]
        )
    }
}
function createCustomInstruments() {
    for (let value of songsList) {
        customInstruments.setWaveform(value, customInstruments.InstrumentId.Dog, customInstruments.Waveform.Triangle)
        customInstruments.setOctave(value, customInstruments.InstrumentId.Dog, 3)
        customInstruments.setVolume(value, customInstruments.InstrumentId.Dog, 37)
        customInstruments.setVibrato(value, customInstruments.InstrumentId.Dog, 1, 2)
        customInstruments.setWaveform(value, customInstruments.InstrumentId.Cat, customInstruments.Waveform.Pulse10)
        customInstruments.setOctave(value, customInstruments.InstrumentId.Cat, 5)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Cat, customInstruments.AmpEnvelopeParam.Attack, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Cat, customInstruments.AmpEnvelopeParam.Decay, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Cat, customInstruments.AmpEnvelopeParam.Release, 1000)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Cat, customInstruments.PitchEnvelopeParam.Attack, 10)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Cat, customInstruments.PitchEnvelopeParam.Decay, 0)
        customInstruments.setVibrato(value, customInstruments.InstrumentId.Cat, 8, 6)
        customInstruments.setWaveform(value, customInstruments.InstrumentId.Fish, customInstruments.Waveform.Pulse20)
        customInstruments.setOctave(value, customInstruments.InstrumentId.Fish, 2)
        customInstruments.setVolume(value, customInstruments.InstrumentId.Fish, 20)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Fish, customInstruments.AmpEnvelopeParam.Attack, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Fish, customInstruments.AmpEnvelopeParam.Decay, 5000)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Fish, customInstruments.AmpEnvelopeParam.Release, 100)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Fish, customInstruments.PitchEnvelopeParam.Attack, 10)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Fish, customInstruments.PitchEnvelopeParam.Decay, 0)
        customInstruments.setVibrato(value, customInstruments.InstrumentId.Fish, 10, 1)
        customInstruments.setWaveform(value, customInstruments.InstrumentId.Car, customInstruments.Waveform.Pulse10)
        customInstruments.setOctave(value, customInstruments.InstrumentId.Car, 2)
        customInstruments.setVolume(value, customInstruments.InstrumentId.Car, 70)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Car, customInstruments.AmpEnvelopeParam.Attack, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Car, customInstruments.AmpEnvelopeParam.Decay, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Car, customInstruments.AmpEnvelopeParam.Release, 200)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Car, customInstruments.PitchEnvelopeParam.Attack, 10)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Car, customInstruments.PitchEnvelopeParam.Decay, 100)
        customInstruments.setVibrato(value, customInstruments.InstrumentId.Car, 1, 0)
        customInstruments.setWaveform(value, customInstruments.InstrumentId.Cherry, customInstruments.Waveform.Sawtooth)
        customInstruments.setOctave(value, customInstruments.InstrumentId.Cherry, 3)
        customInstruments.setVolume(value, customInstruments.InstrumentId.Cherry, 50)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Cherry, customInstruments.AmpEnvelopeParam.Attack, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Cherry, customInstruments.AmpEnvelopeParam.Decay, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Cherry, customInstruments.AmpEnvelopeParam.Release, 100)
        customInstruments.setPitchEnvelopeAmount(value, customInstruments.InstrumentId.Cherry, 10)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Cherry, customInstruments.PitchEnvelopeParam.Attack, 100)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Cherry, customInstruments.PitchEnvelopeParam.Release, 100)
        customInstruments.setVibrato(value, customInstruments.InstrumentId.Cherry, 1, 0)
        customInstruments.setWaveform(value, customInstruments.InstrumentId.Duck, customInstruments.Waveform.Sawtooth)
        customInstruments.setOctave(value, customInstruments.InstrumentId.Duck, 3)
        customInstruments.setVolume(value, customInstruments.InstrumentId.Duck, 70)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Duck, customInstruments.AmpEnvelopeParam.Attack, 0)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Duck, customInstruments.AmpEnvelopeParam.Decay, 100)
        customInstruments.setAmpEnvelopeTime(value, customInstruments.InstrumentId.Duck, customInstruments.AmpEnvelopeParam.Release, 200)
        customInstruments.setPitchEnvelopeAmount(value, customInstruments.InstrumentId.Duck, 7)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Duck, customInstruments.PitchEnvelopeParam.Decay, 1000)
        customInstruments.setPitchEnvelopeTime(value, customInstruments.InstrumentId.Duck, customInstruments.PitchEnvelopeParam.Release, 100)
        customInstruments.setVibrato(value, customInstruments.InstrumentId.Duck, 6, 2)
    }
}
function drawSelectedLevelScore() {
    if (selectedLevelIndex >= levelsBeaten || selectedLevelIndex >= activeLevelTimes.length) {
        return
    }
    let elapsedSeconds = activeLevelTimes[selectedLevelIndex]
    let minutes = Math.idiv(elapsedSeconds, 60)
    let seconds = elapsedSeconds % 60
    let timeText = "Time: " + (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds
    let tokenLabel = timeText + "  Token:"
    let tokenImage = assets.image`coin`
    let tokenBoxY = scene.screenHeight() - tokenImage.height - 20
    addGameText(tokenLabel, 2, tokenBoxY + 2, 1, 0, 0, true)
}
function definesongs() {
    song_fast = customInstruments.makeSongWritable(music.createSong(hex`0096000408040600001c00010a006400f40164000004000000000000000000000000000500000425000000400004181d20244000600004191d202460007000041b1e22257000800005189c9f1e2401001c000f05001202c102c2010004050028000000640028000314000602000466000000080001240800100001201800200001252000280001242800300001203800400001254000440001224400480001244800500001205400580001205c006000012060006400012264006800012468006c0001256c00700001ab70007800012978007c00012402001c000c960064006d019001000478002c010000640032000000000a0600057e0000000200012204000600012408000a00012010001200012918001a00012020002200012224002600012428002a00012030003200012938003a00012040004200012244004600012448004a00012050005200012958005a00012060006400012264006800012468006c0001256c00700001ab70007200012978007c00012404001c00100500640000041e000004000000000000000000000000000a0400047e0000000200011108000a0001111000120001111600180001111c001e00011120002200011128002a0001113000320001113600380001113c003e00011440004200010d48004a00010d50005200010d56005800010d5c005e00010d60006200010f66006800010f6c006e00010f70007200010c7600780001907c007e00019307001c00020a006400f401640000040000000000000000000000000000000003e00004000500022024060007000220240c000d000220240e000f0002202414001500022024160017000220241c001d000220241e001f0002202424002500022024260027000220242c002d000220242e002f0002202434003500022024360037000220243c003d000220243e003f0002202444004500022024460047000220244c004d000220244e004f0002202454005500022024560057000220245c005d000220245e005f0002202464006500022024660067000220246c006d000220246e006f0002202474007500022024760077000220247c007d000220247e007f0002202409010e02026400000403780000040a000301000000640001c80000040100000000640001640000040100000000fa0004af00000401c80000040a00019600000414000501006400140005010000002c0104dc00000401fa0000040a0001c8000004140005d0076400140005d0070000c800029001f40105c201f4010a0005900114001400039001000005c201f4010500058403050032000584030000fa00049001000005c201f4010500058403c80032000584030500640005840300009001049001000005c201f4010500058403c80064000584030500c8000584030000f40105ac0d000404a00f00000a0004ac0d2003010004a00f0000280004ac0d9001010004a00f0000280002d00700040408070f0064000408070000c80003c800c8000e7d00c80019000e64000f0032000e78000000fa00032c01c8000ee100c80019000ec8000f0032000edc000000fa0003f401c8000ea901c80019000e90010f0032000ea4010000fa0001c8000004014b000000c800012c01000401c8000000c8000190010004012c010000c80002c800000404c8000f0064000496000000c80002c2010004045e010f006400042c010000640002c409000404c4096400960004f6090000f40102b80b000404b80b64002c0104f40b0000f401022003000004200300040a000420030000ea01029001000004900100040a000490010000900102d007000410d0076400960010d0070000c800e30100000100040001050802000300010504000500010506000700010508000900061500010405080a000b0001050c000d0001050e000f00010510001100030001051200130001051400150001051600170003110105180019000515000405081a001b0001051c001d00031101051d001e0001051e001f0001051f0020000105200021000300010522002300010524002500010526002700010528002900061500010405082a002b0001052c002d0001052e002f00010530003100030001053200330001053400350001053600370003110105380039000515000405083a003b0001053c003d0004110105093e003f000105400041000300010542004300010544004500010546004700010548004900061500010405084a004b0001054c004d00030f11054e004f000105500051000300010552005300010554005500010556005700040f110105580059000515000405085a005b0001055c005d00040f1101055e005f00010560006100030001056200630001056400650001056600670002110568006900070f1500010405086a006b0001056c006d00030f11056e006f00020405700071000300010572007300030f11057400750002040576007700040f1101057800790004150005087a007b000204057c007d00060f11010405097e007f00020405`))
    song_slow = customInstruments.makeSongWritable(music.createSong(assets.song`slow0`))
    song_forest = customInstruments.makeSongWritable(music.createSong(assets.song`walking`))
    song_worldComplete = customInstruments.makeSongWritable(music.createSong(assets.song`worldComplete`))
    song_swamp = customInstruments.makeSongWritable(music.createSong(assets.song`squampy`))
    song_encrypt = customInstruments.makeSongWritable(music.createSong(assets.song`encrypt`))
    song_pregame = customInstruments.makeSongWritable(music.createSong(assets.song`pregame`))
    song_slides = customInstruments.makeSongWritable(music.createSong(assets.song`slides`))
    song_happyBirthday = customInstruments.makeSongWritable(music.createSong(assets.song`HappyBirthday`))
    song_finale = customInstruments.makeSongWritable(music.createSong(assets.song`finale`))
    songsList = [song_fast, song_slow, song_forest, song_worldComplete, song_swamp, song_encrypt, song_pregame, song_slides, song_happyBirthday, song_finale]
}
function createMomShrew(location: tiles.Location, spawnOffsetX?: number) {
    cameraReframing = false
    bodySprite = sprites.create(getMomBodyImage(), SpriteKind.Player)
    bodySprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    tiles.placeOnTile(bodySprite, location)
    if (spawnOffsetX) {
        bodySprite.x += spawnOffsetX
    }
    legsAnchor = sprites.create(assets.image`point`, SpriteKind.Ignore)
    positionMomPart(legsAnchor, 0, 5)
    spriteutils.onSpriteUpdateInterval(legsAnchor, 10, function (sprite) {
        sprite.setPosition(bodySprite.x, bodySprite.y + 5)
    })
    headSprite = sprites.create(assets.image`head-down`, SpriteKind.Player)
    positionMomPart(headSprite, 4, -2)
    headSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    headSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    mainMoverControl = sprites.create(assets.image`headThing`, SpriteKind.Player)
    positionMomPart(mainMoverControl, 4, -2)
    scene.cameraFollowSprite(mainMoverControl)
    mainMoverControl.setFlag(SpriteFlag.Invisible, true)
    mainMoverControl.setFlag(SpriteFlag.GhostThroughSprites, true)
    mainMoverControl.z = 10000
    mainMoverControl.fx = 100
    mainMoverControl.fy = 100
    mainMoverControl.setStayInScreen(true)
    controller.moveSprite(mainMoverControl, 90, 60)
    spriteutils.onSpriteUpdateInterval(headSprite, 10, function (sprite) {
        if (resultsMode || ((cameraReframing || endingMode) && !endingMomWalking)) {
            return
        }
        if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > -20 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < 20) {
            sprite.setImage(headImgs[6])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > 25 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < 65) {
            sprite.setImage(headImgs[7])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > 70 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < 110) {
            sprite.setImage(headImgs[0])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > 115 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < 155) {
            sprite.setImage(headImgs[1])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > 160 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < 180) {
            sprite.setImage(headImgs[2])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > -155 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < -115) {
            sprite.setImage(headImgs[3])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > -110 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < -70) {
            sprite.setImage(headImgs[4])
        } else if (spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) > -65 && spriteutils.radiansToDegrees(spriteutils.angleFrom(bodySprite, sprite)) < -25) {
            sprite.setImage(headImgs[5])
        } else {

        }
        followTargetSmoothly(sprite, mainMoverControl, 120, 6, 2)
    })
    spriteRotation.continuouslyRotateTowardsWithOffset(bodySprite, headSprite, 0)
    ragdoll.connectSprites(
        headSprite,
        bodySprite,
        15,
        "shrewbody"
    )
    setUpTargets()
    setUpLegs()
    setUpTail()
    chain = [tailTarget]
}
function positionMomPart(sprite: Sprite, offsetX: number, offsetY: number) {
    sprite.setPosition(bodySprite.x + offsetX, bodySprite.y + offsetY)
    sprite.setVelocity(0, 0)
}
function followTargetSmoothly(follower: Sprite, target: Sprite, maxSpeed: number, response: number, deadZone: number) {
    let dx = target.x - follower.x
    let dy = target.y - follower.y
    let distance = Math.sqrt(dx * dx + dy * dy)
    let targetSpeed = Math.sqrt(target.vx * target.vx + target.vy * target.vy)
    if (distance <= deadZone && targetSpeed <= 1) {
        follower.setVelocity(0, 0)
        return
    }
    let vx = target.vx + dx * response
    let vy = target.vy + dy * response
    let speed = Math.sqrt(vx * vx + vy * vy)
    if (speed > maxSpeed) {
        vx = vx / speed * maxSpeed
        vy = vy / speed * maxSpeed
    }
    follower.setVelocity(vx, vy)
}
function recolorShrewImage(source: Image, targetColor: number): Image {
    let result = image.create(source.width, source.height)
    result.drawImage(source, 0, 0)
    if (targetColor != 14) {
        for (let x = 0; x < result.width; x++) {
            for (let y = 0; y < result.height; y++) {
                if (result.getPixel(x, y) == 14) {
                    result.setPixel(x, y, targetColor)
                }
            }
        }
    }
    return result
}
function recolorShrewImageList(source: Image[], targetColor: number): Image[] {
    let result: Image[] = []
    for (let sourceImage of source) {
        result.push(recolorShrewImage(sourceImage, targetColor))
    }
    return result
}
function outfitRecolorTarget(): number {
    if (equippedOutfit == 1) {
        return 10
    } else if (equippedOutfit == 3) {
        return 1
    } else if (equippedOutfit == 4) {
        return 2
    } else if (equippedOutfit == 5) {
        return 4
    }
    return 14
}
function getMomBodyImage(): Image {
    if (equippedOutfit == 0) {
        return [assets.image`bigLeaf`, assets.image`bigLe`]._pickRandom()
    } else if (equippedOutfit == 1) {
        return recolorShrewImage(assets.image`bodyRolly`, outfitRecolorTarget())
    } else if (equippedOutfit == 2) {
        return assets.image`bodyFlower`
    } else if (equippedOutfit == 4) {
        return assets.image`bodyCarman`
    }
    return recolorShrewImage(baseMomBodyImage, outfitRecolorTarget())
}
function getBabyBodyImage(): Image {
    if (equippedOutfit == 0) {
        return [assets.image`smallLeaf0`, assets.image`smallLeaf1`]._pickRandom()
    }
    if (equippedOutfit == 2 || equippedOutfit == 6) {
        return assets.image`babyBody`
    }
    return recolorShrewImage(assets.image`babyBody`, outfitRecolorTarget())
}
function recolorRenderedMomLegs() {
    let targetColor = outfitRecolorTarget()
    if (targetColor == 14 || !bodySprite) {
        return
    }
    let cameraLeft = scene.cameraProperty(CameraProperty.Left)
    let cameraTop = scene.cameraProperty(CameraProperty.Top)
    let left = Math.max(0, Math.floor(bodySprite.x - cameraLeft - 24))
    let right = Math.min(canvas.image.width - 1, Math.floor(bodySprite.x - cameraLeft + 24))
    let top = Math.max(0, Math.floor(bodySprite.y - cameraTop - 24))
    let bottom = Math.min(canvas.image.height - 1, Math.floor(bodySprite.y - cameraTop + 24))
    for (let x = left; x <= right; x++) {
        for (let y = top; y <= bottom; y++) {
            if (canvas.image.getPixel(x, y) == 14) {
                canvas.image.setPixel(x, y, targetColor)
            }
        }
    }
}
function refreshOutfitImages() {
    let targetColor = outfitRecolorTarget()
    headImgs = recolorShrewImageList(baseHeadImgs, targetColor)
    headBabyImgs = recolorShrewImageList(baseHeadBabyImgs, targetColor)
    if (bodySprite) {
        spriteRotation.setOriginalImage(bodySprite, getMomBodyImage())
    }
    if (headSprite && headImgs.length > 0) {
        headSprite.setImage(headImgs[0])
    }
    for (let rig of babyShrewRigs) {
        rig.body.setImage(getBabyBodyImage())
        if (headBabyImgs.length > 0) {
            rig.head.setImage(headBabyImgs[0])
        }
    }
}
function createBabyPart(image: Image) {
    let part = sprites.create(image, SpriteKind.BabyPart)
    part.setFlag(SpriteFlag.GhostThroughSprites, true)
    part.setFlag(SpriteFlag.GhostThroughTiles, true)
    part.setFlag(SpriteFlag.GhostThroughWalls, true)
    return part
}
function setupBabyShrew(body: Sprite, updateInterval?: number) {
    body.setImage(getBabyBodyImage())

    let head = createBabyPart(headBabyImgs[0])
    let rig: BabyShrewRig = {
        body: body,
        head: head,
        angle: 0
    }

    babyShrewRigs.push(rig)
    updateBabyShrewRig(rig)

    spriteutils.onSpriteUpdateInterval(body, updateInterval || 10, function (sprite) {
        updateBabyShrewRig(rig)
    })
}
function updateBabyShrewRig(rig: BabyShrewRig) {
    if (resultsMode) {
        return
    }
    let body = rig.body
    let angle = 0
    let chainIndex = chain.indexOf(body)
    if (chainIndex > 0) {
        angle = spriteutils.angleFrom(body, chain[chainIndex - 1])
    } else if (Math.abs(body.vx) + Math.abs(body.vy) > 1) {
        angle = Math.atan2(body.vy, body.vx)
    }
    let angleDegrees = spriteutils.radiansToDegrees(angle)
    let headIndex = -1
    if (angleDegrees > -20 && angleDegrees < 20) {
        headIndex = 6
    } else if (angleDegrees > 25 && angleDegrees < 65) {
        headIndex = 7
    } else if (angleDegrees > 70 && angleDegrees < 110) {
        headIndex = 0
    } else if (angleDegrees > 115 && angleDegrees < 155) {
        headIndex = 1
    } else if (angleDegrees > 160 || angleDegrees < -160) {
        headIndex = 2
    } else if (angleDegrees > -155 && angleDegrees < -115) {
        headIndex = 3
    } else if (angleDegrees > -110 && angleDegrees < -70) {
        headIndex = 4
    } else if (angleDegrees > -65 && angleDegrees < -25) {
        headIndex = 5
    }
    if (headIndex >= 0) {
        rig.head.setImage(headBabyImgs[headIndex])
    }
    rig.angle = angle
    spriteutils.placeAngleFrom(rig.head, angle, 4, body)
    rig.head.z = body.y + 1
}
function drawBabyTail(target: Image, rig: BabyShrewRig) {
    let tailLength = rig.body.width / 2 + 2
    let tailX = rig.body.x - Math.cos(rig.angle) * tailLength
    let tailY = rig.body.y - Math.sin(rig.angle) * tailLength
    let cameraLeft = scene.cameraProperty(CameraProperty.Left)
    let cameraTop = scene.cameraProperty(CameraProperty.Top)
    drawing.drawThickLine(
        target,
        drawing.createPoint(rig.body.x - cameraLeft, rig.body.y - cameraTop),
        drawing.createPoint(tailX - cameraLeft, tailY - cameraTop),
        1,
        11
    )
}
function collectedSpecialAnimation(sprite: Sprite) {
    sprite.setFlag(SpriteFlag.RelativeToCamera, true)
    sprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    sprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    sprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    sprite.setPosition(sprite.x - scene.cameraProperty(CameraProperty.Left), sprite.y - scene.cameraProperty(CameraProperty.Top))
    sprite.z = 2000000000000000000
    easing.blockEaseTo(sprite, 80, 40, 500, easing.Mode.OutQuad)
    easing.blockEaseScaleTo(sprite, 2, 500, easing.Mode.OutQuad, 1)
    timer.after(1500, function () {
        easing.blockEaseTo(sprite, 0, 0, 1000, easing.Mode.InBack)
        easing.blockEaseScaleTo(sprite, 0, 1000, easing.Mode.InBack, 2)
        timer.after(1000, function () {
            sprites.destroy(sprite)
        })
    })
}
function foundToken() {
    let pitches = [4000, 5000, 4000, 5000, 4000, 5000, 4000, 5000, 4000, 5000, 4000, 5000]
    let volumes = [255, 255, 220, 220, 180, 180, 140, 140, 100, 100, 50, 50]
    for (let round = 0; round < 2; round++) {
        for (let index = 0; index < pitches.length; index++) {
            let noteIndex = index
            timer.after(noteIndex * 44, function () {
                music.play(music.createSoundEffect(
                    WaveShape.Sawtooth,
                    pitches[noteIndex],
                    pitches[noteIndex],
                    volumes[noteIndex],
                    noteIndex == pitches.length - 1 ? 0 : volumes[noteIndex],
                    44,
                    SoundExpressionEffect.Vibrato,
                    InterpolationCurve.Linear
                ), music.PlaybackMode.InBackground)
            })
        }
    }
}
function jump() {
    music.play(music.createSoundEffect(
        WaveShape.Sawtooth,
        randint(300, 600),
        200,
        255,
        255,
        100,
        SoundExpressionEffect.None,
        InterpolationCurve.Linear
    ), music.PlaybackMode.InBackground)
    timer.after(90, function () {
        music.play(music.createSoundEffect(
            WaveShape.Sawtooth,
            200,
            randint(600, 1000),
            255,
            0,
            500,
            SoundExpressionEffect.None,
            InterpolationCurve.Linear
        ), music.PlaybackMode.InBackground)
    })
}
function squeeek() {
    music.play(music.createSoundEffect(
        WaveShape.Sawtooth,
        randint(2000, 4000),
        randint(3700, 5000),
        0,
        255,
        randint(50, 150),
        SoundExpressionEffect.None,
        InterpolationCurve.Linear
    ), music.PlaybackMode.InBackground)
}
function setIntroImage(source: Image) {
    let screenImage = image.create(scene.screenWidth(), scene.screenHeight())
    screenImage.fill(0)
    screenImage.drawImage(
        source,
        Math.idiv(scene.screenWidth() - source.width, 2),
        Math.idiv(scene.screenHeight() - source.height, 2)
    )
    introScreenSprite.setImage(screenImage)
}
function showTitleBackground() {
    introTitleSprite = sprites.create(assets.image`SHREWSACROWDTITLE`, SpriteKind.Screen)
    introTitleSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    introTitleSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    introTitleSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    introTitleSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    introTitleSprite.z = introScreenSprite.z - 1
    introTitleSprite.setPosition(Math.idiv(scene.screenWidth(), 2), Math.idiv(scene.screenHeight(), 2))
}
function playLoopingMusic(song: music.Playable) {
    music.stopAllSounds()
    activeMusicSong = song
    activeMusicLoops = true
    music.play(song, music.PlaybackMode.LoopingInBackground)
    music.setVolume(menuVolume)
}
function stopActiveMusic() {
    music.stopAllSounds()
    activeMusicSong = null
    activeMusicLoops = false
}
function playEndingMusicOnce(song: music.Playable) {
    music.stopAllSounds()
    activeMusicSong = song
    activeMusicLoops = false
    music.setVolume(menuVolume)
    music.play(song, music.PlaybackMode.InBackground)
}
function applyMenuVolume() {
    music.stopAllSounds()
    if (activeMusicSong) {
        if (activeMusicLoops) {
            music.play(activeMusicSong, music.PlaybackMode.LoopingInBackground)
        } else {
            music.play(activeMusicSong, music.PlaybackMode.UntilDone)
        }
    }
    music.setVolume(menuVolume)
}
function playWorldCompleteMusic() {
    music.stopAllSounds()
    activeMusicSong = song_worldComplete
    activeMusicLoops = false
    music.setVolume(menuVolume)
    worldCompleteSprite = sprites.create(assets.image`WORLDCOMPLETE`, SpriteKind.Screen)
    worldCompleteSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    worldCompleteSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    worldCompleteSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    worldCompleteSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    worldCompleteSprite.z = 29000000
    let targetX = Math.idiv(scene.screenWidth(), 2)
    let targetY = Math.idiv(scene.screenHeight(), 2)
    worldCompleteSprite.setPosition(-worldCompleteSprite.width / 2, targetY)
    easing.blockEaseTo(worldCompleteSprite, targetX, targetY, 700, easing.Mode.OutBack)
    music.play(song_worldComplete, music.PlaybackMode.UntilDone)
    timer.after(2000, function () {
        let finishedSprite = worldCompleteSprite
        if (finishedSprite) {
            easing.blockEaseTo(
                finishedSprite,
                scene.screenWidth() + finishedSprite.width / 2,
                finishedSprite.y,
                700,
                easing.Mode.InBack
            )
        }
        timer.after(700, function () {
            if (finishedSprite) {
                sprites.destroy(finishedSprite)
                if (worldCompleteSprite == finishedSprite) {
                    worldCompleteSprite = null
                }
            }
            playLoopingMusic(song_slow)
            worldCompleteSequenceActive = false
            if (pendingEndingSequence) {
                pendingEndingSequence = false
                startBirthdayPartyEnding()
            } else {
                playWorldGateUnlockAnimation()
            }
        })
    })
}
function startBirthdayPartyEnding() {
    endingMode = true
    endingMomWalking = false
    endingMomControlAtTarget = false
    color.startFadeFromCurrent(color.Black, 800)
    timer.after(800, function () {
        stopActiveMusic()
        destroyEverything()
        chain = []
        pendingZone = ""
        pendingHomeTransition = ""
        pendingGateUnlockWorld = ""
        activeZoneName = ""
        activeLevels = []
        activeLevelTimes = []
        activeLevelTokens = []
        interactionMessage = ""
        uiMessage = ""
        levelMapMode = false
        levelIntroMode = false
        resultsMode = false
        hubMode = false
        homeMode = false
        homeTransitionActive = false
        tiles.setCurrentTilemap(tileUtil.cloneMap(birthdayPartyMap))
        scene.setBackgroundColor(7)
        let momLocation = tiles.getTileLocation(1, 3)
        let targetLocation = tiles.getTileLocation(6, 4)
        let bearLocation = tiles.getTileLocation(8, 2)
        let dogLocation = tiles.getTileLocation(12, 4)
        createMomShrew(momLocation)
        endingMomFrozen = true
        controller.moveSprite(mainMoverControl, 0, 0)
        mainMoverControl.setVelocity(0, 0)
        tiles.setTileAt(momLocation, assets.tile`floor`)
        tiles.setTileAt(targetLocation, assets.tile`floor`)
        let bear = sprites.create(assets.image`bearDad`, SpriteKind.NPC)
        tiles.placeOnTile(bear, bearLocation)
        bear.setFlag(SpriteFlag.GhostThroughSprites, true)
        bear.setFlag(SpriteFlag.GhostThroughTiles, true)
        bear.setFlag(SpriteFlag.GhostThroughWalls, true)
        bear.z = bear.y
        let dog = sprites.create(assets.image`dogMom`, SpriteKind.NPC)
        tiles.placeOnTile(dog, dogLocation)
        dog.setFlag(SpriteFlag.GhostThroughSprites, true)
        dog.setFlag(SpriteFlag.GhostThroughTiles, true)
        dog.setFlag(SpriteFlag.GhostThroughWalls, true)
        dog.z = dog.y
        tiles.setTileAt(bearLocation, assets.tile`floor`)
        tiles.setTileAt(dogLocation, assets.tile`floor`)
        createEndingLeaves()
        let cameraAnchor = sprites.create(image.create(1, 1), SpriteKind.EndingCamera)
        cameraAnchor.setFlag(SpriteFlag.Invisible, true)
        cameraAnchor.setFlag(SpriteFlag.GhostThroughSprites, true)
        cameraAnchor.setFlag(SpriteFlag.GhostThroughTiles, true)
        cameraAnchor.setFlag(SpriteFlag.GhostThroughWalls, true)
        cameraAnchor.setPosition(8 * 16 + 8, 3 * 16 + 8)
        scene.cameraFollowSprite(cameraAnchor)
        setGameplaySpritesHidden(false)
        color.startFadeFromCurrent(color.originalPalette, 800)
        timer.after(800, function () {
            timer.after(100, function () {
                moveEndingMomToTarget(targetLocation)
            })
        })
    })
}
function moveEndingMomToTarget(target: tiles.Location) {
    let targetX = target.column * 16 + 8
    let targetY = target.row * 16 + 8
    cameraReframing = true
    endingMomWalking = true
    endingMomFrozen = false
    endingMomControlAtTarget = false
    controller.moveSprite(mainMoverControl, 0, 0)
    let controlTargetX = targetX + 8
    waitForEndingMomToArrive(target, controlTargetX, targetY)
}
function waitForEndingMomToArrive(target: tiles.Location, targetX: number, targetY: number) {
    if (!endingMomWalking || !mainMoverControl) {
        return
    }
    let dx = targetX - mainMoverControl.x
    let dy = targetY - mainMoverControl.y
    let distance = Math.sqrt(dx * dx + dy * dy)
    if (distance <= 3) {
        mainMoverControl.setVelocity(0, 0)
        if (!endingMomControlAtTarget) {
            endingMomControlAtTarget = true
            timer.after(250, function () {
                if (!endingMode) {
                    return
                }
                endingMomWalking = false
                cameraReframing = false
                endingMomFrozen = true
                mainMoverControl.setVelocity(0, 0)
                controller.moveSprite(mainMoverControl, 0, 0)
                headSprite.setVelocity(0, 0)
                bodySprite.setVelocity(0, 0)
                tiles.setTileAt(target, assets.tile`floor`)
                playBirthdayPartyDialogSequence()
            })
        }
        return
    }
    mainMoverControl.setVelocity(dx / distance * 60, dy / distance * 60)
    timer.after(25, function () {
        waitForEndingMomToArrive(target, targetX, targetY)
    })
}
function playBirthdayPartyDialogSequence() {
    playLoopingMusic(song_happyBirthday)
    showCharacterDialog("Hey Mrs Shrew! You made it, Ha Ha!", "Mr Bear", bearDadPortrait[0])
    showCharacterDialog("Yes, I did! Ha Ha!", "Mrs Shrew", shrewMomPortrait[0])
    pause(500)
    showCharacterDialog("You made it here jussst in time!", "Mrs Snake", snakeMomPortrait[0])
    showCharacterDialog("Thank you, Mrs Snake.", "Mrs Shrew", shrewMomPortrait[0])
    pause(500)
    showCharacterDialog("Where are your kids, Mrs Shrew?", "Mrs Dog", dogMomPortrait[0])
    stopActiveMusic()
    pause(1000)
    let columns = 10
    let rows = 18
    endingBabyTargetXs = []
    endingBabyTargetYs = []
    let momX = bodySprite.x
    let cameraTop = scene.cameraProperty(CameraProperty.Top)
    let topY = cameraTop + 8
    let rowSpacing = (scene.screenHeight() - 16) / (rows - 1)
    for (let column = 0; column < columns; column++) {
        for (let row = 0; row < rows; row++) {
            endingBabyTargetXs.push(momX - 17 - column * 6 + randint(-2, 2))
            endingBabyTargetYs.push(topY + row * rowSpacing + randint(-2, 2))
        }
    }
    for (let index = endingBabyTargetXs.length - 1; index > 0; index--) {
        let swapIndex = randint(0, index)
        let swapX = endingBabyTargetXs[index]
        let swapY = endingBabyTargetYs[index]
        endingBabyTargetXs[index] = endingBabyTargetXs[swapIndex]
        endingBabyTargetYs[index] = endingBabyTargetYs[swapIndex]
        endingBabyTargetXs[swapIndex] = swapX
        endingBabyTargetYs[swapIndex] = swapY
    }
    for (let shakeStep = 0; shakeStep < 100; shakeStep++) {
        scheduleEndingShake(shakeStep)
    }
    timer.after(3000, function () {
        spawnEndingBaby(0, endingBabyTargetXs.length)
    })

}
function scheduleEndingShake(shakeStep: number) {
    timer.after(shakeStep * 100, function () {
        scene.cameraShake(Math.min(5, 1 + Math.idiv(shakeStep, 8)), 150)
    })
}
function spawnEndingBaby(index: number, total: number) {
    if (index >= total) {
        return
    }
    let baby = sprites.create(assets.image`babyBody`, SpriteKind.baby)
    setupBabyShrew(baby)
    baby.setFlag(SpriteFlag.GhostThroughSprites, true)
    baby.setFlag(SpriteFlag.GhostThroughTiles, true)
    baby.setFlag(SpriteFlag.GhostThroughWalls, true)
    let targetX = endingBabyTargetXs[index]
    let targetY = endingBabyTargetYs[index]
    baby.setPosition(
        scene.cameraProperty(CameraProperty.Left) - baby.width,
        targetY
    )
    baby.z = targetY
    easing.blockEaseTo(baby, targetX, targetY, 650, easing.Mode.OutBack)
    if (index == total - 1) {
        timer.after(800, function () {
            showCharacterDialog("HAPPY BIRTHDAY, ARCHIE!!!", "Baby Shrews", babyPortrait)
            pause(1000)
            showCharacterDialog("ARFF! Thanks guys!", "Archie", assets.image`archiePortrait`)
            playEndingMusicOnce(song_finale)
            timer.after(11000, function () {
                showEndingThankYouImage()
            })

        })
    } else {
        timer.after(randint(10, 45), function () {
            spawnEndingBaby(index + 1, total)
        })
    }
}
function showEndingThankYouImage() {
    color.startFadeFromCurrent(color.Black, 2000)
    timer.after(2000, function () {
        if (endingImageSprite) {
            sprites.destroy(endingImageSprite)
        }
        endingImageSprite = sprites.create(assets.image`THANKSEND`, SpriteKind.Screen)
        endingImageSprite.setFlag(SpriteFlag.RelativeToCamera, true)
        endingImageSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
        endingImageSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
        endingImageSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
        endingImageSprite.z = 29000000
        endingImageSprite.setPosition(
            Math.idiv(scene.screenWidth(), 2),
            Math.idiv(scene.screenHeight(), 2)
        )
        color.startFadeFromCurrent(color.originalPalette, 2000)
        timer.after(8000, function () {
            showEndingMoreImage()
        })
    })
}
function showEndingMoreImage() {
    color.startFadeFromCurrent(color.Black, 500)
    timer.after(500, function () {
        if (endingImageSprite) {
            sprites.destroy(endingImageSprite)
        }
        endingImageSprite = sprites.create(assets.image`THERESMORE`, SpriteKind.Screen)
        endingImageSprite.setFlag(SpriteFlag.RelativeToCamera, true)
        endingImageSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
        endingImageSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
        endingImageSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
        endingImageSprite.z = 29000000
        endingImageSprite.setPosition(
            Math.idiv(scene.screenWidth(), 2),
            Math.idiv(scene.screenHeight(), 2)
        )
        color.startFadeFromCurrent(color.originalPalette, 500)
        timer.after(5000, function () {
            color.startFadeFromCurrent(color.Black, 500)
            timer.after(500, function () {
                sprites.destroy(endingImageSprite)
                endingImageSprite = null
                endingMode = false
                color.startFadeFromCurrent(color.originalPalette, 500)
                returnToMainMenu()
            })
        })
    })
}
function playActiveWorldMusic() {
    if (activeZoneName == "Forest") {
        playLoopingMusic(song_forest)
    } else if (activeZoneName == "Swamp") {
        playLoopingMusic(song_swamp)
    } else if (activeZoneName == "Crypts") {
        playLoopingMusic(song_encrypt)
    }
}
function showGameMenu(fromGame: boolean) {
    menuOpenedFromGame = fromGame
    menuScreen = "main"
    menuSelection = 0
    if (introTitleSprite) {
        introTitleSprite.setFlag(SpriteFlag.Invisible, false)
    }
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    setGameplaySpritesHidden(true)
}
function openSquirrelShopMenu() {
    interactionMessage = ""
    pendingHomeTransition = ""
    pendingZone = ""

    menuOpenedFromGame = true
    menuScreen = "shop"
    menuSelection = 0
    squirrelShopInputReadyAt = game.runtime() + 500
    if (activeZoneName != "" && !hubMode && !levelMapMode &&
        !levelIntroMode && !resultsMode && !levelCompletePending && menuPauseStartedAt == 0) {
        menuPauseStartedAt = game.runtime()
    }
    clearMenuCarousel()
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    setGameplaySpritesHidden(true)
}
function countFoundTokens(): number {
    let total = 0
    for (let found of forestLevelTokens) {
        if (found) {
            total++
        }
    }
    for (let found of swampLevelTokens) {
        if (found) {
            total++
        }
    }
    for (let found of cryptsLevelTokens) {
        if (found) {
            total++
        }
    }
    if (activeZoneName != "" && !hubMode && tokenCollected &&
        levelCounter >= 0 && levelCounter < activeLevelTokens.length &&
        !activeLevelTokens[levelCounter]) {
        total++
    }
    return total
}
function closeGameMenu() {
    interactionMessage = ""
    menuScreen = ""
    clearMenuCarousel()
    clearCreditsRoll()
    if (introTitleSprite) {
        introTitleSprite.setFlag(SpriteFlag.Invisible, true)
    }
    if (menuPauseStartedAt > 0) {
        levelStartTime += game.runtime() - menuPauseStartedAt
        menuPauseStartedAt = 0
    }
    if (menuOpenedFromGame) {
        setGameplaySpritesHidden(levelMapMode || levelIntroMode || resultsMode)
        if (mainMoverControl && !levelMapMode && !levelIntroMode && !resultsMode) {
            controller.moveSprite(mainMoverControl, 90, 60)
            mainMoverControl.setVelocity(0, 0)
        }
    } else {
        setGameplaySpritesHidden(false)
        if (mainMoverControl) {
            controller.moveSprite(mainMoverControl, 90, 60)
            mainMoverControl.setVelocity(0, 0)
        }
    }
    menuOpenedFromGame = false
}
function saveWorldProgress(key: string, progress: WorldProgress, levelCount: number) {
    settings.writeNumber(key + ".beaten", progress.levelsBeaten)
    let times: number[] = []
    let tokens: number[] = []
    for (let index = 0; index < levelCount; index++) {
        times.push(progress.times[index] || 0)
        tokens.push(progress.tokens[index] ? 1 : 0)
    }
    settings.writeNumberArray(key + ".times", times)
    settings.writeNumberArray(key + ".tokens", tokens)
}
function readWorldProgress(key: string, levelCount: number): WorldProgress {
    let savedBeaten = settings.readNumber(key + ".beaten") || 0
    let savedTimes = settings.readNumberArray(key + ".times")
    let savedTokens = settings.readNumberArray(key + ".tokens")
    let progress: WorldProgress = {
        levelsBeaten: Math.max(0, Math.min(levelCount, Math.floor(savedBeaten))),
        times: [],
        tokens: []
    }
    for (let index = 0; index < levelCount; index++) {
        let time = savedTimes && index < savedTimes.length ? savedTimes[index] : 0
        let token = savedTokens && index < savedTokens.length ? savedTokens[index] : 0
        progress.times.push(time >= 0 && time < 1000000000 ? Math.floor(time) : 0)
        progress.tokens.push(token > 0)
    }
    return progress
}
function saveProgress() {
    saveWorldProgress("progress.forest", {
        levelsBeaten: forestLevelsBeaten,
        times: forestLevelTimes,
        tokens: forestLevelTokens
    }, forestLevels.length)
    saveWorldProgress("progress.swamp", {
        levelsBeaten: swampLevelsBeaten,
        times: swampLevelTimes,
        tokens: swampLevelTokens
    }, swampLevels.length)
    saveWorldProgress("progress.crypts", {
        levelsBeaten: cryptsLevelsBeaten,
        times: cryptsLevelTimes,
        tokens: cryptsLevelTokens
    }, cryptsLevels.length)
}
function saveActiveLevelCompletion() {
    let progressTimes: number[] = []
    let progressTokens: boolean[] = []
    for (let index = 0; index < activeLevels.length; index++) {
        progressTimes.push(index == levelCounter
            ? levelCompletionTimeSeconds
            : activeLevelTimes[index] || 0)
        progressTokens.push(index == levelCounter
            ? tokenCollected || activeLevelTokens[index]
            : !!activeLevelTokens[index])
    }
    let key = activeZoneName == "Forest" ? "progress.forest" :
        activeZoneName == "Swamp" ? "progress.swamp" : "progress.crypts"
    saveWorldProgress(key, {
        levelsBeaten: Math.max(levelsBeaten, levelCounter + 1),
        times: progressTimes,
        tokens: progressTokens
    }, activeLevels.length)
}
function loadProgress() {
    let forest = readWorldProgress("progress.forest", forestLevels.length)
    forestLevelsBeaten = forest.levelsBeaten
    forestLevelTimes = forest.times
    forestLevelTokens = forest.tokens
    let swamp = readWorldProgress("progress.swamp", swampLevels.length)
    swampLevelsBeaten = swamp.levelsBeaten
    swampLevelTimes = swamp.times
    swampLevelTokens = swamp.tokens
    let crypts = readWorldProgress("progress.crypts", cryptsLevels.length)
    cryptsLevelsBeaten = crypts.levelsBeaten
    cryptsLevelTimes = crypts.times
    cryptsLevelTokens = crypts.tokens
}
function startNewGame() {
    if (newGameSlideshowActive) {
        return
    }
    forestLevelsBeaten = 0
    swampLevelsBeaten = 0
    cryptsLevelsBeaten = 0
    forestLevelTimes = []
    forestLevelTokens = []
    swampLevelTimes = []
    swampLevelTokens = []
    cryptsLevelTimes = []
    cryptsLevelTokens = []
    equippedOutfit = 6
    settings.writeNumber("outfit.equipped", equippedOutfit)
    settings.writeNumber("outfit.initialized", 1)
    refreshOutfitImages()
    saveProgress()
    levelsBeaten = 0
    levelCounter = 0
    levelMapMode = false
    levelIntroMode = false
    resultsMode = false
    hubMode = true
    activeLevels = []
    activeLevelTimes = []
    activeLevelTokens = []
    activeZoneName = ""
    pendingZone = ""
    pendingHomeTransition = ""
    pendingGateUnlockWorld = ""
    interactionMessage = ""
    levelCompletePending = false
    menuPauseStartedAt = 0
    homeMode = true
    destroyEverything()
    tiles.setCurrentTilemap(tileUtil.cloneMap(homeMap))
    spawnSquirrelShop()
    createMomShrew(tiles.getTileLocation(8, 8))
    tiles2()
    clearMenuCarousel()
    menuScreen = "newGameIntro"
    newGameSlideshowActive = true
    playLoopingMusic(song_slides)
    showNewGameSlide(0)
}
function createEndingLeaves() {
    let leafColumns = [3, 5, 9, 11, 13]
    let leafRows = [2, 5, 3, 6, 4]
    for (let index = 0; index < leafColumns.length; index++) {
        let leafImage = index % 2 == 0 ? assets.image`smallLeaf0` : assets.image`smallLeaf1`
        let leaf = sprites.create(leafImage, SpriteKind.plant)
        tiles.placeOnTile(leaf, tiles.getTileLocation(leafColumns[index], leafRows[index]))
        leaf.setFlag(SpriteFlag.GhostThroughSprites, true)
        leaf.setFlag(SpriteFlag.GhostThroughTiles, true)
        leaf.setFlag(SpriteFlag.GhostThroughWalls, true)
        leaf.z = -10
        spriteRotation.setRotation(leaf, randint(0, 360))
    }
}
function shakeNewGameSlide() {
    scene.cameraShake(2, 1500)
    for (let step = 0; step < 10; step++) {
        timer.after(step * 50, function () {
            if (newGameSlideSprite) {
                newGameSlideSprite.setPosition(
                    Math.idiv(scene.screenWidth(), 2) + randint(-4, 4),
                    Math.idiv(scene.screenHeight(), 2) + randint(-4, 4)
                )
            }
        })
    }
    timer.after(1500, function () {
        if (newGameSlideSprite) {
            newGameSlideSprite.setPosition(
                Math.idiv(scene.screenWidth(), 2),
                Math.idiv(scene.screenHeight(), 2)
            )
        }
    })
}
function showNewGameSlide(index: number) {
    color.startFadeFromCurrent(color.Black, 500)
    timer.after(500, function () {
        if (newGameSlideSprite) {
            sprites.destroy(newGameSlideSprite)
            newGameSlideSprite = null
        }
        if (index >= newGameSlideImages.length) {
            newGameSlideshowActive = false
            menuOpenedFromGame = false
            closeGameMenu()
            playLoopingMusic(song_slow)
            newGameMoveHintVisible = false
            newGameEscapeMessageVisible = true
            if (mainMoverControl) {
                controller.moveSprite(mainMoverControl, 0, 0)
                mainMoverControl.setVelocity(0, 0)
            }
            timer.after(3000, function () {
                newGameEscapeMessageVisible = false
                if (mainMoverControl && homeMode && menuScreen == "") {
                    controller.moveSprite(mainMoverControl, 90, 60)
                    mainMoverControl.setVelocity(0, 0)
                }
                newGameMoveHintVisible = true
            })
            color.startFadeFromCurrent(color.originalPalette, 500)
            return
        }
        newGameSlideSprite = sprites.create(newGameSlideImages[index], SpriteKind.Cutscene)
        newGameSlideSprite.setFlag(SpriteFlag.RelativeToCamera, true)
        newGameSlideSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
        newGameSlideSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
        newGameSlideSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
        newGameSlideSprite.z = 20000000
        newGameSlideSprite.setPosition(
            Math.idiv(scene.screenWidth(), 2),
            Math.idiv(scene.screenHeight(), 2)
        )
        color.startFadeFromCurrent(color.originalPalette, 500)
        timer.after(1000, function () {
            let slideShownAt = game.runtime()
            if (index == 4) {
                showCharacterDialog(
                    "Archie invited y'all to his BIRTHDAY PARTY!",
                    "Mrs Shrew",
                    shrewMomPortrait[0]
                )
                shakeNewGameSlide()
                showCharacterDialog("YAY!!! WOPEE!! AHH!! WAHOO!!!", "Kids", babyPortrait)
            } else if (index == 5) {
                showCharacterDialog(
                    "Honey, the kids and I are gonna to get ready for...",
                    "Mrs Shrew",
                    shrewMomPortrait[2]
                )
            }
            let slideDuration = index == 3 ? 5000 : 3000
            let remainingSlideTime = Math.max(0, slideDuration - (game.runtime() - slideShownAt))
            timer.after(remainingSlideTime, function () {
                showNewGameSlide(index + 1)
            })
        })
    })
}
function selectGameMenuOption() {
    if (menuScreen == "main") {
        if (menuSelection == 0) {
            menuScreen = "start"
            menuSelection = 0
        } else if (menuSelection == 1) {
            menuScreen = "options"
            menuSelection = 0
        } else if (menuSelection == 2) {
            menuScreen = "howto"
        } else {
            menuScreen = "credits"
            startCreditsRoll()
        }
    } else if (menuScreen == "start") {
        let selectedOption = menuCarouselOptions()[menuSelection]
        if (selectedOption == "RESUME") {
            let resumeGameplay = menuOpenedFromGame
            closeGameMenu()
            if (!resumeGameplay) {
                playLoopingMusic(song_slow)
            }
        } else if (selectedOption == "NEW GAME") {
            startNewGame()
        } else {
            menuScreen = "main"
            menuSelection = 0
        }
    } else if (menuScreen == "pause") {
        if (menuSelection == 0) {
            menuReturnScreen = "pause"
            menuScreen = "pauseOptions"
            menuSelection = 0
        } else if (menuSelection == 1) {
            returnToMainMenu()
        } else {
            menuScreen = menuReturnScreen
            if (menuScreen == "") {
                closeGameMenu()
            } else {
                menuSelection = 0
            }
        }
    } else if (menuScreen == "shop") {
        let requirements = [2, 4, 6, 10, 14, 20, 0]
        if (menuSelection == 6 || countFoundTokens() >= requirements[menuSelection]) {
            equippedOutfit = menuSelection
            settings.writeNumber("outfit.equipped", equippedOutfit)
            settings.writeNumber("outfit.initialized", 1)
            closeGameMenu()
            refreshOutfitImages()
        }
    }
}
function moveGameMenuSelection(direction: number) {
    let optionCount = menuScreen == "main" ? 4 :
        menuScreen == "start" ? menuCarouselOptions().length :
            menuScreen == "pause" ? 3 :
                menuScreen == "shop" ? 7 : 0
    let nextSelection = menuSelection + direction
    if (optionCount > 0 && nextSelection >= 0 && nextSelection < optionCount) {
        menuCarouselMotionId++
        menuSelection = nextSelection
    }
}
function clearMenuCarousel() {
    menuCarouselMotionId++
    for (let optionSprite of menuCarouselSprites) {
        sprites.destroy(optionSprite)
    }
    menuCarouselSprites = []
    menuCarouselScreen = ""
    menuCarouselSelection = -1
}
function menuCarouselOptions(): string[] {
    if (menuScreen == "shop") {
        return ["LEAFY", "ROLLY", "FLOWER", "SNOWY", "CARMAN", "GOLDEN", "NONE"]
    } else if (menuScreen == "main") {
        return ["START", "OPTIONS", "HOW TO PLAY", "CREDITS"]
    } else if (menuScreen == "start") {
        let hasSavedProgress =
            (settings.readNumber("progress.forest.beaten") || 0) > 0 ||
            (settings.readNumber("progress.swamp.beaten") || 0) > 0 ||
            (settings.readNumber("progress.crypts.beaten") || 0) > 0
        return hasSavedProgress
            ? ["RESUME", "NEW GAME", "BACK"]
            : ["NEW GAME", "BACK"]
    } else if (menuScreen == "pause") {
        return ["OPTIONS", "MAIN MENU", "BACK"]
    }
    return []
}
function menuCarouselPositions(selection: number) {
    let positions: number[] = []
    let optionCount = menuCarouselSprites.length
    let centerX = Math.idiv(scene.screenWidth(), 2)
    let centerY = Math.idiv(scene.screenHeight(), 2) + 32
    let gap = 8
    for (let index = 0; index < optionCount; index++) {
        positions.push(centerX)
        menuCarouselSprites[index].setScale(index == selection ? 1.2 : 1)
        fancyText.setColor(menuCarouselSprites[index], index == selection ? 15 : 7)
    }
    for (let index = selection + 1; index < optionCount; index++) {
        positions[index] = positions[index - 1] +
            menuCarouselSprites[index - 1].width / 2 + gap +
            menuCarouselSprites[index].width / 2
    }
    for (let index = selection - 1; index >= 0; index--) {
        positions[index] = positions[index + 1] -
            menuCarouselSprites[index + 1].width / 2 - gap -
            menuCarouselSprites[index].width / 2
    }
    return { x: positions, y: centerY }
}
function updateMenuCarousel() {
    let options = menuCarouselOptions()
    if (options.length == 0) {
        clearMenuCarousel()
        return
    }
    if (menuCarouselScreen != menuScreen || menuCarouselSprites.length != options.length) {
        clearMenuCarousel()
        menuCarouselScreen = menuScreen
        for (let index = 0; index < options.length; index++) {
            let optionSprite = createFancyTextSprite(options[index], index == menuSelection ? 15 : 7)
            optionSprite.z = 30000002
            menuCarouselSprites.push(optionSprite)
        }
        menuCarouselSelection = -1
    }
    if (menuCarouselSelection == menuSelection) {
        return
    }
    let animateOptions = menuCarouselSelection >= 0
    menuCarouselSelection = menuSelection
    let targets = menuCarouselPositions(menuSelection)
    let motionId = menuCarouselMotionId
    for (let index = 0; index < menuCarouselSprites.length; index++) {
        let optionSprite = menuCarouselSprites[index]
        let targetX = targets.x[index]
        let targetY = targets.y
        if (!animateOptions) {
            optionSprite.setFlag(SpriteFlag.Invisible, false)
            optionSprite.setPosition(targetX, targetY)
        } else {
            optionSprite.setFlag(SpriteFlag.Invisible, false)
            easing.blockEaseTo(optionSprite, targetX, targetY, 320, easing.Mode.OutBack)
        }
    }
}
function backGameMenu() {
    if (menuScreen == "main") {
        return
    }
    if (menuScreen == "alert") {
        let returnToHubAfterAlert = menuAlertReturnsToHub
        menuAlertReturnsToHub = false
        if (returnToHubAfterAlert) {
            menuScreen = ""
            clearGameTextSprites()
            returnToHub()
        } else {
            closeGameMenu()
        }
    } else if (menuScreen == "pauseOptions") {
        menuScreen = "pause"
        menuSelection = 0
    } else if (menuScreen == "pause") {
        menuScreen = menuReturnScreen
        if (menuScreen == "") {
            closeGameMenu()
        }
    } else if (menuScreen == "shop") {
        closeGameMenu()
    } else {
        clearCreditsRoll()
        menuScreen = "main"
        menuSelection = 0
    }
}
function clearCreditsRoll() {
    for (let creditSprite of creditsRollSprites) {
        sprites.destroy(creditSprite)
    }
    creditsRollSprites = []
    creditsRollOffsets = []
    creditsRollIndented = []
    creditsRollActive = false
}
function startCreditsRoll() {
    clearCreditsRoll()
    let lines = [
        "CREATED BY BLADEr",
        "MAKECODE ARCADE",
        "",
        "PEOPLE WHO HELPED:",
        "ChimbroDaPro",
        "miguelsanto17598-gli",
        "AgentBoom",
        "",
        "PEOPLE WHO SUPPORTED:",
        "TeddyB",
        "kirbob",
        "TheGooberEarth",
        "VoxelMaster64",
        "engineer703",
        "CopySprite",
        "OriginalUsername",
        "Soleb244",
        "1978monkeynutze",
        "Sword_Studios",
        "UnsignedArduino",
        "Rune",
        "Octodemon",
        "",
        "Thank you all!"
    ]
    let rowOffset = 0
    for (let index = 0; index < lines.length; index++) {
        if (lines[index] == "") {
            rowOffset += 8
            continue
        }
        let creditSprite = createFancyTextSprite(lines[index], 15)
        creditSprite.z = 30000003
        creditsRollSprites.push(creditSprite)
        creditsRollOffsets.push(rowOffset)
        creditsRollIndented.push(
            (index >= 4 && index <= 6) || (index >= 9 && index <= 19)
        )
        rowOffset += 14
    }
    creditsRollStartAt = game.runtime()
    creditsRollEndOffset = rowOffset
    creditsRollActive = true
}
function updateCreditsRoll() {
    if (!creditsRollActive) {
        return
    }
    let scrollOffset = (game.runtime() - creditsRollStartAt) * 0.018
    let centerY = scene.screenHeight() + 12
    for (let index = 0; index < creditsRollSprites.length; index++) {
        let creditSprite = creditsRollSprites[index]
        let x = creditsRollIndented[index]
            ? 14 + creditSprite.width / 2
            : Math.idiv(scene.screenWidth(), 2)
        creditSprite.setPosition(x, centerY + creditsRollOffsets[index] - scrollOffset)
    }
    if (scrollOffset > scene.screenHeight() + 24 + creditsRollEndOffset) {
        clearCreditsRoll()
    }
}
function drawGameMenu() {
    let panel = uiCanvas.image
    updateMenuCarousel()
    if (menuScreen == "shop") {
        panel.fill(5)
        addGameText("OUTFIT SHOP", 0, 5, 15, 1, 150, false)
        let requirements = [2, 4, 6, 10, 14, 20, 0]
        let found = countFoundTokens()
        let requirementText = menuSelection == 6
            ? "A: WEAR"
            : found >= requirements[menuSelection]
                ? "A: WEAR"
                : "LOCKED - " + convertToText(requirements[menuSelection]) + " TOKENS"
        addGameText(convertToText(found) + "/20 TOKENS", 0, 16, 7, 1, 150, false)
        addGameText(requirementText, 0, 28, 7, 1, 150, false)
    } else if (menuScreen == "options" || menuScreen == "pauseOptions") {
        panel.fill(5)
        addGameText("VOLUME " + convertToText(menuVolume), 0, 42, 15, 1, 150, false)
        panel.drawRect(28, 60, 104, 8, 15)
        panel.fillRect(30, 62, Math.idiv(menuVolume * 100, 255), 4, 15)
    } else if (menuScreen == "howto") {
        panel.fill(5)
        clearMenuCarousel()
        addGameText("WASD TO MOVE", 8, 28, 15, 0, 144, false)
        addGameText("MENU TO OPEN GAME MENU", 8, 42, 15, 0, 144, false)
        addGameText("FIND ALL YOUR POOR", 8, 72, 15, 0, 144, false)
        addGameText("BABY SHREWS WHO HAVE", 8, 84, 15, 0, 144, false)
        addGameText("WANDERED OFF!", 8, 96, 15, 0, 144, false)
    } else if (menuScreen == "credits") {
        panel.fill(5)
        clearMenuCarousel()
        updateCreditsRoll()
    } else if (menuScreen == "alert") {
        clearMenuCarousel()
        addGameText(menuAlertTitle, 0, 38, 15, 1, 150, false)
        addGameText(menuAlertMessage, 0, 60, 15, 1, 150, false)
        addGameText("B: CONTINUE", 0, 92, 15, 1, 150, false)
    }
}
function showFancyAlert(title: string, message: string, returnToHubAfter: boolean) {
    menuAlertTitle = title
    menuAlertMessage = message
    menuAlertReturnsToHub = returnToHubAfter
    menuOpenedFromGame = true
    menuScreen = "alert"
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    setGameplaySpritesHidden(true)
}
function startGameFromTitle() {
    introMode = false
    introCanStart = false
    sprites.destroy(introScreenSprite)
    if (introTitleSprite) {
        introTitleSprite.setFlag(SpriteFlag.Invisible, false)
    }
    scene.setBackgroundColor(10)
    playLoopingMusic(song_slow)
    showGameMenu(false)
}
function waitForIntroButtonRelease() {
    if (controller.A.isPressed() || controller.B.isPressed() ||
        controller.left.isPressed() || controller.right.isPressed() ||
        controller.up.isPressed() || controller.down.isPressed() ||
        controller.menu.isPressed()) {
        timer.after(50, function () {
            waitForIntroButtonRelease()
        })
    } else {
        startGameFromTitle()
    }
}
function startGameIntro() {
    color.setPalette(color.Black)
    pause(1000)
    music.play(music.createSoundEffect(WaveShape.Square, 1, 0, 255, 255, 500, SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.UntilDone)
    music.play(music.createSoundEffect(WaveShape.Square, 1, 0, 255, 255, 1000, SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.UntilDone)
    introMode = true
    introCanStart = false
    introStartRequested = false
    setGameplaySpritesHidden(true)
    controller.moveSprite(mainMoverControl, 0, 0)
    mainMoverControl.setVelocity(0, 0)

    introScreenSprite = sprites.create(image.create(scene.screenWidth(), scene.screenHeight()), SpriteKind.Screen)
    introScreenSprite.setFlag(SpriteFlag.RelativeToCamera, true)
    introScreenSprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    introScreenSprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    introScreenSprite.setFlag(SpriteFlag.GhostThroughWalls, true)
    introScreenSprite.z = 20000000
    introScreenSprite.setPosition(Math.idiv(scene.screenWidth(), 2), Math.idiv(scene.screenHeight(), 2))
    setIntroImage(assets.image`BLADEr`)

    music.play(song_pregame, music.PlaybackMode.InBackground)
    music.setVolume(menuVolume)
    timer.after(1000, function () {
        color.startFadeFromCurrent(color.originalPalette, 2000)
        timer.after(7000, function () {
            color.startFadeFromCurrent(color.Black, 1900)
            timer.after(4500, function () {
                color.startFadeFromCurrent(color.White, 300)
                timer.after(250, function () {
                    showTitleBackground()
                    setIntroImage(assets.image`SHREWSACROWDGAME`)
                    color.setPalette(color.White)
                    timer.after(10, function () {
                        color.startFadeFromCurrent(color.originalPalette, 100)
                    })
                    music.play(song_fast, music.PlaybackMode.LoopingInBackground)
                    music.setVolume(menuVolume)
                    timer.after(4000, function () {
                        introCanStart = true
                    })
                })

            })
        })
    })
}
function playLevelIntro() {
    levelIntroMode = true
    levelMapMode = false
    interactionMessage = ""
    for (let node of levelNodes) {
        easing.blockEaseTo(node, node.x, -20, 500, easing.Mode.InBack)
    }
    timer.after(550, function () {
        createLevelNodes(0)
        uiMessage = activeZoneName + "-" + convertToText(selectedLevelIndex + 1)
        for (let index = 0; index < 5; index++) {
            timer.after(index * 350, function () {
                let paradeBaby = sprites.create(assets.image`shrewProp4`, SpriteKind.Cutscene)
                paradeBaby.setFlag(SpriteFlag.RelativeToCamera, true)
                paradeBaby.setFlag(SpriteFlag.GhostThroughSprites, true)
                paradeBaby.setFlag(SpriteFlag.GhostThroughTiles, true)
                paradeBaby.setFlag(SpriteFlag.GhostThroughWalls, true)
                paradeBaby.setPosition(-8, Math.idiv(scene.screenHeight(), 2))
                paradeBaby.setVelocity(45, 0)
                timer.after(4000, function () {
                    sprites.destroy(paradeBaby)
                })
            })
        }
        timer.after(6100, function () {
            sprites.destroyAllSpritesOfKind(SpriteKind.Cutscene)
            uiMessage = ""
            transitionIntoLevel()
        })
    })
}
function transitionIntoLevel() {
    color.startFadeFromCurrent(color.Black, 800)
    timer.after(800, function () {
        loadActiveLevel()
        color.startFadeFromCurrent(color.originalPalette, 800)
    })
}
let ohYeah = assets.image`img`
function easeCameraToShrewGroup() {
    if (!mainMoverControl || !bodySprite || !headSprite) {
        return
    }
    let shrewParts: Sprite[] = [bodySprite, headSprite]
    for (let index = 1; index < chain.length; index++) {
        let body = chain[index]
        shrewParts.push(body)
        let head = babyHeadForBody(body)
        if (head) {
            shrewParts.push(head)
        }
    }
    let minX = shrewParts[0].x - shrewParts[0].width / 2
    let maxX = shrewParts[0].x + shrewParts[0].width / 2
    let minY = shrewParts[0].y - shrewParts[0].height / 2
    let maxY = shrewParts[0].y + shrewParts[0].height / 2
    for (let index = 1; index < shrewParts.length; index++) {
        let part = shrewParts[index]
        minX = Math.min(minX, part.x - part.width / 2)
        maxX = Math.max(maxX, part.x + part.width / 2)
        minY = Math.min(minY, part.y - part.height / 2)
        maxY = Math.max(maxY, part.y + part.height / 2)
    }
    cameraReframing = true
    controller.moveSprite(mainMoverControl, 0, 0)
    mainMoverControl.setVelocity(0, 0)
    for (let index = 1; index < chain.length; index++) {
        chain[index].setVelocity(0, 0)
    }
    mainMoverControl.setStayInScreen(false)
    easing.blockEaseTo(
        mainMoverControl,
        (minX + maxX) / 2,
        (minY + maxY) / 2,
        1000,
        easing.Mode.OutQuad
    )
}
function showGoodJobCard() {
    resultsMode = true
    shrewCardParadeStarted = false
    controller.moveSprite(mainMoverControl, 0, 0)
    mainMoverControl.setVelocity(0, 0)
    if (!levelTimerFrozen) {
        levelCompletionTimeSeconds = Math.idiv(game.runtime() - levelStartTime, 1000)
        levelTimerFrozen = true
    }
    let elapsedSeconds = levelCompletionTimeSeconds
    saveActiveLevelCompletion()
    let minutes = Math.idiv(elapsedSeconds, 60)
    let seconds = elapsedSeconds % 60
    let timeText = (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds
    let cardImage = image.create(100, 100)
    cardImage.fill(8)
    cardImage.drawRect(0, 0, 100, 100, 1)
    cardImage.drawRect(2, 2, 96, 96, 1)
    timer.after(1200, function () {
        let card = sprites.create(cardImage, SpriteKind.Results)
        card.setFlag(SpriteFlag.RelativeToCamera, true)
        card.setFlag(SpriteFlag.GhostThroughSprites, true)
        card.setFlag(SpriteFlag.GhostThroughTiles, true)
        card.setFlag(SpriteFlag.GhostThroughWalls, true)
        card.z = 20000000
        resultCard = card
        clearResultTextSprites()
        addResultText("LEVEL", 0, -37)
        addResultText("COMPLETE!", 0, -24)
        let cardX = Math.idiv(scene.screenWidth(), 2)
        let cardY = Math.idiv(scene.screenHeight(), 2)
        card.setPosition(cardX, scene.screenHeight() + 50)
        easing.blockEaseTo(card, cardX, cardY, 1000, easing.Mode.OutBack)
        positionResultText()
        timer.after(1100, function () {
            addResultText("Time: " + timeText, 0, -7)
            addResultText("Secret Token:", 0, 12)
            if (tokenCollected) {
                let resultToken = sprites.create(assets.image`coin`, SpriteKind.Results)
                resultToken.setFlag(SpriteFlag.RelativeToCamera, true)
                resultToken.setFlag(SpriteFlag.GhostThroughSprites, true)
                resultToken.setFlag(SpriteFlag.GhostThroughTiles, true)
                resultToken.setFlag(SpriteFlag.GhostThroughWalls, true)
                resultToken.z = card.z + 1
                resultToken.setPosition(0, 0)
                resultToken.setScale(0)
                foundToken()
                let tokenX = card.x
                let tokenY = card.y + 32
                easing.blockEaseTo(resultToken, tokenX, tokenY, 1000, easing.Mode.OutBack)
                easing.blockEaseScaleTo(resultToken, 1, 1000, easing.Mode.OutQuad, 0)
                timer.after(1000, function () {
                    startShrewCardParade(card, resultToken)
                })
            } else {
                startShrewCardParade(card, null)
            }
        })
    })
}
function startShrewCardParade(card: Sprite, resultToken: Sprite) {
    let cameraLeft = scene.cameraProperty(CameraProperty.Left)
    let cameraTop = scene.cameraProperty(CameraProperty.Top)
    let momBody = sprites.create(getMomBodyImage(), SpriteKind.Results)
    let momHead = sprites.create(headImgs[0], SpriteKind.Results)
    momBody.setPosition(bodySprite.x - cameraLeft, bodySprite.y - cameraTop)
    momHead.setPosition(headSprite.x - cameraLeft, headSprite.y - cameraTop)
    momBody.setFlag(SpriteFlag.RelativeToCamera, true)
    momHead.setFlag(SpriteFlag.RelativeToCamera, true)
    momBody.setFlag(SpriteFlag.GhostThroughSprites, true)
    momBody.setFlag(SpriteFlag.GhostThroughTiles, true)
    momBody.setFlag(SpriteFlag.GhostThroughWalls, true)
    momBody.setVelocity(0, 0)
    momHead.setFlag(SpriteFlag.GhostThroughSprites, true)
    momHead.setFlag(SpriteFlag.GhostThroughTiles, true)
    momHead.setFlag(SpriteFlag.GhostThroughWalls, true)
    momHead.setVelocity(0, 0)
    momBody.setFlag(SpriteFlag.Invisible, false)
    momHead.setFlag(SpriteFlag.Invisible, false)
    momBody.z = card.z + 2
    momHead.z = card.z + 3
    spriteRotation.setRotation(momBody, -90)
    let paradeBodies: Sprite[] = [momBody]
    let paradeHeads: Sprite[] = [momHead]
    let paradeSprites: Sprite[] = [momBody, momHead]
    for (let index = 1; index < chain.length; index++) {
        let body = chain[index]
        let head = babyHeadForBody(body)
        let bodyScreenX = body.x - cameraLeft
        let bodyScreenY = body.y - cameraTop
        let headScreenX = head ? head.x - cameraLeft : 0
        let headScreenY = head ? head.y - cameraTop : 0
        body.setPosition(bodyScreenX, bodyScreenY)
        body.setFlag(SpriteFlag.RelativeToCamera, true)
        body.setFlag(SpriteFlag.GhostThroughSprites, true)
        body.setFlag(SpriteFlag.GhostThroughTiles, true)
        body.setFlag(SpriteFlag.GhostThroughWalls, true)
        body.setFlag(SpriteFlag.Invisible, false)
        body.setVelocity(0, 0)
        body.setKind(SpriteKind.Results)
        body.z = card.z + 2
        body.setImage(getBabyBodyImage())
        paradeSprites.push(body)
        if (head) {
            head.setPosition(headScreenX, headScreenY)
            head.setFlag(SpriteFlag.RelativeToCamera, true)
            head.setFlag(SpriteFlag.GhostThroughSprites, true)
            head.setFlag(SpriteFlag.GhostThroughTiles, true)
            head.setFlag(SpriteFlag.GhostThroughWalls, true)
            head.setFlag(SpriteFlag.Invisible, false)
            head.setVelocity(0, 0)
            head.setImage(headBabyImgs[0])
            head.setKind(SpriteKind.Results)
            head.z = card.z + 3
            paradeSprites.push(head)
        }
        paradeBodies.push(body)
        paradeHeads.push(head)
    }
    removeShrewRigPartsForCard()
    sprites.destroy(bodySprite)
    sprites.destroy(headSprite)
    shrewCardParadeStarted = true
    for (let index = 0; index < paradeBodies.length; index++) {
        let body = paradeBodies[index]
        let head = paradeHeads[index]
        let spread = paradeBodies.length > 1
            ? (index - (paradeBodies.length - 1) / 2) * 13
            : 0
        let targetX = card.x + spread
        let targetY = card.y - card.height / 2 - body.height / 2 + 3
        let headOffsetX = 0
        let headOffsetY = index == 0 ? 15 : 4
        timer.after(index * 100, function () {
            easing.blockEaseTo(body, targetX, targetY - 14, 350, easing.Mode.OutQuad)
            if (head) {
                easing.blockEaseTo(head, targetX + headOffsetX, targetY - 14 + headOffsetY, 350, easing.Mode.OutQuad)
            }
            timer.after(350, function () {
                easing.blockEaseTo(body, targetX, targetY, 250, easing.Mode.InQuad)
                if (head) {
                    easing.blockEaseTo(head, targetX + headOffsetX, targetY + headOffsetY, 250, easing.Mode.InQuad)
                }
            })
            timer.after(650, function () {
                body.setPosition(targetX, targetY)
                if (head) {
                    head.setPosition(targetX + headOffsetX, targetY + headOffsetY)
                }
            })
        })
    }
    let lastShrewLandingTime = (paradeBodies.length - 1) * 100 + 600
    timer.after(lastShrewLandingTime + 100, function () {
        timer.after(500, function () {
            playRandomEndOfLevelConversation()
            timer.after(1500, function () {
                let exitY = scene.screenHeight() + 60
                let shiftY = exitY - card.y
                color.startFadeFromCurrent(color.Black, 1000)
                easing.blockEaseTo(card, card.x, exitY, 1000, easing.Mode.InBack)
                if (resultToken) {
                    easing.blockEaseTo(resultToken, resultToken.x, resultToken.y + shiftY, 1000, easing.Mode.InBack)
                }
                for (let sprite of paradeSprites) {
                    easing.blockEaseTo(sprite, sprite.x, sprite.y + shiftY, 1000, easing.Mode.InBack)
                }
                timer.after(1000, function () {
                    sprites.destroy(card)
                    if (resultToken) {
                        sprites.destroy(resultToken)
                    }
                    destroyEverything()
                    chain = []
                    nextLevel()
                })
            })
        })
    })
}
function removeShrewRigPartsForCard() {
    for (let name of ragdoll.getRagdollNames()) {
        ragdoll.destroyRagdoll(name)
    }
    for (let softBody of softbodyList) {
        softbody.destroySoftBody(softBody)
    }
    softbodyList = []
    sprites.destroyAllSpritesOfKind(SpriteKind.Ignore)
    tailTarget = null
    frontlegsTarget = null
    backlegsTarget = null
    topleftTarget = null
    toprightTarget = null
    bottomleftTarget = null
    bottomrightTarget = null
    legsAnchor = null
}
function babyHeadForBody(body: Sprite) {
    for (let rig of babyShrewRigs) {
        if (rig.body == body) {
            return rig.head
        }
    }
    return null
}
function trillBlipSound(pitch: number) {
    blipSound(pitch)
}
function blipSound(pitch: number) {
    music.play(music.createSoundEffect(
        WaveShape.Sawtooth,
        1046 * pitch,
        1046 * pitch,
        255,
        200,
        100,
        SoundExpressionEffect.None,
        InterpolationCurve.Linear
    ), music.PlaybackMode.InBackground)
    timer.after(50, function () {
        music.play(music.createSoundEffect(
            WaveShape.Sawtooth,
            523 * pitch,
            523 * pitch,
            255,
            100,
            500,
            SoundExpressionEffect.None,
            InterpolationCurve.Linear
        ), music.PlaybackMode.InBackground)
    })
}
function setUpTail() {
    placeholder = sprites.create(img`
        . 
        `, SpriteKind.Ignore)
    positionMomPart(placeholder, -12, 0)
    item = softbody.createSoftBody(
        placeholder,
        3,
        8,
        false
    )
    sprites.destroy(placeholder)
    softbody.setMaxStretch(item, 1.1)
    softbody.setDamping(item, 0.8)
    softbody.setFillBetweenSegments(item, 11)
    softbodyList.push(item)
    for (let index = 0; index <= softbody.getSoftBodySegmentCount(item) - 1; index++) {
        let segment = softbody.getSegment(index, item)
        segment.setKind(SpriteKind.Ignore)
        segment.setFlag(SpriteFlag.GhostThroughWalls, true)
        positionMomPart(segment, -(index + 1) * 4, 0)
    }
    spriteutils.onSpriteUpdateInterval(softbody.getSegment(0, item), 10, function (sprite) {
        if (endingMomFrozen) {
            sprite.setVelocity(0, 0)
            return
        }
        spriteutils.moveTo(sprite, spriteutils.point(tailTarget.x, tailTarget.y), 10)
    })
}
function setUpTargets() {
    topleftTarget = sprites.create(assets.image`seg`, SpriteKind.Ignore)
    positionMomPart(topleftTarget, -8, -8)
    spriteutils.onSpriteUpdateInterval(topleftTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(bodySprite, headSprite) - spriteutils.degreesToRadians(30),
            15,
            legsAnchor
        )
    })
    toprightTarget = sprites.create(assets.image`seg`, SpriteKind.Ignore)
    positionMomPart(toprightTarget, 8, -8)
    spriteutils.onSpriteUpdateInterval(toprightTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(bodySprite, headSprite) + spriteutils.degreesToRadians(30),
            15,
            legsAnchor
        )
    })
    bottomleftTarget = sprites.create(assets.image`seg`, SpriteKind.Ignore)
    positionMomPart(bottomleftTarget, -8, 8)
    spriteutils.onSpriteUpdateInterval(bottomleftTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(headSprite, bodySprite) + spriteutils.degreesToRadians(60),
            10,
            legsAnchor
        )
    })
    bottomrightTarget = sprites.create(assets.image`seg`, SpriteKind.Ignore)
    positionMomPart(bottomrightTarget, 8, 8)
    spriteutils.onSpriteUpdateInterval(bottomrightTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(headSprite, bodySprite) - spriteutils.degreesToRadians(60),
            10,
            legsAnchor
        )
    })
    backlegsTarget = sprites.create(assets.image`legConnecter`, SpriteKind.Ignore)
    positionMomPart(backlegsTarget, -5, 0)
    backlegsTarget.z = 1000
    spriteutils.onSpriteUpdateInterval(backlegsTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(headSprite, bodySprite),
            5,
            legsAnchor
        )
    })
    frontlegsTarget = sprites.create(assets.image`legConnecter`, SpriteKind.Ignore)
    positionMomPart(frontlegsTarget, 5, 0)
    frontlegsTarget.z = 1000
    spriteutils.onSpriteUpdateInterval(frontlegsTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(bodySprite, headSprite),
            0,
            legsAnchor
        )
    })
    tailTarget = sprites.create(assets.image`legConnecter`, SpriteKind.Ignore)
    positionMomPart(tailTarget, -13, 0)
    spriteutils.onSpriteUpdateInterval(tailTarget, 10, function (sprite) {
        spriteutils.placeAngleFrom(
            sprite,
            spriteutils.angleFrom(headSprite, bodySprite),
            13,
            bodySprite
        )
    })
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.baby, function (sprite, otherSprite) {
    if (levelCompletePending || levelIntroMode || resultsMode) {
        return
    }
    otherSprite.setKind(SpriteKind.Player)
    chain.push(otherSprite)
    blipSound(chain.length * 0.2)
    if (chain.length >= 6) {
        levelCompletePending = true
        levelCompletionTimeSeconds = Math.max(0, Math.idiv(game.runtime() - levelStartTime, 1000))
        levelTimerFrozen = true
        controller.moveSprite(mainMoverControl, 0, 0)
        mainMoverControl.setVelocity(0, 0)
        timer.after(400, function () {
            easeCameraToShrewGroup()
        })
        timer.after(1500, function () {
            animateCollectedBaby(1)
        })

    } else {

    }
})
function animateCollectedBaby(index: number) {
    if (index >= chain.length) {
        timer.after(120, function () {
            showGoodJobCard()
        })
        return
    }
    let baby = chain[index]
    let startX = baby.x
    let startY = baby.y
    trillBlipSound((index + 1) * 0.2)
    easing.blockEaseTo(baby, startX, startY - 8, 120, easing.Mode.OutQuad)
    timer.after(120, function () {
        easing.blockEaseTo(baby, startX, startY, 120, easing.Mode.InQuad)
    })
    timer.after(120, function () {
        animateCollectedBaby(index + 1)
    })
}
function releaseChainFrom(index: number) {
    let releasedBabies: Sprite[] = []
    for (let releasedIndex = index; releasedIndex < chain.length; releasedIndex++) {
        releasedBabies.push(chain[releasedIndex])
    }
    chain.splice(index, chain.length - index)
    for (let releasedIndex = 0; releasedIndex < releasedBabies.length; releasedIndex++) {
        let releasedBaby = releasedBabies[releasedIndex]
        releasedBaby.setKind(SpriteKind.ReleasedBaby)
    }
}
function isSnakeTile(location: tiles.Location) {
    for (let snakeTile of snakeTiles) {
        if (tiles.tileAtLocationEquals(location, snakeTile)) {
            return true
        }
    }
    return false
}
function animateSnakeJump(jumpingBaby: Sprite, stagingX: number, stagingY: number, targetX: number, targetY: number, delay: number) {
    timer.after(delay, function () {
        easing.blockEaseTo(jumpingBaby, stagingX, stagingY, 220, easing.Mode.OutQuad)
        timer.after(220, function () {
            let arcX = (jumpingBaby.x + targetX) / 2
            let arcY = (jumpingBaby.y + targetY) / 2 - 20
            jump()
            easing.blockEaseTo(jumpingBaby, arcX, arcY, 300, easing.Mode.OutQuad)
            easing.blockEaseScaleTo(jumpingBaby, 1.5, 300, easing.Mode.OutQuad, 1)
            timer.after(300, function () {
                easing.blockEaseTo(jumpingBaby, targetX, targetY, 350, easing.Mode.InQuad)
                easing.blockEaseScaleTo(jumpingBaby, 1, 350, easing.Mode.InQuad, 1.5)
            })
        })
        timer.after(870, function () {
            jumpingBaby.setKind(SpriteKind.baby)
        })
    })
}
function checkSnakeTileMechanics() {
    if (menuScreen != "" || hubMode ||
        (activeZoneName != "Swamp" && activeZoneName != "Crypts") ||
        !mainMoverControl || !headSprite || levelMapMode || levelIntroMode ||
        resultsMode || levelCompletePending || dialogActive) {
        return
    }
    if (Math.abs(mainMoverControl.vx) > Math.abs(mainMoverControl.vy) && Math.abs(mainMoverControl.vx) > 1) {
        lastMoveTileDX = mainMoverControl.vx > 0 ? 1 : -1
        lastMoveTileDY = 0
    } else if (Math.abs(mainMoverControl.vy) > 1) {
        lastMoveTileDX = 0
        lastMoveTileDY = mainMoverControl.vy > 0 ? 1 : -1
    }
    if (activeZoneName == "Swamp") {
        for (let index = 1; index < chain.length; index++) {
            let follower = chain[index]
            let followerLocation = tiles.getTileLocation(Math.floor(follower.x / 16), Math.floor(follower.y / 16))
            if (tiles.tileAtLocationEquals(followerLocation, mudTile)) {
                releaseChainFrom(index)
                break
            }
        }
    }
    if (lastMoveTileDX == 0 && lastMoveTileDY == 0 || chain.length <= 1) {
        return
    }
    let wallColumn = Math.floor((headSprite.x + lastMoveTileDX * headSprite.width / 2 - (lastMoveTileDX < 0 ? 1 : 0)) / 16)
    let wallRow = Math.floor((headSprite.y + lastMoveTileDY * headSprite.height / 2 - (lastMoveTileDY < 0 ? 1 : 0)) / 16)
    let wallLocation = tiles.getTileLocation(wallColumn, wallRow)
    if (!tiles.tileAtLocationIsWall(wallLocation) || !isSnakeTile(wallLocation)) {
        lastSnakeWallColumn = -1
        lastSnakeWallRow = -1
        return
    }
    if (wallColumn == lastSnakeWallColumn && wallRow == lastSnakeWallRow) {
        return
    }
    let landingColumn = wallColumn + lastMoveTileDX
    let landingRow = wallRow + lastMoveTileDY
    let landingLocation = tiles.getTileLocation(landingColumn, landingRow)
    if (tiles.tileAtLocationIsWall(landingLocation)) {
        return
    }
    let targetX = wallColumn * 16 + 8 + lastMoveTileDX * 24
    let targetY = wallRow * 16 + 8 + lastMoveTileDY * 24
    let targetLocation = tiles.getTileLocation(Math.floor(targetX / 16), Math.floor(targetY / 16))
    if (tiles.tileAtLocationIsWall(targetLocation)) {
        return
    }
    lastSnakeWallColumn = wallColumn
    lastSnakeWallRow = wallRow
    let jumpingBabies: Sprite[] = []
    for (let index = 1; index < chain.length; index++) {
        jumpingBabies.push(chain[index])
    }
    chain.splice(1, chain.length - 1)
    for (let index = 0; index < jumpingBabies.length; index++) {
        let jumpingBaby = jumpingBabies[index]
        let spread = (index - (jumpingBabies.length - 1) / 2) * 4
        let stagingX = wallColumn * 16 + 8 - lastMoveTileDX * 8 - lastMoveTileDY * spread
        let stagingY = wallRow * 16 + 8 - lastMoveTileDY * 8 + lastMoveTileDX * spread
        let babyTargetX = targetX - lastMoveTileDY * spread
        let babyTargetY = targetY + lastMoveTileDX * spread
        jumpingBaby.setKind(SpriteKind.JumpingBaby)
        animateSnakeJump(jumpingBaby, stagingX, stagingY, babyTargetX, babyTargetY, index * 100)
    }
}
function isDirectionHeld(dx: number, dy: number) {
    if (dx > 0) {
        return controller.right.isPressed()
    } else if (dx < 0) {
        return controller.left.isPressed()
    } else if (dy > 0) {
        return controller.down.isPressed()
    }
    return controller.up.isPressed()
}
function startLavaBridge(lavaColumn: number, lavaRow: number, dx: number, dy: number, tileCount: number) {
    lavaCrossingActive = true
    lavaBridgeReady = false
    lavaBridgeFirstBabyIndex = chain.length - tileCount
    lavaCrossingDX = dx
    lavaCrossingDY = dy
    lavaCrossingEndX = lavaColumn * 16 + 8 + dx * (tileCount - 1) * 16
    lavaCrossingEndY = lavaRow * 16 + 8 + dy * (tileCount - 1) * 16
    controller.moveSprite(mainMoverControl, 0, 0)
    mainMoverControl.setVelocity(0, 0)
    let stagingX = lavaColumn * 16 + 8 - dx * 16
    let stagingY = lavaRow * 16 + 8 - dy * 16
    for (let step = 0; step < tileCount; step++) {
        let baby = chain[chain.length - 1 - step]
        let targetX = lavaColumn * 16 + 8 + dx * step * 16
        let targetY = lavaRow * 16 + 8 + dy * step * 16
        animateLavaBridgeJump(
            baby,
            stagingX,
            stagingY,
            targetX,
            targetY,
            step * lavaBabyJumpDuration
        )
    }
    timer.after(tileCount * lavaBabyJumpDuration, function () {
        lavaBridgeReady = true
        controller.moveSprite(mainMoverControl, 90, 60)
    })
}
function rejoinLavaBridgeBabies() {
    lavaBridgeReady = false
    controller.moveSprite(mainMoverControl, 0, 0)
    mainMoverControl.setVelocity(0, 0)
    let bridgeBabyCount = chain.length - lavaBridgeFirstBabyIndex
    for (let step = 0; step < bridgeBabyCount; step++) {
        let babyOrder = bridgeBabyCount - 1 - step
        let babyIndex = lavaBridgeFirstBabyIndex + babyOrder
        let spread = (babyOrder - (bridgeBabyCount - 1) / 2) * 3
        let targetX = lavaCrossingEndX + lavaCrossingDX * 16 - lavaCrossingDY * spread
        let targetY = lavaCrossingEndY + lavaCrossingDY * 16 + lavaCrossingDX * spread
        animateLavaRejoinJump(chain[babyIndex], targetX, targetY, step * lavaBabyJumpDuration)
    }
    let rejoinDuration = bridgeBabyCount > 0
        ? (bridgeBabyCount - 1) * lavaBabyJumpDuration + lavaBabyJumpDuration
        : 0
    timer.after(rejoinDuration, function () {
        lavaCrossingActive = false
        controller.moveSprite(mainMoverControl, 90, 60)
    })
}
function animateLavaBridgeJump(baby: Sprite, stagingX: number, stagingY: number, targetX: number, targetY: number, delay: number) {
    timer.after(delay, function () {
        easing.blockEaseTo(baby, stagingX, stagingY, 250, easing.Mode.OutQuad)
        timer.after(250, function () {
            jump()
            let arcX = (baby.x + targetX) / 2
            let arcY = (baby.y + targetY) / 2 - 24
            easing.blockEaseTo(baby, arcX, arcY, 250, easing.Mode.OutQuad)
            easing.blockEaseScaleTo(baby, 1.5, 250, easing.Mode.OutQuad, 1)
            timer.after(250, function () {
                easing.blockEaseTo(baby, targetX, targetY, 300, easing.Mode.InQuad)
                easing.blockEaseScaleTo(baby, 1, 300, easing.Mode.InQuad, 1.5)
            })
        })
    })
}
function animateLavaRejoinJump(baby: Sprite, targetX: number, targetY: number, delay: number) {
    timer.after(delay, function () {
        jump()
        let arcX = (baby.x + targetX) / 2
        let arcY = (baby.y + targetY) / 2 - 24
        easing.blockEaseTo(baby, arcX, arcY, 250, easing.Mode.OutQuad)
        easing.blockEaseScaleTo(baby, 1.5, 250, easing.Mode.OutQuad, 1)
        timer.after(250, function () {
            easing.blockEaseTo(baby, targetX, targetY, 300, easing.Mode.InQuad)
            easing.blockEaseScaleTo(baby, 1, 300, easing.Mode.InQuad, 1.5)
        })
    })
}
function lavaPatchLengthAhead(dx: number, dy: number) {
    let frontColumn = Math.floor((mainMoverControl.x + dx * (mainMoverControl.width / 2 + 1)) / 16)
    let frontRow = Math.floor((mainMoverControl.y + dy * (mainMoverControl.height / 2 + 1)) / 16)
    if (!tiles.tileAtLocationEquals(tiles.getTileLocation(frontColumn, frontRow), lavaTile)) {
        return 0
    }
    let tileCount = 0
    while (tiles.tileAtLocationEquals(
        tiles.getTileLocation(frontColumn + dx * tileCount, frontRow + dy * tileCount),
        lavaTile
    )) {
        tileCount++
    }
    return tileCount
}
function canFormLavaBridge(lavaColumn: number, lavaRow: number, dx: number, dy: number, tileCount: number) {
    if (chain.length - 1 < tileCount) {
        return false
    }
    let startLocation = tiles.getTileLocation(lavaColumn - dx, lavaRow - dy)
    let endLocation = tiles.getTileLocation(
        lavaColumn + dx * tileCount,
        lavaRow + dy * tileCount
    )
    if (!tiles.tileAtLocationEquals(startLocation, dirtTile) ||
        !tiles.tileAtLocationEquals(endLocation, dirtTile)) {
        return false
    }
    for (let index = 0; index < tileCount; index++) {
        let lavaLocation = tiles.getTileLocation(
            lavaColumn + dx * index,
            lavaRow + dy * index
        )
        if (!tiles.tileAtLocationEquals(lavaLocation, lavaTile)) {
            return false
        }
    }
    return true
}
function moveMomAwayFromLava(dx: number, dy: number) {
    mainMoverControl.x -= dx * 8
    mainMoverControl.y -= dy * 8
    headSprite.x -= dx * 8
    headSprite.y -= dy * 8
    lavaBlockedDX = dx
    lavaBlockedDY = dy
    if (dx != 0) {
        controller.moveSprite(mainMoverControl, 0, 60)
        mainMoverControl.vx = 0
    } else {
        controller.moveSprite(mainMoverControl, 90, 0)
        mainMoverControl.vy = 0
    }
}
function checkCryptsLavaMechanics() {
    if (menuScreen != "" || hubMode || activeZoneName != "Crypts" || !mainMoverControl || !headSprite ||
        !bodySprite || levelMapMode || levelIntroMode || resultsMode || levelCompletePending || dialogActive) {
        return
    }
    if (lavaCrossingActive) {
        if (!lavaBridgeReady) {
            return
        }
        let shrewClearedLava = lavaCrossingDX > 0 && tailTarget.x > lavaCrossingEndX + 8 ||
            lavaCrossingDX < 0 && tailTarget.x < lavaCrossingEndX - 8 ||
            lavaCrossingDY > 0 && tailTarget.y > lavaCrossingEndY + 8 ||
            lavaCrossingDY < 0 && tailTarget.y < lavaCrossingEndY - 8
        if (shrewClearedLava) {
            rejoinLavaBridgeBabies()
        }
        return
    }
    if (lavaBlockedDX != 0 || lavaBlockedDY != 0) {
        if (isDirectionHeld(lavaBlockedDX, lavaBlockedDY)) {
            return
        }
        controller.moveSprite(mainMoverControl, 90, 60)
        lavaBlockedDX = 0
        lavaBlockedDY = 0
    }
    let dx = 0
    let dy = 0
    if (controller.right.isPressed() && Math.abs(mainMoverControl.vx) >= Math.abs(mainMoverControl.vy)) {
        dx = 1
    } else if (controller.left.isPressed() && Math.abs(mainMoverControl.vx) >= Math.abs(mainMoverControl.vy)) {
        dx = -1
    } else if (controller.down.isPressed()) {
        dy = 1
    } else if (controller.up.isPressed()) {
        dy = -1
    } else if (Math.abs(mainMoverControl.vx) > Math.abs(mainMoverControl.vy) && Math.abs(mainMoverControl.vx) > 1) {
        dx = mainMoverControl.vx > 0 ? 1 : -1
    } else if (Math.abs(mainMoverControl.vy) > 1) {
        dy = mainMoverControl.vy > 0 ? 1 : -1
    }
    if (dx != 0) {
        lastMoveTileDX = dx
        lastMoveTileDY = 0
    } else if (dy != 0) {
        lastMoveTileDX = 0
        lastMoveTileDY = dy
    } else {
        return
    }
    dx = lastMoveTileDX
    dy = lastMoveTileDY
    let tileCount = lavaPatchLengthAhead(dx, dy)
    if (tileCount == 0) {
        return
    }
    let lavaColumn = Math.floor((mainMoverControl.x + dx * (mainMoverControl.width / 2 + 1)) / 16)
    let lavaRow = Math.floor((mainMoverControl.y + dy * (mainMoverControl.height / 2 + 1)) / 16)
    if (!canFormLavaBridge(lavaColumn, lavaRow, dx, dy, tileCount)) {
        moveMomAwayFromLava(dx, dy)
        return
    }
    lavaBlockedDX = 0
    lavaBlockedDY = 0
    startLavaBridge(lavaColumn, lavaRow, dx, dy, tileCount)
}
function pathCrossesMud(startX: number, startY: number, endX: number, endY: number) {
    let distance = Math.sqrt((endX - startX) * (endX - startX) + (endY - startY) * (endY - startY))
    let steps = Math.max(1, Math.ceil(distance / 4))
    for (let step = 0; step <= steps; step++) {
        let progress = step / steps
        let location = tiles.getTileLocation(
            Math.floor((startX + (endX - startX) * progress) / 16),
            Math.floor((startY + (endY - startY) * progress) / 16)
        )
        if (tiles.tileAtLocationEquals(location, mudTile)) {
            return true
        }
    }
    return false
}
function destroyEverything() {
    shrewCardParadeStarted = false
    endingMomWalking = false
    endingMomControlAtTarget = false
    endingMomFrozen = false
    clearGameTextSprites()
    clearLevelNodeTextSprites()
    clearResultTextSprites()
    resultCard = null
    for (let value of ragdoll.getRagdollNames()) {
        ragdoll.destroyRagdoll(value)
    }
    for (let value of softbodyList) {
        softbody.destroySoftBody(value)
    }
    sprites.destroyAllSpritesOfKind(SpriteKind.Player)
    sprites.destroyAllSpritesOfKind(SpriteKind.Projectile)
    sprites.destroyAllSpritesOfKind(SpriteKind.Food)
    sprites.destroyAllSpritesOfKind(SpriteKind.Enemy)
    sprites.destroyAllSpritesOfKind(SpriteKind.NPC)
    sprites.destroyAllSpritesOfKind(SpriteKind.Shopkeeper)
    sprites.destroyAllSpritesOfKind(SpriteKind.Token)
    sprites.destroyAllSpritesOfKind(SpriteKind.Ignore)
    sprites.destroyAllSpritesOfKind(SpriteKind.plant)
    sprites.destroyAllSpritesOfKind(SpriteKind.baby)
    sprites.destroyAllSpritesOfKind(SpriteKind.HomeBaby)
    sprites.destroyAllSpritesOfKind(SpriteKind.ReleasedBaby)
    sprites.destroyAllSpritesOfKind(SpriteKind.JumpingBaby)
    sprites.destroyAllSpritesOfKind(SpriteKind.Cutscene)
    sprites.destroyAllSpritesOfKind(SpriteKind.Results)
    sprites.destroyAllSpritesOfKind(SpriteKind.LevelNode)
    sprites.destroyAllSpritesOfKind(SpriteKind.BabyPart)
    sprites.destroyAllSpritesOfKind(SpriteKind.EndingCamera)
    characterFacingStates = []
    homeBabyStates = []
    homeBabySpawnPoints = []
    homeBabyJumpLoopId++
    homeBabySqueakLoopId++
    softbodyList = []
    babyShrewRigs = []
}
function nextLevel() {
    let worldWasComplete = levelsBeaten >= activeLevels.length
    activeLevelTimes[levelCounter] = levelCompletionTimeSeconds
    activeLevelTokens[levelCounter] = tokenCollected || activeLevelTokens[levelCounter]
    levelsBeaten = Math.max(levelsBeaten, levelCounter + 1)
    let worldJustCompleted = !worldWasComplete && levelsBeaten >= activeLevels.length
    pendingEndingSequence = worldJustCompleted && activeZoneName == "Crypts"
    if (activeZoneName == "Forest") {
        forestLevelsBeaten = levelsBeaten
    } else if (activeZoneName == "Swamp") {
        swampLevelsBeaten = levelsBeaten
    } else if (activeZoneName == "Crypts") {
        cryptsLevelsBeaten = levelsBeaten
    }
    saveProgress()
    if (worldJustCompleted && activeZoneName == "Forest") {
        pendingGateUnlockWorld = "swamp"
    } else if (worldJustCompleted && activeZoneName == "Swamp") {
        pendingGateUnlockWorld = "crypts"
    }
    if (!worldJustCompleted) {
        playLoopingMusic(song_slow)
    }
    destroyEverything()
    chain = []
    pendingHomeTransition = ""
    tiles.setCurrentTilemap(tileUtil.cloneMap(startPreLevel))
    setupWorldGateTiles()
    spawnSquirrelShop()
    hubMode = true
    homeMode = false
    let spawnLocations = tiles.getTilesByType(assets.tile`myTile0`)
    if (spawnLocations.length == 0) {
        color.startFadeFromCurrent(color.originalPalette, 800)
        showFancyAlert("Hub map", "Add a shrew start tile!", false)
        return
    }
    createMomShrew(spawnLocations[0], 30)
    tiles2()
    resultsMode = false
    hubMode = false
    if (worldJustCompleted) {
        worldCompleteSequenceActive = true
        music.stopAllSounds()
    }
    showLevelMap()
    color.startFadeFromCurrent(color.originalPalette, 800)
    if (worldJustCompleted) {
        timer.after(800, function () {
            playWorldCompleteMusic()
        })
    }
}
game.onUpdateInterval(50, function () {
    if (menuScreen != "" || levelMapMode || worldGateAnimationActive || endingMode) {
        return
    }
    if (homeMode) {
        pendingZone = ""
        let homeTransition = mainMoverControl
            ? getNearbyHomeTransition(mainMoverControl.x, mainMoverControl.y)
            : ""
        if (homeTransition != pendingHomeTransition) {
            pendingHomeTransition = homeTransition
            interactionMessage = homeTransition == "exit" ? "A: leave home" :
                mainMoverControl && isNearSquirrelShop(mainMoverControl.x, mainMoverControl.y)
                    ? "A: talk to Squirrel" : ""
        } else if (homeTransition == "" && mainMoverControl) {
            interactionMessage = isNearSquirrelShop(mainMoverControl.x, mainMoverControl.y)
                ? "A: talk to Squirrel" : ""
        }
        return
    }
    if (!hubMode || !mainMoverControl) {
        pendingZone = ""
        pendingHomeTransition = ""
        if (hubMode || !mainMoverControl || activeZoneName == "" ||
            levelIntroMode || resultsMode || levelCompletePending || dialogActive) {
            interactionMessage = ""
            return
        }
        let nearbyCharacter = getNearbyWorldCharacter(mainMoverControl.x, mainMoverControl.y)
        interactionMessage = nearbyCharacter == ""
            ? ""
            : "A: talk to " + nearbyCharacter
        return
    }
    let homeTransition = getNearbyHomeTransition(mainMoverControl.x, mainMoverControl.y)
    if (homeTransition == "enter") {
        pendingZone = ""
        pendingHomeTransition = "enter"
        interactionMessage = "A: enter home"
        return
    }
    if (isNearSquirrelShop(mainMoverControl.x, mainMoverControl.y)) {
        pendingZone = ""
        pendingHomeTransition = ""
        interactionMessage = "A: talk to Squirrel"
        return
    }
    if (interactionMessage == "A: talk to Squirrel") {
        interactionMessage = ""
    }
    if (pendingHomeTransition != "") {
        pendingHomeTransition = ""
        pendingZone = ""
        interactionMessage = ""
    }
    let zoneAtPlayer = getNearbyWorldZone(mainMoverControl.x, mainMoverControl.y)
    if (zoneAtPlayer != pendingZone) {
        pendingZone = zoneAtPlayer
        if (pendingZone == "forest") {
            interactionMessage = "Forest: A to enter"
        } else if (pendingZone == "swamp") {
            interactionMessage = isWorldUnlocked("swamp")
                ? "Swamp: A to enter"
                : ""
        } else if (pendingZone == "crypts") {
            interactionMessage = isWorldUnlocked("crypts")
                ? "Crypts: A to enter"
                : ""
        } else {
            interactionMessage = ""
        }
    }
})
function getNearbyWorldZone(playerX: number, playerY: number): string {
    let centerColumn = Math.floor(playerX / 16)
    let centerRow = Math.floor(playerY / 16)
    let closestZone = ""
    let closestDistance = 32 * 32 + 1
    for (let column = centerColumn - 3; column <= centerColumn + 3; column++) {
        for (let row = centerRow - 3; row <= centerRow + 3; row++) {
            let location = tiles.getTileLocation(column, row)
            let zone = ""
            if (tiles.tileAtLocationEquals(location, forestLevelEnterTile)) {
                zone = "forest"
            } else if (tiles.tileAtLocationEquals(location, swampLevelEnterTile) ||
                isBlockedGateRockAt(location, "swamp")) {
                zone = "swamp"
            } else if (tiles.tileAtLocationEquals(location, criptsLevelEnterTile) ||
                isBlockedGateRockAt(location, "crypts")) {
                zone = "crypts"
            }
            if (zone != "") {
                let tileLeft = column * 16
                let tileTop = row * 16
                let dx = Math.max(Math.max(tileLeft - playerX, 0), playerX - (tileLeft + 16))
                let dy = Math.max(Math.max(tileTop - playerY, 0), playerY - (tileTop + 16))
                let distance = dx * dx + dy * dy
                if (distance <= 32 * 32 && distance < closestDistance) {
                    closestDistance = distance
                    closestZone = zone
                }
            }
        }
    }
    return closestZone
}
function isWorldUnlocked(world: string): boolean {
    if (world == "swamp") {
        return forestLevelsBeaten >= forestLevels.length
    } else if (world == "crypts") {
        return forestLevelsBeaten >= forestLevels.length &&
            swampLevelsBeaten >= swampLevels.length
    }
    return world == "forest"
}
function captureGateRockLayout(gateLocations: tiles.Location[]): GateRockLayout {
    let locations: tiles.Location[] = []
    let originalTiles: Image[] = []
    let originalWalls: boolean[] = []
    let rockOffsetsX = [0, -1, -1, 0, 1, 1, 2, 2]
    let rockOffsetsY = [0, 0, 1, 1, 1, 0, 0, 1]
    for (let gateLocation of gateLocations) {
        for (let index = 0; index < rockOffsetsX.length; index++) {
            let location = tiles.getTileLocation(
                gateLocation.column + rockOffsetsX[index],
                gateLocation.row + rockOffsetsY[index]
            )
            locations.push(location)
            originalTiles.push(tiles.getTileAt(location.column, location.row))
            originalWalls.push(tiles.tileAtLocationIsWall(location))
        }
    }
    return {
        locations: locations,
        originalTiles: originalTiles,
        originalWalls: originalWalls
    }
}
function applyGateRockLayout(layout: GateRockLayout, blocked: boolean) {
    for (let index = 0; index < layout.locations.length; index++) {
        tiles.setTileAt(
            layout.locations[index],
            blocked ? swampGateRockTile : layout.originalTiles[index]
        )
        tiles.setWallAt(
            layout.locations[index],
            blocked ? true : layout.originalWalls[index]
        )
    }
}
function isBlockedGateRockAt(location: tiles.Location, world: string): boolean {
    if (isWorldUnlocked(world) && pendingGateUnlockWorld != world) {
        return false
    }
    if (!tiles.tileAtLocationEquals(location, swampGateRockTile)) {
        return false
    }
    let layout = world == "swamp" ? swampGateRockLayout : cryptsGateRockLayout
    for (let rockLocation of layout.locations) {
        if (rockLocation.column == location.column && rockLocation.row == location.row) {
            return true
        }
    }
    return false
}
function setupWorldGateTiles() {
    swampGateLocations = tiles.getTilesByType(swampLevelEnterTile)
    cryptsGateLocations = tiles.getTilesByType(criptsLevelEnterTile)
    swampGateRockLayout = captureGateRockLayout(swampGateLocations)
    cryptsGateRockLayout = captureGateRockLayout(cryptsGateLocations)
    let swampBlocked = !isWorldUnlocked("swamp") || pendingGateUnlockWorld == "swamp"
    let cryptsBlocked = !isWorldUnlocked("crypts") || pendingGateUnlockWorld == "crypts"
    applyGateRockLayout(swampGateRockLayout, swampBlocked)
    applyGateRockLayout(cryptsGateRockLayout, cryptsBlocked)
}
function startWorldGateUnlockPreview() {
    if (!hubMode || homeMode || levelMapMode || menuScreen != "" ||
        worldCompleteSequenceActive || newGameSlideshowActive || worldGateAnimationActive) {
        return
    }
    if (swampGateLocations.length == 0) {
        showFancyAlert("World gate", "Add the Swamp entry tile!", false)
        return
    }
    gateAnimationPreviewActive = true
    pendingGateUnlockWorld = "swamp"
    applyGateRockLayout(swampGateRockLayout, true)
    playWorldGateUnlockAnimation()
}
function playWorldGateUnlockAnimation() {
    if (pendingGateUnlockWorld == "") {
        return
    }
    let gateLocations = pendingGateUnlockWorld == "swamp" ? swampGateLocations : cryptsGateLocations
    if (gateLocations.length == 0) {
        worldGateAnimationActive = false
        pendingGateUnlockWorld = ""
        showFancyAlert("World gate", "Add the next world's entry tile!", false)
        return
    }
    worldGateAnimationActive = true
    levelMapMode = false
    hubMode = true
    activeLevels = []
    activeLevelTimes = []
    activeLevelTokens = []
    activeZoneName = ""
    pendingZone = ""
    pendingHomeTransition = ""
    interactionMessage = ""
    uiMessage = ""
    createLevelNodes(0)
    clearGameTextSprites()
    setGameplaySpritesHidden(false)
    if (mainMoverControl) {
        controller.moveSprite(mainMoverControl, 0, 0)
        mainMoverControl.setVelocity(0, 0)
    }

    let rockTile = pendingGateUnlockWorld == "swamp" ? swampGateRockTile : cryptsGateRockTile
    let gateLocation = gateLocations[0]
    let gateRockLayout = pendingGateUnlockWorld == "swamp"
        ? swampGateRockLayout
        : cryptsGateRockLayout
    let gateX = gateLocation.column * 16 + 8
    let gateY = gateLocation.row * 16 + 8
    let rockOffsetsX = [0, -1, -1, 0, 1, 1, 2, 2]
    let rockOffsetsY = [0, 0, 1, 1, 1, 0, 0, 1]
    color.startFadeFromCurrent(color.Black, 500)
    timer.after(500, function () {
        let camera = sprites.create(image.create(1, 1), SpriteKind.GateAnimation)
        camera.setFlag(SpriteFlag.Invisible, true)
        camera.setFlag(SpriteFlag.GhostThroughSprites, true)
        camera.setFlag(SpriteFlag.GhostThroughTiles, true)
        camera.setFlag(SpriteFlag.GhostThroughWalls, true)
        camera.setPosition(
            scene.cameraProperty(CameraProperty.X),
            scene.cameraProperty(CameraProperty.Y)
        )
        scene.cameraFollowSprite(camera)
        easing.blockEaseTo(camera, gateX, gateY, 1000, easing.Mode.OutQuad)
        color.startFadeFromCurrent(color.originalPalette, 500)
        timer.after(1000, function () {
            let rockSprites: Sprite[] = []
            let rockLocations: tiles.Location[] = []
            let rockOriginalTiles: Image[] = []
            let rockOriginalWalls: boolean[] = []
            let rockTargetXs: number[] = []
            let rockTargetYs: number[] = []
            for (let index = 0; index < rockOffsetsX.length; index++) {
                let rockX = gateX + rockOffsetsX[index] * 16
                let rockY = gateY + rockOffsetsY[index] * 16
                let rockLocation = gateRockLayout.locations[index]
                rockLocations.push(rockLocation)
                rockOriginalTiles.push(gateRockLayout.originalTiles[index])
                rockOriginalWalls.push(gateRockLayout.originalWalls[index])
                tiles.setWallAt(rockLocation, true)
                let rock = sprites.create(rockTile, SpriteKind.GateAnimation)
                rock.setFlag(SpriteFlag.GhostThroughSprites, true)
                rock.setFlag(SpriteFlag.GhostThroughTiles, true)
                rock.setFlag(SpriteFlag.GhostThroughWalls, true)
                rock.z = 30000030
                rock.setPosition(rockX, rockY)
                rockSprites.push(rock)
                rockTargetXs.push(rockX)
                rockTargetYs.push(rockY)
            }
            let randomShrewImages: Image[] = [
                assets.image`randShrew0`,
                assets.image`randShrew2`,
                assets.image`randShrew3`
            ]
            let availableRockIndexes: number[] = []
            for (let index = 0; index < rockSprites.length; index++) {
                availableRockIndexes.push(index)
            }
            let swarmState: GateBabySwarmState = {
                rockSprites: rockSprites,
                rockLocations: rockLocations,
                rockOriginalTiles: rockOriginalTiles,
                rockOriginalWalls: rockOriginalWalls,
                rockTargetXs: rockTargetXs,
                rockTargetYs: rockTargetYs,
                availableRockIndexes: availableRockIndexes,
                randomShrewImages: randomShrewImages,
                camera: camera,
                babyCount: 30,
                babiesSpawned: 0,
                babiesFinished: 0,
                rocksRemaining: rockSprites.length,
                nextRockHitAt: game.runtime(),
                finished: false
            }
            timer.after(800, function () {
                spawnGateBaby(0, swarmState)
            })
        })
    })
}
function spawnGateBaby(index: number, state: GateBabySwarmState) {
    if (index >= state.babyCount || state.rocksRemaining == 0) {
        return
    }
    let targetRockIndex = -1
    if (state.availableRockIndexes.length > 0 && game.runtime() >= state.nextRockHitAt) {
        let randomRockIndex = randint(0, state.availableRockIndexes.length - 1)
        targetRockIndex = state.availableRockIndexes[randomRockIndex]
        state.availableRockIndexes.splice(randomRockIndex, 1)
        state.nextRockHitAt = game.runtime() + randint(220, 260)
    }
    let targetIndex = targetRockIndex >= 0
        ? targetRockIndex
        : randint(0, state.rockTargetXs.length - 1)
    let sourceImage = state.randomShrewImages[randint(0, state.randomShrewImages.length - 1)]
    let shrewImage = image.create(sourceImage.width, sourceImage.height)
    shrewImage.drawImage(sourceImage, 0, 0)
    if (randint(0, 1) == 1) {
        shrewImage.flipX()
    }
    if (randint(0, 1) == 1) {
        shrewImage.flipY()
    }
    let baby = sprites.create(shrewImage, SpriteKind.GateAnimation)
    state.babiesSpawned++
    spriteRotation.setRotation(baby, randint(0, 359))
    baby.setFlag(SpriteFlag.GhostThroughSprites, true)
    baby.setFlag(SpriteFlag.GhostThroughTiles, true)
    baby.setFlag(SpriteFlag.GhostThroughWalls, true)
    baby.z = 30000031
    let cameraX = scene.cameraProperty(CameraProperty.X)
    let cameraY = scene.cameraProperty(CameraProperty.Y)
    let startX = cameraX - scene.screenWidth() / 2 + randint(8, scene.screenWidth() - 8)
    let startY = cameraY + scene.screenHeight() / 2 + baby.height
    let targetX = state.rockTargetXs[targetIndex] + randint(-6, 6)
    let targetY = state.rockTargetYs[targetIndex] - 4
    baby.setPosition(startX, startY)
    jump()
    easing.blockEaseTo(
        baby,
        (startX + targetX) / 2 + randint(-12, 12),
        (startY + targetY) / 2 - randint(24, 38),
        250,
        easing.Mode.OutQuad
    )
    easing.blockEaseScaleTo(baby, 1.3, 250, easing.Mode.OutQuad, 1)
    timer.after(250, function () {
        easing.blockEaseTo(baby, targetX, targetY, 200, easing.Mode.InQuad)
        easing.blockEaseScaleTo(baby, 1, 200, easing.Mode.InQuad, 1.3)
        timer.after(200, function () {
            if (targetRockIndex >= 0) {
                let rock = state.rockSprites[targetRockIndex]
                tiles.setTileAt(
                    state.rockLocations[targetRockIndex],
                    state.rockOriginalTiles[targetRockIndex]
                )
                scene.cameraShake(2, 120)
                easing.blockEaseTo(
                    rock,
                    rock.x + randint(-16, 16),
                    scene.cameraProperty(CameraProperty.Y) - scene.screenHeight() / 2 - rock.height,
                    350,
                    easing.Mode.OutQuad
                )
                timer.after(400, function () {
                    sprites.destroy(rock)
                    tiles.setWallAt(
                        state.rockLocations[targetRockIndex],
                        state.rockOriginalWalls[targetRockIndex]
                    )
                    state.rocksRemaining--
                    tryFinishWorldGateUnlockAnimation(state)
                })
            }
            easing.blockEaseTo(
                baby,
                targetX + randint(-20, 20),
                scene.cameraProperty(CameraProperty.Y) - scene.screenHeight() / 2 - baby.height,
                350,
                easing.Mode.OutQuad
            )
            timer.after(400, function () {
                sprites.destroy(baby)
                state.babiesFinished++
                tryFinishWorldGateUnlockAnimation(state)
            })
        })
    })
    timer.after(randint(70, 120), function () {
        spawnGateBaby(index + 1, state)
    })
}
function tryFinishWorldGateUnlockAnimation(state: GateBabySwarmState) {
    if (!state.finished && state.rocksRemaining == 0 &&
        state.babiesFinished >= state.babiesSpawned) {
        state.finished = true
        finishWorldGateUnlockAnimation(state.camera)
    }
}
function finishWorldGateUnlockAnimation(camera: Sprite) {
    if (gateAnimationPreviewActive) {
        let swampUnlocked = isWorldUnlocked("swamp")
        applyGateRockLayout(swampGateRockLayout, !swampUnlocked)
        pendingGateUnlockWorld = ""
        gateAnimationPreviewActive = false
    } else {
        openPendingWorldGate()
    }
    easing.blockEaseTo(camera, mainMoverControl.x, mainMoverControl.y, 900, easing.Mode.OutQuad)
    timer.after(900, function () {
        scene.cameraFollowSprite(mainMoverControl)
        sprites.destroy(camera)
        pendingZone = ""
        pendingHomeTransition = ""
        interactionMessage = ""
        controller.moveSprite(mainMoverControl, 90, 60)
        mainMoverControl.setVelocity(0, 0)
        setGameplaySpritesHidden(false)
        worldGateAnimationActive = false
    })
}
function openPendingWorldGate() {
    let layout = pendingGateUnlockWorld == "swamp"
        ? swampGateRockLayout
        : cryptsGateRockLayout
    applyGateRockLayout(layout, false)
    pendingGateUnlockWorld = ""
}
function getNearbyHomeTransition(playerX: number, playerY: number): string {
    let targetTile = homeMode ? homeExitTile : homeEntryTile
    let centerColumn = Math.floor(playerX / 16)
    let centerRow = Math.floor(playerY / 16)
    for (let column = centerColumn - 3; column <= centerColumn + 3; column++) {
        for (let row = centerRow - 3; row <= centerRow + 3; row++) {
            let location = tiles.getTileLocation(column, row)
            if (!tiles.tileAtLocationEquals(location, targetTile)) {
                continue
            }
            let tileLeft = column * 16
            let tileTop = row * 16
            let dx = Math.max(Math.max(tileLeft - playerX, 0), playerX - (tileLeft + 16))
            let dy = Math.max(Math.max(tileTop - playerY, 0), playerY - (tileTop + 16))
            if (dx * dx + dy * dy <= 32 * 32) {
                return homeMode ? "exit" : "enter"
            }
        }
    }
    return ""
}
function transitionHomeAndMainRoom(enteringHome: boolean) {
    if (homeTransitionActive) {
        return
    }
    homeTransitionActive = true
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    color.startFadeFromCurrent(color.Black, 500)
    timer.after(500, function () {
        destroyEverything()
        chain = []
        if (enteringHome) {
            stopActiveMusic()
            tiles.setCurrentTilemap(tileUtil.cloneMap(homeMap))
            homeMode = true
        } else {
            playLoopingMusic(song_slow)
            tiles.setCurrentTilemap(tileUtil.cloneMap(startPreLevel))
            homeMode = false
            setupWorldGateTiles()
        }
        spawnSquirrelShop()
        hubMode = true
        pendingZone = ""
        pendingHomeTransition = ""
        interactionMessage = ""
        let spawnTile = enteringHome ? homeExitTile : assets.tile`myTile0`
        let spawnLocations = tiles.getTilesByType(spawnTile)
        if (spawnLocations.length == 0) {
            homeTransitionActive = false
            color.startFadeFromCurrent(color.originalPalette, 500)
            showFancyAlert(
                enteringHome ? "Home map" : "Main room",
                enteringHome ? "Add a home exit tile!" : "Add a parent spawn tile!",
                false
            )
            return
        }
        createMomShrew(spawnLocations[0], enteringHome ? -30 : 30)
        controller.moveSprite(mainMoverControl, 0, 0)
        mainMoverControl.setVelocity(0, 0)
        tiles2()
        if (enteringHome) {
            spawnFoundHomeBabies()
        }
        setGameplaySpritesHidden(false)
        color.startFadeFromCurrent(color.originalPalette, 500)
        timer.after(500, function () {
            if (mainMoverControl) {
                controller.moveSprite(mainMoverControl, 90, 60)
                mainMoverControl.setVelocity(0, 0)
            }
            homeTransitionActive = false
        })
    })
}
function spawnFoundHomeBabies() {
    homeBabySpawnPoints = tiles.getTilesByType(assets.tile`greenTile`)
    if (homeBabySpawnPoints.length == 0) {
        homeBabySpawnPoints = tiles.getTilesByType(assets.tile`floor`)
    }
    let completedLevels =
        Math.max(forestLevelsBeaten, settings.readNumber("progress.forest.beaten") || 0) +
        Math.max(swampLevelsBeaten, settings.readNumber("progress.swamp.beaten") || 0) +
        Math.max(cryptsLevelsBeaten, settings.readNumber("progress.crypts.beaten") || 0)
    if (completedLevels == 0 && levelsBeaten > 0) {
        completedLevels = levelsBeaten
    }
    let babyCount = completedLevels * 5
    for (let index = 0; index < babyCount; index++) {
        let baby = sprites.create(assets.image`babyBody`, SpriteKind.HomeBaby)
        setupBabyShrew(baby, 50)
        baby.setFlag(SpriteFlag.GhostThroughSprites, true)
        baby.setFlag(SpriteFlag.GhostThroughTiles, true)
        baby.setFlag(SpriteFlag.GhostThroughWalls, true)
        if (homeBabySpawnPoints.length > 0) {
            tiles.placeOnTile(baby, homeBabySpawnPoints._pickRandom())
        } else if (bodySprite) {
            baby.setPosition(
                bodySprite.x + randint(-32, 32),
                bodySprite.y + randint(-32, 32)
            )
        }
        homeBabyStates.push({
            sprite: baby,
            targetX: baby.x,
            targetY: baby.y,
            speed: randint(70, 190),
            nextDecisionAt: game.runtime() + randint(50, 1400),
            followSprite: null,
            followOffsetX: 0,
            followOffsetY: 0,
            followUntil: 0,
            isJumping: false,
            isEasing: false,
            easeId: 0
        })
    }
    if (homeBabyStates.length > 0) {
        homeBabyJumpLoopId++
        homeBabySqueakLoopId++
        scheduleHomeBabyJump(homeBabyJumpLoopId)
        scheduleHomeBabySqueak(homeBabySqueakLoopId)
    }
}

function chooseHomeBabyWanderTarget(state: HomeBabyState) {
    let location: tiles.Location = null

    if (homeBabySpawnPoints.length > 0) {
        location = homeBabySpawnPoints._pickRandom()

        for (let attempt = 0; attempt < 6; attempt++) {
            let candidate = homeBabySpawnPoints._pickRandom()
            let dx = candidate.column * 16 + 8 - state.sprite.x
            let dy = candidate.row * 16 + 8 - state.sprite.y

            if (dx * dx + dy * dy <= 80 * 80) {
                location = candidate
                break
            }
        }

        state.targetX = location.column * 17 + 8 + randint(-5, 5)
        state.targetY = location.row * 17 + 8 + randint(-5, 5)
    } else if (bodySprite) {
        state.targetX = bodySprite.x + randint(-48, 48)
        state.targetY = bodySprite.y + randint(-48, 48)
    } else {
        return
    }
    state.followSprite = null
    state.followUntil = 0
    state.speed = randint(70, 190)
    let dx = state.targetX - state.sprite.x
    let dy = state.targetY - state.sprite.y
    let distance = Math.sqrt(dx * dx + dy * dy)
    let duration = Math.max(250, Math.idiv(distance * 1000, state.speed))
    state.easeId++
    let easeId = state.easeId
    state.isEasing = true
    state.sprite.setVelocity(0, 0)
    easing.blockEaseTo(state.sprite, state.targetX, state.targetY, duration, randomHomeBabyEaseMode())
    state.nextDecisionAt = game.runtime() + duration + randint(250, 700)
    timer.after(duration, function () {
        if (state.easeId == easeId) {
            state.isEasing = false
        }
    })
}
//menuScreen == "shop"
function randomHomeBabyEaseMode() {
    let mode = randint(0, 4)
    if (mode == 0) {
        return easing.Mode.Linear
    } else if (mode == 1) {
        return easing.Mode.InQuad
    } else if (mode == 2) {
        return easing.Mode.OutQuad
    } else if (mode == 3) {
        return easing.Mode.InBack
    }
    return easing.Mode.OutBack
}
function updateHomeBabyFlock() {
    if (!homeMode || homeTransitionActive || menuScreen != "" || homeBabyStates.length == 0) {
        return
    }
    let now = game.runtime()
    for (let state of homeBabyStates) {
        if (state.isJumping || state.isEasing) {
            continue
        }
        if (state.followSprite && now < state.followUntil) {
            state.targetX = state.followSprite.x + state.followOffsetX
            state.targetY = state.followSprite.y + state.followOffsetY
        } else if (now >= state.nextDecisionAt) {
            let nearbyBabies = sprites.allOfKind(SpriteKind.HomeBaby)
            let canFollow = nearbyBabies.length > 1 && randint(0, 99) < 35
            if (canFollow) {
                let target = nearbyBabies._pickRandom()
                if (target == state.sprite) {
                    target = nearbyBabies[(nearbyBabies.indexOf(target) + 1) % nearbyBabies.length]
                }
                state.followSprite = target
                state.followOffsetX = randint(-16, 16)
                state.followOffsetY = randint(-16, 16)
                state.followUntil = now + randint(3000, 5000)
                state.nextDecisionAt = state.followUntil
            } else {
                chooseHomeBabyWanderTarget(state)
            }
        }
        let dx = state.targetX - state.sprite.x
        let dy = state.targetY - state.sprite.y
        let distance = Math.sqrt(dx * dx + dy * dy)
        if (distance < 5) {
            state.sprite.setVelocity(0, 0)
        } else {
            let speed = Math.min(state.speed, distance * 2)
            state.sprite.setVelocity(dx / distance * speed, dy / distance * speed)
        }
    }
}
function scheduleHomeBabyJump(loopId: number) {
    timer.after(randint(180, 700), function () {
        if (loopId != homeBabyJumpLoopId || !homeMode || homeBabyStates.length == 0) {
            return
        }
        if (menuScreen != "") {
            scheduleHomeBabyJump(loopId)
            return
        }
        let candidates: HomeBabyState[] = []
        for (let state of homeBabyStates) {
            if (!state.isJumping && !state.isEasing) {
                candidates.push(state)
            }
        }
        if (candidates.length > 0) {
            let state = candidates._pickRandom()
            state.isJumping = true
            let landingY = state.sprite.y
            state.sprite.setVelocity(0, 0)
            jump()
            easing.blockEaseTo(state.sprite, state.sprite.x, landingY - randint(8, 14), 120, easing.Mode.OutQuad)
            timer.after(120, function () {
                easing.blockEaseTo(state.sprite, state.sprite.x, landingY, 150, easing.Mode.InQuad)
            })
            timer.after(280, function () {
                state.isJumping = false
                state.nextDecisionAt = game.runtime() + randint(100, 500)
            })
        }
        scheduleHomeBabyJump(loopId)
    })
}
function scheduleHomeBabySqueak(loopId: number) {
    timer.after(randint(250, 900), function () {
        if (loopId != homeBabySqueakLoopId || !homeMode || homeBabyStates.length == 0) {
            return
        }
        if (menuScreen == "") {
            let squeakCount = randint(0, 99) < 30 ? randint(2, 3) : 1
            let burstDelay = randint(55, 130)
            for (let index = 0; index < squeakCount; index++) {
                timer.after(index * burstDelay, function () {
                    if (loopId == homeBabySqueakLoopId && homeMode && menuScreen == "") {
                        squeeek()
                    }
                })
            }
        }
        scheduleHomeBabySqueak(loopId)
    })
}
function getNearbyWorldCharacter(playerX: number, playerY: number): string {
    let closestCharacter = ""
    let closestDistanceSquared = 32 * 32 + 1
    for (let character of sprites.allOfKind(SpriteKind.NPC)) {
        let dx = character.x - playerX
        let dy = character.y - playerY
        let distanceSquared = dx * dx + dy * dy
        if (distanceSquared <= 32 * 32 && distanceSquared < closestDistanceSquared) {
            closestDistanceSquared = distanceSquared
            closestCharacter = activeZoneName == "Forest" ? "Mr Bear" : "Mrs Dog"
        }
    }
    for (let character of sprites.allOfKind(SpriteKind.Shopkeeper)) {
        let dx = character.x - playerX
        let dy = character.y - playerY
        let distanceSquared = dx * dx + dy * dy
        if (distanceSquared <= 32 * 32 && distanceSquared < closestDistanceSquared) {
            closestDistanceSquared = distanceSquared
            closestCharacter = "Squirrel"
        }
    }
    if (activeZoneName == "Swamp") {
        let centerColumn = Math.floor(playerX / 16)
        let centerRow = Math.floor(playerY / 16)
        for (let column = centerColumn - 3; column <= centerColumn + 3; column++) {
            for (let row = centerRow - 3; row <= centerRow + 3; row++) {
                let location = tiles.getTileLocation(column, row)
                if (!tiles.tileAtLocationEquals(location, assets.tile`snakeMomTile`)) {
                    continue
                }
                let tileLeft = column * 16
                let tileTop = row * 16
                let dx = Math.max(Math.max(tileLeft - playerX, 0), playerX - (tileLeft + 16))
                let dy = Math.max(Math.max(tileTop - playerY, 0), playerY - (tileTop + 16))
                if (dx * dx + dy * dy <= 32 * 32) {
                    return "Mrs Snake"
                }
            }
        }
    }
    return closestCharacter
}
function isNearSquirrelShop(playerX: number, playerY: number): boolean {
    for (let squirrel of sprites.allOfKind(SpriteKind.Shopkeeper)) {
        let dx = squirrel.x - playerX
        let dy = squirrel.y - playerY
        if (dx * dx + dy * dy <= 32 * 32) {
            return true
        }
    }
    return false
}
function portraitForWorldDialogSpeaker(speaker: string, emotion: string): Image {
    let portraitIndex = 0
    if (emotion == "mad") {
        portraitIndex = 1
    } else if (emotion == "oh") {
        portraitIndex = 2
    }
    if (speaker == "Mr Bear") {
        return bearDadPortrait[portraitIndex]
    } else if (speaker == "Mrs Snake") {
        return snakeMomPortrait[portraitIndex]
    } else if (speaker == "Mrs Dog") {
        return dogMomPortrait[portraitIndex]
    }
    return shrewMomPortrait[portraitIndex]
}
function getWorldCharacterDialog(characterName: string): CharacterDialogLine[] {
    let conversation: string[][] = []
    if (characterName == "Mr Bear") {
        if (levelCounter == 0) {
            conversation = [
                ["Mr Bear", "Why hello, Mrs Shrew! Good to see you here!"],
                ["Mrs Shrew", "Hello Mr Bear. Have you seen my children?", "oh"],
                ["Mr Bear", "Oh, they've run off again? Ha Ha!", "oh"],
                ["Mrs Shrew", "Yeah. Just the perfect timing.", "mad"],
                ["Mrs Shrew", "We were gettin ready for Archie's birthday party and...", "mad"],
                ["Mr Bear", "Oh, Archie's party!", "oh"],
                ["Mr Bear", "I'm here because I was invited to collect some decorations!"],
                ["Mrs Shrew", "That's great, but my children are lost.", "mad"],
                ["Mr Bear", "I think I saw some of them playing in the leaves...", "oh"],
                ["Mrs Shrew", "Gettin muddy I bet. They're all gonna be grounded.", "mad"],
                ["Mr Bear", "Welp, I'll let you know if I see any of them! Ha Ha!"],
                ["Mr Bear", "Good luck!"],
                ["Mrs Shrew", "Yup.", "mad"]
            ]
        } else if (levelCounter == 1) {
            conversation = [
                ["Mr Bear", "Hello again!"],
                ["Mrs Shrew", "Hello."],
                ["Mr Bear", "More missing children?", "oh"],
                ["Mrs Shrew", "Ya know the drill.", "mad"],
                ["Mr Bear", "Ah, I'll keep an eye out for them as usual, Ha Ha!"]
            ]
        } else if (levelCounter == 2) {
            conversation = [
                ["Mrs Shrew", "So we meet again."],
                ["Mr Bear", "Any luck finding them?", "oh"],
                ["Mrs Shrew", levelCounter < levelsBeaten ? "Yes." : "Well, so far I found 10.", "mad"],
                ["Mrs Shrew", "I have no idea how they get so far within such a small amount of time!", "mad"],
                ["Mr Bear", "Ha Ha! Reminds me of when I was just a cub! I was..."],
                ["Mrs Shrew", "Sorry to interrupt, but I'm very busy.", "mad"],
                ["Mr Bear", "Oh, no worries!", "oh"],
                ["Mrs Shrew", "I'm actually very worried.", "mad"],
                ["Mr Bear", "Oh, I apologize. Good luck, Ha Ha!", "oh"]
            ]
        } else if (levelCounter == 3) {
            conversation = [
                ["Mr Bear", "Hello again!"],
                ["Mrs Shrew", "Hello, how are you?"],
                ["Mr Bear", "Good, thanks! I'm just collecting some nice leaves for the party!"],
                ["Mrs Shrew", "Cool! I'm collecting naughty children for the party!"],
                ["Mr Bear", "I guess we share similar burdens! Ha Ha!"],
                ["Mrs Shrew", ". . .", "mad"],
                ["Mr Bear", "I guess mine isn't as serious.", "oh"],
                ["Mrs Shrew", "My children are not decorations.", "mad"],
                ["Mr Bear", "My apologies.", "oh"],
                ["Mr Bear", "I meant we were both looking for something for the party!"],
                ["Mrs Shrew", "Ah, yes I guess that's true."]
            ]
        } else if (levelCounter == 4) {
            conversation = [
                ["Mr Bear", "Still looking huh? Ha Ha!"],
                ["Mrs Shrew", "Still lookin.", "mad"],
                ["Mrs Shrew", "Why do you keep laughing? My kids are lost.", "mad"],
                ["Mr Bear", "Oh, I'm not sure.", "oh"],
                ["Mr Bear", "Bad Habit? Genes? Ha Ha!"]
            ]
        } else if (levelCounter == 5) {
            conversation = [
                ["Mr Bear", "Wow, your kids are this far into the forest?", "oh"],
                ["Mrs Shrew", "I would assume so.", "oh"],
                ["Mrs Shrew", "They've been all over these grounds like they own the place!", "mad"],
                ["Mr Bear", "Ha Ha! Keeps you on your paws!"],
                ["Mrs Shrew", "Ha Ha! Yeah, I guess it does!"]
            ]
        }
    } else if (characterName == "Mrs Snake") {
        if (levelCounter == 0) {
            conversation = [
                ["Mrs Shrew", "Why hello Mrs Snake! Good to see you!"],
                ["Mrs Snake", "Hello Misssesss Shrew. Delight to sssee you."],
                ["Mrs Shrew", "I'm currently lookin for my kids. They've run off...", "mad"],
                ["Mrs Shrew", "Again.", "mad"],
                ["Mrs Snake", "Ah! My kidsss are missssing as well.", "mad"],
                ["Mrs Shrew", "Oh! I'm so sorry to hear that!", "oh"],
                ["Mrs Snake", "Yesss well, it'sss their choice to go to Archie'sss birthday.", "mad"],
                ["Mrs Shrew", "Oh, Ha Ha!"],
                ["Mrs Shrew", "That's the same reason I'm lookin for mine!"],
                ["Mrs Snake", "Well, I bid you good luck."],
                ["Mrs Snake", "I mussst sssay. I admire you for your determination."],
                ["Mrs Shrew", "No. Don't say that!", "oh"],
                ["Mrs Shrew", "I can't even keep 'em for 5 seconds!", "mad"],
                ["Mrs Snake", "Don't beat yourssself up.", "mad"],
                ["Mrs Snake", "...", "mad"],
                ["Mrs Snake", "Alssso, don't get your kids ssstuck in the mud!", "oh"],
                ["Mrs Snake", "If any of my kidsss are in the way, have your little shrewsss jump over them."],
                ["Mrs Shrew", "Thank you, Ha Ha!"]
            ]
        } else if (levelCounter == 1) {
            conversation = [
                ["Mrs Shrew", "Hello... Again...", "oh"],
                ["Mrs Shrew", "WHEW! I'm tired!", "oh"],
                ["Mrs Snake", "I mussst say, you have quite the ssstamina for all those children."],
                ["Mrs Snake", "How many do you have again?", "oh"],
                ["Mrs Shrew", "100 since last Christmas.", "oh"],
                ["Mrs Snake", "My goodnessss! I've only got half as many!", "oh"],
                ["Mrs Shrew", "Ha Ha! Well, that's still a lot!"],
                ["Mrs Snake", "I admire how much you put into them."],
                ["Mrs Shrew", "No, I'm not perfect.", "mad"],
                ["Mrs Snake", "I didn't sssay you were perfect. sss.", "mad"]
            ]
        } else if (levelCounter == 2) {
            conversation = [
                ["Mrs Shrew", "How come you aren't worried about your kids gettin lost?", "oh"],
                ["Mrs Snake", "They're snakesss, they take care of themssselves mossstly."],
                ["Mrs Shrew", "Ah, I guess you have a point."],
                ["Mrs Snake", "The hard part isss getting them to not eat ssstrangersss.", "mad"],
                ["Mrs Shrew", "Ha Ha! That must be hard!"],
                ["Mrs Snake", "One would asssume."]
            ]
        } else if (levelCounter == 3) {
            conversation = [
                ["Mrs Shrew", "Hello again."],
                ["Mrs Snake", "Hello. Any luck with your kidsss?", "oh"],
                ["Mrs Shrew", "I guess."],
                ["Mrs Shrew", "This swamp is very muddy! Ha Ha!"],
                ["Mrs Shrew", "My kids can't walk through the mud!", "mad"],
                ["Mrs Snake", "You're very brave."],
                ["Mrs Shrew", "No, actually I'm really scared for my kids!", "mad"],
                ["Mrs Snake", "Mussst you not be afraid to be brave?", "mad"],
                ["Mrs Shrew", "I'm just worried for my kids.", "mad"],
                ["Mrs Snake", "Ssso am I."],
                ["Mrs Shrew", "Ha Ha! Thank you for your support."]
            ]
        } else if (levelCounter == 4) {
            conversation = [
                ["Mrs Shrew", "So we meet again?"],
                ["Mrs Snake", "Yesss, indeed."],
                ["Mrs Snake", "Your kidsss love the leavesss."],
                ["Mrs Shrew", "Yes they do, Ha Ha!"]
            ]
        } else if (levelCounter == 5) {
            conversation = [
                ["Mrs Shrew", "I'm so worried! I've only found about half my children!", "mad"],
                ["Mrs Snake", "You're ssstill looking.", "oh"],
                ["Mrs Snake", "I sssee you have a lot of hope."],
                ["Mrs Shrew", "Well...", "oh"],
                ["Mrs Shrew", "I'm not sure if it's hope, or just a pattern.", "mad"],
                ["Mrs Snake", "Regardlesss, my point."]
            ]
        } else if (levelCounter == 6) {
            conversation = [
                ["Mrs Shrew", "I can't believe they've gone this far into the swamp.", "oh"],
                ["Mrs Snake", "They have a lot of energy I sssee!"],
                ["Mrs Snake", "And ssso do you for looking for them."],
                ["Mrs Shrew", "Why do you keep complimenting me?", "oh"],
                ["Mrs Snake", "Why do you not accccept?", "mad"],
                ["Mrs Shrew", "Oh.", "oh"],
                ["Mrs Shrew", "I apologize.", "oh"],
                ["Mrs Shrew", "Thank you so much for liftin me up."],
                ["Mrs Snake", "No need to apologizzze. It's humble of you to deny them.", "mad"]
            ]
        }
    } else if (characterName == "Mrs Dog") {
        if (levelCounter == 0) {
            conversation = [
                ["Mrs Dog", "Hi there! How are you, Page?"],
                ["Mrs Shrew", "Well hello, Mrs Dog! Good to see you, Ha Ha!"],
                ["Mrs Dog", "Why might I ask are you here in this dangerous place?", "oh"],
                ["Mrs Shrew", "I'm lookin for my children who ran off again.", "mad"],
                ["Mrs Dog", "Ah, you are all coming to Archie's party, right?"],
                ["Mrs Shrew", "Yes of course we are!"],
                ["Mrs Dog", "Even Debby, Garry, Patty, Luke, Chimby, Alex..."],
                ["Mrs Dog", "...Copy, Richard, Joey, Runey, Teddy, Sargey, Sarah..."],
                ["Mrs Shrew", "Yes, they're all coming."],
                ["Mrs Shrew", "...", "oh"],
                ["Mrs Shrew", "I haven't found Joey yet...", "mad"],
                ["Mrs Dog", "OH NO!", "oh"],
                ["Mrs Dog", "He was Archie's favorite!", "oh"],
                ["Mrs Dog", "Along with Debby, Garry, Patty, Luke, Chimby, Alex..."],
                ["Mrs Shrew", "YES YES I know!", "mad"],
                ["Mrs Dog", "Well, no need to bark at me!", "mad"],
                ["Mrs Dog", "WOOFWOOF!", "mad"],
                ["Mrs Dog", "It's pretty dangerous here! I would be careful!", "oh"],
                ["Mrs Shrew", "Thank you. I will."],
                ["Mrs Dog", "If you get stuck trying to cross the lava, just..."],
                ["Mrs Shrew", "LAVA!", "oh"],
                ["Mrs Dog", "Yeah! How did you know?"],
                ["Mrs Dog", "...just make a little bridge out of your kids!"],
                ["Mrs Dog", "THEY'LL LOVE IT!"],
                ["Mrs Shrew", "Um... Okay? Thank you?", "oh"],
                ["Mrs Dog", "Just trust me! My kids do it all the time!"]
            ]
        } else if (levelCounter == 1) {
            conversation = [
                ["Mrs Dog", "WOOF! Hi again!"],
                ["Mrs Shrew", "Hello again, Mrs Dog."],
                ["Mrs Dog", "Any luck finding your kids?", "oh"],
                ["Mrs Dog", "Nevermind you're probably doing great!"],
                ["Mrs Shrew", "Well, I'm almost done."],
                ["Mrs Shrew", "This place is really hot though! I'm steaming!", "mad"],
                ["Mrs Dog", "It is???", "oh"],
                ["Mrs Shrew", ". . .", "mad"]
            ]
        } else if (levelCounter == 2) {
            conversation = [
                ["Mrs Dog", "OH NO!!!", "oh"],
                ["Mrs Shrew", "What's the matter?", "oh"],
                ["Mrs Dog", "OH MY!!!", "oh"],
                ["Mrs Shrew", "WHAT'S WRONG!?", "oh"],
                ["Mrs Dog", "I just realized.", "oh"],
                ["Mrs Dog", "I can't bring Archie a bone any more.", "mad"],
                ["Mrs Shrew", "For his birthday?", "oh"],
                ["Mrs Dog", "Yeah. He's turning 5 you know!?", "oh"],
                ["Mrs Shrew", "Uh, yeah. It said that on the cards you sent us.", "mad"],
                ["Mrs Shrew", "ALL 102 OF THEM.", "mad"],
                ["Mrs Dog", "Cards? I sent Cards? WOOF!"],
                ["Mrs Shrew", ". . .", "oh"],
                ["Mrs Shrew", "I hope you find the bone for Archie."],
                ["Mrs Dog", "Bone? WOOF!!"]
            ]
        } else if (levelCounter == 3) {
            conversation = [
                ["Mrs Dog", "Did you see that!?", "oh"],
                ["Mrs Shrew", "No, Ha Ha! What was it?"],
                ["Mrs Dog", "I saw a shooting star! In the Crypts, none the less!"],
                ["Mrs Shrew", "Wow, Ha Ha! You get to make a wish!"],
                ["Mrs Dog", "A wish?", "oh"],
                ["Mrs Dog", "What's a wish?", "oh"],
                ["Mrs Dog", "Is it the sound your tail makes when it wags!?", "oh"],
                ["Mrs Shrew", "Hmm.", "oh"],
                ["Mrs Shrew", "I guess you could interpret it that way."],
                ["Mrs Dog", "Look!"],
                ["Mrs Dog", "My tail is wishing!!!"],
                ["Mrs Dog", "(wishing noises)"],
                ["Mrs Dog", "Why are you so serious, Mrs Shrew?", "oh"],
                ["Mrs Dog", "Wish with me!!!"]
            ]
        } else if (levelCounter == 4) {
            conversation = [
                ["Mrs Dog", "I love the smell of warm leaves. Don't you?"],
                ["Mrs Shrew", "Yeah, I do!"],
                ["Mrs Shrew", "I would stop and smell more often, but my kids are lost.", "mad"],
                ["Mrs Dog", "RELAX, they're okay!"],
                ["Mrs Shrew", "They're probably surrounded by lava.", "mad"],
                ["Mrs Shrew", "Doesn't that scare you?", "mad"],
                ["Mrs Dog", "Of course not! Dogs are afraid of nothing! WOOF!", "mad"],
                ["Mrs Shrew", "I wish I could be more like you.", "oh"],
                ["Mrs Dog", ". . .", "oh"],
                ["Mrs Dog", "(wishing noises)"]
            ]
        } else if (levelCounter == 5) {
            conversation = [
                ["Mrs Dog", "(panting noises)", "mad"],
                ["Mrs Shrew", "Why are you out of breath?", "oh"],
                ["Mrs Dog", "I (pant) just (pant) ran (pant) ...", "mad"],
                ["Mrs Dog", "I just ran all the way up that mountain and back!", "mad"],
                ["Mrs Shrew", "WOW! That's an achievement!"],
                ["Mrs Dog", "ARCHIE-MINT?..", "oh"],
                ["Mrs Dog", "...Oh yeah! I found his bone!"],
                ["Mrs Shrew", "Where was it?", "oh"],
                ["Mrs Dog", "All the way up that mountain. WOOF!"],
                ["Mrs Shrew", "You're very brave for climbing so high."],
                ["Mrs Shrew", "Just for your son's present!"],
                ["Mrs Dog", "It takes only the best for my son!"],
                ["Mrs Shrew", "I admire that."],
                ["Mrs Dog", "Thanks! WOOF!"]
            ]
        } else if (levelCounter == 6) {
            conversation = [
                ["Mrs Dog", "I'm about to head back home to get ready for the party!"],
                ["Mrs Dog", "Have you found all your children?", "oh"],
                ["Mrs Shrew", "Almost at 100!"],
                ["Mrs Shrew", "I can't believe they're all still okay!", "oh"],
                ["Mrs Dog", "BELIEVE IT! WOOF!"]
            ]
        }
    }
    let lines: CharacterDialogLine[] = []
    for (let line of conversation) {
        lines.push(makeCharacterDialogLine(
            line[1],
            line[0],
            portraitForWorldDialogSpeaker(line[0], line.length > 2 ? line[2] : "happy")
        ))
    }
    return lines
}
function talkToSquirrel() {
    interactionMessage = ""
    showCharacterDialog("Howdy! Welcome to my Shop!", "Squirrel", assets.image`squirrelPortrait`)
    openSquirrelShopMenu()
}
function interactWithWorldCharacter(characterName: string) {
    if (characterName == "Squirrel") {
        talkToSquirrel()
        return
    }
    for (let line of getWorldCharacterDialog(characterName)) {
        showCharacterDialog(line.text, line.speaker, line.portrait)
    }
}
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (newGameEscapeMessageVisible || endingMode || introMode || dialogActive || worldCompleteSequenceActive ||
        newGameSlideshowActive || worldGateAnimationActive) {
        return
    }
    if (menuScreen == "shop" && game.runtime() < squirrelShopInputReadyAt) {
        return
    }
    if (menuScreen != "") {
        selectGameMenuOption()
        return
    }
    if (homeTransitionActive) {
        return
    }
    if (homeMode) {
        if (mainMoverControl &&
            getNearbyHomeTransition(mainMoverControl.x, mainMoverControl.y) == "exit") {
            transitionHomeAndMainRoom(false)
        } else if (mainMoverControl &&
            isNearSquirrelShop(mainMoverControl.x, mainMoverControl.y)) {
            talkToSquirrel()
        }
        return
    }
    if (hubMode && mainMoverControl &&
        getNearbyHomeTransition(mainMoverControl.x, mainMoverControl.y) == "enter") {
        transitionHomeAndMainRoom(true)
        return
    }
    if (mainMoverControl && isNearSquirrelShop(mainMoverControl.x, mainMoverControl.y)) {
        talkToSquirrel()
        return
    }
    if (levelMapMode || levelIntroMode) {
        if (selectedLevelIndex > levelsBeaten) {
            return
        }
        levelCounter = selectedLevelIndex
        if (levelCounter < levelsBeaten) {
            color.startFadeFromCurrent(color.originalPalette, 800)
            setGameplaySpritesHidden(false)
            createLevelNodes(0)
            destroyEverything()
            chain = []
            loadActiveLevel()
        } else if (!levelIntroMode) {
            playLevelIntro()
        }
        return
    }
    if (mainMoverControl && !hubMode && activeZoneName != "" &&
        !worldCharacterInteractionCooldown &&
        !resultsMode && !levelCompletePending) {
        let nearbyCharacter = getNearbyWorldCharacter(mainMoverControl.x, mainMoverControl.y)
        if (nearbyCharacter != "") {
            worldCharacterInteractionCooldown = true
            interactionMessage = ""
            interactWithWorldCharacter(nearbyCharacter)
            timer.after(500, function () {
                worldCharacterInteractionCooldown = false
            })
            return
        }
    }
    if (!mainMoverControl || pendingZone == "" ||
        getNearbyWorldZone(mainMoverControl.x, mainMoverControl.y) != pendingZone) {
        return
    }
    if (!isWorldUnlocked(pendingZone)) {
        interactionMessage = ""
        return
    }
    if (pendingZone == "forest") {
        activeZoneName = "Forest"
        activeLevels = forestLevels
        levelsBeaten = forestLevelsBeaten
        activeLevelTimes = forestLevelTimes
        activeLevelTokens = forestLevelTokens
    } else if (pendingZone == "swamp") {
        activeZoneName = "Swamp"
        activeLevels = swampLevels
        levelsBeaten = swampLevelsBeaten
        activeLevelTimes = swampLevelTimes
        activeLevelTokens = swampLevelTokens
    } else if (pendingZone == "crypts") {
        activeZoneName = "Crypts"
        activeLevels = cryptsLevels
        levelsBeaten = cryptsLevelsBeaten
        activeLevelTimes = cryptsLevelTimes
        activeLevelTokens = cryptsLevelTokens
    } else {
        return
    }
    pendingZone = ""
    hubMode = false
    color.startFadeFromCurrent(color.originalPalette, 800)
    showLevelMap()
})
controller.anyButton.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!introMode || !introCanStart || introStartRequested) {
        return
    }
    introStartRequested = true
    waitForIntroButtonRelease()
})
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    if (endingMode || dialogActive || worldCompleteSequenceActive || newGameSlideshowActive ||
        homeTransitionActive || worldGateAnimationActive) {
        return
    }
    if (introMode || menuScreen != "") {
        if (!introMode && (menuScreen == "options" || menuScreen == "pauseOptions")) {
            menuVolume = Math.max(0, menuVolume - 16)
            applyMenuVolume()
        } else if (!introMode) {
            moveGameMenuSelection(-1)
        }
        return
    }
    if (levelMapMode && selectedLevelIndex > 0) {
        selectedLevelIndex--
        createLevelNodes(activeLevels.length)
        updateLevelMapMessage()
    }
})
controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    if (endingMode || dialogActive || worldCompleteSequenceActive || newGameSlideshowActive ||
        homeTransitionActive || worldGateAnimationActive) {
        return
    }
    if (introMode || menuScreen != "") {
        if (!introMode && (menuScreen == "options" || menuScreen == "pauseOptions")) {
            menuVolume = Math.min(255, menuVolume + 16)
            applyMenuVolume()
        } else if (!introMode) {
            moveGameMenuSelection(1)
        }
        return
    }
    if (levelMapMode && selectedLevelIndex < activeLevels.length - 1) {
        selectedLevelIndex++
        createLevelNodes(activeLevels.length)
        updateLevelMapMessage()
    }
})
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (endingMode || introMode || dialogActive || worldCompleteSequenceActive || newGameSlideshowActive ||
        homeTransitionActive || worldGateAnimationActive) {
        return
    }
    if (menuScreen != "") {
        backGameMenu()
        return
    }
    if (levelMapMode) {
        color.startFadeFromCurrent(color.originalPalette, 800)
        playLoopingMusic(song_slow)
        createLevelNodes(0)
        levelMapMode = false
        setGameplaySpritesHidden(false)
        hubMode = true
        activeLevels = []
        activeLevelTimes = []
        activeLevelTokens = []
        activeZoneName = ""
        pendingZone = ""
        interactionMessage = ""
        controller.moveSprite(mainMoverControl, 90, 60)
        mainMoverControl.setVelocity(0, 0)
    }
})
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    if (controller.B.isPressed() && !introMode && menuScreen == "" &&
        hubMode && !homeMode && !levelMapMode && !endingMode &&
        !dialogActive && !worldCompleteSequenceActive && !newGameSlideshowActive &&
        !homeTransitionActive && !worldGateAnimationActive) {
        pendingEndingSequence = false
        pendingGateUnlockWorld = ""
        gateAnimationPreviewActive = false
        startBirthdayPartyEnding()
        return
    }
    if (endingMode || introMode || dialogActive || worldCompleteSequenceActive || newGameSlideshowActive ||
        homeTransitionActive || worldGateAnimationActive ||
        menuScreen == "main" || menuScreen == "pause" ||
        menuScreen == "pauseOptions" || menuScreen == "alert") {
        return
    }
    menuReturnScreen = menuScreen
    if (menuScreen == "") {
        menuReturnScreen = ""
        menuOpenedFromGame = true
        if (activeZoneName != "" && !levelMapMode && !levelIntroMode && !resultsMode) {
            menuPauseStartedAt = game.runtime()
        }
    }
    menuScreen = "pause"
    menuSelection = 0
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    setGameplaySpritesHidden(true)
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.plant, function (sprite, otherSprite) {
    if (levelCompletePending || levelIntroMode || resultsMode) {
        return
    }
    spriteutils.setVelocityAtAngle(otherSprite, spriteutils.angleFrom(sprite, otherSprite), 200 / spriteutils.distanceBetween(sprite, otherSprite))
})
function setUpLegs() {
    topleftFoot = sprites.create(assets.image`point`, SpriteKind.Ignore)
    positionMomPart(topleftFoot, -8, -8)
    spriteutils.onSpriteUpdateInterval(topleftFoot, 200, function (sprite) {
        if (endingMomFrozen) {
            sprite.setVelocity(0, 0)
            return
        }
        spriteutils.moveTo(sprite, spriteutils.point(topleftTarget.x, topleftTarget.y), 100)
    })
    bottomrightFoot = sprites.create(assets.image`point`, SpriteKind.Ignore)
    positionMomPart(bottomrightFoot, 8, 8)
    spriteutils.onSpriteUpdateInterval(bottomrightFoot, 200, function (sprite) {
        if (endingMomFrozen) {
            sprite.setVelocity(0, 0)
            return
        }
        spriteutils.moveTo(sprite, spriteutils.point(bottomrightTarget.x, bottomrightTarget.y), 100)
    })
    toprightFoot = sprites.create(assets.image`point`, SpriteKind.Ignore)
    positionMomPart(toprightFoot, 8, -8)
    spriteutils.onSpriteUpdateInterval(toprightFoot, 200, function (sprite) {
        if (endingMomFrozen) {
            sprite.setVelocity(0, 0)
            return
        }
        spriteutils.moveTo(sprite, spriteutils.point(toprightTarget.x, toprightTarget.y), 100)
    })
    bottomleftFoot = sprites.create(assets.image`point`, SpriteKind.Ignore)
    positionMomPart(bottomleftFoot, -8, 8)
    spriteutils.onSpriteUpdateInterval(bottomleftFoot, 200, function (sprite) {
        if (endingMomFrozen) {
            sprite.setVelocity(0, 0)
            return
        }
        spriteutils.moveTo(sprite, spriteutils.point(bottomleftTarget.x, bottomleftTarget.y), 100)
    })
    connectMomLegs()
}
function connectMomLegs() {
    ragdoll.connectSprites(topleftFoot, frontlegsTarget, 0, "shrewlegs")
    ragdoll.fillConnectionBetweenSprites(
        topleftFoot, frontlegsTarget, "shrewlegs", 14)
    ragdoll.connectSprites(bottomrightFoot, backlegsTarget, 0, "shrewlegs")
    ragdoll.fillConnectionBetweenSprites(
        bottomrightFoot, backlegsTarget, "shrewlegs", 14)
    ragdoll.connectSprites(toprightFoot, frontlegsTarget, 0, "shrewlegs")
    ragdoll.fillConnectionBetweenSprites(
        toprightFoot, frontlegsTarget, "shrewlegs", 14)
    ragdoll.connectSprites(bottomleftFoot, backlegsTarget, 0, "shrewlegs")
    ragdoll.fillConnectionBetweenSprites(
        bottomleftFoot, backlegsTarget, "shrewlegs", 14)
}
function loadActiveLevel() {
    destroyEverything()
    levelMapMode = false
    levelIntroMode = false
    resultsMode = false
    hubMode = false
    homeMode = false
    pendingHomeTransition = ""
    tiles.setCurrentTilemap(tileUtil.cloneMap(activeLevels[levelCounter]))
    spawnSquirrelShop()
    chain = []
    lastMoveTileDX = 0
    lastMoveTileDY = 0
    lastSnakeWallColumn = -1
    lastSnakeWallRow = -1
    lavaCrossingActive = false
    lavaBridgeReady = false
    lavaBridgeFirstBabyIndex = 0
    lavaBlockedDX = 0
    lavaBlockedDY = 0
    let spawnLocations = tiles.getTilesByType(assets.tile`myTile0`)
    if (spawnLocations.length == 0) {
        showFancyAlert(activeZoneName + " " + (levelCounter + 1), "Add a shrew start tile!", true)
        returnToHub()
        return
    }
    let babyLocations = tiles.getTilesByType(assets.tile`myTile1`)
    if (babyLocations.length != 5) {
        showFancyAlert(activeZoneName + " " + (levelCounter + 1), "Add exactly 5 baby markers!", true)
        returnToHub()
        return
    }
    let tokenLocations = tiles.getTilesByType(assets.tile`coinTile`)
    if (tokenLocations.length != 1) {
        showFancyAlert(activeZoneName + " " + (levelCounter + 1), "Add exactly 1 token marker!", true)
        returnToHub()
        return
    }
    tokenCollected = false
    levelCompletionTimeSeconds = 0
    levelTimerFrozen = false
    let coinLocation = tokenLocations[0]
    let coinSprite = sprites.create(assets.image`coin`, SpriteKind.Token)
    tiles.placeOnTile(coinSprite, coinLocation)
    tiles.setTileAt(coinLocation, dirtTile)
    createMomShrew(spawnLocations._pickRandom())
    spawnWorldCharacters()
    tiles2()
    playActiveWorldMusic()
    levelCompletePending = false
    levelStartTime = game.runtime()
}
function spawnWorldCharacters() {
    let characterLocations: tiles.Location[] = []
    let characterImage: Image = null
    if (activeZoneName == "Forest") {
        characterLocations = tiles.getTilesByType(assets.tile`bearTile`)
        characterImage = assets.image`bearDad`
    } else if (activeZoneName == "Crypts") {
        characterLocations = tiles.getTilesByType(assets.tile`dogTile`)
        characterImage = assets.image`dogMom`
    } else {
        return
    }
    for (let location of characterLocations) {
        let character = sprites.create(characterImage, SpriteKind.NPC)
        tiles.placeOnTile(character, location)
        character.setFlag(SpriteFlag.GhostThroughSprites, true)
        character.setFlag(SpriteFlag.GhostThroughTiles, true)
        character.setFlag(SpriteFlag.GhostThroughWalls, true)
        character.z = character.y
        tiles.setTileAt(location, dirtTile)
    }
}
function spawnSquirrelShop() {
    sprites.destroyAllSpritesOfKind(SpriteKind.Shopkeeper)
    for (let location of tiles.getTilesByType(squirrelTile)) {
        let squirrel = sprites.create(assets.image`squirrel`, SpriteKind.Shopkeeper)
        tiles.placeOnTile(squirrel, location)
        squirrel.setFlag(SpriteFlag.GhostThroughSprites, true)
        squirrel.setFlag(SpriteFlag.GhostThroughTiles, true)
        squirrel.setFlag(SpriteFlag.GhostThroughWalls, true)
        squirrel.z = squirrel.y
        tiles.setTileAt(location, dirtTile)
    }
}
function returnToHub() {
    worldCompleteSequenceActive = false
    menuScreen = ""
    clearMenuCarousel()
    clearGameTextSprites()
    if (introTitleSprite) {
        introTitleSprite.setFlag(SpriteFlag.Invisible, true)
    }
    menuOpenedFromGame = false
    menuPauseStartedAt = 0
    createLevelNodes(0)
    levelMapMode = false
    levelIntroMode = false
    resultsMode = false
    shrewCardParadeStarted = false
    levelCompletePending = false
    hubMode = true
    homeMode = false
    activeLevels = []
    activeLevelTimes = []
    activeLevelTokens = []
    activeZoneName = ""
    pendingHomeTransition = ""
    menuAlertReturnsToHub = false
    playLoopingMusic(song_slow)
    pendingZone = ""
    interactionMessage = ""
    levelCounter = 0
    destroyEverything()
    tiles.setCurrentTilemap(tileUtil.cloneMap(startPreLevel))
    setupWorldGateTiles()
    spawnSquirrelShop()
    let spawnLocations = tiles.getTilesByType(assets.tile`myTile0`)
    if (spawnLocations.length == 0) {
        showFancyAlert("Hub map", "Add a shrew start tile!", false)
        return
    }
    createMomShrew(spawnLocations[0], 30)
    tiles2()
    setGameplaySpritesHidden(false)
}
function returnToMainMenu() {
    returnToHub()
    if (menuScreen == "") {
        showGameMenu(false)
    }
}
function showLevelMap() {
    levelMapMode = true
    levelCompletePending = false
    pendingZone = ""
    setGameplaySpritesHidden(true)
    if (mainMoverControl) {
        mainMoverControl.setVelocity(0, 0)
        controller.moveSprite(mainMoverControl, 0, 0)
    }
    selectedLevelIndex = Math.min(levelsBeaten, activeLevels.length - 1)
    createLevelNodes(activeLevels.length)
    updateLevelMapMessage()
}
function setGameplaySpritesHidden(hidden: boolean) {
    for (let sprite of sprites.allOfKind(SpriteKind.Player)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.plant)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.baby)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.HomeBaby)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.ReleasedBaby)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.JumpingBaby)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let rig of babyShrewRigs) {
        rig.head.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.Food)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.Token)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.Enemy)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.NPC)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.Shopkeeper)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    for (let sprite of sprites.allOfKind(SpriteKind.Projectile)) {
        sprite.setFlag(SpriteFlag.Invisible, hidden)
    }
    if (mainMoverControl) {
        mainMoverControl.setFlag(SpriteFlag.Invisible, true)
    }
    if (!hidden && mainMoverControl) {
        mainMoverControl.setFlag(SpriteFlag.Invisible, true)
    }
}
function levelNodeX(index: number) {
    let levelCount = activeLevels.length
    if (levelCount <= 1) {
        return scene.screenWidth() / 2
    }
    let sidePadding = 8
    let spacing = (scene.screenWidth() - sidePadding * 2) / (levelCount - 1)
    return sidePadding + index * spacing
}
function levelNodeY() {
    return scene.screenHeight() / 2
}
function createLevelNodes(levelCount: number) {
    clearLevelNodeTextSprites()
    sprites.destroyAllSpritesOfKind(SpriteKind.LevelNode)
    levelNodes = []
    for (let index = 0; index < levelCount; index++) {
        let nodeImage = image.create(16, 16)
        let isUnlocked = index <= levelsBeaten
        let nodeColor = isUnlocked ? 7 : 13
        nodeImage.fillCircle(8, 8, 7, index == selectedLevelIndex ? 1 : nodeColor)
        nodeImage.fillCircle(8, 8, 5, nodeColor)
        let node = sprites.create(nodeImage, SpriteKind.LevelNode)
        node.setFlag(SpriteFlag.RelativeToCamera, true)
        node.setFlag(SpriteFlag.GhostThroughSprites, true)
        node.setFlag(SpriteFlag.GhostThroughTiles, true)
        node.setFlag(SpriteFlag.GhostThroughWalls, true)
        node.z = 10
        node.setPosition(levelNodeX(index), levelNodeY())
        levelNodes.push(node)
        let nodeLabel = createFancyTextSprite("" + (index + 1), 1)
        nodeLabel.z = node.z + 1
        nodeLabel.setPosition(node.x, node.y)
        levelNodeTextSprites.push(nodeLabel)
    }
}
function updateLevelMapMessage() {
    if (selectedLevelIndex <= levelsBeaten) {
        interactionMessage = "A: play this level"
    } else {
        interactionMessage = "Locked"
    }
}
function getLeafImagesForCurrentZone(): Image[] {
    if (!hubMode && activeZoneName == "Swamp") {
        return leafsSwamp
    } else if (!hubMode && activeZoneName == "Crypts") {
        return leafsCripts
    }
    return leafs
}
function tiles2() {
    let myTilemap = 0
    let zoneLeafs = getLeafImagesForCurrentZone()
    if (!hubMode) {
        for (let value of tiles.getTilesByType(assets.tile`myTile1`)) {
            babyShrew = sprites.create(assets.image`babyBody`, SpriteKind.baby)
            tiles.placeOnTile(babyShrew, value)
            setupBabyShrew(babyShrew)
            let hidingLeaf = sprites.create(zoneLeafs[randint(0, zoneLeafs.length - 1)], SpriteKind.plant)
            hidingLeaf.setFlag(SpriteFlag.GhostThroughTiles, true)
            hidingLeaf.setFlag(SpriteFlag.GhostThroughWalls, true)
            tiles.placeOnTile(hidingLeaf, value)
            hidingLeaf.z = 10000000
            spriteRotation.setRotation(hidingLeaf, randint(0, 360))
            tiles.setTileAt(value, dirtTile)
        }
    }
    let leafWallTile = !hubMode && activeZoneName == "Swamp" ? assets.tile`rocks1` :
        !hubMode && activeZoneName == "Crypts" ? assets.tile`rocks10` : assets.tile`rocks`
    myLocations = tileScanner.getAllMatchingLocations(tileScanner.and(tileScanner.borders(tileScanner.tileIs(leafWallTile), tileScanner.BorderMode.Adjacent), tileScanner.not(tileScanner.tileIs(leafWallTile))))
    for (let value of myLocations) {
        if (rng.percentChance(30)) {
            leaf = sprites.create(rng.randomElement(zoneLeafs), SpriteKind.plant)
            tiles.placeOnTile(leaf, value)
            leaf.fx = 15
            leaf.fy = 15
            leaf.x += randint(-16, 16)
            leaf.y += randint(-16, 16)
            leaf.z = 10000000
            spriteRotation.setRotation(leaf, randint(0, 360))
        } else {

        }
    }
    for (let value of tiles.getTilesByType(assets.tile`myTile0`)) {
        tiles.setTileAt(value, dirtTile)
    }
    for (let value of tiles.getTilesByType(assets.tile`myTile1`)) {
        tiles.setTileAt(value, dirtTile)
    }
}
sprites.onCreated(SpriteKind.Ignore, function (sprite) {
    sprite.setFlag(SpriteFlag.Invisible, true)
    sprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    sprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    sprite.setFlag(SpriteFlag.GhostThroughWalls, true)
})
function trackCharacterFacing(sprite: Sprite) {
    let normalImage = image.create(sprite.image.width, sprite.image.height)
    normalImage.drawImage(sprite.image, 0, 0)
    let flippedImage = image.create(normalImage.width, normalImage.height)
    flippedImage.drawImage(normalImage, 0, 0)
    flippedImage.flipX()
    characterFacingStates.push({
        sprite: sprite,
        normalImage: normalImage,
        flippedImage: flippedImage,
        flipped: false
    })
}
sprites.onCreated(SpriteKind.NPC, function (sprite) {
    trackCharacterFacing(sprite)
})
sprites.onCreated(SpriteKind.Shopkeeper, function (sprite) {
    trackCharacterFacing(sprite)
})
sprites.onCreated(SpriteKind.BabyPart, function (sprite) {
    sprite.setFlag(SpriteFlag.GhostThroughSprites, true)
    sprite.setFlag(SpriteFlag.GhostThroughTiles, true)
    sprite.setFlag(SpriteFlag.GhostThroughWalls, true)
})
spriteutils.onSpriteKindUpdateInterval(SpriteKind.Player, 100, function (sprite) {
    sprite.z = sprite.y
})
game.onUpdateInterval(100, function () {
    if (!mainMoverControl) {
        return
    }
    let liveCharacters = sprites.allOfKind(SpriteKind.NPC)
    liveCharacters = liveCharacters.concat(sprites.allOfKind(SpriteKind.Shopkeeper))
    for (let index = characterFacingStates.length - 1; index >= 0; index--) {
        let state = characterFacingStates[index]
        if (liveCharacters.indexOf(state.sprite) < 0) {
            characterFacingStates.removeAt(index)
            continue
        }
        let shouldFlip = mainMoverControl.x < state.sprite.x
        if (shouldFlip != state.flipped) {
            state.flipped = shouldFlip
            state.sprite.setImage(shouldFlip ? state.flippedImage : state.normalImage)
        }
    }
})
spriteutils.onSpriteKindUpdateInterval(SpriteKind.baby, 100, function (sprite) {
    sprite.z = sprite.y
})
spriteutils.onSpriteKindUpdateInterval(SpriteKind.Shopkeeper, 100, function (sprite) {
    sprite.z = sprite.y
})
spriteutils.onSpriteKindUpdateInterval(SpriteKind.HomeBaby, 100, function (sprite) {
    sprite.z = sprite.y
})
game.onUpdateInterval(100, function () {
    updateHomeBabyFlock()
})
spriteutils.onSpriteKindUpdateInterval(SpriteKind.ReleasedBaby, 50, function (sprite) {
    sprite.z = sprite.y
    let touchingPlayer = false
    for (let player of sprites.allOfKind(SpriteKind.Player)) {
        if (spriteutils.distanceBetween(sprite, player) < 16) {
            touchingPlayer = true
            break
        }
    }
    if (!touchingPlayer) {
        sprite.setKind(SpriteKind.baby)
    }
})
spriteutils.onSpriteKindUpdateInterval(SpriteKind.JumpingBaby, 100, function (sprite) {
    sprite.z = sprite.y
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (sprite, otherSprite) {
    if (levelCompletePending || levelIntroMode || resultsMode) {
        return
    }
    collectedSpecialAnimation(otherSprite)
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Token, function (sprite, otherSprite) {
    if (tokenCollected || levelCompletePending || levelIntroMode || resultsMode) {
        return
    }
    tokenCollected = true
    foundToken()
    collectedSpecialAnimation(otherSprite)
})
let leaf: Sprite = null
let myLocations: tiles.Location[] = []
let babyShrew: Sprite = null
let bottomleftFoot: Sprite = null
let toprightFoot: Sprite = null
let bottomrightFoot: Sprite = null
let topleftFoot: Sprite = null
let levelCounter = 0
let levelsBeaten = 0
let forestLevelsBeaten = 0
let swampLevelsBeaten = 0
let cryptsLevelsBeaten = 0
let selectedLevelIndex = 0
let activeLevels: tiles.TileMapData[] = []
let activeLevelTimes: number[] = []
let activeLevelTokens: boolean[] = []
let levelNodes: Sprite[] = []
let forestLevelTimes: number[] = []
let forestLevelTokens: boolean[] = []
let swampLevelTimes: number[] = []
let swampLevelTokens: boolean[] = []
let cryptsLevelTimes: number[] = []
let cryptsLevelTokens: boolean[] = []
let activeZoneName = ""
let pendingZone = ""
let pendingHomeTransition = ""
let pendingGateUnlockWorld = ""
let pendingEndingSequence = false
let swampGateLocations: tiles.Location[] = []
let cryptsGateLocations: tiles.Location[] = []
let emptyGateRockLayout: GateRockLayout = {
    locations: [],
    originalTiles: [],
    originalWalls: []
}
let swampGateRockLayout: GateRockLayout = emptyGateRockLayout
let cryptsGateRockLayout: GateRockLayout = emptyGateRockLayout
let hubMode = true
let homeMode = false
let homeTransitionActive = false
let worldGateAnimationActive = false
let gateAnimationPreviewActive = false
let endingMode = false
let endingMomWalking = false
let endingMomControlAtTarget = false
let endingMomFrozen = false
let levelCompletePending = false
let levelMapMode = false
let interactionMessage = ""
let uiMessage = ""
let newGameMoveHintVisible = false
let newGameEscapeMessageVisible = false
let levelIntroMode = false
let resultsMode = false
let shrewCardParadeStarted = false
let cameraReframing = false
let worldCompleteSequenceActive = false
let worldCompleteSprite: Sprite = null
let endingImageSprite: Sprite = null
let worldCharacterInteractionCooldown = false
let dialogActive = false
let dialogPauseActive = false
let dialogPauseStartedAt = 0
let dialogSpeakerName = ""
let dialogLineSpritesText: string[][] = []
let dialogVisibleLines: string[] = []
let dialogVisibleCharacters = 0
let dialogRenderedKey = ""
let introMode = true
let introCanStart = false
let introStartRequested = false
let introScreenSprite: Sprite = null
let introTitleSprite: Sprite = null
let newGameSlideSprite: Sprite = null
let newGameSlideshowActive = false
let newGameSlideImages: Image[] = [
    assets.image`slide0`,
    assets.image`slide1`,
    assets.image`slide2`,
    assets.image`slide3`,
    assets.image`slide4`,
    assets.image`slide5`,
    assets.image`slide6`
]
let menuScreen = ""
let menuReturnScreen = ""
let menuSelection = 0
let menuCarouselSprites: Sprite[] = []
let menuCarouselScreen = ""
let menuCarouselSelection = -1
let menuCarouselMotionId = 0
let creditsRollSprites: Sprite[] = []
let creditsRollOffsets: number[] = []
let creditsRollIndented: boolean[] = []
let creditsRollStartAt = 0
let creditsRollEndOffset = 0
let creditsRollActive = false
let menuVolume = 128
let menuOpenedFromGame = false
let squirrelShopInputReadyAt = 0
let menuPauseStartedAt = 0
let menuAlertTitle = ""
let menuAlertMessage = ""
let menuAlertReturnsToHub = false
let gameTextEntries: GameTextEntry[] = []
let gameTextSprites: Sprite[] = []
let gameTextKey = ""
let levelNodeTextSprites: Sprite[] = []
let resultTextSprites: Sprite[] = []
let resultTextOffsetsX: number[] = []
let resultTextOffsetsY: number[] = []
let resultCard: Sprite = null
let levelClockSprite: Sprite = null
let levelClockLabel = ""
let dialogPortraitSprite: Sprite = null
let dialogSpeakerSprite: Sprite = null
let dialogTextSprites: Sprite[] = []
let lavaCrossingActive = false
let lavaBridgeReady = false
let lavaCrossingDX = 0
let lavaCrossingDY = 0
let lavaCrossingEndX = 0
let lavaCrossingEndY = 0
let lavaBridgeFirstBabyIndex = 0
let lavaBlockedDX = 0
let lavaBlockedDY = 0
let lavaBabyJumpDuration = 850
let levelStartTime = 0
let levelCompletionTimeSeconds = 0
let levelTimerFrozen = false
let tokenCollected = false
let lastMoveTileDX = 0
let lastMoveTileDY = 0
let lastSnakeWallColumn = -1
let lastSnakeWallRow = -1
let frontlegsTarget: Sprite = null
let backlegsTarget: Sprite = null
let bottomrightTarget: Sprite = null
let bottomleftTarget: Sprite = null
let toprightTarget: Sprite = null
let topleftTarget: Sprite = null
let item: softbody.SoftBody = null
let placeholder: Sprite = null
let tailTarget: Sprite = null
let chain: Sprite[] = []
let mainMoverControl: Sprite = null
let headSprite: Sprite = null
let legsAnchor: Sprite = null
let bodySprite: Sprite = null
let song_slow: music.Playable = null
let song_fast: music.Playable = null
let song_worldComplete: music.Playable = null
let song_swamp: music.Playable = null
let song_encrypt: music.Playable = null
let song_pregame: music.Playable = null
let song_slides: music.Playable = null
let song_happyBirthday: music.Playable = null
let song_finale: music.Playable = null
let songsList: music.Playable[] = []
let song_forest: music.Playable = null
let activeMusicSong: music.Playable = null
let activeMusicLoops = true
let headImgs: Image[] = []
let headBabyImgs: Image[] = []
let baseHeadImgs: Image[] = []
let baseHeadBabyImgs: Image[] = []
let baseMomBodyImage: Image = null
let equippedOutfit = 6
let babyShrewRigs: BabyShrewRig[] = []
let characterFacingStates: CharacterFacingState[] = []
let homeBabyStates: HomeBabyState[] = []
let homeBabySpawnPoints: tiles.Location[] = []
let homeBabyJumpLoopId = 0
let homeBabySqueakLoopId = 0
let endingBabyTargetXs: number[] = []
let endingBabyTargetYs: number[] = []
let leafs: Image[] = []
let leafsSwamp: Image[] = []
let leafsCripts: Image[] = []
let softbodyList: softbody.SoftBody[] = []
let rng: FastRandomBlocks = null
let forestLevelEnterTile = assets.tile`forestEnter`
let swampLevelEnterTile = assets.tile`swampEnter`
let criptsLevelEnterTile = assets.tile`criptsEnter`
let swampGateRockTile = assets.tile`rocks0`
let cryptsGateRockTile = assets.tile`rocks0`
let homeExitTile = assets.tile`homeExitTile`
let homeEntryTile = assets.tile`homeEntryTile`
let squirrelTile = assets.tile`squirrelTile`
let mudTile = assets.tile`mudTile`
let lavaTile = assets.tile`lavaTile`
let dirtTile = assets.tile`dirtTile`
let snakeTiles = [
    assets.tile`snakeTile0`,
    assets.tile`snakeTile1`,
    assets.tile`snakeTile2`,
    assets.tile`snakeTile3`,
    assets.tile`snakeTile4`,
    assets.tile`snakeTile5`,
    assets.tile`snakeTile6`,
    assets.tile`snakeTile7`,
]
scene.setBackgroundColor(10)
let startPreLevel = tilemap`level3`
let homeMap = tilemap`home`
let birthdayPartyMap = tilemap`birthdayParty`
let forestLevels = [
    tilemap`level1`,
    tilemap`level2`,
    tilemap`level4`,
    tilemap`level5`,
    tilemap`level6`,
    tilemap`level17`
]
let swampLevels = [
    tilemap`level7`,
    tilemap`level8`,
    tilemap`level9`,
    tilemap`level10`,
    tilemap`level11`,
    tilemap`level18`,
    tilemap`level19`
]
let cryptsLevels = [
    tilemap`level12`,
    tilemap`level13`,
    tilemap`level14`,
    tilemap`level15`,
    tilemap`level16`,
    tilemap`level20`,
    tilemap`level21`
]
tiles.setCurrentTilemap(tileUtil.cloneMap(startPreLevel))
spawnSquirrelShop()
rng = Random.createRNG(randint(1, 999))
softbodyList = []
leafs = [
    assets.image`smallLeaf0`,
    assets.image`bigLeaf`,
    assets.image`smallLeaf1`,
    assets.image`bigLe`
]
leafsSwamp = [
    assets.image`smallLeaf0Swamp`,
    assets.image`bigLeafSwamp`,
    assets.image`smallLeaf1Swamp`,
    assets.image`bigLeSwamp`
]
leafsCripts = [
    assets.image`smallLeaf0Cripts`,
    assets.image`bigLeafCripts`,
    assets.image`smallLeaf1Cripts`,
    assets.image`bigLeCripts`
]
loadProgress()
setupWorldGateTiles()
headImgs = [
    assets.image`head-down`,
    assets.image`head-leftdown`,
    assets.image`head-left`,
    assets.image`head-leftup`,
    assets.image`head-up`,
    assets.image`head-rightup`,
    assets.image`head-right`,
    assets.image`head-rightdown`
]
headBabyImgs = [
    assets.image`baby_down`,
    assets.image`baby_leftdown`,
    assets.image`baby_left`,
    assets.image`baby_leftup`,
    assets.image`baby_up`,
    assets.image`baby_rightup`,
    assets.image`baby_right`,
    assets.image`baby_rightdown`
]
baseMomBodyImage = assets.image`body`
baseHeadImgs = headImgs
baseHeadBabyImgs = headBabyImgs
let storedOutfit = settings.readNumber("outfit.initialized") == 1
    ? settings.readNumber("outfit.equipped") : 6
equippedOutfit = storedOutfit >= 0 && storedOutfit <= 6
    ? Math.floor(storedOutfit) : 6
let outfitRequirements = [2, 4, 6, 10, 14, 20, 0]
if (equippedOutfit < 6 && countFoundTokens() < outfitRequirements[equippedOutfit]) {
    equippedOutfit = 6
}
settings.writeNumber("outfit.equipped", equippedOutfit)
settings.writeNumber("outfit.initialized", 1)
refreshOutfitImages()
let shrewMomPortrait = [
    assets.image`shrewPortraitHappy`,
    assets.image`shrewPortraitMad`,
    assets.image`shrewPortraitOh`
]
let snakeMomPortrait = [
    assets.image`snakePortraitHappy`,
    assets.image`snakePortraitMad`,
    assets.image`snakePortraitOh`
]
let bearDadPortrait = [
    assets.image`bearPortraitHappy`,
    assets.image`bearPortraitMad`,
    assets.image`bearPortraitOh`
]
let dogMomPortrait = [
    assets.image`dogPortraitHappy`,
    assets.image`dogPortraitmad`,
    assets.image`dogPortraitOh`
]
let babyPortrait = assets.image`babyShrewPortrait`
let canvas = sprites.create(image.create(scene.screenWidth(), scene.screenHeight()), SpriteKind.Screen)
canvas.setFlag(SpriteFlag.GhostThroughWalls, true)
canvas.setFlag(SpriteFlag.GhostThroughSprites, true)
canvas.setFlag(SpriteFlag.GhostThroughTiles, true)
canvas.z = 0
spriteutils.onSpriteUpdateInterval(canvas, 10, function (sprite) {
    sprite.setPosition(scene.cameraProperty(CameraProperty.X), scene.cameraProperty(CameraProperty.Y))
})
let uiCanvas = sprites.create(image.create(scene.screenWidth(), scene.screenHeight()), SpriteKind.Screen)
uiCanvas.setFlag(SpriteFlag.GhostThroughWalls, true)
uiCanvas.z = 30000000
spriteutils.onSpriteUpdateInterval(uiCanvas, 10, function (sprite) {
    sprite.setPosition(scene.cameraProperty(CameraProperty.X), scene.cameraProperty(CameraProperty.Y))
})
createMomShrew(tiles.getTilesByType(assets.tile`myTile0`)[0], 30)
tiles2()
definesongs()
createCustomInstruments()
startGameIntro()
game.onUpdate(function () {
    if (newGameMoveHintVisible && mainMoverControl &&
        (Math.abs(mainMoverControl.vx) > 5 || Math.abs(mainMoverControl.vy) > 5)) {
        newGameMoveHintVisible = false
    }
    canvas.image.fill(levelMapMode || levelIntroMode ? 12 : 0)
    uiCanvas.image.fill(0)
    drawLevelClock()
    gameTextEntries = []
    for (let index = 0; index < levelNodes.length && index < levelNodeTextSprites.length; index++) {
        levelNodeTextSprites[index].setPosition(levelNodes[index].x, levelNodes[index].y)
    }
    positionResultText()
    if (levelMapMode || levelIntroMode) {
        for (let index = 1; index < levelNodes.length && index <= levelsBeaten; index++) {
            drawing.drawThickLine(
                canvas.image,
                drawing.createPoint(levelNodes[index - 1].x, levelNodes[index - 1].y),
                drawing.createPoint(levelNodes[index].x, levelNodes[index].y),
                2,
                6
            )
        }
    }
    if (menuScreen == "" && levelMapMode) {
        addGameText(activeZoneName + " - Level " + (selectedLevelIndex + 1), 0, 2, 1, 1, 156, false)
        drawSelectedLevelScore()
    } else if (menuScreen == "" && !levelIntroMode &&
        (!resultsMode || !shrewCardParadeStarted)) {
        if (!endingMomFrozen) {
            ragdoll.updateRagdoll("shrewbody")
            softbody.updateAllVisibleSoftBodies()
        }
        ragdoll.renderRagdollOnSprite("shrewlegs", canvas)
        softbody.renderAllVisibleSoftBodiesOnSprite(canvas)
        for (let rig of babyShrewRigs) {
            drawBabyTail(canvas.image, rig)
        }
        recolorRenderedMomLegs()
    }
    if (menuScreen == "" && interactionMessage != "") {
        addGameText(interactionMessage, 0, levelMapMode ? 14 : 2, 1, 1, 156, false)
    }
    if (menuScreen == "" && uiMessage != "") {
        addGameText(uiMessage, 0, 2, 1, 1, 150, false)
    }
    if (menuScreen == "" && homeMode && newGameMoveHintVisible) {
        addGameText("WASD/ARROW KEYS to", 0, 2, 1, 1, 150, false)
        addGameText("move Mrs Shrew", 0, 14, 1, 1, 150, false)
    }
    if (menuScreen == "" && homeMode && newGameEscapeMessageVisible) {
        addGameText("YOUR BABY SHREWS", 0, 2, 1, 1, 150, false)
        addGameText("HAVE RUN OFF!", 0, 14, 1, 1, 150, false)
    }
    if (menuScreen != "") {
        drawGameMenu()
    }
    drawCharacterDialogUI()
    renderGameText()
})
game.onUpdateInterval(50, function () {
    if (introTitleSprite) {
        introTitleSprite.setFlag(
            SpriteFlag.Invisible,
            !introMode && (menuScreen == "" || menuScreen == "howto" ||
                menuScreen == "credits" || menuScreen == "options" ||
                menuScreen == "pauseOptions")
        )
    }
    if (introTitleSprite && (introMode || menuScreen != "")) {
        introTitleSprite.y = Math.idiv(scene.screenHeight(), 2) + Math.sin(game.runtime() / 400) * 3
    }
})
game.onUpdateInterval(100, function () {
    if (menuScreen != "" || resultsMode || cameraReframing ||
        dialogActive || worldGateAnimationActive || endingMode) {
        return
    }
    for (let index = 0; index <= chain.length - 1; index++) {
        if (index == 0) {
            continue;
        } else {
            if (lavaCrossingActive && index >= lavaBridgeFirstBabyIndex) {
                continue
            }
            let follower = chain[index]
            let nextPosition = drawing.projectPoint(drawing.createPoint(chain[index - 1].x, chain[index - 1].y), spriteutils.angleFrom(follower, chain[index - 1]), -15)
            if (!levelCompletePending && !lavaCrossingActive && !hubMode &&
                activeZoneName != "" && pathCrossesMud(follower.x, follower.y, nextPosition.x, nextPosition.y)) {
                releaseChainFrom(index)
                break
            }
            spriteutils.moveTo(follower, nextPosition, 100)
        }
    }
})
game.onUpdateInterval(25, function () {
    if (menuScreen != "" || resultsMode || dialogActive ||
        worldGateAnimationActive || endingMode) {
        return
    }
    checkSnakeTileMechanics()
    checkCryptsLavaMechanics()
})
drawing.renderAtZIndex(10000e100000000, function (screen2) {
    imagemapping.cropMapToColorRegion(
        assets.image`glimmer`,
        4,
        screen2,
        1,
        game.runtime() / 9,
        0
    )
})
