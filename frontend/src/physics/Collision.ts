import { Vector2 } from './Vector2';
import { RigidBody } from './RigidBody';
import { CircleBody } from './CircleBody';
import { LineBody } from './LineBody';

export interface Contact {
  bodyA: RigidBody;
  bodyB: RigidBody;
  normal: Vector2;
  penetration: number;
  point: Vector2;
}

export class Collision {
  static detect(bodyA: RigidBody, bodyB: RigidBody): Contact | null {
    const typeA = bodyA.getType();
    const typeB = bodyB.getType();

    if (typeA === 'circle' && typeB === 'circle') {
      return this.circleCircle(bodyA as CircleBody, bodyB as CircleBody);
    }
    
    if (typeA === 'circle' && typeB === 'line') {
      return this.circleLine(bodyA as CircleBody, bodyB as LineBody);
    }
    
    if (typeA === 'line' && typeB === 'circle') {
      const contact = this.circleLine(bodyB as CircleBody, bodyA as LineBody);
      if (contact) {
        contact.bodyA = bodyA;
        contact.bodyB = bodyB;
        contact.normal.mulSelf(-1);
      }
      return contact;
    }

    return null;
  }

  static circleCircle(a: CircleBody, b: CircleBody): Contact | null {
    const delta = b.position.sub(a.position);
    const distance = delta.magnitude();
    const minDist = a.radius + b.radius;

    if (distance >= minDist) {
      return null;
    }

    const normal = distance === 0 ? new Vector2(0, -1) : delta.div(distance);
    const penetration = minDist - distance;
    const point = a.position.add(normal.mul(a.radius));

    return {
      bodyA: a,
      bodyB: b,
      normal,
      penetration,
      point
    };
  }

  static circleLine(circle: CircleBody, line: LineBody): Contact | null {
    const closestPoint = line.getClosestPoint(circle.position);
    const delta = circle.position.sub(closestPoint);
    const distance = delta.magnitude();
    const minDist = circle.radius + line.thickness / 2;

    if (distance >= minDist) {
      return null;
    }

    let normal: Vector2;
    let penetration: number;

    if (distance === 0) {
      const lineDir = line.direction;
      normal = new Vector2(-lineDir.y, lineDir.x);
      penetration = minDist;
    } else {
      normal = delta.div(distance);
      penetration = minDist - distance;
    }

    return {
      bodyA: circle,
      bodyB: line,
      normal,
      penetration,
      point: closestPoint.clone()
    };
  }

  static resolve(contact: Contact): void {
    const { bodyA, bodyB, normal, penetration } = contact;

    const relVel = bodyB.velocity.sub(bodyA.velocity);
    const velAlongNormal = relVel.dot(normal);

    if (velAlongNormal > 0) {
      return;
    }

    const restitution = Math.min(bodyA.restitution, bodyB.restitution);
    const invMassSum = bodyA.invMass + bodyB.invMass;

    if (invMassSum === 0) {
      return;
    }

    let j = -(1 + restitution) * velAlongNormal;
    j /= invMassSum;

    const impulse = normal.mul(j);

    if (!bodyA.isStatic) {
      bodyA.applyImpulse(impulse.mul(-1));
    }
    if (!bodyB.isStatic) {
      bodyB.applyImpulse(impulse);
    }

    const correction = normal.mul(penetration / invMassSum * 0.8);
    if (!bodyA.isStatic) {
      bodyA.position.addSelf(correction.mul(-bodyA.invMass));
    }
    if (!bodyB.isStatic) {
      bodyB.position.addSelf(correction.mul(bodyB.invMass));
    }

    this.applyFriction(contact, impulse.magnitude());
  }

  static applyFriction(contact: Contact, impulseMag: number): void {
    const { bodyA, bodyB, normal } = contact;
    
    const relVel = bodyB.velocity.sub(bodyA.velocity);
    const tangent = relVel.sub(normal.mul(relVel.dot(normal)));
    tangent.normalizeSelf();

    const jt = -relVel.dot(tangent);
    const invMassSum = bodyA.invMass + bodyB.invMass;

    if (invMassSum === 0 || jt === 0) {
      return;
    }

    const friction = Math.sqrt(bodyA.friction * bodyB.friction);
    let frictionImpulse: Vector2;

    if (Math.abs(jt) < impulseMag * friction) {
      frictionImpulse = tangent.mul(jt / invMassSum);
    } else {
      frictionImpulse = tangent.mul(-impulseMag * friction / invMassSum);
    }

    if (!bodyA.isStatic) {
      bodyA.applyImpulse(frictionImpulse.mul(-1));
    }
    if (!bodyB.isStatic) {
      bodyB.applyImpulse(frictionImpulse);
    }
  }
}
