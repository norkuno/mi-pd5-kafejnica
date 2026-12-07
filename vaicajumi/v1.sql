-- Izvēlas ēdiena nosaukumu, ko rādīt rezultātā.
SELECT
    -- Atgriež ēdiena nosaukumu.
    nosaukums,
    -- Atgriež ēdiena kategoriju.
    kategorija,
    -- Atgriež cenu centos.
    cena_centi
-- Nolasa datus no ēdienu tabulas.
FROM edieni
-- Atlasa tikai ēdienus, kas ir pieejami.
WHERE pieejams = 1
-- Kārto vispirms pēc kategorijas, tad pēc cenas augošā secībā.
ORDER BY kategorija ASC, cena_centi ASC;
