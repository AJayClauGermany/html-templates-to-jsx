"""Render Jinja and JinjaX examples. Reads a JSON list of jobs on stdin, writes a JSON list of results."""
import json
import sys
import tempfile
from pathlib import Path

from jinja2 import DictLoader, Environment


def render_jinja(job):
    env = Environment(loader=DictLoader(job["files"]), autoescape=True)
    return env.get_template(job["main"]).render(**job["data"])


def render_jinjax(job):
    from jinjax import Catalog

    with tempfile.TemporaryDirectory() as folder:
        for name, code in job["files"].items():
            Path(folder, name).write_text(code)
        catalog = Catalog()
        catalog.add_folder(folder)
        return str(catalog.render(Path(job["main"]).stem, **job["data"]))


jobs = json.load(sys.stdin)
if any(job["tool"] == "jinjax" for job in jobs):
    import jinjax  # noqa: F401  Fail here, before any job, if it isn't installed.

results = []
for job in jobs:
    try:
        results.append({"html": render_jinjax(job) if job["tool"] == "jinjax" else render_jinja(job)})
    except Exception as error:  # report every failure, keep going
        results.append({"error": f"{type(error).__name__}: {error}"})
json.dump(results, sys.stdout)
