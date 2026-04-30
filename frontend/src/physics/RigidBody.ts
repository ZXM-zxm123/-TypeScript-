import { Vector2 } from './Vector2';

export interface RigidBodyOptions {
  isStatic?: boolean;
  density?: number;
  restitution?: number;
  friction?: number;
  linearDamping?: number;
}

export abstract class RigidBody {
  position: Vector2;
  velocity: Vector2;
  acceleration: Vector2;
  
  isStatic: boolean;
  density: number;
  restitution: number;
  friction: number;
  linearDamping: number;
  
  mass: number;
  invMass: number;
  
  constructor(
    position: Vector2 = Vector2.zero(),
    options: RigidBodyOptions = {}
  ) {
    this.position = position.clone();
    this.velocity = Vector2.zero();
    this.acceleration = Vector2.zero();
    
    this.isStatic = options.isStatic ?? false;
    this.density = options.density ?? 1.0;
    this.restitution = options.restitution ?? 0.3;
    this.friction = options.friction ?? 0.5;
    this.linearDamping = options.linearDamping ?? 0.1;
    
    this.mass = 1.0;
    this.invMass = 1.0;
  }

  applyForce(force: Vector2): void {
    if (this.isStatic) return;
    this.acceleration.addSelf(force.mul(this.invMass));
  }

  applyImpulse(impulse: Vector2): void {
    if (this.isStatic) return;
    this.velocity.addSelf(impulse.mul(this.invMass));
  }

  update(dt: number): void {
    if (this.isStatic) return;
    
    this.velocity.addSelf(this.acceleration.mul(dt));
    this.velocity.mulSelf(Math.max(0, 1 - this.linearDamping * dt));
    this.position.addSelf(this.velocity.mul(dt));
    this.acceleration.set(0, 0);
  }

  abstract getBoundingRadius(): number;
  
  abstract getType(): string;
}
