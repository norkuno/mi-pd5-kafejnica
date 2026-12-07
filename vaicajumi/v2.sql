-- Izvēlas pasūtījuma numuru, klientu un katra pasūtījuma kopsummu.
SELECT
    -- Atgriež pasūtījuma numuru.
    p.id,
    -- Atgriež klienta vārdu.
    p.klients,
    -- Saskaita katras rindas daudzumu, reizinātu ar tās cenu centos.
    SUM(pr.daudzums * pr.cena_centi) AS kopsumma_centi
-- Nolasa pasūtījumus kā galveno tabulu.
FROM pasutijumi AS p
-- Pievieno katra pasūtījuma rindas pēc pasūtījuma numura.
JOIN pasutijuma_rindas AS pr ON pr.pasutijuma_id = p.id
-- Apvieno rindas pa pasūtījuma numuru un klientu.
GROUP BY p.id, p.klients
-- Kārto rezultātu pēc pasūtījuma numura augošā secībā.
ORDER BY p.id ASC;
