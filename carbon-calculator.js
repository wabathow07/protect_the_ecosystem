const quickCategories = [
    { name: "Home energy", fields: ["home-standby", "home-heating"] },
    { name: "Transportation", fields: ["transport-short-trips", "transport-alone"] },
    { name: "Food", fields: ["food-meat", "food-waste"] },
    { name: "Shopping and consumer goods", fields: ["shopping-new", "shopping-replace"] },
    { name: "Services and digital activity", fields: ["digital-streaming", "digital-services"] },
];

const quickSuggestions = {
    "Home energy": {
        heading: "Reduce your home energy footprint",
        tips: [
            "Unplug appliances on standby and avoid leaving chargers plugged in.",
            "Use a smart or programmable thermostat to reduce unnecessary heating and cooling.",
            "Improve insulation and switch to efficient LED lighting and appliances.",
        ],
    },
    Transportation: {
        heading: "Reduce your transportation footprint",
        tips: [
            "Use public transport, walk, or cycle instead of driving alone whenever possible.",
            "Combine errands and work from home when your job allows it.",
            "For a new vehicle, consider an electric model and reduce unnecessary flights.",
        ],
    },
    Food: {
        heading: "Reduce your food footprint",
        tips: [
            "Cut back on red meat, especially beef and lamb.",
            "Choose more plant-based meals and local, seasonal produce.",
            "Plan meals, store leftovers, and compost food scraps to reduce waste.",
        ],
    },
    "Shopping and consumer goods": {
        heading: "Reduce your shopping footprint",
        tips: [
            "Buy second-hand clothing and electronics before purchasing new items.",
            "Choose durable, repairable products and repair items before replacing them.",
            "Borrow or rent items you rarely use instead of buying them.",
        ],
    },
    "Services and digital activity": {
        heading: "Reduce your digital footprint",
        tips: [
            "Reduce unnecessary high-data streaming and choose lower-quality settings when possible.",
            "Download content once instead of repeatedly streaming it.",
            "Delete unused cloud files and limit unnecessary online services.",
        ],
    },
};

const emissionFactors = {
    electricity: 0.471,
    naturalGas: 2.048,
    lpg: 1.575,
    transport: {
        "petrol-car": 0.1599,
        "diesel-car": 0.1599,
        "petrol-scooter": 0.056,
        "electric-car": 0.0707,
        bus: 0.093,
        rail: 0.019,
        active: 0,
    },
    food: {
        beef: 99.48,
        pork: 12.31,
        poultry: 9.87,
        fish: 13.63,
        milk: 3.15,
        rice: 4.45,
    },
    clothing: {
        cotton: 28,
        polyester: 21,
        wool: 46,
        linen: 15,
    },
    streamingPerHour: 0.055,
};

const quickForm = document.querySelector("#quick-calculator");
const quickResults = document.querySelector("#quick-results");
const quickSuggestionDialog = document.querySelector("#quick-suggestion-dialog");
const quickSuggestionContent = document.querySelector("#quick-suggestion-content");
const quickSuggestionClose = document.querySelector(".quick-suggestion-close");

function showQuickSuggestion(category) {
    const suggestion = quickSuggestions[category.name];
    const heading = document.createElement("h2");
    heading.id = "quick-suggestion-heading";
    heading.textContent = suggestion.heading;

    const intro = document.createElement("p");
    intro.className = "quick-suggestion-intro";
    intro.textContent = `Your highest habit score is in ${category.name} (${category.score.toFixed(1)} / 5). Start with one of these changes:`;

    const list = document.createElement("ul");
    suggestion.tips.forEach((tip) => {
        const item = document.createElement("li");
        item.textContent = tip;
        list.append(item);
    });

    const source = document.createElement("a");
    source.href = "https://carbonmarketnetwork.com/blog/how-to-calculate-carbon-footprint/#How_to_Reduce_Your_Carbon_Footprint";
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = "Read the full carbon footprint reduction guide";

    quickSuggestionContent.replaceChildren(heading, intro, list, source);
    quickSuggestionDialog.showModal();
}

