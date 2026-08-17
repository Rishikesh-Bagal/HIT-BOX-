let playerBall;

class Player {
  constructor(x, y) {
    this.radius = 15;
    this.startX = x;
    this.startY = y;
    this.shotFired = false;
    
    const options = {
      restitution: 1.0, // Perfect bounce
      friction: 0.0,
      frictionAir: 0.0, // No air resistance
      density: 0.005,
      collisionFilter: {
        category: CATEGORY.BALL,
        mask: CATEGORY.WALL | CATEGORY.TARGET
      }
    };
    this.body = Bodies.circle(x, y, this.radius, options);
    
    // Stationary before shooting
    Body.setStatic(this.body, true);
    
    Composite.add(world, this.body);
  }

  draw() {
    push();
    fill(255, 0, 0); // Red ball
    noStroke();
    ellipse(this.body.position.x, this.body.position.y, this.radius * 2);
    pop();
  }

  drawAimLine() {
    if (this.shotFired) return;
    
    const dx = mouseX - this.body.position.x;
    const dy = mouseY - this.body.position.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist === 0) return;
    
    let dirX = dx / dist;
    let dirY = dy / dist;
    
    let px = this.body.position.x;
    let py = this.body.position.y;
    
    push();
    stroke(255, 0, 0, 150); // Red line
    strokeWeight(2);
    drawingContext.setLineDash([10, 15]);
    
    // Draw up to 3 segments of reflection
    for (let i = 0; i < 3; i++) {
      let hit = this.getRayIntersection(px, py, dirX, dirY);
      line(px, py, hit.x, hit.y);
      
      if (hit.hitTarget) {
        break; // Stop drawing prediction if it hits a target
      }
      
      px = hit.x;
      py = hit.y;
      
      let dot = dirX * hit.nx + dirY * hit.ny;
      dirX = dirX - 2 * dot * hit.nx;
      dirY = dirY - 2 * dot * hit.ny;
    }
    
    drawingContext.setLineDash([]);
    pop();
  }

  getRayIntersection(px, py, dx, dy) {
    let tMin = Infinity;
    let normal = {x: 0, y: 0};
    let hitTarget = false;
    
    let pad = this.radius;
    let w = width - pad;
    let h = height - pad;
    
    if (dx > 0) {
      let t = (w - px) / dx;
      if (t > 0 && t < tMin) { tMin = t; normal = {x: -1, y: 0}; hitTarget = false; }
    } else if (dx < 0) {
      let t = (pad - px) / dx;
      if (t > 0 && t < tMin) { tMin = t; normal = {x: 1, y: 0}; hitTarget = false; }
    }
    
    if (dy > 0) {
      let t = (h - py) / dy;
      if (t > 0 && t < tMin) { tMin = t; normal = {x: 0, y: -1}; hitTarget = false; }
    } else if (dy < 0) {
      let t = (pad - py) / dy;
      if (t > 0 && t < tMin) { tMin = t; normal = {x: 0, y: 1}; hitTarget = false; }
    }
    
    // Check targets (AABBs)
    if (typeof targets !== 'undefined') {
      for (let target of targets) {
        if (target.destroyed) continue;
        
        let halfW = target.size / 2 + this.radius;
        let halfH = target.size / 2 + this.radius;
        let tx = target.body.position.x;
        let ty = target.body.position.y;
        
        let minX = tx - halfW;
        let maxX = tx + halfW;
        let minY = ty - halfH;
        let maxY = ty + halfH;
        
        let tNearX, tFarX, tNearY, tFarY;

        if (Math.abs(dx) < 0.0001) {
          if (px < minX || px > maxX) continue;
          tNearX = -Infinity;
          tFarX = Infinity;
        } else {
          tNearX = (minX - px) / dx;
          tFarX = (maxX - px) / dx;
          if (tNearX > tFarX) { let temp = tNearX; tNearX = tFarX; tFarX = temp; }
        }

        if (Math.abs(dy) < 0.0001) {
          if (py < minY || py > maxY) continue;
          tNearY = -Infinity;
          tFarY = Infinity;
        } else {
          tNearY = (minY - py) / dy;
          tFarY = (maxY - py) / dy;
          if (tNearY > tFarY) { let temp = tNearY; tNearY = tFarY; tFarY = temp; }
        }

        let tEnter = Math.max(tNearX, tNearY);
        let tExit = Math.min(tFarX, tFarY);

        if (tEnter <= tExit && tExit > 0) {
          if (tEnter > 0.1 && tEnter < tMin) {
            tMin = tEnter;
            hitTarget = true;
            if (tEnter === tNearX) {
              normal = {x: dx > 0 ? -1 : 1, y: 0};
            } else {
              normal = {x: 0, y: dy > 0 ? -1 : 1};
            }
          }
        }
      }
    }
    
    if (tMin === Infinity) tMin = 0;
    
    return {
      x: px + dx * tMin,
      y: py + dy * tMin,
      nx: normal.x,
      ny: normal.y,
      hitTarget: hitTarget
    };
  }

  shoot(targetX, targetY) {
    if (this.shotFired) return;
    
    const dx = targetX - this.body.position.x;
    const dy = targetY - this.body.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 1) return; // Prevent NaN velocity if clicked exactly on the ball
    
    this.shotFired = true;
    initAudio(); // Initialize audio context on first interaction
    playSound('shoot');
    
    // Normalize and scale to a strong constant speed
    const SPEED = 20;
    const vx = (dx / distance) * SPEED;
    const vy = (dy / distance) * SPEED;
    
    Body.setStatic(this.body, false);
    Body.setVelocity(this.body, { x: vx, y: vy });
  }

  reset(x, y) {
    this.shotFired = false;
    this.stoppedFrames = 0;
    this.wallBounces = 0;
    Body.setPosition(this.body, { x: x, y: y });
    Body.setVelocity(this.body, { x: 0, y: 0 });
    Body.setStatic(this.body, true);
  }

  checkStopped() {
    if (!this.shotFired) return false;
    const speed = Math.sqrt(this.body.velocity.x ** 2 + this.body.velocity.y ** 2);
    if (speed < 0.5) {
      this.stoppedFrames = (this.stoppedFrames || 0) + 1;
    } else {
      this.stoppedFrames = 0;
    }
    return this.stoppedFrames > 60; // Stopped for ~1 second
  }
}

function initPlayer() {
  if (playerBall && playerBall.body) {
    Composite.remove(world, playerBall.body);
  }
  playerBall = new Player(width / 2, height - 150);
}

function drawPlayer() {
  if (playerBall) {
    playerBall.draw();
  }
}
