const theme = document.querySelector("#theme");
const form = document.querySelector("form");
const input = document.querySelector("#name");
const error = document.querySelector("#error");
const undo = document.querySelector("#undo");
const title = document.querySelector(".dawn h2");
const status = document.querySelector(".dawn strong");
const summary = document.querySelector("[role=status]");
const original = title.textContent;
const names = [...document.querySelectorAll("h2")].map(item => item.textContent.toLowerCase());

theme.addEventListener("change", () => {
  document.documentElement.style.colorScheme = theme.value.toLowerCase();
});

function showImport(filename) {
  title.textContent = filename || original;
  status.textContent = filename ? "Imported" : "Duplicate name";
  summary.textContent = filename ? "4 of 4 imported" : "3 of 4 imported";
  form.hidden = Boolean(filename);
  undo.hidden = !filename;
  (filename ? undo : input).focus();
}

input.addEventListener("input", () => {
  input.removeAttribute("aria-invalid");
  error.textContent = "";
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = input.value.trim().replace(/\.wav$/i, "").trim();
  const filename = name + ".wav";
  if (!name || names.includes(filename.toLowerCase())) {
    error.textContent = name ? "That name is taken. Try a different name." : "Enter a name for this recording.";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  showImport(filename);
});

undo.addEventListener("click", () => showImport(null));
theme.disabled = false;
form.hidden = false;
