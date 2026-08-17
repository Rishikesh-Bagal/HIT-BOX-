function setup() {
  // Create a responsive canvas
  createCanvas(windowWidth, windowHeight);
  
  initGame();
}

function draw() {
  updateGame();
  drawGame();
}

function mousePressed() {
  gameMousePressed();
}

function mouseReleased() {
  gameMouseReleased();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  gameWindowResized();
}
