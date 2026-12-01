let tasks = []
let display = document.getElementById("display")

const addTask = () => {
    let userInput = document.getElementById("user-input")

    tasks.push(userInput.value)

    display.innerHTML = ""
    tasks.map(value => {
        display.innerHTML += `<li>${value}</li>`
    })
    
}