"""Render Jinja examples. Reads a JSON list of jobs on stdin, writes a JSON list of results."""
import json
import sys

from jinja2 import DictLoader, Environment

results = []
for job in json.load(sys.stdin):
    try:
        env = Environment(loader=DictLoader(job["files"]), autoescape=True)
        results.append({"html": env.get_template(job["main"]).render(**job["data"])})
    except Exception as error:  # report every failure, keep going
        results.append({"error": f"{type(error).__name__}: {error}"})
json.dump(results, sys.stdout)
