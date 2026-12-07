-- Izvēlas ēdiena nosaukumu un pārdoto daudzumu.
SELECT
    -- Atgriež ēdiena nosaukumu.
    e.nosaukums,
    -- Saskaita visās pasūtījumu rindās pārdoto ēdiena daudzumu.
    SUM(pr.daudzums) AS pardots
-- Nolasa datus no ēdienu tabulas.
FROM edieni AS e
-- Pievieno rindas, kurās norādīts attiecīgais ēdiens.
JOIN pasutijuma_rindas AS pr ON pr.ediena_id = e.id
-- Apvieno rindas pa ēdiena numuru un nosaukumu.
GROUP BY e.id, e.nosaukums
-- Vispirms kārto pēc pārdotā daudzuma dilstoši, tad pēc nosaukuma augoši.
ORDER BY pardots DESC, e.nosaukums ASC
-- Atgriež tikai trīs visvairāk pārdotos ēdienus.
LIMIT 3;
