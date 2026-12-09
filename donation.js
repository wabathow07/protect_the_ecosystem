const spendingSlider = document.querySelector("#spending-slider");
const spendingOutput = document.querySelector("#spending-output");
const recommendationDialog = document.querySelector("#recommendation-dialog");
const recommendationContent = document.querySelector("#recommendation-content");
const organizationList = document.querySelector("#organization-list");
const closeDialogButton = document.querySelector(".dialog-close");

const numberFormat = new Intl.NumberFormat("zh-TW", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
});

function formatCurrency(amount) {
    return `NT$${numberFormat.format(amount)}`;
}

const organizations = [
    {
        id: "ocean-conservancy",
        name: "Ocean Conservancy",
        topics: ["ocean", "waste"],
        url: "https://oceanconservancy.org/donate/",
        purpose: "Your donation supports science, policy, and cleanups to reduce ocean plastic and protect marine ecosystems."
    },
    {
        id: "ocean-cleanup",
        name: "The Ocean Cleanup",
        topics: ["ocean", "waste"],
        url: "https://theoceancleanup.com/donate/",
        purpose: "Your donation funds technology and operations to remove plastic from oceans and intercept it in rivers."
    },
    {
        id: "plastic-pollution-coalition",
        name: "Plastic Pollution Coalition",
        topics: ["waste", "ocean"],
        url: "https://www.plasticpollutioncoalition.org/donate",
        purpose: "Your donation supports education, advocacy, and systemic solutions that reduce plastic pollution at its source."
    },
    {
        id: "clean-air-task-force",
        name: "Clean Air Task Force",
        topics: ["energy"],
        url: "https://www.catf.us/donate/",
        purpose: "Your donation supports research and advocacy for low-carbon energy and other climate-protecting technologies."
    },
    {
        id: "one-tree-planted",
        name: "One Tree Planted",
        topics: ["forests"],
        url: "https://onetreeplanted.org/products/plant-trees",
        purpose: "Your donation supports reforestation and ecosystem restoration projects around the world."
    },
    {
        id: "rainforest-trust",
        name: "Rainforest Trust",
        topics: ["forests"],
        url: "https://www.rainforesttrust.org/urgent-projects/conservation-action-fund/",
        purpose: "Your donation supports conservation action to protect threatened tropical habitats and species."
    },
    {
        id: "world-wildlife-fund",
        name: "World Wildlife Fund",
        topics: ["forests"],
        url: "https://www.worldwildlife.org/pages/donate-to-wwf",
        purpose: "Your donation supports conservation programs for forests, wildlife, freshwater, and other ecosystems."
    },
    {
        id: "conservation-international",
        name: "Conservation International",
        topics: ["forests"],
        url: "https://www.conservation.org/donate",
        purpose: "Your donation supports work to protect nature, climate, wildlife, and communities around the world."
    }
];

const topicLabels = {
    ocean: "Cleaner oceans",
    energy: "Keep fossil fuels in the ground",
    waste: "Reduce waste and plastic",
    forests: "Plant and protect trees"
};

const recommendationIds = {
    ocean: "ocean-conservancy",
    energy: "clean-air-task-force",
    waste: "plastic-pollution-coalition",
    forests: "one-tree-planted"
};

function updateDonationEstimate() {
    const monthlySpending = Number(spendingSlider.value);
    const spendingLimit = Number(spendingSlider.max);
    const sliderWidth = spendingSlider.getBoundingClientRect().width;
    const thumbWidth = parseFloat(getComputedStyle(document.documentElement).fontSize) * 2;
    const valueRatio = monthlySpending / spendingLimit;
    const monthlyLow = monthlySpending * 0.05;
    const monthlyHigh = monthlySpending * 0.1;
    const thumbCenterPercent = sliderWidth
        ? ((thumbWidth / 2 + valueRatio * Math.max(0, sliderWidth - thumbWidth)) / sliderWidth) * 100
        : 0;

    spendingSlider.style.setProperty("--fill-percent", `${thumbCenterPercent}%`);
    spendingOutput.textContent = formatCurrency(monthlySpending);
    document.querySelector("#monthly-low").textContent = formatCurrency(monthlyLow);
    document.querySelector("#monthly-high").textContent = formatCurrency(monthlyHigh);
    document.querySelector("#yearly-low").textContent = formatCurrency(monthlyLow * 12);
    document.querySelector("#yearly-high").textContent = formatCurrency(monthlyHigh * 12);
    document.querySelector("#community-low").textContent = formatCurrency(monthlyLow * 12 * 1000);
    document.querySelector("#community-high").textContent = formatCurrency(monthlyHigh * 12 * 1000);
}

function makeOrganizationCard(organization, recommended = false) {
    const item = document.createElement("li");
    const card = document.createElement("article");
    card.className = `organization-card${recommended ? " is-recommended" : ""}`;

    if (recommended) {
        const label = document.createElement("span");
        label.className = "recommended-label";
        label.textContent = "Recommended for your topic";
        card.append(label);
    }

    const heading = document.createElement("h3");
    heading.textContent = organization.name;

    const purpose = document.createElement("p");
    purpose.textContent = organization.purpose;

    const link = document.createElement("a");
    link.href = organization.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `Donate to ${organization.name}`;

    card.append(heading, link, purpose);
    item.append(card);
    return item;
}

function renderOrganizations(recommendedOrganization) {
    const alternatives = organizations.filter((organization) =>
        organization.id !== recommendedOrganization?.id
    );

    organizationList.replaceChildren(...alternatives.map((organization) => makeOrganizationCard(organization)));
}

function showRecommendation(topic) {
    const recommendedOrganization = organizations.find((organization) =>
        organization.id === recommendationIds[topic]
    );

    if (!recommendedOrganization) {
        return;
    }

    recommendationContent.replaceChildren();

    const recommendation = document.createElement("article");
    recommendation.className = "recommendation-content";

    const label = document.createElement("span");
    label.className = "recommended-label";
    label.textContent = topicLabels[topic];

    const heading = document.createElement("h3");
    heading.textContent = recommendedOrganization.name;

    const purpose = document.createElement("p");
    purpose.textContent = recommendedOrganization.purpose;

    const link = document.createElement("a");
    link.href = recommendedOrganization.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `Donate to ${recommendedOrganization.name}`;

    recommendation.append(label, heading, link, purpose);
    recommendationContent.append(recommendation);
    renderOrganizations(recommendedOrganization);

    if (!recommendationDialog.open) {
        recommendationDialog.showModal();
    }
}

spendingSlider.addEventListener("input", updateDonationEstimate);
window.addEventListener("resize", updateDonationEstimate);

document.querySelectorAll(".cause-option").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".cause-option").forEach((option) => {
            option.setAttribute("aria-pressed", String(option === button));
        });
        showRecommendation(button.dataset.topic);
    });
});

closeDialogButton.addEventListener("click", () => recommendationDialog.close());
recommendationDialog.addEventListener("click", (event) => {
    if (event.target === recommendationDialog) {
        recommendationDialog.close();
    }
});

updateDonationEstimate();
renderOrganizations();
