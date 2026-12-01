const form = document.getElementById("login-form")
const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password")
const emailField = document.getElementById("email-field")
const passwordField = document.getElementById("password-field")
const emailError = document.getElementById("email-error")
const passwordError = document.getElementById("password-error")
const passwordToggle = document.getElementById("password-toggle")
const submitButton = document.getElementById("submit-button")
const toast = document.getElementById("toast")
let toastTimer

const showToast = (type, title, message) => {
    window.clearTimeout(toastTimer)
    toast.querySelector(".toast-title").textContent = title
    toast.querySelector(".toast-message").textContent = message
    toast.classList.remove("is-success", "is-error", "is-info")
    toast.classList.add(`is-${type}`, "is-visible")
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 4800)
}

const updateField = (field, input, errorElement, message) => {
    const hasValue = input.value.trim().length > 0
    field.classList.toggle("is-invalid", Boolean(message))
    field.classList.toggle("is-valid", !message && hasValue)
    input.setAttribute("aria-invalid", String(Boolean(message)))
    errorElement.textContent = message
    return !message
}

const validateEmail = () => {
    const value = emailInput.value.trim()
    let message = ""

    if (!value) {
        message = "Enter your email address."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        message = "Enter a valid email address."
    }

    return updateField(emailField, emailInput, emailError, message)
}

const validatePassword = () => {
    const value = passwordInput.value
    let message = ""

    if (!value) {
        message = "Enter your password."
    } else if (value.length < 8) {
        message = "Use at least 8 characters."
    }

    return updateField(passwordField, passwordInput, passwordError, message)
}

const shakeField = (field) => {
    field.classList.remove("is-shaking")
    void field.offsetWidth
    field.classList.add("is-shaking")
    window.setTimeout(() => field.classList.remove("is-shaking"), 400)
}

emailInput.addEventListener("input", validateEmail)
emailInput.addEventListener("blur", validateEmail)
passwordInput.addEventListener("input", validatePassword)
passwordInput.addEventListener("blur", validatePassword)

passwordToggle.addEventListener("click", () => {
    const showPassword = passwordInput.type === "password"
    passwordInput.type = showPassword ? "text" : "password"
    passwordToggle.setAttribute("aria-pressed", String(showPassword))
    passwordToggle.setAttribute("aria-label", showPassword ? "Hide password" : "Show password")
    passwordInput.focus()
})

form.addEventListener("submit", async (event) => {
    event.preventDefault()

    const emailIsValid = validateEmail()
    const passwordIsValid = validatePassword()

    if (!emailIsValid || !passwordIsValid) {
        if (!emailIsValid) {
            shakeField(emailField)
            emailInput.focus()
        }
        if (!passwordIsValid) {
            shakeField(passwordField)
        }
        showToast("error", "Check your details", "Use a valid email and a password with at least 8 characters.")
        return
    }

    submitButton.disabled = true
    submitButton.classList.add("is-loading")
    submitButton.setAttribute("aria-busy", "true")
    submitButton.querySelector(".button-label").textContent = "Signing in..."

    try {
        await new Promise((resolve) => window.setTimeout(resolve, 1200))
        showToast("success", "You're all set", "Demo sign-in complete. Authentication is not connected yet.")
    } finally {
        submitButton.disabled = false
        submitButton.classList.remove("is-loading")
        submitButton.removeAttribute("aria-busy")
        submitButton.querySelector(".button-label").textContent = "Sign in"
    }
})

document.querySelectorAll(".social-button").forEach((button) => {
    button.addEventListener("click", () => {
        showToast("info", `${button.dataset.provider} sign-in`, "Connect an identity provider to enable this option.")
    })
})

document.querySelectorAll("[data-action]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault()
        const message = link.dataset.action === "forgot-password"
            ? ["Password recovery", "Password recovery is not connected in this demo."]
            : ["Create your Aether account", "Account creation is not connected in this demo."]
        showToast("info", message[0], message[1])
    })
})

document.querySelector(".toast-close").addEventListener("click", () => {
    window.clearTimeout(toastTimer)
    toast.classList.remove("is-visible")
})

submitButton.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return

    const bounds = submitButton.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    const offsetX = (x - 0.5) * 3
    const offsetY = (y - 0.5) * 3

    submitButton.style.setProperty("--glow-x", `${x * 100}%`)
    submitButton.style.setProperty("--glow-y", `${y * 100}%`)
    submitButton.style.setProperty("--magnet-x", `${offsetX}px`)
    submitButton.style.setProperty("--magnet-y", `${offsetY}px`)
})

submitButton.addEventListener("pointerleave", () => {
    submitButton.style.setProperty("--glow-x", "50%")
    submitButton.style.setProperty("--glow-y", "50%")
    submitButton.style.setProperty("--magnet-x", "0px")
    submitButton.style.setProperty("--magnet-y", "0px")
})
