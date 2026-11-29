#!/usr/bin/env python3
"""skmap — карта Skript-кода для graphify.

Graphify не понимает .sk, поэтому этот индексатор разбирает скрипты сам
(детерминированно, без LLM), собирает граф в формате graphify и прогоняет его
через штатный пайплайн graphify (build -> cluster -> to_json -> report).

Запуск (нужен интерпретатор из установки graphify):
    bash tools/skmap.sh            # карта по scripts/ -> graphify-out/

Узлы:  file, function, command, handler (on …/every …), event, option, variable
Рёбра: contains, calls, handles, uses_option, reads_var, writes_var, executes
Плюс отчёт-аудит graphify-out/SKRIPT_AUDIT.md (мёртвые функции, переменные,
которые только пишутся/только читаются, неиспользуемые options).
"""
from __future__ import annotations

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = ROOT / "scripts"
OUT = ROOT / "graphify-out"

RE_FUNC = re.compile(r"^function\s+([A-Za-z_]\w*)\s*\((.*?)\)\s*(?:::\s*([\w ]+?))?\s*:\s*$")
RE_CMD = re.compile(r"^command\s+/(\S+)(.*?):\s*$")
RE_ON = re.compile(r"^on\s+(.+?):\s*$")
RE_EVERY = re.compile(r"^every\s+(.+?):\s*$")
RE_OPTIONS = re.compile(r"^options:\s*$")
RE_CALL = re.compile(r"\b([A-Za-z_]\w*)\(")
RE_OPT_USE = re.compile(r"\{@([\w\-]+)\}")
RE_VAR = re.compile(r"\{([A-Za-z][\w.\-]*)(?=::|\}|%)")  # глобальные переменные (не _local)
RE_WRITE_TARGET = re.compile(
    r"^\s*(?:set|delete|clear|reset)\s+(\{[A-Za-z][^\s]*)"
    r"|^\s*(?:add|subtract|remove)\s+.+?\s+(?:to|from)\s+(\{[A-Za-z][^\s]*)"
)
RE_EXEC_CMD = re.compile(r'execute\s+(?:player|console)\s+command\s+"([^"]+)"')
RE_PRIORITY = re.compile(r"\s+with priority\s+\w+$")


def nid(*parts: str) -> str:
    return ":".join(parts)


class Map:
    def __init__(self) -> None:
        self.nodes: dict[str, dict] = {}
        self.edges: dict[tuple, dict] = {}
        self.fn_defs: dict[str, str] = {}      # имя функции -> id
        self.cmd_names: dict[str, str] = {}    # имя команды -> id
        self.pending_calls: list[tuple] = []   # (src_id, name, file, line)
        self.pending_exec: list[tuple] = []
        self.var_w: dict[str, set] = defaultdict(set)
        self.var_r: dict[str, set] = defaultdict(set)
        self.opt_defs: dict[str, str] = {}     # (file,name) -> id
        self.opt_used: set[str] = set()
        self.fn_called: set[str] = set()

    def node(self, id_: str, label: str, file: str, line: int | None, kind: str, **attrs) -> str:
        if id_ not in self.nodes:
            self.nodes[id_] = {
                "id": id_, "label": label, "file_type": "code", "source_file": file,
                "source_location": f"L{line}" if line else None, "kind": kind, **attrs,
            }
        return id_

    def edge(self, src: str, dst: str, rel: str, file: str, conf: str = "EXTRACTED", line: int | None = None) -> None:
        key = (src, dst, rel)
        if key in self.edges or src == dst:
            return
        self.edges[key] = {
            "source": src, "target": dst, "relation": rel, "confidence": conf,
            "confidence_score": 1.0 if conf == "EXTRACTED" else 0.7,
            "source_file": file, "source_location": f"L{line}" if line else None,
        }


def leading_comment(lines: list[str], idx: int) -> str:
    """Комментарий-описание над структурой (без строк-разделителей)."""
    out: list[str] = []
    j = idx - 1
    while j >= 0 and lines[j].lstrip().startswith("#"):
        t = lines[j].lstrip().lstrip("#").strip()
        if t and not re.fullmatch(r"[-=─━ ]+", t):
            out.append(t)
        j -= 1
    return " ".join(reversed(out))[:400]


