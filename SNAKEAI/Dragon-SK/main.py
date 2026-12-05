from ursina import *
import random
from player import Player
from enemy import Dragon
from fire import Fire
from hand_control import HandControl

app = Ursina()

window.title = "Dragon Hide & Seek 3D"

# Environment
Sky()
ground = Entity(
    model='plane',
    texture='assets/forest.jpg',
    scale=50,
    collider='box'
)

# Animated Trees (environment)
trees = []
for i in range(20):
    x = random.randint(-20, 20)
    z = random.randint(-20, 20)
    if abs(x) > 3 or abs(z) > 3:  # Keep clear area around spawn
        tree = Entity(
            model='cone',
            color=color.green,
            scale=(1, random.uniform(2, 4), 1),
            position=(x, 0, z)
        )
        tree.original_y = tree.y
        tree.sway_offset = random.uniform(0, 6.28)
        tree.sway_speed = random.uniform(1, 2)
        trees.append(tree)

# Floating Particles (fireflies)
particles = []
for i in range(30):
    particle = Entity(
        model='sphere',
        color=color.yellow,
        scale=0.1,
        position=(
            random.uniform(-20, 20),
            random.uniform(1, 5),
            random.uniform(-20, 20)
        )
    )
    particle.float_offset = random.uniform(0, 6.28)
    particle.float_speed = random.uniform(0.5, 1.5)
    particles.append(particle)

# Player
player = Player()

# Enemy
dragon = Dragon(player)

# Camera
camera.position = (0, 15, -20)
camera.rotation_x = 30

# Hand Control
hand = HandControl()

# Fire List
fires = []

# UI Elements
health_text = Text(text="Health: 100", position=(-0.85, 0.45), scale=2)
score_text = Text(text="Score: 0", position=(0.7, 0.45), scale=2)
game_over_text = Text(text="", position=(0, 0), scale=4, color=color.red)

score = 0
damage_flash = None

def update():
    global score, damage_flash
    
    # Check game over
    if player.health <= 0:
        game_over_text.text = "GAME OVER\nPress R to Restart"
        return

    if dragon.health <= 0 and not dragon.is_dying:
        dragon.die()
        score += 100
        score_text.text = f"Score: {score}"

    # Environment animations
    # Tree swaying
    for tree in trees:
        tree.rotation_z = 5 * sin(time.time() * tree.sway_speed + tree.sway_offset)
    
    # Floating particles
    for particle in particles:
        particle.y = particle.y + 0.01 * sin(time.time() * particle.float_speed + particle.float_offset)
        if particle.y > 5:
            particle.y = 1
        elif particle.y < 1:
            particle.y = 5
        # Pulse glow
        pulse = 0.8 + 0.2 * sin(time.time() * 2 + particle.float_offset)
        particle.alpha = pulse

    # Player animation update
    player.update()

    # Dragon animation update
    dragon.update()

    # Get hand direction
    direction = hand.get_direction()

    if direction:
        player.move(direction)

    if direction == "FIRE":
        player.attack()  # Trigger attack animation
        fire = Fire(
            position=player.position + Vec3(0,1,0),
            direction=player.forward
        )
        fires.append(fire)

    # Collision Fire → Dragon
    for fire in fires:
        if fire.intersects(dragon).hit:
            dragon.health -= 10
            dragon.hurt()  # Trigger hurt animation
            fire.explode()  # Trigger explosion effect
            if fire in fires:
                fires.remove(fire)
            score += 10
            score_text.text = f"Score: {score}"

    # Dragon attack player
    if dragon.intersects(player).hit:
        player.health -= 0.1
        player.hurt()  # Trigger hurt animation
        # Screen shake effect
        if damage_flash is None:
            damage_flash = 0.1

    # Handle damage flash
    if damage_flash and damage_flash > 0:
        damage_flash -= time.dt
        # Red flash overlay
        if int(damage_flash * 20) % 2 == 0:
            camera.bg_color = color.red
        else:
            camera.bg_color = color.black
    else:
        camera.bg_color = color.black
        damage_flash = None

    health_text.text = f"Health: {int(player.health)}"

def input(key):
    if key == 'r':
        # Restart game
        if player.health <= 0:
            player.health = 100
            dragon.health = 100
            dragon.enable()
            dragon.position = (5, 0, 5)
            dragon.is_dying = False
            dragon.alpha = 1
            dragon.scale = dragon.original_scale
            game_over_text.text = ""

app.run()
