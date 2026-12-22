#!/usr/bin/env python3
"""Shared test: run Original and Tina for every built language, compare exact output.
Tools are found on PATH; override with env vars PYTHON3, NODE, GCC, GXX, RUSTC,
PERL, SQLITE3, JAVAC, JAVA. Missing tool -> that language is reported BLOCKED.
"""
import os, shutil, subprocess, sys, tempfile, time, statistics, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPECTED = "count=5\nsum=14\nmin=1\nmax=5\neven=1\n"

def tool(env, name):
    return os.environ.get(env) or shutil.which(name)

def commands(slug, src, tmp):
    exe = os.path.join(tmp, slug + "-prog")
    if slug == "python":
        t = tool("PYTHON3", "python3"); return ([t, src] if t else None)
    if slug == "javascript":
        t = tool("NODE", "node"); return ([t, src] if t else None)
    if slug == "perl":
        t = tool("PERL", "perl"); return ([t, src] if t else None)
    if slug == "sql":
        t = tool("SQLITE3", "sqlite3")
        return (["sh", "-c", f'"{t}" :memory: < "{src}"'] if t else None)
    if slug in ("c", "assembly"):
        t = tool("GCC", "gcc")
        if not t: return None
        subprocess.run([t, "-O2", "-o", exe, src], check=True)
        return [exe]
    if slug == "cpp":
        t = tool("GXX", "g++")
        if not t: return None
        subprocess.run([t, "-O2", "-o", exe, src], check=True)
        return [exe]
    if slug == "rust":
        t = tool("RUSTC", "rustc")
        if not t: return None
        subprocess.run([t, "-O", "-o", exe, src], check=True)
        return [exe]
    if slug == "java":
        javac, java = tool("JAVAC", "javac"), tool("JAVA", "java")
        if not javac or not java: return None
        classes = os.path.join(tmp, "classes"); os.makedirs(classes, exist_ok=True)
        subprocess.run([javac, "-d", classes, src], check=True)
        return [java, "-cp", classes, "Main"]
    return None

FILES = {"python":"main.py","javascript":"main.js","c":"main.c","cpp":"main.cpp",
         "rust":"main.rs","perl":"main.pl","sql":"main.sql","java":"Main.java",
         "assembly":"main.s"}

def main():
    results = {}
    all_ok = True
    for slug, fname in FILES.items():
        results[slug] = {}
        for version in ("original", "tina"):
            src = os.path.join(ROOT, slug, version, fname)
            with tempfile.TemporaryDirectory() as tmp:
                try:
                    cmd = commands(slug, src, tmp)
                except subprocess.CalledProcessError as e:
                    results[slug][version] = {"status": "FAIL", "error": f"build failed: {e}"}
                    all_ok = False; continue
                if cmd is None:
                    results[slug][version] = {"status": "BLOCKED", "error": "tool not found"}
                    continue
                times, out = [], None
                for _ in range(15):
                    t0 = time.perf_counter()
                    p = subprocess.run(cmd, capture_output=True, text=True)
                    times.append((time.perf_counter() - t0) * 1000)
                    out = p.stdout
                    if p.returncode != 0:
                        break
                ok = (out == EXPECTED)
                if not ok: all_ok = False
                results[slug][version] = {
                    "status": "PASS" if ok else "FAIL",
                    "output": out,
                    "median_wall_ms_incl_startup": round(statistics.median(times), 3),
                    "source_bytes": os.path.getsize(src),
                }
        print(slug, results[slug]["original"]["status"], results[slug]["tina"]["status"])
    print(json.dumps(results, indent=2))
    return 0 if all_ok else 1

if __name__ == "__main__":
    sys.exit(main())
