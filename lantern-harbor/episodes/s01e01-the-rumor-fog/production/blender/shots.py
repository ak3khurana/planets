"""All shots of Episode 1, by name."""
import os

import shots_a

SHOTS = dict(shots_a.SHOTS)
HERE = os.path.dirname(os.path.abspath(__file__))
if os.path.exists(os.path.join(HERE, "shots_b.py")):
    import shots_b
    SHOTS.update(shots_b.SHOTS)
if os.path.exists(os.path.join(HERE, "shots_c.py")):
    import shots_c
    SHOTS.update(shots_c.SHOTS)
