import { Vector2 } from './Vector2';
import { RigidBody } from './RigidBody';
import { Collision, Contact } from './Collision';

export interface WorldOptions {
  gravity?: Vector2;
}

export class World {
  bodies: RigidBody[];
  gravity: Vector2;
  contacts: Contact[];

  constructor(options: WorldOptions = {}) {
    this.bodies = [];
    this.gravity = options.gravity ?? new Vector2(0, 500);
    this.contacts = [];
  }

  addBody(body: RigidBody): void {
    this.bodies.push(body);
  }

  removeBody(body: RigidBody): void {
    const index = this.bodies.indexOf(body);
    if (index !== -1) {
      this.bodies.splice(index, 1);
    }
  }

  clear(): void {
    this.bodies = [];
  }

  step(dt: number): void {
    for (const body of this.bodies) {
      if (!body.isStatic) {
        body.applyForce(this.gravity.mul(body.mass));
      }
    }

    for (const body of this.bodies) {
      body.update(dt);
    }

    this.contacts = [];
    this.broadPhase();
    this.narrowPhase();

    for (const contact of this.contacts) {
      Collision.resolve(contact);
    }
  }

  private broadPhase(): void {
    // 简单的 AABB 检测可以在这里实现
    // 目前先跳过，直接进行窄相检测
  }

  private narrowPhase(): void {
    for (let i = 0; i < this.bodies.length; i++) {
      for (let j = i + 1; j < this.bodies.length; j++) {
        const bodyA = this.bodies[i];
        const bodyB = this.bodies[j];

        if (bodyA.isStatic && bodyB.isStatic) {
          continue;
        }

        const contact = Collision.detect(bodyA, bodyB);
        if (contact) {
          this.contacts.push(contact);
        }
      }
    }
  }
}
