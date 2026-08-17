let targets = [];

class Target {
  constructor(x, y, size = 80) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.destroyed = false;
    
    const options = {
      isStatic: true,
      isSensor: false, // Ball bounces off it
      restitution: 1.0, // High bounce
      friction: 0.0,
      collisionFilter: {
        category: CATEGORY.TARGET,
        mask: CATEGORY.BALL
      }
    };
    
    this.body = Bodies.rectangle(x, y, size, size, options);
    this.body.plugin = { targetRef: this };
    Composite.add(world, this.body);
  }

  draw() {
    if (this.destroyed) return;
    
    push();
    translate(this.body.position.x, this.body.position.y);
    rotate(this.body.angle);
    
    fill(139, 69, 19); // Brown box
    noStroke();
    rectMode(CENTER);
    rect(0, 0, this.size, this.size);
    pop();
  }

  destroy() {
    // Already marked as true, but just in case
    this.destroyed = true;
    Composite.remove(world, this.body);
    for (let i = 0; i < 15; i++) {
      particles.push(new Particle(this.body.position.x, this.body.position.y, color(139, 69, 19))); // Brown particles
    }
  }
}

function initTargets() {
  targets.forEach(t => {
    if (!t.destroyed) Composite.remove(world, t.body);
  });
  targets = [];
}

function drawTargets() {
  targets.forEach(t => t.draw());
}
