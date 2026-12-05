"""Generate placeholder images and sounds for the game.
Run this script from the project root to create demo PNG/WAV assets used by the game.
"""
import os
import base64

IMG_PLAYER = b"iVBORw0KGgoAAAANSUhEUgAAAEAAAAAQCAYAAAB49lA1AAAACXBIWXMAAAsTAAALEwEAmpwYAAAB8ElEQVR4nO2WwW3CMBRF7+2gE9YkVJpYgk0gOQk0gOQk0gOQk0gGQkE0g6qbbk2m0uTfnm3nM8t+2d7sJq0gkQhQYQEqgQXQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQdQxQfQjQfQidJxG7gHe6GfL4qn3g3z0qZr9+vG2Q6g6Qn7u3k3c4g3g6wB8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8w7wH8x7wH8/f8BZcXl3B+g4+AAAAAElFTkSuQmCC"

WAV_BEEP = b"UklGRjQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA="


def ensure_dir(path):
    if not os.path.exists(path):
        os.makedirs(path)


def write_base64(path, b64data):
    with open(path, 'wb') as f:
        f.write(base64.b64decode(b64data))


def main():
    base_img = os.path.join('assets', 'images')
    base_snd = os.path.join('assets', 'sounds')
    ensure_dir(base_img)
    ensure_dir(base_snd)

    # player frames
    write_base64(os.path.join(base_img, 'player_0.png'), IMG_PLAYER)
    write_base64(os.path.join(base_img, 'player_1.png'), IMG_PLAYER)
    # seekers
    write_base64(os.path.join(base_img, 'seeker0_0.png'), IMG_PLAYER)
    write_base64(os.path.join(base_img, 'seeker1_0.png'), IMG_PLAYER)
    # icon
    write_base64(os.path.join('assets', 'icon.png'), IMG_PLAYER)

    # sounds
    write_base64(os.path.join(base_snd, 'caught.wav'), WAV_BEEP)
    write_base64(os.path.join(base_snd, 'found.wav'), WAV_BEEP)
    print('Placeholder assets written to assets/images and assets/sounds')


if __name__ == '__main__':
    main()
