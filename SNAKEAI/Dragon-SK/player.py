from ursina import *
import random

class Player(Entity):
    def __init__(self):
        super().__init__(
            model='assets/people.obj',
            texture=None,
            scale=1.5,
            position=(0,0,0),
            collider='box'
        )

        self.speed = 5
        self.health = 100
        self.is_moving = False
        self.is_attacking = False
        self.is_hurt = False
        self.original_scale = self.scale
        self.original_color = color.white
        self.anim_timer = 0
        self.breathe_direction = 1

    def move(self, direction):
        self.is_moving = True
        self.anim_timer = 0
        
        if direction == "LEFT":
            self.x -= time.dt * self.speed

        elif direction == "RIGHT":
            self.x += time.dt * self.speed

        elif direction == "UP":
            self.z += time.dt * self.speed

        elif direction == "DOWN":
            self.z -= time.dt * self.speed

    def attack(self):
        """Trigger attack animation"""
        self.is_attacking = True
        self.anim_timer = 0
    
    def hurt(self):
        """Trigger hurt animation (flash red)"""
        if not self.is_hurt:
            self.is_hurt = True
            self.anim_timer = 0

    def update(self):
        # Handle idle breathing animation
        if not self.is_moving and not self.is_attacking and not self.is_hurt:
            self.anim_timer += time.dt * 2
            breathe_scale = self.original_scale * (1 + 0.05 * (1 + (self.anim_timer % 6.28) / 6.28))
            self.scale = breathe_scale
        
        # Handle walking animation
        if self.is_moving:
            self.anim_timer += time.dt * 10
            # Bob up and down while walking
            walk_bob = self.original_scale * (1 + 0.1 * abs((self.anim_timer % 3.14) - 1.57))
            self.scale = walk_bob
            self.is_moving = False  # Reset, will be set true again if still moving
        
        # Handle attack animation
        if self.is_attacking:
            self.anim_timer += time.dt * 8
            if self.anim_timer < 0.5:
                # Quick rotation pulse
                self.rotation_y = 30 * (0.5 - self.anim_timer) * 2
                attack_scale = self.original_scale * (1 + 0.2 * (0.5 - self.anim_timer) * 2)
                self.scale = attack_scale
            else:
                self.is_attacking = False
                self.rotation_y = 0
                self.scale = self.original_scale
        
        # Handle hurt animation
        if self.is_hurt:
            self.anim_timer += time.dt * 10
            if self.anim_timer < 0.6:
                # Flash red
                flash = int(self.anim_timer * 10) % 2
                if flash == 0:
                    self.color = color.red
                else:
                    self.color = color.white
                # Shake
                self.x = self.x + random.uniform(-0.1, 0.1)
            else:
                self.is_hurt = False
                self.color = self.original_color
                self.scale = self.original_scale
