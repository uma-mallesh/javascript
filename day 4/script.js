let colorCodes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'a', 'b', 'c', 'd', 'e', 'f']
let display = document.getElementById('display')
let colorUnit = document.getElementById("color-unit")

const changeColor = () => {
    
    let colorCode = '#'

    for (let i = 0; i < 6; i++) {
        let randNo = Math.floor(Math.random() * 16)
        colorCode += colorCodes[randNo]
    }

    display.style.backgroundColor = colorCode
    colorUnit.textContent = `NEW SHADE: ${colorCode.toUpperCase()}`
    display.setAttribute("aria-label", `Color preview ${colorCode.toUpperCase()}`)

    display.classList.remove("is-changing")
    colorUnit.classList.remove("is-changing")
    void display.offsetWidth
    display.classList.add("is-changing")
    colorUnit.classList.add("is-changing")
    
}
