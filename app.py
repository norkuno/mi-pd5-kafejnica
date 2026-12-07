from contextlib import closing
from pathlib import Path
import sqlite3

from flask import Flask, jsonify, request, send_from_directory


BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = Flask(__name__)
app.config["KAFEJNICA_DB"] = str(BASE_DIR / "kafejnica.db")


def get_db():
    db_path = app.config["KAFEJNICA_DB"]
    db_file = Path(db_path)
    jaizveido = not db_file.exists()

    db = sqlite3.connect(db_path)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")

    if jaizveido:
        db.executescript((BASE_DIR / "shema.sql").read_text(encoding="utf-8"))
        db.executescript((BASE_DIR / "sakuma_dati.sql").read_text(encoding="utf-8"))
        db.commit()

    return db


def kludas_atbilde(teksts, statuss):
    return jsonify({"kluda": teksts}), statuss


def pasutijuma_dati(db, pasutijuma_id):
    pasutijums = db.execute(
        """
        SELECT id, klients, statuss, izveidots
        FROM pasutijumi
        WHERE id = ?
        """,
        (pasutijuma_id,),
    ).fetchone()

    if pasutijums is None:
        return None

    rindas = db.execute(
        """
        SELECT e.nosaukums, pr.daudzums, pr.cena_centi
        FROM pasutijuma_rindas AS pr
        JOIN edieni AS e ON e.id = pr.ediena_id
        WHERE pr.pasutijuma_id = ?
        ORDER BY pr.id
        """,
        (pasutijuma_id,),
    ).fetchall()

    rindas_json = [
        {
            "nosaukums": rinda["nosaukums"],
            "daudzums": rinda["daudzums"],
            "cena_centi": rinda["cena_centi"],
        }
        for rinda in rindas
    ]
    kopsumma = sum(rinda["daudzums"] * rinda["cena_centi"] for rinda in rindas)

    return {
        "id": pasutijums["id"],
        "klients": pasutijums["klients"],
        "statuss": pasutijums["statuss"],
        "izveidots": pasutijums["izveidots"],
        "rindas": rindas_json,
        "kopsumma_centi": kopsumma,
    }


@app.get("/")
def sakumlapa():
    return send_from_directory(str(STATIC_DIR), "index.html")


@app.get("/style.css")
def stila_fails():
    return send_from_directory(str(STATIC_DIR), "style.css")


@app.get("/app.js")
def javascript_fails():
    return send_from_directory(str(STATIC_DIR), "app.js")


@app.get("/api/edieni")
def iegut_edienus():
    with closing(get_db()) as db:
        edieni = db.execute(
            """
            SELECT id, nosaukums, kategorija, cena_centi
            FROM edieni
            WHERE pieejams = 1
            ORDER BY kategorija ASC, cena_centi ASC
            """
        ).fetchall()

        return jsonify([dict(ediena) for ediena in edieni]), 200


@app.post("/api/pasutijumi")
def izveidot_pasutijumu():
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return kludas_atbilde("Pieprasījuma datiem jābūt JSON objektam.", 400)

    klients = dati.get("klients")
    if not isinstance(klients, str) or not klients.strip():
        return kludas_atbilde("Klienta vārds ir obligāts.", 400)
    if len(klients) > 40:
        return kludas_atbilde("Klienta vārds nedrīkst pārsniegt 40 rakstzīmes.", 400)

    rindas = dati.get("rindas")
    if not isinstance(rindas, list) or not rindas:
        return kludas_atbilde("Pasūtījumā jābūt vismaz vienai ēdiena rindai.", 400)

    daudzumi = {}
    for rinda in rindas:
        if not isinstance(rinda, dict):
            return kludas_atbilde("Katrai pasūtījuma rindai jābūt objektam.", 400)

        ediena_id = rinda.get("ediena_id")
        daudzums = rinda.get("daudzums")
        if isinstance(ediena_id, bool) or not isinstance(ediena_id, int):
            return kludas_atbilde("Ēdiena ID jābūt veselam skaitlim.", 400)
        if isinstance(daudzums, bool) or not isinstance(daudzums, int) or not 1 <= daudzums <= 10:
            return kludas_atbilde("Daudzumam jābūt veselam skaitlim no 1 līdz 10.", 400)

        daudzumi[ediena_id] = daudzumi.get(ediena_id, 0) + daudzums
        if daudzumi[ediena_id] > 10:
            return kludas_atbilde("Viena ēdiena kopējais daudzums nedrīkst pārsniegt 10.", 400)

    with closing(get_db()) as db:
        cenas = {}
        for ediena_id in daudzumi:
            ediens = db.execute(
                """
                SELECT cena_centi
                FROM edieni
                WHERE id = ? AND pieejams = 1
                """,
                (ediena_id,),
            ).fetchone()
            if ediens is None:
                return kludas_atbilde("Ēdiens nav atrasts vai nav pieejams.", 400)
            cenas[ediena_id] = ediens["cena_centi"]

        kopsumma = sum(
            daudzums * cenas[ediena_id]
            for ediena_id, daudzums in daudzumi.items()
        )

        with db:
            pasutijums = db.execute(
                "INSERT INTO pasutijumi (klients, statuss) VALUES (?, ?)",
                (klients, "jauns"),
            )
            pasutijuma_id = pasutijums.lastrowid
            db.executemany(
                """
                INSERT INTO pasutijuma_rindas
                    (pasutijuma_id, ediena_id, daudzums, cena_centi)
                VALUES (?, ?, ?, ?)
                """,
                [
                    (pasutijuma_id, ediena_id, daudzums, cenas[ediena_id])
                    for ediena_id, daudzums in daudzumi.items()
                ],
            )

    return jsonify(
        {
            "id": pasutijuma_id,
            "klients": klients,
            "statuss": "jauns",
            "kopsumma_centi": kopsumma,
        }
    ), 201


@app.get("/api/pasutijumi/<int:pasutijuma_id>")
def iegut_pasutijumu(pasutijuma_id):
    with closing(get_db()) as db:
        dati = pasutijuma_dati(db, pasutijuma_id)
        if dati is None:
            return kludas_atbilde("Pasūtījums nav atrasts.", 404)
        return jsonify(dati), 200


@app.patch("/api/pasutijumi/<int:pasutijuma_id>")
def mainit_pasutijuma_statusu(pasutijuma_id):
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return kludas_atbilde("Pieprasījuma datiem jābūt JSON objektam.", 400)

    nakamais_statuss = {
        "jauns": "gatavo",
        "gatavo": "gatavs",
        "gatavs": "izsniegts",
    }

    with closing(get_db()) as db:
        pasutijums = db.execute(
            "SELECT statuss FROM pasutijumi WHERE id = ?",
            (pasutijuma_id,),
        ).fetchone()
        if pasutijums is None:
            return kludas_atbilde("Pasūtījums nav atrasts.", 404)

        jaunais_statuss = dati.get("statuss")
        if jaunais_statuss not in ("jauns", "gatavo", "gatavs", "izsniegts"):
            return kludas_atbilde("Norādīts neatļauts pasūtījuma statuss.", 400)
        if nakamais_statuss.get(pasutijums["statuss"]) != jaunais_statuss:
            return kludas_atbilde("Pasūtījuma statusu drīkst mainīt tikai uz nākamo.", 400)

        with db:
            db.execute(
                "UPDATE pasutijumi SET statuss = ? WHERE id = ?",
                (jaunais_statuss, pasutijuma_id),
            )

        atjaunots_pasutijums = pasutijuma_dati(db, pasutijuma_id)
        return jsonify(atjaunots_pasutijums), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
