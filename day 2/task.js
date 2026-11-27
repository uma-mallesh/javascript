// var a = 10;
// var b = 32.54;
// var c = true;
// var d = "hello";
// var e;
// var f = null;

// console.log(typeof a);
// console.log(typeof b);
// console.log(typeof c);
// console.log(typeof d);
// console.log(typeof e);
// console.log(typeof f);

// var num1 = 30
// var num2 = "30"

// // Strick operators: === / !==

// if (num1 === num2) {
//     console.log("true");
// } else {
//     console.log("false");
// }

// if () {

// } else if () {

// } else {

// }

// while () {

// }




// for (var i = 0; i < 5; i++) {
//     console.log(i);
// }


// functions


// ES6 - ECMA Script 2015
// let and const 



function myFun(num1, num2) {
    console.log(num1 - num2);
}

const fun1 = function (num1, num2) {
    console.log(num1 + num2);
}

const fun2 = (num1, num2) => {
    console.log(num1 + num2);
}

const fun3 = (num1, num2) => num1 + num2

myFun(2, 3)



// let arr = new Array()
let arr = [10, "hello", true, 234.25]

// console.log(arr[0]);
// console.log(arr[1]);

// for (const i of arr) {
//     console.log(i);
// }

console.log(arr);

arr.pop()
arr.push()

arr.shift()
arr.unshift()

arr.splice()

console.log(arr);



let obj = {
    id: 101,
    name: "riya",
    techStack: ["cloud", "devops", "mlops"]
}

console.log(obj.name);
console.log(obj.techStack[0]);

document.getElementById("output").textContent =
    `Array: ${arr.join(", ")}. Name: ${obj.name}`;