const response = document.getElementById("name")
const responseText = response.querySelector(".response-text")
const helloButton = document.getElementById("hello-button")

helloButton.addEventListener("click", () => {
    responseText.textContent = "Signal received. The DOM is responding."
    response.classList.remove("is-active")
    void response.offsetWidth
    response.classList.add("is-active")
    helloButton.querySelector("span").textContent = "Run interaction again"
})