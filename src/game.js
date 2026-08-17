let gameState = GAME_STATE.MENU;

let countdownFrames = 0;

function initGame() {
  gameState = GAME_STATE.MENU;
  initPhysics();
  createWalls(width, height);
}

function updateGame() {
  if (gameState === GAME_STATE.COUNTDOWN) {
    countdownFrames--;
    if (countdownFrames <= 0) {
      gameState = GAME_STATE.PLAYING;
    }
  } else if (gameState === GAME_STATE.PLAYING) {
    updatePhysics();
    
    if (remainingTargets === 0) {
      playSound('win');
      gameState = GAME_STATE.COUNTDOWN;
      countdownFrames = 180;
      loadLevel(currentLevel + 1);
    } else if (playerBall && playerBall.checkStopped()) {
      gameState = GAME_STATE.FAILURE;
      playSound('fail');
    }
  } else if (gameState === GAME_STATE.WIN || gameState === GAME_STATE.FAILURE) {
    updatePhysics();
  }
}

function drawGame() {
  background(255, 255, 180); // Light yellow background
  
  if (gameState === GAME_STATE.MENU) {
    fill(139, 69, 19); // Brown text
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(60);
    text("HIT BOX", width/2, height/2 - 50);
    textSize(24);
    text("Click to Start", width/2, height/2 + 20);
  } else if (gameState === GAME_STATE.COUNTDOWN) {
    drawTargets();
    drawPlayer();

    fill(255, 255, 180, 150);
    rectMode(CORNER);
    rect(0, 0, width, height);

    fill(139, 69, 19);
    textAlign(CENTER, CENTER);
    textSize(80);
    let sec = Math.ceil(countdownFrames / 60);
    text(sec, width/2, height/2);
  } else if (gameState === GAME_STATE.PLAYING) {
    if (playerBall && !playerBall.shotFired) {
      playerBall.drawAimLine();
    }
    
    drawTargets();
    drawPlayer();
    updateAndDrawEffects();
    
    updateLevelState();
    
    // Top right level text
    fill(139, 69, 19); // Brown text
    noStroke();
    textAlign(RIGHT, TOP);
    textSize(30);
    textStyle(BOLD);
    text(`Level ${currentLevel}`, width - 20, 20);
    textStyle(NORMAL);
    
    // Top left Retry button
    push();
    fill(139, 69, 19, 50); // Semi transparent brown
    noStroke();
    rectMode(CORNER);
    rect(20, 20, 100, 40, 5);
    fill(139, 69, 19);
    textAlign(CENTER, CENTER);
    textSize(18);
    textStyle(BOLD);
    text("RETRY", 70, 40);
    pop();
    
    // Debug draw boundaries
    stroke(255, 50);
    noFill();
    rectMode(CENTER);
    for (let w of walls) {
       rect(w.position.x, w.position.y, w.bounds.max.x - w.bounds.min.x, w.bounds.max.y - w.bounds.min.y);
    }
  } else if (gameState === GAME_STATE.WIN || gameState === GAME_STATE.FAILURE) {
    drawTargets();
    drawPlayer();
    updateAndDrawEffects();

    fill(0, 150);
    rectMode(CORNER);
    rect(0, 0, width, height);

    fill(255);
    textAlign(CENTER, CENTER);
    if (gameState === GAME_STATE.WIN) {
      textSize(40);
      text("LEVEL COMPLETE", width/2, height/2 - 40);
      textSize(20);
      text("Click to Next Level", width/2, height/2 + 20);
    } else {
      textSize(40);
      text("TRY AGAIN", width/2, height/2 - 40);
      textSize(20);
      text("Click to Retry", width/2, height/2 + 20);
    }
  }
}

function gameMousePressed() {
  if (gameState === GAME_STATE.MENU) {
    gameState = GAME_STATE.COUNTDOWN;
    countdownFrames = 180;
    loadLevel(1);
  } else if (gameState === GAME_STATE.WIN) {
    gameState = GAME_STATE.COUNTDOWN;
    countdownFrames = 180;
    loadLevel(currentLevel + 1);
  } else if (gameState === GAME_STATE.FAILURE) {
    gameState = GAME_STATE.COUNTDOWN;
    countdownFrames = 180;
    loadLevel(currentLevel);
  }
}

function gameMouseReleased() {
  if (gameState === GAME_STATE.PLAYING) {
    // Check if clicking retry button (top left now)
    if (mouseX >= 20 && mouseX <= 120 && mouseY >= 20 && mouseY <= 60) {
      gameState = GAME_STATE.COUNTDOWN;
      countdownFrames = 180;
      loadLevel(currentLevel);
      return;
    }

    if (playerBall && !playerBall.shotFired) {
      playerBall.shoot(mouseX, mouseY);
    }
  }
}

function gameWindowResized() {
  createWalls(width, height);
}
