const quiz = document.querySelector(".ns-quiz")
const choice = (name) => quiz.querySelector(`input[name="${name}"]:checked`)
const translate = () => {
    quiz.querySelector("output").value = `J’ai ${choice("beat").value} ${choice("cousin").value}.`
}
for (const group of quiz.querySelectorAll("fieldset")) group.disabled = false
quiz.addEventListener("change", translate)
window.addEventListener("pageshow", translate)
translate()

let playing
function stopClip() {
    if (!playing) return
    playing.pause()
    playing.currentTime = 0
    playing = undefined
}
quiz.addEventListener("change", stopClip)
for (const bar of document.querySelectorAll(".ns-dusk")) {
    const button = bar.querySelector(".ns-pronounce")
    const status = bar.querySelector(".ns-audio-status")
    button.disabled = false
    button.addEventListener("click", async () => {
        stopClip()
        status.textContent = ""
        const clip = bar.contains(quiz) ? `${choice("beat").dataset.clip}-${choice("cousin").dataset.clip}` : "bonjour"
        playing = bar.querySelector(`audio[data-clip="${clip}"]`)
        try {
            await playing.play()
        } catch (error) {
            if (error.name !== "AbortError") status.textContent = "Couldn’t play this clip. Tap the speaker to retry."
        }
    })
}

const toy = document.querySelector(".ns-toy")
const message = toy.querySelector("textarea")
const target = toy.querySelector("select")
const state = toy.querySelector(".ns-model-state span")
const retry = toy.querySelector(".ns-model-state button")
const verdict = toy.querySelector(".ns-verdict strong")
const explanation = toy.querySelector(".ns-verdict span")
const meters = toy.querySelectorAll("meter")
const capitalize = (text) => text[0].toUpperCase() + text.slice(1)

function describe(label, decision) {
    const language = capitalize(label.value.replaceAll("_", " "))
    if (label.kind === "language") {
        if (decision === "review") return `Possibly ${language}. The score is below the decision threshold.`
        return decision === "allow"
            ? `${language} matches the practice language.`
            : `Detected ${language} while practicing ${capitalize(target.value)}.`
    }
    if (label.kind === "transliteration") return `Transliterated ${language}.`
    if (label.kind === "unintelligible") return `${language}. No language check needed.`
    return `${language}. Ask for a second opinion.`
}

async function startDemo() {
    retry.hidden = true
    state.textContent = "Loading the WebAssembly model…"
    try {
        const { loadClassifier, decide } = await import(toy.dataset.loader)
        const model = await loadClassifier({ wasmUrl: toy.dataset.wasm, weightsUrl: toy.dataset.weights })
        const predict = () => {
            const text = message.value.trim()
            const start = performance.now()
            const result = text ? model.predict(text) : null
            const ms = performance.now() - start
            const decision = result ? decide(result, target.value) : "waiting"
            verdict.dataset.decision = decision
            verdict.textContent = capitalize(decision)
            explanation.textContent = result ? describe(result.label, decision) : "Type a message or try an example."
            meters.forEach((meter, index) => {
                meter.max = Math.max(1, result?.words ?? 0)
                meter.value = result?.votes[index] ?? 0
                meter.nextElementSibling.textContent = meter.value
            })
            const timing = ms < 0.1 ? "under 0.1 ms" : `${ms.toFixed(1)} ms`
            state.textContent = result ? `WebAssembly · ${timing}` : "WebAssembly · Ready"
        }
        predict()
        for (const button of toy.querySelectorAll(".ns-examples button")) {
            button.disabled = false
            button.addEventListener("click", () => {
                message.value = button.textContent
                predict()
            })
        }
        target.disabled = message.disabled = false
        target.addEventListener("change", predict)
        message.addEventListener("input", predict)
        window.addEventListener("pageshow", predict)
    } catch {
        state.textContent = "Model unavailable. Showing a saved example."
        retry.hidden = false
    }
}

retry.addEventListener("click", startDemo)
// Fetch the classifier only when a reader approaches the example.
const observer = new IntersectionObserver(
    ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        startDemo()
    },
    { rootMargin: "350px" }
)
observer.observe(toy)
