# Kafejnīca „Pupiņa”

Vienkārša kafejnīcas pasūtījumu tīmekļa lietotne. Klients var apskatīt pieejamos ēdienus, izveidot pasūtījumu un pārbaudīt tā statusu. Saskarne veidota ar HTML, CSS un JavaScript, serveris — ar Python un Flask, bet dati tiek glabāti SQLite datubāzē.

## Uzstādīšana

Nepieciešama Python 3 instalācija. Atver termināli projekta mapē un instalē Flask:

```text
python -m pip install -r requirements.txt
```

Pirmajā datubāzes savienojumā, ja fails vēl neeksistē, `kafejnica.db` tiek izveidota automātiski: vispirms tiek izpildīts `shema.sql`, pēc tam — `sakuma_dati.sql`.

## Lietotnes palaišana

Projekta mapē izpildi:

```text
python app.py
```

Atver pārlūkā [http://127.0.0.1:5000](http://127.0.0.1:5000).

## Testu palaišana

Palaid visus testus:

```text
python testi.py
```

Atsevišķas testu grupas:

```text
python testi.py db
python testi.py sql
python testi.py api
python testi.py ui
```

## Failu struktūra

```text
.
├── app.py                 # Flask serveris un REST API
├── requirements.txt       # Python atkarības (Flask)
├── shema.sql              # SQLite tabulu struktūra un ierobežojumi
├── sakuma_dati.sql        # Sākuma ēdieni un pasūtījumi
├── kafejnica.db           # Lietotnes SQLite datubāze, izveidojas automātiski
├── palaist_sql.py         # SQL faila palaišana ar sākuma datiem
├── testi.py               # Datu bāzes, SQL, API un saskarnes testi
├── prasibas.md            # Lietotnes prasības
├── AGENTS.md              # Projekta darba norādījumi
├── static/
│   ├── index.html         # Lapas saturs un formas
│   ├── style.css          # Lapas noformējums un pielāgošana ekrāniem
│   └── app.js             # Saskarnes darbības un fetch pieprasījumi
└── vaicajumi/
    ├── v1.sql             # Pieejamo ēdienu saraksts
    ├── v2.sql             # Pasūtījumu kopsummas
    └── v3.sql             # Trīs visvairāk pārdotie ēdieni
```

## REST API

Visi API pieprasījumi un atbildes izmanto JSON. Kļūdas atbilde ir formā `{"kluda": "paskaidrojums latviski"}`.

| Metode un adrese | Darbība | Veiksmīga atbilde | Iespējamās kļūdas |
|---|---|---|---|
| `GET /api/edieni` | Atgriež tikai pieejamos ēdienus ar laukiem `id`, `nosaukums`, `kategorija` un `cena_centi`. Rezultāts sakārtots pēc kategorijas un cenas. | `200` un ēdienu saraksts | — |
| `POST /api/pasutijumi` | Izveido pasūtījumu. Pieprasījumā jābūt `klients` un vismaz vienai `rindas` vērtībai ar `ediena_id` un `daudzums`. | `201` un pasūtījuma `id`, `klients`, `statuss` un `kopsumma_centi` | `400`, ja dati nav derīgi vai ēdiens nav pieejams |
| `GET /api/pasutijumi/<id>` | Atgriež pasūtījumu, tā rindas un kopsummu. | `200` un pasūtījuma dati | `404`, ja pasūtījums nav atrasts |
| `PATCH /api/pasutijumi/<id>` | Maina pasūtījuma statusu. Pieprasījuma piemērs: `{"statuss": "gatavo"}`. | `200` un atjaunoti pasūtījuma dati | `400`, ja statusa maiņa nav atļauta; `404`, ja pasūtījums nav atrasts |

Pasūtījuma statusu drīkst mainīt tikai vienu soli uz priekšu: `jauns` → `gatavo` → `gatavs` → `izsniegts`. Ja vienā pasūtījumā viens ēdiens norādīts vairākās rindās, tās tiek apvienotas. Ja pasūtījumā ir kļūdaina rinda, pasūtījums netiek saglabāts.
