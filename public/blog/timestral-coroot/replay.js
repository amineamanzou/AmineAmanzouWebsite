import { replay, runs, result } from "./data.js";

const fr = document.documentElement.lang === "fr";
const t = (french, english) => fr ? french : english;

function spikes(root) {
  root.innerHTML = `
    <label for="page-minute">${t("À quelle minute tu appelles ?", "When would you page?")}</label>
    <div class="ts-plot" aria-hidden="true">
      <svg viewBox="0 0 900 360" preserveAspectRatio="none">
        <rect x="380" width="180" height="360" fill="#ffda59" visibility="hidden"/>
        <path d="M0 60H900 M0 160H900 M0 260H900" stroke="#cbc1ab" stroke-width="2" stroke-dasharray="6 6"/>
        <polyline fill="none" stroke="#162b40" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
        <line y2="360" stroke="#006f73" stroke-width="3" vector-effect="non-scaling-stroke"/>
        <path class="ts-alerts" d="M410 0V360 M890 0V360" stroke="#bd281b" stroke-dasharray="6 5" stroke-width="3" vector-effect="non-scaling-stroke" visibility="hidden"/>
      </svg>
      <span class="ts-y">3 s</span><span class="ts-y">2 s</span><span class="ts-y">1 s</span>
      <div class="ts-axis"><span>60</span><span>90</span><span>120</span><span>150 min</span></div>
    </div>
    <input id="page-minute" type="range" min="61" max="150" value="94">
    <div class="ts-row"><strong></strong><button type="button"></button></div>
    <output for="page-minute"></output>`;
  const slider = root.querySelector("input");
  const button = root.querySelector("button");
  const output = root.querySelector("output");
  const cursor = root.querySelector("line");
  let revealed = false;

  function draw() {
    const minute = slider.valueAsNumber;
    const visible = replay(revealed ? 150 : minute);
    const points = visible.map((ms, i) => `${10 * (i + 1)},${360 - ms / 10}`);
    root.querySelector("polyline").setAttribute("points", points.join(" "));
    for (const mark of root.querySelectorAll("rect, .ts-alerts")) {
      mark.setAttribute("visibility", revealed ? "visible" : "hidden");
    }
    cursor.setAttribute("x1", String((minute - 60) * 10));
    cursor.setAttribute("x2", cursor.getAttribute("x1"));
    const reading = `Minute ${minute} · ${visible[minute - 61]} ms`;
    slider.setAttribute("aria-valuetext", reading);
    root.querySelector("strong").textContent = reading;
    button.textContent = revealed ? t("Rejouer", "Try again") : t("J’appelle maintenant", "Page now");
    const timing = minute < 98 ? t("avant", "before") : minute > 116 ? t("après", "after") : t("dans", "inside");
    output.textContent = revealed
      ? t(`Tu appelles à ${minute}, ${timing} le créneau de Coroot (98–116, en jaune). En vert, ton choix. En pointillés rouges, mes appels à 101 et 149.`,
          `You page at ${minute}, ${timing} Coroot’s window (98–116, yellow). Green marks your choice. Red dashed lines mark my pages at 101 and 149.`)
      : t("Fais glisser le curseur pour découvrir la suite.", "Drag the slider to see what happens next.");
  }
  slider.addEventListener("input", draw);
  button.addEventListener("click", () => {
    revealed = !revealed;
    if (!revealed) slider.value = slider.defaultValue;
    draw();
  });
  draw();
}

function split(root) {
  root.innerHTML = `
    <label for="context">${t("Minutes montrées au modèle / minutes à prévoir", "Minutes shown to the model / minutes to forecast")}</label>
    <select id="context">${runs.map(({ context }) =>
      `<option ${context === 30 ? "selected" : ""}>${context} / ${60 - context}</option>`).join("")}</select>
    <div class="ts-bar" aria-hidden="true"><div></div></div>
    <div class="ts-axis"><span>${t("Observé", "Observed")}</span><span>${t("Prévu", "Forecast")}</span></div>
    <label for="fraction">${t("Points au-dessus de leur borne", "Readings above their bounds")}</label>
    <select id="fraction">
      <option>${t("Tous les points disponibles", "All available readings")}</option>
      <option>${t("Au moins la moitié", "At least half")}</option>
    </select>
    <output for="context fraction"><span></span><span class="miss"></span><span class="false"></span></output>
    <div class="ts-score" aria-hidden="true"></div>`;
  const [context, fraction] = root.querySelectorAll("select");
  function draw() {
    const run = runs[context.selectedIndex];
    const { correct, missed, falsePages } = result(run, fraction.selectedIndex === 1);
    root.querySelector(".ts-bar div").style.width = `${run.context / 60 * 100}%`;
    const [score, misses, errors] = root.querySelectorAll("output span");
    score.textContent = t(`${correct}/31`, `${correct}/31 correct`);
    misses.textContent = t(`Incidents manqués : ${missed}`, `Missed incidents: ${missed}`);
    errors.textContent = t(`Faux appels : ${falsePages}`, `False pages: ${falsePages}`);
    root.querySelector(".ts-score").innerHTML =
      '<i></i>'.repeat(correct) + '<i class="miss"></i>'.repeat(missed) + '<i class="false"></i>'.repeat(falsePages);
  }
  root.addEventListener("change", draw);
  draw();
}

spikes(document.querySelector('[data-timestral="spikes"]'));
split(document.querySelector('[data-timestral="split"]'));