quickSuggestionClose.addEventListener("click", () => quickSuggestionDialog.close());
quickSuggestionDialog.addEventListener("click", (event) => {
    if (event.target === quickSuggestionDialog) {
        quickSuggestionDialog.close();
    }
});

quickForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!quickForm.reportValidity()) {
        return;
    }

    const formData = new FormData(quickForm);
    const categoryScores = quickCategories.map((category) => {
        const score = category.fields.reduce((total, field) => total + Number(formData.get(field)), 0) / category.fields.length;
        return { name: category.name, score };
    });
    const totalScore = categoryScores.reduce((total, category) => total + category.score * 2, 0);
    const topCategory = categoryScores.reduce((highest, category) =>
        category.score > highest.score ? category : highest
    );

    const heading = document.createElement("h4");
    heading.textContent = `Your habit score: ${totalScore.toFixed(0)} / 50`;

    const note = document.createElement("p");
    note.className = "result-note";
    note.textContent = "Higher scores mean you agreed with more high-impact habits.";

    const list = document.createElement("div");
    list.className = "score-list";

    categoryScores.forEach((category) => {
        const row = document.createElement("div");
        row.className = "score-row";

        const name = document.createElement("span");
        name.textContent = category.name;

        const value = document.createElement("strong");
        value.textContent = `${category.score.toFixed(1)} / 5`;

        const progress = document.createElement("progress");
        progress.max = 5;
        progress.value = category.score;
        progress.setAttribute("aria-label", `${category.name} score`);

        row.append(name, value, progress);
        list.append(row);
    });

    const suggestionButton = document.createElement("button");
    suggestionButton.className = "calculator-button quick-suggestion-button";
    suggestionButton.type = "button";
    suggestionButton.textContent = "Where should I start?";
    suggestionButton.addEventListener("click", () => showQuickSuggestion(topCategory));

    quickResults.replaceChildren(heading, note, list, suggestionButton);
    quickResults.hidden = false;
});

const detailedForm = document.querySelector("#detailed-calculator");
const detailedResults = document.querySelector("#detailed-results");
const transportEntries = document.querySelector("#transport-entries");
const addTransportButton = document.querySelector("#add-transport-entry");

function addTransportEntry() {
    const row = document.createElement("div");
    row.className = "transport-entry";

    const modeLabel = document.createElement("label");
    modeLabel.className = "calculator-field";
    modeLabel.append("Vehicle or mode");

    const modeSelect = document.createElement("select");
    modeSelect.className = "transport-mode";
    modeSelect.setAttribute("aria-label", "Vehicle or travel mode");

    [
        ["", "Choose a mode"],
        ["petrol-car", "Petrol car"],
        ["diesel-car", "Diesel car"],
        ["petrol-scooter", "Petrol scooter / motorbike"],
        ["electric-car", "Electric car"],
        ["bus", "Bus"],
        ["rail", "Train / metro"],
        ["active", "Walking / cycling"],
    ].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        modeSelect.append(option);
    });

    modeLabel.append(modeSelect);

    const distanceLabel = document.createElement("label");
    distanceLabel.className = "calculator-field";
    distanceLabel.append("Distance");

    const inputWithUnit = document.createElement("span");
    inputWithUnit.className = "input-with-unit";

    const distanceInput = document.createElement("input");
    distanceInput.className = "transport-distance";
    distanceInput.type = "number";
    distanceInput.min = "0";
    distanceInput.step = "any";
    distanceInput.inputMode = "decimal";
    distanceInput.placeholder = "0";
    distanceInput.setAttribute("aria-label", "Distance in kilometres");

    const unit = document.createElement("span");
    unit.textContent = "km";
    inputWithUnit.append(distanceInput, unit);
    distanceLabel.append(inputWithUnit);
    row.append(modeLabel, distanceLabel);

    const removeButton = document.createElement("button");
    removeButton.className = "calculator-secondary-button remove-transport-entry";
    removeButton.type = "button";
    removeButton.textContent = "Remove this mode";
    removeButton.addEventListener("click", () => row.remove());

    const removeContainer = document.createElement("div");
    removeContainer.className = "transport-remove";
    removeContainer.append(removeButton);
    row.append(removeContainer);

    transportEntries.append(row);
    modeSelect.focus();
}

