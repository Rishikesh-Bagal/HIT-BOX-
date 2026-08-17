let currentLevel = 1;
let remainingTargets = 0;

function initPlayer(x = width / 2, y = height - 100) {
  if (typeof playerBall === 'undefined' || !playerBall) {
    playerBall = new Player(x, y);
  } else {
    playerBall.reset(x, y);
  }
}

function loadLevel(levelNum) {
  currentLevel = levelNum;
  remainingTargets = 0;
  
  if (typeof targets !== 'undefined') {
    targets.forEach(t => {
      if (t.body) Composite.remove(world, t.body);
    });
  }
  targets = [];
  
  if (levelNum === 1) {
    initPlayer(width / 2, height - 100);
    targets.push(new Target(width / 2, height / 2, 80));
  } else if (levelNum === 2) {
    initPlayer(width / 2, height / 2);
    targets.push(new Target(width / 2, height / 2 - 120, 80));
    targets.push(new Target(width / 2, height / 2 + 120, 80));
  } else if (levelNum === 3) {
    initPlayer(width / 2, height / 2);
    targets.push(new Target(width / 2 + 80, height / 2 - 120, 80));
    targets.push(new Target(width / 2 - 80, height / 2, 80));
    targets.push(new Target(width / 2 + 80, height / 2 + 120, 80));
  } else {
    initPlayer(width / 2, height - 100);
    // Random boxes increasing with level
    let numBoxes = Math.min(levelNum, 15);
    let attempts = 0;
    while (targets.length < numBoxes && attempts < 100) {
      let size = 80;
      let tx = random(100 + size, width - 100 - size);
      let ty = random(100 + size, height - 100 - size);
      
      // Check overlap
      let overlap = false;
      for (let t of targets) {
        let dist = Math.hypot(t.body.position.x - tx, t.body.position.y - ty);
        if (dist < size * 1.5) {
          overlap = true;
          break;
        }
      }
      
      if (!overlap) {
        targets.push(new Target(tx, ty, size));
      }
      attempts++;
    }
  }
  
  updateLevelState();
}

function updateLevelState() {
  remainingTargets = targets.filter(t => !t.destroyed).length;
}
