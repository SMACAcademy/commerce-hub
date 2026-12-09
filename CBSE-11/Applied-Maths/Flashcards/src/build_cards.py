"""Applied Maths XI wrapper: the engine is tools/flashcards/build_cards.py (shared by every subject's flashcards)."""
import os, runpy, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
sys.argv[1:1] = ['--deck', 'CBSE-11/Applied-Maths/Flashcards']
runpy.run_path(os.path.join(ROOT, 'tools', 'flashcards', 'build_cards.py'), run_name='__main__')
