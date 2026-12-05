from kivy.app import App
from kivy.uix.widget import Widget
from kivy.clock import Clock
from kivy.graphics import Color, Ellipse, Rectangle, Line
from kivy.core.window import Window
from kivy.uix.label import Label
from kivy.uix.button import Button
from kivy.uix.boxlayout import BoxLayout
from kivy.uix.gridlayout import GridLayout
from kivy.uix.popup import Popup
import math
import random
import os
from touch_controls import VirtualJoystick
from sprite_helper import AnimatedSprite
from map_system import Map


class HiddenObject:
    """An object or shelter the player can hide in/morph into."""
    def __init__(self, x, y, r=60, name="Shelter"):
        self.pos = [x, y]
        self.radius = r
        self.name = name
        self.occupied = False  # True if hider is inside

    def contains(self, p):
        return math.hypot(p[0]-self.pos[0], p[1]-self.pos[1]) <= self.radius

    def distance_to(self, p):
        return math.hypot(p[0]-self.pos[0], p[1]-self.pos[1])


class Seeker:
    def __init__(self, x, y, radius=30, speed=180):
        self.pos = [x, y]
        self.radius = radius
        self.speed = speed
        self.target = [x, y]
        self.alerted = False
        self.vision_radius = 240
        # smoothing velocity for more natural movement
        self.vel = [0.0, 0.0]

    def set_target(self, t):
        self.target = t

    def wander(self, bounds):
        self.target = [random.uniform(bounds[0], bounds[2]), random.uniform(bounds[1], bounds[3])]

    def can_see(self, pos):
        """Check if player is within vision radius and not hidden."""
        d = math.hypot(self.pos[0]-pos[0], self.pos[1]-pos[1])
        return d <= self.vision_radius

    def update(self, dt):
        # smooth acceleration toward desired velocity
        dx = self.target[0] - self.pos[0]
        dy = self.target[1] - self.pos[1]
        dist = math.hypot(dx, dy)
        if dist < 1e-6:
            # damp velocity
            self.vel[0] *= 0.9
            self.vel[1] *= 0.9
            self.pos[0] += self.vel[0] * dt
            self.pos[1] += self.vel[1] * dt
            return

        # desired velocity points toward target with magnitude self.speed
        desired_vx = dx / dist * self.speed
        desired_vy = dy / dist * self.speed
        # simple steering
        steer_x = desired_vx - self.vel[0]
        steer_y = desired_vy - self.vel[1]
        # acceleration factor controls responsiveness
        accel = 8.0
        self.vel[0] += steer_x * accel * dt
        self.vel[1] += steer_y * accel * dt
        # clamp velocity
        vmag = math.hypot(self.vel[0], self.vel[1])
        if vmag > self.speed:
            self.vel[0] = self.vel[0] / vmag * self.speed
            self.vel[1] = self.vel[1] / vmag * self.speed
        # update position
        self.pos[0] += self.vel[0] * dt
        self.pos[1] += self.vel[1] * dt


class Particle:
    def __init__(self, pos, vel, life=0.6, size=6, color=(1,1,1,1)):
        self.pos = list(pos)
        self.vel = list(vel)
        self.life = life
        self.max_life = life
        self.size = size
        self.color = color

    def update(self, dt):
        self.life -= dt
        # velocity damping for nicer feel
        self.vel[0] *= max(0.0, 1.0 - 2.5 * dt)
        self.vel[1] *= max(0.0, 1.0 - 2.5 * dt)
        self.pos[0] += self.vel[0] * dt
        self.pos[1] += self.vel[1] * dt

    def is_alive(self):
        return self.life > 0


