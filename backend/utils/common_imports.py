import os
import json
import re
import time
from time import sleep
import google.generativeai as genai
from collections import defaultdict
from difflib import SequenceMatcher
import threading
from pathlib import Path
import glob
import random
import tempfile
