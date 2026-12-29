const figure = document.querySelector(".lb-history")
const slider = figure.querySelector('input[type="range"]')
const rows = figure.querySelectorAll("tbody tr")
const plots = figure.querySelectorAll(".lb-plot")
const values = figure.querySelectorAll("[data-value]")

function selectMonth(index) {
    const cells = Array.from(rows[index].cells, (cell) => cell.textContent)
    slider.value = index
    slider.setAttribute(
        "aria-valuetext",
        cells[0] + ", " + cells[1] + " downloads, " + cells[2] + " commits, " + cells[3] + " contributors"
    )
    figure.querySelector("[data-month]").textContent = cells[0]
    figure.style.setProperty("--month", (100 * index) / (rows.length - 1) + "%")
    plots.forEach((plot, column) => {
        plot.querySelector("i").hidden = false
        const point = plot.querySelector("polyline").points.getItem(index)
        plot.style.setProperty("--value", point.y + "%")
        values[column].textContent = cells[column + 1]
    })
}

slider.hidden = false
slider.addEventListener("input", () => selectMonth(slider.valueAsNumber))
selectMonth(slider.valueAsNumber)
for (const plot of plots) {
    function explore(event) {
        const { left, width } = plot.getBoundingClientRect()
        const fraction = Math.max(0, Math.min(1, (event.clientX - left) / width))
        selectMonth(Math.round(fraction * (rows.length - 1)))
    }
    plot.addEventListener("click", explore)
    plot.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse") explore(event)
    })
}
