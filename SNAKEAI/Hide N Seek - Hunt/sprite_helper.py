import os
from kivy.core.image import Image as CoreImage
from kivy.graphics import Rectangle, Color


class AnimatedSprite:
    """Lightweight animated sprite helper.

    Expects image files in `assets/images/` named like `name_0.png`, `name_1.png`, ...
    If no frames are found, `frames` will be empty and caller should fallback.
    """
    def __init__(self, name, pos=(0, 0), size=(64, 64)):
        self.name = name
        self.pos = pos
        self.size = size
        self.frames = []
        self.index = 0
        self.time_acc = 0.0
        self.frame_time = 0.12
        self.rect = None
        self._load_frames()

    def _load_frames(self):
        base = os.path.join('assets', 'images')
        i = 0
        while True:
            path = os.path.join(base, f"{self.name}_{i}.png")
            if not os.path.exists(path):
                break
            try:
                img = CoreImage(path).texture
                self.frames.append(img)
            except Exception:
                break
            i += 1

    def attach_to_canvas(self, canvas):
        if not self.frames:
            return
        with canvas:
            Color(1, 1, 1)
            self.rect = Rectangle(texture=self.frames[0], pos=self.pos, size=self.size)

    def update(self, dt):
        if not self.frames:
            return
        self.time_acc += dt
        if self.time_acc >= self.frame_time:
            self.time_acc = 0
            self.index = (self.index + 1) % len(self.frames)
            if self.rect:
                self.rect.texture = self.frames[self.index]

    def set_pos(self, pos):
        self.pos = pos
        if self.rect:
            self.rect.pos = (pos[0] - self.size[0]/2, pos[1] - self.size[1]/2)

    def set_size(self, size):
        self.size = size
        if self.rect:
            self.rect.size = size
