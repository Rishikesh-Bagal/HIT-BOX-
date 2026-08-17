// Matter.js aliases
const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;
const Composite = Matter.Composite;
const Events = Matter.Events;

let engine;
let world;

let walls = [];
let targetsToRemove = [];

function initPhysics() {
  engine = Engine.create();
  world = engine.world;
  
  // Zero gravity
  engine.world.gravity.y = 0; 
  engine.world.gravity.x = 0;
  
  // Use collisionStart but remove asynchronously
  Events.on(engine, 'collisionStart', handleCollisions);
  Events.on(engine, 'beforeUpdate', handleBeforeUpdate);
}

function handleBeforeUpdate() {
  // Maintain a perfect, constant ball velocity
  if (typeof playerBall !== 'undefined' && playerBall && playerBall.shotFired) {
    const SPEED = 20;
    const velocity = playerBall.body.velocity;
    const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
    if (speed > 0 && Math.abs(speed - SPEED) > 0.01) {
      Body.setVelocity(playerBall.body, {
        x: (velocity.x / speed) * SPEED,
        y: (velocity.y / speed) * SPEED
      });
    }
  }
}


function handleCollisions(event) {
  const pairs = event.pairs;
  
  for (let i = 0; i < pairs.length; i++) {
    const bodyA = pairs[i].bodyA;
    const bodyB = pairs[i].bodyB;
    
    let target = null;
    if (bodyA.plugin && bodyA.plugin.targetRef) target = bodyA.plugin.targetRef;
    if (bodyB.plugin && bodyB.plugin.targetRef) target = bodyB.plugin.targetRef;
    
    let isBall = false;
    if (typeof playerBall !== 'undefined' && playerBall) {
      if (bodyA === playerBall.body || bodyB === playerBall.body) {
        isBall = true;
      }
    }
    
    let isWall = false;
    if (bodyA.collisionFilter.category === CATEGORY.WALL || bodyB.collisionFilter.category === CATEGORY.WALL) {
      isWall = true;
    }
    
    if (isBall && isWall) {
      if (typeof playerBall !== 'undefined' && playerBall) {
        playerBall.wallBounces = (playerBall.wallBounces || 0) + 1;
      }
    }
    
    if (target && isBall && !target.destroyed) {
      target.destroyed = true; // Mark immediately so it doesn't trigger again
      // Use setTimeout to execute immediately AFTER the current physics tick
      setTimeout(() => {
        target.destroy();
      }, 0);
    }
  }
}

function updatePhysics() {
  Engine.update(engine);
}

function createWalls(w, h, thickness = 100) {
  // Remove existing walls
  walls.forEach(wall => Composite.remove(world, wall));
  walls = [];
  
  const options = {
    isStatic: true,
    restitution: 1.0, // Perfect bounce
    friction: 0.0,
    collisionFilter: {
      category: CATEGORY.WALL
    }
  };

  // Top
  walls.push(Bodies.rectangle(w/2, -thickness/2, w + thickness*2, thickness, options));
  // Bottom
  walls.push(Bodies.rectangle(w/2, h + thickness/2, w + thickness*2, thickness, options));
  // Left
  walls.push(Bodies.rectangle(-thickness/2, h/2, thickness, h + thickness*2, options));
  // Right
  walls.push(Bodies.rectangle(w + thickness/2, h/2, thickness, h + thickness*2, options));

  Composite.add(world, walls);
}
