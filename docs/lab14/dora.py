"""Build the DORA table from main's git history.

Usage (repo root): python docs/lab14/dora.py  -> docs/lab14/DORA.xlsx
Deploy = a commit landing on main (first-parent). Lead time = earliest commit of the
merged branch -> merge; direct pushes count as 0 (push time is not recorded in git).
A local "Merge branch 'main' of <remote>" sync merge is not a deploy: the MR merges it
pulled in from GitLab's main are counted instead.
"""
import statistics
import subprocess
from datetime import datetime, timezone

from openpyxl import Workbook
from openpyxl.worksheet.formula import ArrayFormula

FAILED = {"e32de1c": "2aea054"}  # deploy that broke CI on main -> deploy that restored it


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def when(ref):
    return datetime.fromisoformat(git("log", "-1", "--format=%cI", ref).strip()).astimezone(timezone.utc)


def first_parent(rev_range):
    return git("log", "--first-parent", "--reverse", "--format=%H|%P|%s", rev_range).splitlines()


deploys = []
for line in first_parent("main"):
    sha, parents, subject = line.split("|", 2)
    if subject.startswith("Merge branch 'main' of"):
        p1, p2 = parents.split()
        deploys += first_parent(f"{git('merge-base', p1, p2).strip()}..{p2}")
    else:
        deploys.append(line)

rows = []
for line in deploys:
    sha, parents, subject = line.split("|", 2)
    deployed = when(sha)
    parents = parents.split()
    committed = deployed
    if len(parents) == 2:
        branch = git("rev-list", f"{parents[0]}..{parents[1]}").split()
        committed = min([deployed] + [when(c) for c in branch])
    failed = next((k for k in FAILED if sha.startswith(k)), None)
    restored = when(FAILED[failed]) if failed else None
    rows.append([sha[:7], subject, committed.replace(tzinfo=None), deployed.replace(tzinfo=None),
                 "fail" if restored else "ok", restored.replace(tzinfo=None) if restored else None])
rows.sort(key=lambda r: r[3])

wb = Workbook()
ws = wb.active
ws.title = "Deploys"
ws.append(["Commit", "Subject", "First commit (UTC)", "Deployed to main (UTC)", "Result",
           "Restored (UTC)", "Lead time (h)", "Restore time (min)"])
for i, r in enumerate(rows, start=2):
    ws.append(r + [f"=ROUND((D{i}-C{i})*24,2)", f'=IF(E{i}="fail",ROUND((F{i}-D{i})*1440,1),"")'])
n = len(rows) + 1
for col in "CDF":
    for c in ws[col][1:]:
        c.number_format = "yyyy-mm-dd hh:mm"
for col, w in zip("ABCDEFGH", [10, 48, 18, 18, 8, 18, 12, 16]):
    ws.column_dimensions[col].width = w

m = wb.create_sheet("DORA")
m.append(["Metric", "Value", "Unit"])
m.append(["Deploys", f"=COUNTA(Deploys!A2:A{n})", "count"])
m.append(["Period", f"=ROUND(MAX(Deploys!D2:D{n})-MIN(Deploys!D2:D{n}),1)", "days"])
m.append(["Deployment frequency", "=ROUND(B2/(B3/7),2)", "deploys/week"])
m.append(["Lead time (mean, all deploys)", f"=ROUND(AVERAGE(Deploys!G2:G{n}),2)", "hours"])
m.append(["Lead time (median, merges only)", None, "hours"])
m.append(["Change failure rate", f'=ROUND(COUNTIF(Deploys!E2:E{n},"fail")/B2*100,1)', "%"])
m.append(["Time to restore (mean)", f"=AVERAGE(Deploys!H2:H{n})", "minutes"])
# Array formula: median over merged deploys only (direct pushes have lead time 0).
m["B6"] = ArrayFormula("B6", f"=MEDIAN(IF(Deploys!G2:G{n}>0,Deploys!G2:G{n}))")
m.column_dimensions["A"].width = 32
wb.save("docs/lab14/DORA.xlsx")

# Self-check: print the same numbers computed in Python.
lead = [(r[3] - r[2]).total_seconds() / 3600 for r in rows]
merges = sorted(x for x in lead if x > 0)
days = (max(r[3] for r in rows) - min(r[3] for r in rows)).total_seconds() / 86400
fails = [r for r in rows if r[4] == "fail"]
assert len(fails) == len(FAILED), "a FAILED hash matched no deploy"
print(f"deploys={len(rows)} period={days:.1f}d freq={len(rows) / (days / 7):.2f}/wk")
print(f"lead mean={sum(lead) / len(lead):.2f}h median(merges)={statistics.median(merges):.3f}h merges={[round(x, 2) for x in merges]}")
print(f"CFR={len(fails) / len(rows) * 100:.2f}% restore={[(r[5] - r[3]).total_seconds() / 60 for r in fails]} min")