addTransportButton.addEventListener("click", addTransportEntry);

function readAmount(formData, name) {
    const rawValue = formData.get(name);
    return rawValue === null || rawValue === "" ? 0 : Number(rawValue);
}

function showDetailedError(message) {
    const error = document.createElement("p");
    error.setAttribute("role", "alert");
    error.textContent = message;
    detailedResults.replaceChildren(error);
    detailedResults.hidden = false;
}

detailedForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!detailedForm.reportValidity()) {
        return;
    }

    const formData = new FormData(detailedForm);
    const householdSize = Number(formData.get("householdSize"));
    const energy = (
        readAmount(formData, "electricity") * emissionFactors.electricity
        + readAmount(formData, "naturalGas") * emissionFactors.naturalGas
        + readAmount(formData, "lpg") * emissionFactors.lpg
    ) / householdSize;

    let hasActivityData = energy > 0;
    let transport = 0;

    for (const row of transportEntries.querySelectorAll(".transport-entry")) {
        const mode = row.querySelector(".transport-mode").value;
        const distance = Number(row.querySelector(".transport-distance").value || 0);

        if (distance > 0 && !mode) {
            showDetailedError("Choose a vehicle or mode for each distance you enter.");
            return;
        }

        if (distance > 0 && !(mode in emissionFactors.transport)) {
            showDetailedError("The selected travel mode does not have an emission factor.");
            return;
        }

        if (distance > 0) {
            transport += distance * emissionFactors.transport[mode];
            hasActivityData = true;
        }
    }

    const food = Object.entries(emissionFactors.food).reduce((total, [field, factor]) => {
        const amount = readAmount(formData, field);
        if (amount > 0) {
            hasActivityData = true;
        }
        return total + amount * factor;
    }, 0);

    const clothing = Object.entries(emissionFactors.clothing).reduce((total, [field, factor]) => {
        const amount = readAmount(formData, field);
        if (amount > 0) {
            hasActivityData = true;
        }
        return total + amount * factor;
    }, 0);

    const otherGoods = readAmount(formData, "otherGoods");
    const streaming = readAmount(formData, "streamingHours") * emissionFactors.streamingPerHour;
    const otherServices = readAmount(formData, "otherServices");

    if (otherGoods > 0 || otherServices > 0 || streaming > 0) {
        hasActivityData = true;
    }

    if (!hasActivityData) {
        showDetailedError("Enter at least one activity amount before calculating.");
        return;
    }

    const results = [
        ["Home energy (your share)", energy],
        ["Transportation", transport],
        ["Diet and food", food],
        ["Shopping and clothing", clothing + otherGoods],
        ["Services and digital", streaming + otherServices],
    ];
    const total = results.reduce((sum, [, value]) => sum + value, 0);
    const period = formData.get("period") === "year" ? "year" : "month";
    const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

    const heading = document.createElement("h4");
    heading.textContent = `Estimated footprint for one ${period}`;

    const totalElement = document.createElement("p");
    totalElement.className = "result-total";
    totalElement.textContent = `${formatter.format(total)} kg CO₂e`;

    const breakdown = document.createElement("dl");
    breakdown.className = "result-breakdown";
    results.forEach(([label, amount]) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        term.textContent = label;
        const value = document.createElement("dd");
        value.textContent = `${formatter.format(amount)} kg`;
        row.append(term, value);
        breakdown.append(row);
    });

    detailedResults.replaceChildren(heading, totalElement, breakdown);
    detailedResults.hidden = false;
});
