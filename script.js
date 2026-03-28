const statusMessage = document.querySelector("#status-message");
const buttonArena = document.querySelector(".button-arena");
const yesButton = document.querySelector(".yes-button");
const noButton = document.querySelector(".no-button");

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

const initialMessage = "Anh đoán đáp án là có, nhưng vẫn muốn nghe em nói ra cơ.";
const messages = {
    intro: [
        "Em chắc là hôm nay không yêu anh nhiều hơn hôm qua chứ?",
        "Nghĩ lại thêm chút nữa đi, anh thấy nút bên trái hợp hơn đó."
    ],
    persuade: [
        "Anh có linh cảm là tim em đang nghiêng về câu trả lời Có rồi.",
        "Nút Có chứ đang sáng lên rõ ràng hơn rồi nè."
    ],
    runaway: [
        "Ơ kìa, nút Không cũng thấy câu trả lời này hơi khó tin rồi đó.",
        "Bắt được mình thì hãy nói là hôm nay em không yêu anh nhiều hơn nha.",
        "Thôi mà, nút Có chứ đang chờ em kìa.",
        "Anh đoán là em sắp thú nhận thật lòng rồi đúng không?"
    ]
};

const runawayPositions = [
    { x: "18%", y: "24%" },
    { x: "80%", y: "24%" },
    { x: "28%", y: "46%" },
    { x: "72%", y: "46%" },
    { x: "22%", y: "62%" },
    { x: "78%", y: "62%" }
];

let rejectionCount = 0;
let runawayIndex = 0;
let ignoreNextNoClick = false;
let redirectTimer = null;

function prefersReducedMotion() {
    return motionQuery.matches;
}

function hasPreciseHover() {
    return hoverQuery.matches;
}

function getPhase() {
    if (rejectionCount >= 3) {
        return "runaway";
    }

    if (rejectionCount >= 2) {
        return "persuade";
    }

    return "intro";
}

function getStatusMessage() {
    if (rejectionCount === 0) {
        return initialMessage;
    }

    if (rejectionCount <= 2) {
        return messages.intro[rejectionCount - 1];
    }

    if (rejectionCount <= 4) {
        return messages.persuade[rejectionCount - 3];
    }

    return messages.runaway[(rejectionCount - 5) % messages.runaway.length];
}

function getYesScale() {
    if (rejectionCount >= 6) {
        return 1.36;
    }

    if (rejectionCount === 5) {
        return 1.32;
    }

    if (rejectionCount === 4) {
        return 1.18;
    }

    if (rejectionCount === 3) {
        return 1.08;
    }

    return 1;
}

function resetNoButtonPosition() {
    noButton.style.removeProperty("left");
    noButton.style.removeProperty("top");
}

function moveNoButton() {
    const nextPosition = runawayPositions[runawayIndex % runawayPositions.length];
    noButton.style.left = nextPosition.x;
    noButton.style.top = nextPosition.y;
    runawayIndex += 1;
}

function renderState() {
    const phase = getPhase();
    buttonArena.dataset.phase = phase;
    statusMessage.textContent = getStatusMessage();
    yesButton.style.setProperty("--yes-scale", String(getYesScale()));
    yesButton.classList.toggle("is-pulsing", phase !== "intro" && phase !== "runaway" && !prefersReducedMotion());
    buttonArena.classList.toggle("is-runaway-active", phase === "runaway");

    if (phase === "runaway") {
        moveNoButton();
        return;
    }

    resetNoButtonPosition();
}

function incrementRejection() {
    rejectionCount += 1;
    renderState();
}

function handleNoClick() {
    if (ignoreNextNoClick) {
        ignoreNextNoClick = false;
        return;
    }

    incrementRejection();
}

function handleNoMouseEnter() {
    if (!hasPreciseHover() || getPhase() !== "runaway") {
        return;
    }

    incrementRejection();
}

function handleNoPointerDown(event) {
    if (hasPreciseHover() || getPhase() !== "runaway") {
        return;
    }

    if (event.pointerType === "mouse") {
        return;
    }

    event.preventDefault();
    ignoreNextNoClick = true;
    incrementRejection();
}

function handleYesClick() {
    if (yesButton.disabled) {
        return;
    }

    yesButton.disabled = true;
    noButton.disabled = true;
    yesButton.classList.remove("is-pulsing");
    statusMessage.textContent = "Anh biết mà, hôm nay em yêu anh nhiều hơn hôm qua rồi!";
    document.body.classList.add("is-celebrating");

    redirectTimer = window.setTimeout(() => {
        window.location.href = "yes_page.html";
    }, prefersReducedMotion() ? 250 : 600);
}

yesButton.addEventListener("click", handleYesClick);
noButton.addEventListener("click", handleNoClick);
noButton.addEventListener("mouseenter", handleNoMouseEnter);
noButton.addEventListener("pointerdown", handleNoPointerDown);

if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", renderState);
} else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(renderState);
}

if (typeof hoverQuery.addEventListener === "function") {
    hoverQuery.addEventListener("change", renderState);
} else if (typeof hoverQuery.addListener === "function") {
    hoverQuery.addListener(renderState);
}

window.addEventListener("beforeunload", () => {
    if (redirectTimer !== null) {
        window.clearTimeout(redirectTimer);
    }
});

renderState();
