"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const menuElement = document.getElementById("edienkarte");
    const orderForm = document.getElementById("pasutijuma-forma");
    const totalElement = document.getElementById("kopsumma");
    const orderMessage = document.getElementById("pasutijuma-pazinojums");
    const orderButton = orderForm.querySelector('button[type="submit"]');

    const statusForm = document.getElementById("statusa-forma");
    const statusInput = document.getElementById("pasutijuma-id");
    const statusMessage = document.getElementById("statusa-pazinojums");
    const statusResult = document.getElementById("statusa-rezultats");
    const statusButton = statusForm.querySelector('button[type="submit"]');

    const categoryNames = {
        "dzēriens": "Dzērieni",
        "ēdiens": "Ēdieni",
        "deserts": "Deserti",
    };

    function formatCents(cents) {
        return `${(cents / 100).toFixed(2).replace(".", ",")} €`;
    }

    function showMessage(element, text, type) {
        element.textContent = text;
        element.classList.remove("error", "success");
        if (text) {
            element.classList.add(type);
            element.hidden = false;
        } else {
            element.hidden = true;
        }
    }

    async function pieprasijums(url, options) {
        let response;
        try {
            response = await fetch(url, options);
        } catch {
            throw new Error("Neizdevās sazināties ar serveri. Mēģini vēlreiz.");
        }

        let dati;
        try {
            dati = await response.json();
        } catch {
            throw new Error("Serveris atgrieza nederīgu atbildi.");
        }

        if (!response.ok) {
            const kluda = typeof dati.kluda === "string"
                ? dati.kluda
                : "Pieprasījumu neizdevās izpildīt.";
            const error = new Error(kluda);
            error.status = response.status;
            throw error;
        }

        return dati;
    }

    function izveidotMenu(edieni) {
        const grupas = new Map();
        for (const ediens of edieni) {
            if (!grupas.has(ediens.kategorija)) {
                grupas.set(ediens.kategorija, []);
            }
            grupas.get(ediens.kategorija).push(ediens);
        }

        const fragments = document.createDocumentFragment();
        for (const [kategorija, kategorijasEdieni] of grupas) {
            const grupa = document.createElement("section");
            grupa.className = "menu-category";

            const virsraksts = document.createElement("h3");
            virsraksts.textContent = categoryNames[kategorija] || kategorija;
            grupa.append(virsraksts);

            const saraksts = document.createElement("ul");
            saraksts.className = "menu-list";

            for (const ediens of kategorijasEdieni) {
                const elements = document.createElement("li");
                elements.className = "menu-item";

                const informacija = document.createElement("div");
                informacija.className = "item-info";

                const nosaukums = document.createElement("h4");
                nosaukums.textContent = ediens.nosaukums;

                const cena = document.createElement("span");
                cena.className = "item-price";
                cena.textContent = formatCents(ediens.cena_centi);
                informacija.append(nosaukums, cena);

                const daudzumaLabel = document.createElement("label");
                daudzumaLabel.className = "quantity-field";
                daudzumaLabel.textContent = "Daudzums";

                const daudzumaLauks = document.createElement("input");
                daudzumaLauks.className = "quantity-input";
                daudzumaLauks.type = "number";
                daudzumaLauks.min = "0";
                daudzumaLauks.max = "10";
                daudzumaLauks.step = "1";
                daudzumaLauks.value = "0";
                daudzumaLauks.inputMode = "numeric";
                daudzumaLauks.dataset.edienaId = String(ediens.id);
                daudzumaLauks.dataset.cenaCenti = String(ediens.cena_centi);
                daudzumaLauks.setAttribute("aria-label", `Daudzums: ${ediens.nosaukums}`);
                daudzumaLabel.append(daudzumaLauks);

                elements.append(informacija, daudzumaLabel);
                saraksts.append(elements);
            }

            grupa.append(saraksts);
            fragments.append(grupa);
        }

        if (grupas.size === 0) {
            const tukss = document.createElement("p");
            tukss.className = "empty-menu";
            tukss.textContent = "Pašlaik nav pieejamu ēdienu.";
            fragments.append(tukss);
        }

        menuElement.replaceChildren(fragments);
    }

    function atjaunotKopsummu() {
        let kopsumma = 0;
        const daudzumaLauki = menuElement.querySelectorAll(".quantity-input");

        for (const lauks of daudzumaLauki) {
            const daudzums = lauks.value === "" ? 0 : Number(lauks.value);
            if (Number.isInteger(daudzums) && daudzums >= 0 && daudzums <= 10) {
                kopsumma += daudzums * Number(lauks.dataset.cenaCenti);
            }
        }

        totalElement.textContent = formatCents(kopsumma);
    }

    async function ieladetEdienkarti() {
        try {
            const edieni = await pieprasijums("/api/edieni");
            if (!Array.isArray(edieni)) {
                throw new Error("Serveris neatgrieza ēdienu sarakstu.");
            }
            izveidotMenu(edieni);
        } catch (error) {
            menuElement.replaceChildren();
            showMessage(
                orderMessage,
                error.message || "Neizdevās ielādēt ēdienkarti.",
                "error",
            );
        }
    }

    menuElement.addEventListener("input", (event) => {
        if (event.target.matches(".quantity-input")) {
            atjaunotKopsummu();
            showMessage(orderMessage, "", "error");
        }
    });

    orderForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        showMessage(orderMessage, "", "error");

        if (!orderForm.reportValidity()) {
            return;
        }

        const klients = orderForm.elements.namedItem("klients").value;
        if (!klients.trim()) {
            showMessage(orderMessage, "Ievadi savu vārdu.", "error");
            return;
        }

        const rindas = [];
        for (const lauks of menuElement.querySelectorAll(".quantity-input")) {
            const daudzums = lauks.value === "" ? 0 : Number(lauks.value);
            if (!Number.isInteger(daudzums) || daudzums < 0 || daudzums > 10) {
                lauks.reportValidity();
                return;
            }
            if (daudzums > 0) {
                rindas.push({
                    ediena_id: Number(lauks.dataset.edienaId),
                    daudzums,
                });
            }
        }

        if (rindas.length === 0) {
            showMessage(orderMessage, "Izvēlies vismaz vienu ēdienu.", "error");
            return;
        }

        orderButton.disabled = true;
        orderButton.textContent = "Nosūta…";
        try {
            const atbilde = await pieprasijums("/api/pasutijumi", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ klients, rindas }),
            });

            orderForm.reset();
            atjaunotKopsummu();
            showMessage(
                orderMessage,
                `Pasūtījums Nr. ${atbilde.id} pieņemts. Kopā ${formatCents(atbilde.kopsumma_centi)}.`,
                "success",
            );
        } catch (error) {
            showMessage(
                orderMessage,
                error.message || "Pasūtījumu neizdevās nosūtīt.",
                "error",
            );
        } finally {
            orderButton.disabled = false;
            orderButton.textContent = "Pasūtīt";
        }
    });

    function paraditPasutijumu(pasutijums) {
        const karte = document.createElement("article");
        karte.className = "status-card";

        const virsraksts = document.createElement("h3");
        virsraksts.textContent = `Pasūtījums Nr. ${pasutijums.id}`;

        const statuss = document.createElement("p");
        statuss.append("Statuss: ");
        const statussVertiba = document.createElement("strong");
        statussVertiba.textContent = pasutijums.statuss;
        statuss.append(statussVertiba);

        const rindas = document.createElement("ul");
        rindas.className = "status-lines";
        for (const rinda of pasutijums.rindas) {
            const elements = document.createElement("li");
            const nosaukums = document.createElement("span");
            nosaukums.textContent = rinda.nosaukums;

            const summa = document.createElement("span");
            const rindasKopsumma = rinda.daudzums * rinda.cena_centi;
            summa.textContent = `${rinda.daudzums} × ${formatCents(rinda.cena_centi)} = ${formatCents(rindasKopsumma)}`;
            elements.append(nosaukums, summa);
            rindas.append(elements);
        }

        const kopsumma = document.createElement("p");
        kopsumma.className = "total-row";
        kopsumma.textContent = `Kopā: ${formatCents(pasutijums.kopsumma_centi)}`;

        karte.append(virsraksts, statuss, rindas, kopsumma);
        statusResult.replaceChildren(karte);
    }

    statusForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        showMessage(statusMessage, "", "error");
        statusResult.replaceChildren();

        if (!statusForm.reportValidity()) {
            return;
        }

        const pasutijumaId = Number(statusInput.value);
        if (!Number.isInteger(pasutijumaId) || pasutijumaId < 1) {
            statusInput.reportValidity();
            return;
        }

        statusButton.disabled = true;
        statusButton.textContent = "Meklē…";
        try {
            const pasutijums = await pieprasijums(
                `/api/pasutijumi/${encodeURIComponent(pasutijumaId)}`,
            );
            paraditPasutijumu(pasutijums);
        } catch (error) {
            const teksts = error.status === 404
                ? "Pasūtījums nav atrasts."
                : error.message || "Neizdevās pārbaudīt pasūtījumu.";
            showMessage(statusMessage, teksts, "error");
        } finally {
            statusButton.disabled = false;
            statusButton.textContent = "Pārbaudīt";
        }
    });

    ieladetEdienkarti();
});
