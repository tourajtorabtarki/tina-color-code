# Tina World Systems
#!/usr/bin/env python3
"""Shared tests: run Original and Tina of all 5 projects, compare exact output.
Missing toolchain = BLOCKED, never PASS."""
import subprocess, os, sys, tempfile, shutil
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
EXPECTED="count=8\nsum=31\nmin=1\nmax=9\neven=3\n"
PROJECTS=[("structure-typescript","main.ts"),("brain-python","main.py"),("vision-javascript","main.js"),("engine-rust","main.rs"),("core-cpp","main.cpp")]
def cmd(fn,path,tmp):
    if fn.endswith(".py"): return ["python3",path] if shutil.which("python3") else None
    if fn.endswith((".js",".ts")): return ["node",path] if shutil.which("node") else None
    if fn.endswith(".rs"):
        r=shutil.which("rustc") or os.path.expanduser("~/workspace/tools/rustup/toolchains/stable-x86_64-unknown-linux-gnu/bin/rustc")
        if not os.path.exists(r): return None
        exe=os.path.join(tmp,"app_rs"); subprocess.run([r,"-O",path,"-o",exe],check=True,capture_output=True); return [exe]
    if fn.endswith(".cpp"):
        if not shutil.which("g++"): return None
        exe=os.path.join(tmp,"app_cpp"); subprocess.run(["g++","-O2",path,"-o",exe],check=True,capture_output=True); return [exe]
def main():
    ok=True
    with tempfile.TemporaryDirectory() as tmp:
        for slug,fn in PROJECTS:
            for ver in ("original","tina"):
                c=cmd(fn,os.path.join(ROOT,slug,ver,fn),tmp)
                if c is None: print(slug,ver,"BLOCKED (toolchain missing)"); ok=False; continue
                out=subprocess.run(c,capture_output=True,text=True)
                passed=out.returncode==0 and out.stdout==EXPECTED
                print(slug,ver,"PASS" if passed else "FAIL",repr(out.stdout))
                ok=ok and passed
    print("ALL PASS" if ok else "NOT ALL PASS"); return 0 if ok else 1
if __name__=="__main__": sys.exit(main())
