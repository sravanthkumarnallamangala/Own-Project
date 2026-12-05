from ursina import *
import random

class Dragon(Entity):
    def __init__(self, player):
        super().__init__(
            model='assets/dragon.obj',
            scale=2,
            position=(5,0,5),
            collider='box'
        )

        self.player = player
        self.speed = 1.5
        self.health = 100
        self.is_attacking = False
        self.is_hurt = False
        self.is_dying = False
        self.original_scale = self.scale
        self.original_color = color.white
        self.anim_timer = 0
        self.wing_timer = 0
        self.attack_cooldown = 0

    def hurt(self):
        """Trigger hurt animation when hit by fire"""
        if not self.is_hurt and not self.is_dying:
            self.is_hurt = True
            self.anim_timer = 0

    def die(self):
        """Trigger death animation"""
        self.is_dying = True
        self.anim_timer = 0

    def update(self):
        if not self.player or self.is_dying:
            # Handle death animation
            if self.is_dying:
                self.anim_timer += time.dt
                if self.anim_timer < 2:
                    # Fade out and shrink
                    progress = self.anim_timer / 2
                    self.scale = self.original_scale * (1 - progress)
                    self.alpha = 1 - progress
                    # Spin while dying
                    self.rotation_y += time.dt * 200
                else:
                    self.disable()
            return

        # Handle hurt animation
        if self.is_hurt:
            self.anim_timer += time.dt * 8
            if self.anim_timer < 0.6:
                # Flash red and shake
                flash = int(self.anim_timer * 10) % 2
                if flash == 0:
                    self.color = color.red
                else:
                    self.color = color.white
                # Shake position
                self.x = self.x + random.uniform(-0.2, 0.2)
            else:
                self.is_hurt = False
                self.color = self.original_color
            
            # Dragon can still move while hurt but slower
            self.look_at(self.player.position)
            self.position += self.forward * time.dt * (self.speed * 0.5)
            return

        # Flying/wing flapping animation (always active)
        self.wing_timer += time.dt * 5
        wing_flap = 10 * (1 + (self.wing_timer % 6.28) / 6.28)
        self.rotation_x = wing_flap

        # Idle breathing
        breathe_scale = self.original_scale * (1 + 0.03 * (1 + (self.wing_timer % 6.28) / 6.28))
        if not self.is_attacking:
            self.scale = breathe_scale

        # Check distance to player for attack
        dist_to_player = distance(self, self.player)
        
        if dist_to_player < 3:
            # Attack animation when close
            self.is_attacking = True
            self.attack_cooldown += time.dt
            if self.attack_cooldown < 0.3:
                # Lunge attack
                attack_scale = self.original_scale * 1.3
                self.scale = attack_scale
            else:
                self.is_attacking = False
                self.attack_cooldown = 0
                self.scale = self.original_scale
        else:
            self.is_attacking = False
            # Chase player
            self.look_at(self.player.position)
            self.position += self.forward * time.dt * self.speed