class GameWidget(Widget):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        Window.clearcolor = (0.85, 0.9, 0.95, 1)
        self.width = Window.width
        self.height = Window.height

        # Game state
        self.mode = None  # 'hide' or 'seek' or 'menu'
        self.level = 1
        self.game_state = "menu"  # menu, playing, caught, won, counting
        self.time_left = 0.0
        self.time_limit = 60.0  # seconds per round
        self.score = 0
        self.bg_music = None  # Background music reference

        # HIDER MODE
        self.player_pos = [self.width * 0.15, self.height * 0.5]
        self.player_radius = 25
        self.player_speed = 400
        self.player_target = self.player_pos[:]
        self.hidden = False
        self.morphed_object = None  # which HiddenObject the hider is inside

        # Seekers (enemy AI)
        self.seekers = [
            Seeker(self.width * 0.85, self.height * 0.7, radius=32, speed=180),
            Seeker(self.width * 0.75, self.height * 0.3, radius=28, speed=160)
        ]

        # Hidden objects / shelters  
        self.hidden_objects = [
            HiddenObject(self.width * 0.5, self.height * 0.75, r=65, name="Tent"),
            HiddenObject(self.width * 0.35, self.height * 0.25, r=55, name="Box"),
            HiddenObject(self.width * 0.65, self.height * 0.4, r=70, name="Tree"),
        ]

        # Map and spawn points
        try:
            self.map = Map()
            # reposition hidden objects and seekers to map-relative spawns
            for i, obj in enumerate(self.hidden_objects):
                spawn = self.map.random_spawn()
                obj.pos = list(spawn)
            for i, s in enumerate(self.seekers):
                sp = self.map.random_spawn()
                s.pos = list(sp)
        except Exception:
            self.map = None

        # SEEKER MODE: hidden players to find
        self.hidden_players = []  # list of [pos, hidden_object, found]
        self.seekers_found = 0
        self.seekers_to_find = 2

        # Animated sprites (optional, load if assets exist)
        try:
            self.player_sprite = AnimatedSprite('player', pos=self.player_pos, size=(self.player_radius*2, self.player_radius*2))
            self.player_sprite.attach_to_canvas(self.canvas)
        except Exception:
            self.player_sprite = None
        try:
            self.seeker_sprites = []
            for i, s in enumerate(self.seekers):
                sp = AnimatedSprite(f'seeker{i}', pos=s.pos, size=(s.radius*2, s.radius*2))
                sp.attach_to_canvas(self.canvas)
                self.seeker_sprites.append(sp)
        except Exception:
            self.seeker_sprites = []

        # Canvas elements
        with self.canvas:
            Color(0.15, 0.65, 0.3)
            self.ground = Rectangle(pos=(0, 0), size=(self.width, self.height))

        # UI Labels
        self.mode_label = Label(text="", size_hint=(None, None), pos=(10, self.height - 40), font_size='14sp')
        self.time_label = Label(text="", size_hint=(None, None), pos=(self.width/2 - 50, self.height - 40), font_size='16sp')
        self.score_label = Label(text="", size_hint=(None, None), pos=(self.width - 150, self.height - 40), font_size='14sp')
        self.info_label = Label(text="", size_hint=(None, None), pos=(10, 10), font_size='12sp')
        self.add_widget(self.mode_label)
        self.add_widget(self.time_label)
        self.add_widget(self.score_label)
        self.add_widget(self.info_label)

        # Menu buttons
        self.hide_btn = Button(text='HIDE MODE', size_hint=(None, None), size=(180, 70), 
                                pos=(self.width/2 - 200, self.height/2 - 100))
        self.hide_btn.bind(on_release=self.start_hide_mode)
        self.seek_btn = Button(text='SEEK MODE', size_hint=(None, None), size=(180, 70), 
                                pos=(self.width/2 + 20, self.height/2 - 100))
        self.seek_btn.bind(on_release=self.start_seek_mode)
        self.add_widget(self.hide_btn)
        self.add_widget(self.seek_btn)

        # Virtual joystick for touch controls (bottom-left)
        try:
            self.joystick = VirtualJoystick(pos=(20, 20))
            self.add_widget(self.joystick)
        except Exception:
            self.joystick = None

        # Optional hand-control hook (external module). Toggle via button.
        self.use_hand_control = False
        try:
            import hand_control as _hc
            self.hand_control = _hc
        except Exception:
            self.hand_control = None

        self.hand_btn = Button(text='HAND CTRL', size_hint=(None, None), size=(110, 44), pos=(self.width - 130, 20))
        self.hand_btn.bind(on_release=self.toggle_hand_control)
        self.add_widget(self.hand_btn)

        # Particles and sounds
        self.particles = []
        self.sounds = {}
        self.load_sounds()

        Clock.schedule_interval(self.update, 1.0/60.0)

    def play_sound(self, sound_path):
        """Play a sound effect. Optional: requires sound file in assets/sounds/"""
        try:
            s = self.sounds.get(sound_path)
            if s:
                s.play()
            else:
                from kivy.core.audio import SoundLoader
                sound = SoundLoader.load(sound_path)
                if sound:
                    self.sounds[sound_path] = sound
                    sound.play()
        except Exception:
            pass  # Silently fail if sound not available or missing

    def load_sounds(self):
        try:
            from kivy.core.audio import SoundLoader
            base = os.path.join('assets', 'sounds')
            files = {'caught': 'caught.wav', 'found': 'found.wav', 'bg': 'background.mp3'}
            for k, fname in files.items():
                path = os.path.join(base, fname)
                if os.path.exists(path):
                    s = SoundLoader.load(path)
                    if s:
                        if k == 'bg':
                            s.loop = True
                        self.sounds[path] = s
                        # play background immediately
                        if k == 'bg':
                            try:
                                s.play()
                                self.bg_music = s
                            except Exception:
                                pass
        except Exception:
            pass

    def _update_particles(self, dt):
        for p in list(self.particles):
            p.update(dt)
            if not p.is_alive():
                try:
                    self.particles.remove(p)
                except ValueError:
                    pass

    def load_background_music(self):
        """Load background music (optional). File: assets/sounds/background.mp3"""
        try:
            from kivy.core.audio import SoundLoader
            if not os.path.exists('assets/sounds/background.mp3'):
                return
            self.bg_music = SoundLoader.load('assets/sounds/background.mp3')
            if self.bg_music:
                self.bg_music.loop = True
                self.bg_music.play()
        except Exception as e:
            pass  # Silently fail if audio not available

    def start_hide_mode(self, *a):
        """Player chooses to HIDE from seekers."""
        self.mode = 'hide'
        self.game_state = 'playing'
        self.time_left = self.time_limit
        self.score = 0
        self.seekers_found = 0
        self.reset_hider_state()
        self.hide_btn.opacity = 0
        self.hide_btn.disabled = True
        self.seek_btn.opacity = 0
        self.seek_btn.disabled = True

    def start_seek_mode(self, *a):
        """Player chooses to SEEK hidden opponents."""
        self.mode = 'seek'
        self.game_state = 'playing'
        self.time_left = self.time_limit
        self.score = 0
        self.seekers_found = 0
        self.reset_seeker_state()
        self.hide_btn.opacity = 0
        self.hide_btn.disabled = True
        self.seek_btn.opacity = 0
        self.seek_btn.disabled = True

    def reset_hider_state(self):
        """Reset player, seekers, and objects for hide mode."""
        self.player_pos = [self.width * 0.15, self.height * 0.5]
        self.player_target = self.player_pos[:]
        self.hidden = False
        self.morphed_object = None
        for i, s in enumerate(self.seekers):
            s.pos = [self.width * (0.75 + 0.1*i), self.height * (0.7 - 0.4*i)]
            s.wander((0, 0, self.width, self.height))
        for obj in self.hidden_objects:
            obj.occupied = False

    def reset_seeker_state(self):
        """Set up hidden players for seek mode."""
        self.hidden_players = []
        self.seekers_found = 0
        # Randomly place hidden players in objects
        shuffled = random.sample(self.hidden_objects, min(self.seekers_to_find, len(self.hidden_objects)))
        for obj in shuffled:
            self.hidden_players.append({'object': obj, 'found': False})
            obj.occupied = True

    def on_touch_down(self, touch):
        if self.game_state == 'menu':
            return True
        if self.game_state in ['caught', 'won']:
            self.reset_to_menu()
            return True

        if self.mode == 'hide':
            # Hider movement
            if self.game_state == 'playing':
                self.player_target = [touch.x, touch.y]
        elif self.mode == 'seek':
            # Seeker touch to search/click on objects
            if self.game_state == 'playing':
                for obj in self.hidden_objects:
                    d = math.hypot(touch.x - obj.pos[0], touch.y - obj.pos[1])
                    if d <= obj.radius and obj.occupied:
                        # Found a hidden player!
                        for hp in self.hidden_players:
                            if hp['object'] == obj and not hp['found']:
                                hp['found'] = True
                                self.seekers_found += 1
                                self.score += 10
                                self.play_sound('assets/sounds/found.wav')  # Optional: play success sound
                                # small particle feedback
                                for _ in range(8):
                                    ang = random.uniform(0, math.tau)
                                    spd = random.uniform(40, 160)
                                    vel = (math.cos(ang)*spd, math.sin(ang)*spd)
                                    self.particles.append(Particle(obj.pos, vel, life=0.6, size=5, color=(1,1,0.6,1)))
        return True

    def on_touch_move(self, touch):
        if self.mode == 'hide' and self.game_state == 'playing':
            # touch dragging still sets target if joystick not used
            if not (hasattr(self, 'joystick') and self.joystick.collide_point(touch.x, touch.y)):
                self.player_target = [touch.x, touch.y]
        return True

    def move_toward(self, pos, target, speed, dt):
        dx = target[0] - pos[0]
        dy = target[1] - pos[1]
        dist = math.hypot(dx, dy)
        if dist < 1e-6:
            return pos
        maxstep = speed * dt
        if dist <= maxstep:
            return [target[0], target[1]]
        else:
            return [pos[0] + dx / dist * maxstep, pos[1] + dy / dist * maxstep]

    def toggle_hand_control(self, *a):
        if not self.hand_control:
            self.info_label.text = "Hand control module not available."
            return
        self.use_hand_control = not self.use_hand_control
        self.hand_btn.text = 'HAND ON' if self.use_hand_control else 'HAND CTRL'
        if self.use_hand_control and hasattr(self.hand_control, 'start'):
            try:
                self.hand_control.start()
            except Exception:
                pass

    def reset_to_menu(self):
        """Return to main menu."""
        self.mode = None
        self.game_state = 'menu'
        self.hide_btn.opacity = 1
        self.hide_btn.disabled = False
        self.seek_btn.opacity = 1
        self.seek_btn.disabled = False
        self.canvas.clear()
        with self.canvas:
            Color(0.15, 0.65, 0.3)
            self.ground = Rectangle(pos=(0, 0), size=(self.width, self.height))

    def update(self, dt):
        self.width = Window.width
        self.height = Window.height
        self.ground.size = (self.width, self.height)

        if self.game_state != 'playing':
            return

        # Decrement time
        self.time_left -= dt
        if self.time_left <= 0:
            self.time_left = 0
            self.on_time_up()

        # Update time/score display
        self.time_label.text = f"Time: {int(self.time_left)}s"
        self.mode_label.text = f"Mode: {self.mode.upper()}"
        self.score_label.text = f"Score: {self.score}"

        if self.mode == 'hide':
            self.update_hide_mode(dt)
        elif self.mode == 'seek':
            self.update_seek_mode(dt)

        # update sprite animations
        try:
            if self.player_sprite:
                self.player_sprite.update(dt)
            for sp in getattr(self, 'seeker_sprites', []):
                sp.update(dt)
        except Exception:
            pass

        # update screen-shake
        try:
            if hasattr(self, 'shake') and self.shake > 0:
                self.shake *= 0.85
                if self.shake < 0.5:
                    self.shake = 0
        except Exception:
            self.shake = 0

    def update_hide_mode(self, dt):
        """Update hider gameplay: escape and hide from seekers."""
        # Player movement (supports touch joystick and optional hand control)
        prev_pos = self.player_pos[:]
        moved_by_input = False
        if self.use_hand_control and self.hand_control:
            try:
                vec = self.hand_control.get_direction()
            except Exception:
                vec = None
            if vec:
                # apply smoothing and scaled movement
                self.player_pos[0] += vec[0] * self.player_speed * dt * 0.9
                self.player_pos[1] += vec[1] * self.player_speed * dt * 0.9
                moved_by_input = True

        if not moved_by_input and hasattr(self, 'joystick') and self.joystick and self.joystick.active:
            v = self.joystick.get_vector()
            self.player_pos[0] += v[0] * self.player_speed * dt
            self.player_pos[1] += v[1] * self.player_speed * dt
            moved_by_input = True

        if not moved_by_input:
            self.player_pos = self.move_toward(self.player_pos, self.player_target, self.player_speed, dt)

        speed_now = math.hypot(self.player_pos[0]-prev_pos[0], self.player_pos[1]-prev_pos[1]) / max(dt, 1e-6)

        # Check if inside a hiding object and stationary
        was_hidden = self.hidden
        self.hidden = False
        self.morphed_object = None
        for obj in self.hidden_objects:
            if obj.contains(self.player_pos) and speed_now < 80:
                self.hidden = True
                self.morphed_object = obj
                break

        # Update seekers
        for i, seeker in enumerate(self.seekers):
            # AI: if player visible (not hidden) and in range, chase
            if seeker.can_see(self.player_pos) and not self.hidden:
                seeker.set_target(self.player_pos)
                seeker.alerted = True
                seeker.speed = 220
            else:
                if not seeker.alerted or random.random() < 0.02:
                    seeker.wander((0, 0, self.width, self.height))
                seeker.alerted = False
                seeker.speed = 140
            seeker.update(dt)

            # spawn small dust while alerted for visual feedback
            if seeker.alerted:
                for _ in range(1):
                    ang = random.uniform(0, math.tau)
                    spd = random.uniform(20, 90)
                    vel = (math.cos(ang)*spd, math.sin(ang)*spd)
                    self.particles.append(Particle(seeker.pos, vel, life=0.4, size=4, color=(1,0.6,0.4,1)))

            # Collision: caught if too close and not hidden
            d = math.hypot(self.player_pos[0]-seeker.pos[0], self.player_pos[1]-seeker.pos[1])
            if d <= (self.player_radius + seeker.radius) * 0.8 and not self.hidden:
                self.on_caught()
                # Play sound: caught.wav
                return

        # Update score based on time survived
        self.score = int(self.time_left)
        self.info_label.text = f"{'HIDDEN' if self.hidden else 'EXPOSED'} - {len(self.seekers) - 1} seeker(s)"

        # Update particles (life + movement)
        self._update_particles(dt)

        # Draw elements
        self.canvas.clear()
        from kivy.graphics import PushMatrix, PopMatrix, Translate
        with self.canvas:
            PushMatrix()
            # apply screen shake offset if any
            sx = sy = 0
            if getattr(self, 'shake', 0):
                sx = (random.random() - 0.5) * self.shake
                sy = (random.random() - 0.5) * self.shake
            Translate(sx, sy)
            Color(0.15, 0.65, 0.3)
            self.ground = Rectangle(pos=(0, 0), size=(self.width, self.height))

            # Draw hiding objects
            Color(0.95, 0.95, 0.5, 0.6)
            for obj in self.hidden_objects:
                Ellipse(pos=(obj.pos[0]-obj.radius, obj.pos[1]-obj.radius), 
                         size=(obj.radius*2, obj.radius*2))

            # Draw POIs from map (labels)
            if self.map:
                from kivy.graphics import Color as KColor
                for place in self.map.places:
                    KColor(0.9, 0.7, 0.3)
                    Ellipse(pos=(place['pos'][0]-18, place['pos'][1]-18), size=(36,36))
                    # draw name label via Kivy label widget placement
                    self.info_label.text = self.info_label.text  # keep label alive (no-op)

            # Draw seekers
            Color(0.85, 0.15, 0.15)
            for seeker in self.seekers:
                Ellipse(pos=(seeker.pos[0]-seeker.radius, seeker.pos[1]-seeker.radius),
                         size=(seeker.radius*2, seeker.radius*2))

            # Draw particles
            for p in list(self.particles):
                t = max(0.0, min(1.0, p.life / p.max_life))
                # fade out
                Color(p.color[0], p.color[1], p.color[2], t)
                Ellipse(pos=(p.pos[0]-p.size/2, p.pos[1]-p.size/2), size=(p.size, p.size))

            # Draw player (morphed if hidden, shiny if exposed)
                # Draw player (sprite if available)
                if self.player_sprite and self.player_sprite.frames:
                    self.player_sprite.set_pos(self.player_pos)
                else:
                    if self.hidden:
                        Color(0.8, 0.5, 0.1)  # brown/morph color
                    else:
                        Color(0.0, 0.5, 1.0)  # blue
                    Ellipse(pos=(self.player_pos[0]-self.player_radius, self.player_pos[1]-self.player_radius),
                             size=(self.player_radius*2, self.player_radius*2))
                PopMatrix()

    def update_seek_mode(self, dt):
        """Update seeker gameplay: find hidden opponents."""
        # Draw hidden objects
        self.canvas.clear()
        with self.canvas:
            Color(0.15, 0.65, 0.3)
            self.ground = Rectangle(pos=(0, 0), size=(self.width, self.height))

            # Draw all objects
            for obj in self.hidden_objects:
                found = any((hp['object'] == obj and hp['found']) for hp in self.hidden_players)
                if found:
                    Color(0.5, 0.5, 0.5)  # gray if found
                else:
                    Color(0.95, 0.95, 0.5, 0.6)  # yellow if not found
                Ellipse(pos=(obj.pos[0]-obj.radius, obj.pos[1]-obj.radius),
                         size=(obj.radius*2, obj.radius*2))

        # Update UI for seek mode
        self.info_label.text = f"Found: {self.seekers_found}/{self.seekers_to_find} hidden players. Tap objects to find them!"

        # Check win condition
        if self.seekers_found >= self.seekers_to_find:
            self.on_seek_won()

    def on_caught(self):
        """Hider was caught by a seeker."""
        self.game_state = 'caught'
        self.info_label.text = f"CAUGHT! You survived {int(self.time_limit - self.time_left)}s. Tap to return to menu."
        self.play_sound('assets/sounds/caught.wav')  # Optional: play alert sound
        # particle burst
        for _ in range(12):
            ang = random.uniform(0, math.tau)
            spd = random.uniform(80, 260)
            vel = (math.cos(ang)*spd, math.sin(ang)*spd)
            self.particles.append(Particle(self.player_pos, vel, life=0.8, size=6, color=(1,0.2,0.2,1)))

    def on_seek_won(self):
        """Seeker found all hidden opponents."""
        self.game_state = 'won'
        self.score += int(self.time_left) * 2  # bonus for remaining time
        self.info_label.text = f"WON! Found all players! Score: {self.score}. Tap to return to menu."
        self.play_sound('assets/sounds/found.wav')  # Optional: play victory sound

    def on_time_up(self):
        """Time limit reached."""
        if self.mode == 'hide':
            self.game_state = 'won'
            self.info_label.text = f"TIME'S UP! You escaped! Score: {self.score}. Tap to return to menu."
        elif self.mode == 'seek':
            self.game_state = 'caught'
            self.info_label.text = f"TIME'S UP! You found {self.seekers_found}/{self.seekers_to_find}. Tap to return to menu."


class HideSeekApp(App):
    def build(self):
        root = GameWidget()
        return root


if __name__ == '__main__':
    HideSeekApp().run()
