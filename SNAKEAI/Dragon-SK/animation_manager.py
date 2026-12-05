from ursina import *
import random

class AnimationManager:
    """Shared animation utilities for the game"""
    
    @staticmethod
    def breathe(entity, speed=2, scale_amount=0.1):
        """Breathing animation - subtle scale oscillation"""
        original_scale = entity.scale
        while True:
            # Breathe in
            for i in range(10):
                entity.scale = original_scale * (1 + scale_amount * i / 10)
                yield
            # Breathe out
            for i in range(10):
                entity.scale = original_scale * (1 + scale_amount * (10 - i) / 10)
                yield
    
    @staticmethod
    def flap_wings(entity, speed=5, rotation_amount=15):
        """Wing flapping animation - rotation oscillation"""
        original_rotation = entity.rotation_x
        while True:
            # Flap up
            for i in range(5):
                entity.rotation_x = original_rotation - rotation_amount * i / 5
                yield
            # Flap down
            for i in range(5):
                entity.rotation_x = original_rotation - rotation_amount * (5 - i) / 5
                yield
    
    @staticmethod
    def hurt_flash(entity, flash_count=3):
        """Flash red when hurt"""
        original_color = entity.color
        for _ in range(flash_count):
            entity.color = color.red
            yield 0.1
            entity.color = color.white
            yield 0.1
        entity.color = original_color
    
    @staticmethod
    def shake(entity, intensity=0.3, duration=0.3):
        """Screen shake effect"""
        original_pos = entity.position
        start_time = time.time()
        while time.time() - start_time < duration:
            entity.x = original_pos.x + random.uniform(-intensity, intensity)
            entity.y = original_pos.y + random.uniform(-intensity, intensity)
            yield
        entity.position = original_pos
    
    @staticmethod
    def death_fade(entity, duration=1):
        """Fade out and shrink on death"""
        original_scale = entity.scale
        start_time = time.time()
        while time.time() - start_time < duration:
            progress = (time.time() - start_time) / duration
            entity.scale = original_scale * (1 - progress)
            entity.alpha = 1 - progress
            yield
        destroy(entity)


class ParticleSystem:
    """Simple particle system for effects"""
    
    def __init__(self, position, color=color.orange, count=10, lifetime=1, scale=0.2):
        self.particles = []
        self.lifetime = lifetime
        self.start_time = time.time()
        
        for _ in range(count):
            particle = Entity(
                model='sphere',
                color=color,
                scale=scale * random.uniform(0.5, 1.5),
                position=position + Vec3(
                    random.uniform(-0.5, 0.5),
                    random.uniform(-0.5, 0.5),
                    random.uniform(-0.5, 0.5)
                )
            )
            particle.velocity = Vec3(
                random.uniform(-2, 2),
                random.uniform(-2, 2),
                random.uniform(-2, 2)
            )
            self.particles.append(particle)
    
    def update(self):
        """Update particle positions"""
        if time.time() - self.start_time > self.lifetime:
            for p in self.particles:
                destroy(p)
            return False
        
        for p in self.particles:
            p.position += p.velocity * time.dt
            p.scale *= 0.95  # Shrink over time
        
        return True
    
    def destroy(self):
        """Destroy all particles"""
        for p in self.particles:
            destroy(p)


class FireTrail:
    """Fire trail effect for projectiles"""
    
    def __init__(self, parent_entity, offset=(0, 0, 0)):
        self.parent = parent_entity
        self.offset = offset
        self.trail_entities = []
        self.spawn_timer = 0
        self.spawn_rate = 0.05
    
    def update(self):
        self.spawn_timer += time.dt
        
        if self.spawn_timer >= self.spawn_rate:
            self.spawn_timer = 0
            # Spawn trail particle
            pos = self.parent.position + Vec3(*self.offset)
            trail = Entity(
                model='sphere',
                color=color.orange,
                scale=0.3,
                position=pos,
                alpha=0.8
            )
            self.trail_entities.append({
                'entity': trail,
                'start_time': time.time(),
                'lifetime': 0.5
            })
        
        # Update and remove old trails
        to_remove = []
        for trail in self.trail_entities:
            if time.time() - trail['start_time'] > trail['lifetime']:
                destroy(trail['entity'])
                to_remove.append(trail)
            else:
                progress = (time.time() - trail['start_time']) / trail['lifetime']
                trail['entity'].scale = 0.3 * (1 - progress)
                trail['entity'].alpha = 0.8 * (1 - progress)
        
        for t in to_remove:
            self.trail_entities.remove(t)
    
    def destroy(self):
        for trail in self.trail_entities:
            destroy(trail['entity'])
        self.trail_entities = []
