# -*- coding: utf-8 -*-
import json
import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / "data" / "naming.sqlite"
CANDIDATES_PATH = ROOT / "web" / "data" / "name-candidates.json"
SURNAMES_PATH = ROOT / "web" / "data" / "surnames.json"


def load_json(path):
    with path.open("r", encoding="utf-8-sig") as file:
        return json.load(file)


def build_database():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    candidates = load_json(CANDIDATES_PATH)["items"]
    surnames = load_json(SURNAMES_PATH)["items"]

    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("DROP TABLE IF EXISTS name_candidates")
        conn.execute("DROP TABLE IF EXISTS surnames")

        conn.execute(
            """
            CREATE TABLE name_candidates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                gender_fit TEXT NOT NULL,
                source TEXT NOT NULL,
                title TEXT NOT NULL,
                author TEXT NOT NULL,
                line TEXT NOT NULL,
                tags_json TEXT NOT NULL,
                base_score INTEGER NOT NULL,
                careful INTEGER NOT NULL,
                support_only INTEGER NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE surnames (
                id TEXT PRIMARY KEY,
                surname TEXT NOT NULL,
                place TEXT,
                char_count INTEGER NOT NULL,
                type TEXT NOT NULL,
                source TEXT NOT NULL
            )
            """
        )

        conn.executemany(
            """
            INSERT INTO name_candidates (
                name, gender_fit, source, title, author, line, tags_json,
                base_score, careful, support_only
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                (
                    item["name"],
                    item.get("genderFit", "neutral"),
                    item.get("source", ""),
                    item.get("title", ""),
                    item.get("author", ""),
                    item.get("line", ""),
                    json.dumps(item.get("tags", []), ensure_ascii=False),
                    int(item.get("baseScore", 0)),
                    1 if item.get("careful") else 0,
                    1 if item.get("supportOnly") else 0,
                )
                for item in candidates
            ],
        )

        conn.executemany(
            """
            INSERT INTO surnames (id, surname, place, char_count, type, source)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            [
                (
                    item["id"],
                    item["surname"],
                    item.get("place", ""),
                    int(item.get("char_count", len(item["surname"]))),
                    item.get("type", "single"),
                    item.get("source", "baijiaxing"),
                )
                for item in surnames
            ],
        )

        conn.execute("CREATE INDEX idx_candidates_name ON name_candidates(name)")
        conn.execute("CREATE INDEX idx_candidates_source ON name_candidates(source)")
        conn.execute("CREATE INDEX idx_candidates_gender ON name_candidates(gender_fit)")
        conn.execute("CREATE INDEX idx_candidates_score ON name_candidates(base_score DESC)")
        conn.execute("CREATE INDEX idx_surnames_surname ON surnames(surname)")
        conn.commit()

    print(f"Wrote {DB_PATH}")
    print(f"Candidates: {len(candidates)}")
    print(f"Surnames: {len(surnames)}")


if __name__ == "__main__":
    build_database()
