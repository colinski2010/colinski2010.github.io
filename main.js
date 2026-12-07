// Contact e-mail, protected against spam bots:
// - the address is never written as plain text in the files (stored reversed, without "@")
// - it is shown as a picture drawn on a <canvas>, so it isn't text on the page
// - the mailto link is only created when a real person clicks the button
const PARTS = ["norraf.niloc", "moc.duolci"]; // reversed: name, domain
const unflip = (s) => s.split("").reverse().join("");
const getAddress = () => unflip(PARTS[0]) + String.fromCharCode(64) + unflip(PARTS[1]);

document.getElementById("mail-btn").addEventListener("click", (e) => {
  e.preventDefault();
  window.location.href = "mailto:" + getAddress();
});

// Draw the address as an image
const canvas = document.getElementById("mail-canvas");
if (canvas) {
  const ratio = window.devicePixelRatio || 1;
  const font = '600 17px "Archivo", system-ui, sans-serif';
  const draw = () => {
    const ctx = canvas.getContext("2d");
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(getAddress()).width) + 4;
    const h = 26;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.scale(ratio, ratio);
    ctx.font = font;
    ctx.fillStyle = "#5f5f5f";
    ctx.textBaseline = "middle";
    ctx.fillText(getAddress(), 2, h / 2);
  };
  // wait for the font so the picture uses Archivo
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(draw);
}

document.getElementById("year").textContent = new Date().getFullYear();
