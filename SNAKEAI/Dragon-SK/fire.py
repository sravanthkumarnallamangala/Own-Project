from ursina import *
import random

class Fire(Entity):
    def __init__(self, position, direction):
        super().__init__(
            model='sphere',
            texture='assets/fire.png',
            scale=0.5,
            position=position,
            collider='box'
        )

        self.direction = direction
        self.speed = 10
        self.trail_timer = 0
        self.trails = []
        self.is_exploding = False
        destroy(self, delay=2)

    def update(self):
        if self.is_exploding:
            return
            
        self.position += self.direction * time.dt * self.speed
        
        # Add fire trail particles
        self.trail_timer += time.dt
        if self.trail_timer > 0.03:
            self.trail_timer = 0
            self.spawn_trail()
        
        # Update and clean up trails
        self.update_trails()
        
        # Pulsing glow effect
        pulse = 0.5 + 0.2 * (time.time() % 0.5)
        self.scale = 0.5 * pulse

    def spawn_trail(self):
        """Spawn a fire trail particle"""
        trail = Entity(
            model='sphere',
            color=color.orange,
            scale=0.3,
            position=self.position,
            alpha=0.8
        )
        self.trails.append({
            'entity': trail,
            'start_time': time.time(),
            'lifetime': 0.4
        })

    def update_trails(self):
        """Update trail particles"""
        to_remove = []
        for trail in self.trails:
            age = time.time() - trail['start_time']
            if age > trail['lifetime']:
                destroy(trail['entity'])
                to_remove.append(trail)
            else:
                progress = age / trail['lifetime']
                trail['entity'].scale = 0.3 * (1 - progress * 0.7)
                trail['entity'].alpha = 0.8 * (1 - progress)
                # Drift trail slightly
                trail['entity'].position += Vec3(
                    random.uniform(-0.1, 0.1),
                    random.uniform(-0.1, 0.1),
                    random.uniform(-0.1, 0.1)
                ) * time.dt
        
        for t in to_remove:
            self.trails.remove(t)

    def explode(self):
        """Create explosion effect"""
        self.is_exploding = True
        
        # Create explosion particles
        for _ in range(15):
            angle = random.uniform(0, 360)
            up_angle = random.uniform(-45, 45)
            speed = random.uniform(2, 5)
            
            particle = Entity(
                model='sphere',
                color=color.orange if random.random() > 0.3 else color.yellow,
                scale=random.uniform(0.2, 0.5),
                position=self.position
            )
            
            # Animate explosion particle
            def explode_particle(particle, duration=0.5):
                start_pos = particle.position
                direction = Vec3(
                    random.uniform(-1, 1),
                    random.uniform(-1, 1),
                    random.uniform(-1, 1)
                ).normalized()
                
                start_time = time.time()
                while time.time() - start_time < duration:
                    progress = (time.time() - start_time) / duration
                    particle.position = start_pos + direction * speed * progress
                    particle.scale = particle.scale * 0.9
                    particle.alpha = 1 - progress
                    yield
                destroy(particle)
            
            # Start explosion animation (simplified - just destroy after delay)
            destroy(particle, delay=0.5)
        
        # Destroy the fire projectile
        destroy(self)
