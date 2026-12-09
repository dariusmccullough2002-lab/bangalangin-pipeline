"""Build the current arrival watch from the frozen December editorial review."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('refresh-door-december.py')),run_name='__main__')
