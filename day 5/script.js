const computerHands = ['rock', 'paper', 'scissors']
let display = document.getElementById("display")

const shoot = (hand) => {
    let randNo = Math.floor(Math.random() * 3)
    let computerHand = computerHands[randNo]

    if (hand === computerHand) {
        display.innerHTML = "Draw"
    } else if (
        hand === "rock" && computerHand === "scissors" || 
        hand === "paper" && computerHand === "rock" || 
        hand === "scissors" && computerHand === "paper" 
    ) {
        display.innerHTML = "You Won"
    } else {
        display.innerHTML = "Computer Won"
    }

}