def parse_file(m: Map, path: Path) -> None:
    rel = path.relative_to(ROOT).as_posix()
    fname = path.name
    raw = path.read_text(encoding="utf-8").splitlines()
    fid = m.node(nid("file", fname), fname, rel, 1, "file")

    # 1) разбить на верхнеуровневые блоки
    blocks: list[dict] = []
    cur = None
    for i, line in enumerate(raw):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line.startswith((" ", "\t")):
            cur = {"head": line.rstrip(), "line": i + 1, "idx": i, "body": []}
            blocks.append(cur)
        elif cur is not None:
            cur["body"].append((i + 1, line))

    for b in blocks:
        head, ln = b["head"], b["line"]
        doc = leading_comment(raw, b["idx"])
        sid = None
        mo = None
        if RE_OPTIONS.match(head):
            for (bl, body) in b["body"]:
                mo = re.match(r"^\s{4}([\w\-]+):\s*(.*)$", body)
                if mo:
                    oid = m.node(nid("opt", fname, mo.group(1)), f"{{@{mo.group(1)}}}", rel, bl, "option", value=mo.group(2))
                    m.opt_defs[nid(fname, mo.group(1))] = oid
                    m.edge(fid, oid, "contains", rel, line=bl)
            continue
        mo = RE_FUNC.match(head)
        if mo:
            name = mo.group(1)
            sid = m.node(nid("fn", name), f"{name}({mo.group(2).strip()})", rel, ln, "function",
                         returns=(mo.group(3) or "").strip(), doc=doc)
            m.fn_defs[name] = sid
        elif RE_CMD.match(head):
            mc = RE_CMD.match(head)
            name = mc.group(1)
            sid = m.node(nid("cmd", name), f"/{name}{mc.group(2).rstrip()}", rel, ln, "command", doc=doc)
            m.cmd_names[name] = sid
            for (bl, body) in b["body"]:
                ma = re.match(r"^\s{4}aliases:\s*(.+)$", body)
                if ma:
                    for al in re.split(r"[,\s]+", ma.group(1).strip()):
                        if al:
                            m.cmd_names[al] = sid
                            m.nodes[sid].setdefault("aliases", []).append(al)
        elif RE_ON.match(head):
            ev = RE_PRIORITY.sub("", RE_ON.match(head).group(1))
            sid = m.node(nid("on", fname, str(ln)), f"on {ev} [{fname}:{ln}]", rel, ln, "handler", doc=doc,
                         priority=(re.search(r"priority\s+(\w+)", head) or [None, "normal"])[1])
            eid = m.node(nid("event", ev), f"event: {ev}", rel, None, "event")
            m.edge(sid, eid, "handles", rel, line=ln)
        elif RE_EVERY.match(head):
            ev = RE_EVERY.match(head).group(1)
            sid = m.node(nid("every", fname, str(ln)), f"every {ev} [{fname}:{ln}]", rel, ln, "handler", doc=doc)
            eid = m.node(nid("event", "every " + ev), f"timer: every {ev}", rel, None, "event")
            m.edge(sid, eid, "handles", rel, line=ln)
        else:
            continue
        m.edge(fid, sid, "contains", rel, line=ln)

        # 2) тело блока: вызовы, options, переменные
        for (bl, body) in b["body"]:
            code = body
            for name in RE_CALL.findall(code):
                m.pending_calls.append((sid, name, rel, bl))
            for opt in RE_OPT_USE.findall(code):
                key = nid(fname, opt)
                m.edge(sid, nid("opt", fname, opt), "uses_option", rel, line=bl)
                m.opt_used.add(key)
            wt = RE_WRITE_TARGET.match(code)
            wpos = None
            if wt:
                wpos = wt.start(1) if wt.group(1) else wt.start(2)
            for mv in RE_VAR.finditer(code):
                var = mv.group(1)
                vid = m.node(nid("var", var), "{" + var + "}", rel, None, "variable")
                if wpos is not None and mv.start() == wpos:
                    m.edge(sid, vid, "writes_var", rel, line=bl)
                    m.var_w[var].add(sid)
                else:
                    m.edge(sid, vid, "reads_var", rel, line=bl)
                    m.var_r[var].add(sid)
            me = RE_EXEC_CMD.search(code)
            if me:
                m.pending_exec.append((sid, me.group(1).split()[0], rel, bl))


def resolve(m: Map) -> None:
    for (src, name, rel, line) in m.pending_calls:
        if name in m.fn_defs:
            m.edge(src, m.fn_defs[name], "calls", rel, line=line)
            m.fn_called.add(name)
    for (src, cmd, rel, line) in m.pending_exec:
        if cmd in m.cmd_names:
            m.edge(src, m.cmd_names[cmd], "executes", rel, line=line)


