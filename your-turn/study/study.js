const demo = document.querySelector("#demo");
const panels = [...demo.querySelectorAll(".paper")];
const steps = [...demo.querySelectorAll(".track li")];
const form = document.querySelector("#response-form");
const note = document.querySelector("#note");
const summary = document.querySelector("#preview-summary");
const message = document.querySelector("#message-display");
const mark = document.querySelector("#your-mark");

function showStep(index) {
  panels.forEach((panel, position) => {
    panel.hidden = position !== index;
    if (position === index) {
      steps[position].setAttribute("aria-current", "step");
    } else {
      steps[position].removeAttribute("aria-current");
    }
  });
  panels[index].querySelector("h3").focus();
}

function updateResponseMode() {
  const isWritten = form.elements.mode.value === "written";
  document.querySelector("#written").hidden = !isWritten;
  document.querySelector("#visual").hidden = isWritten;
  note.required = isWritten;
  note.setCustomValidity("");
}

form.addEventListener("change", (event) => {
  if (event.target.name === "mode") updateResponseMode();
});

note.addEventListener("input", () => note.setCustomValidity(""));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const isWritten = form.elements.mode.value === "written";
  if (isWritten && !note.value.trim()) {
    note.setCustomValidity("Write a welcome, or switch to a visual mark.");
    note.reportValidity();
    return;
  }
  const color = isWritten ? "pine" : form.elements.color.value;
  const shape = isWritten ? "circle" : form.elements.shape.value;
  mark.className = "mark " + color + " " + shape;
  const colorName = form.elements.color.selectedOptions[0].text.toLowerCase();
  const description = isWritten ? "a green circle carrying your words" : "a " + colorName + " " + shape;
  summary.textContent = "Your response is " + description + ".";
  message.textContent = isWritten ? note.value.trim() : "";
  message.hidden = !isWritten;
  document.querySelector("#drawing").setAttribute("aria-label",
    "Five example marks with your preview outlined at lower right, " + description + ".");
  showStep(2);
});

document.querySelector("#begin").addEventListener("click", () => showStep(1));
document.querySelector("#back").addEventListener("click", () => showStep(0));
document.querySelector("#edit").addEventListener("click", () => showStep(1));
document.querySelector("#reset").addEventListener("click", () => {
  form.reset();
  updateResponseMode();
  showStep(0);
});
demo.hidden = false;
