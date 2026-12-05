from kivy.uix.widget import Widget
from kivy.graphics import Color, Ellipse, Line
from kivy.properties import NumericProperty, BooleanProperty
import math


class VirtualJoystick(Widget):
    base_radius = NumericProperty(60)
    knob_radius = NumericProperty(28)
    active = BooleanProperty(False)

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.center_pos = (self.x + self.base_radius, self.y + self.base_radius)
        self.knob_pos = list(self.center_pos)
        with self.canvas:
            Color(0.2, 0.2, 0.2, 0.25)
            self._base = Ellipse(pos=(self.x, self.y), size=(self.base_radius*2, self.base_radius*2))
            Color(0.1, 0.6, 0.9, 0.9)
            self._knob = Ellipse(pos=(self.x + self.base_radius - self.knob_radius, self.y + self.base_radius - self.knob_radius),
                                 size=(self.knob_radius*2, self.knob_radius*2))

        self.bind(pos=self._update_graphics, size=self._update_graphics)

    def _update_graphics(self, *a):
        self.center_pos = (self.x + self.base_radius, self.y + self.base_radius)
        self._base.pos = (self.x, self.y)
        self._base.size = (self.base_radius*2, self.base_radius*2)
        self._knob.pos = (self.knob_pos[0] - self.knob_radius, self.knob_pos[1] - self.knob_radius)
        self._knob.size = (self.knob_radius*2, self.knob_radius*2)

    def on_touch_down(self, touch):
        if self.collide_point(touch.x, touch.y):
            self.active = True
            self._move_knob((touch.x, touch.y))
            return True
        return False

    def on_touch_move(self, touch):
        if not self.active:
            return False
        self._move_knob((touch.x, touch.y))
        return True

    def on_touch_up(self, touch):
        if self.active:
            self.active = False
            # reset knob
            self.knob_pos = list(self.center_pos)
            self._update_graphics()
            return True
        return False

    def _move_knob(self, pos):
        dx = pos[0] - self.center_pos[0]
        dy = pos[1] - self.center_pos[1]
        dist = math.hypot(dx, dy)
        maxd = max(1e-6, self.base_radius - self.knob_radius)
        if dist > maxd:
            dx = dx / dist * maxd
            dy = dy / dist * maxd
        self.knob_pos = [self.center_pos[0] + dx, self.center_pos[1] + dy]
        self._update_graphics()

    def get_vector(self):
        dx = self.knob_pos[0] - self.center_pos[0]
        dy = self.knob_pos[1] - self.center_pos[1]
        maxd = max(1e-6, self.base_radius - self.knob_radius)
        return (dx / maxd, dy / maxd)