def audit(m: Map) -> str:
    L = ["# Skript audit", "", "Автоматически из `tools/skmap.py` — это подсказки, а не приговор.", ""]
    dead = sorted(n for n in m.fn_defs if n not in m.fn_called)
    L += ["## Функции, которые нигде не вызываются", ""] + ([f"- `{n}` ({m.nodes[m.fn_defs[n]]['source_file']}:{m.nodes[m.fn_defs[n]]['source_location'][1:]})" for n in dead] or ["- нет"]) + [""]
    wo = sorted(v for v in m.var_w if v not in m.var_r)
    ro = sorted(v for v in m.var_r if v not in m.var_w)
    L += ["## Переменные, которые только пишутся (никто не читает)", ""] + ([f"- `{{{v}}}`" for v in wo] or ["- нет"]) + [""]
    L += ["## Переменные, которые только читаются (никто не пишет) — частая причина опечаток", ""] + ([f"- `{{{v}}}`" for v in ro] or ["- нет"]) + [""]
    unused = sorted(k for k in m.opt_defs if k not in m.opt_used)
    L += ["## Options, которые не используются", ""] + ([f"- `{k.replace(':', ' → ')}`" for k in unused] or ["- нет"]) + [""]
    # переменные, общие для нескольких файлов — скрытая связность между скриптами
    L += ["## Переменные, которыми пользуются несколько файлов", ""]
    byfile: dict[str, set] = defaultdict(set)
    for (s, d, r), e in m.edges.items():
        if r in ("reads_var", "writes_var"):
            byfile[d].add(m.nodes[s]["source_file"].split("/")[-1])
    shared = sorted((v, f) for v, f in byfile.items() if len(f) > 1)
    L += [f"- `{m.nodes[v]['label']}`: {', '.join(sorted(f))}" for v, f in shared] or ["- нет"]
    L += ["", "## Обработчики по событиям (порядок = алфавитный порядок файлов при загрузке Skript)", ""]
    ev: dict[str, list] = defaultdict(list)
    for (s, d, r), e in m.edges.items():
        if r == "handles":
            ev[m.nodes[d]["label"]].append(m.nodes[s]["label"])
    for k in sorted(ev):
        if len(ev[k]) > 1:
            L.append(f"- **{k}**: " + "; ".join(sorted(ev[k], key=lambda x: x.split('[')[-1])))
    return "\n".join(L) + "\n"


def main() -> int:
    files = sorted(SCRIPTS.glob("*.sk"))
    if not files:
        print("нет файлов в", SCRIPTS)
        return 1
    m = Map()
    for f in files:
        parse_file(m, f)
    resolve(m)
    extraction = {"nodes": list(m.nodes.values()), "edges": list(m.edges.values()), "input_tokens": 0, "output_tokens": 0}

    OUT.mkdir(exist_ok=True)
    (OUT / "SKRIPT_AUDIT.md").write_text(audit(m), encoding="utf-8")
    (OUT / ".skmap_extract.json").write_text(json.dumps(extraction, ensure_ascii=False, indent=1), encoding="utf-8")

    try:
        from graphify.analyze import god_nodes, suggest_questions, surprising_connections
        from graphify.build import build_from_json
        from graphify.cluster import cluster, score_all
        from graphify.export import to_json
        from graphify.report import generate
    except ImportError:
        print("graphify не найден в этом интерпретаторе: запусти через tools/skmap.sh")
        return 2

    G = build_from_json(extraction, root=str(ROOT), directed=True)
    communities = cluster(G)
    cohesion = score_all(G, communities)
    gods = god_nodes(G)
    surprises = surprising_connections(G, communities)
    labels = {cid: "Community " + str(cid) for cid in communities}
    # осмысленные имена сообществ: по самому частому файлу
    for cid, members in communities.items():
        cnt: dict[str, int] = defaultdict(int)
        for n in members:
            cnt[Path(G.nodes[n].get("source_file", "?")).stem] += 1
        top = max(cnt, key=cnt.get)
        labels[cid] = f"{top} #{cid}"
    questions = suggest_questions(G, communities, labels)
    to_json(G, communities, str(OUT / "graph.json"), force=True)
    # детерминированный порядок, чтобы пересборка не давала шум в git
    gp = OUT / "graph.json"
    gj = json.loads(gp.read_text(encoding="utf-8"))
    for key, kf in (("nodes", lambda x: str(x.get("id"))),
                    ("links", lambda x: (str(x.get("source")), str(x.get("target")), str(x.get("relation"))))):
        if isinstance(gj.get(key), list):
            gj[key].sort(key=kf)
    gj.pop("built_at_commit", None)  # меняется с каждым коммитом -> вечный diff
    if isinstance(gj.get("graph"), dict):
        gj["graph"].pop("built_at_commit", None)
    gp.write_text(json.dumps(gj, ensure_ascii=False, indent=1), encoding="utf-8")
    detection = {"total_files": len(files), "total_words": sum(len(f.read_text(encoding="utf-8").split()) for f in files)}
    report = generate(G, communities, cohesion, labels, gods, surprises, detection,
                      {"input": 0, "output": 0}, str(ROOT), suggested_questions=questions)
    (OUT / "GRAPH_REPORT.md").write_text(report, encoding="utf-8")
    print(f"skmap: {G.number_of_nodes()} узлов, {G.number_of_edges()} рёбер, {len(communities)} сообществ -> {OUT.relative_to(ROOT)}/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
