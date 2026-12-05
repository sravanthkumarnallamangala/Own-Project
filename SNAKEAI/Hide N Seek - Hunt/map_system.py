"""Simple map and place system for the game.
Map renders a background and named POIs (places) and provides spawn points.
"""
import random


class Map:
    def __init__(self, name='demo'):
        self.name = name
        # size in world coordinates (same as window for now)
        self.width = 1024
        self.height = 720
        # define places (x,y,name)
        self.places = [
            {'name': 'Airport', 'pos': (780, 620)},
            {'name': 'Market', 'pos': (520, 500)},
            {'name': 'Factory', 'pos': (300, 420)},
            {'name': 'Lake', 'pos': (200, 200)},
            {'name': 'Town', 'pos': (800, 200)},
        ]

    def random_spawn(self):
        # return a random pos near a place or anywhere
        if random.random() < 0.6:
            p = random.choice(self.places)
            x = p['pos'][0] + random.uniform(-40, 40)
            y = p['pos'][1] + random.uniform(-40, 40)
            return (x, y)
        return (random.uniform(50, self.width-50), random.uniform(50, self.height-50))
