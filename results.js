// results.js - the 2 charts on page 2 (uses Chart.js)

// default chart text is dark gray, which you can't see on a navy background,
// so I changed it to light gray
Chart.defaults.color = "#a3acc4";
Chart.defaults.borderColor = "#22305a";  // grid lines
Chart.defaults.font.size = 15;


// =============== CHART 1: MY REAL DATA ===============
// each point is {x: number of gates, y: % correct}
// I used x/y points instead of labels bc otherwise 2, 10, 20, 50, 100
// would be spaced evenly, which makes the graph look wrong

new Chart(document.getElementById("results-chart"), {
  type: "line",
  data: {
    datasets: [
      {
        label: "Perfect",
        data: [{ x: 2, y: 100 }, { x: 10, y: 100 }, { x: 20, y: 100 }, { x: 50, y: 100 }, { x: 100, y: 100 }],
        borderColor: "#4fd1e0",
        backgroundColor: "#4fd1e0",
        clip: false  // the dots are right on the top edge, this stops them from getting cut in half
      },
      {
        label: "0.5% error",
        data: [{ x: 2, y: 99.6 }, { x: 10, y: 97.9 }, { x: 20, y: 95.2 }, { x: 50, y: 88.2 }, { x: 100, y: 80.8 }],
        borderColor: "#5fd68a",
        backgroundColor: "#5fd68a"
      },
      {
        label: "1% error",
        data: [{ x: 2, y: 98.9 }, { x: 10, y: 95.3 }, { x: 20, y: 89.9 }, { x: 50, y: 79.2 }, { x: 100, y: 67.2 }],
        borderColor: "#e3b04b",
        backgroundColor: "#e3b04b"
      },
      {
        label: "2% error",
        data: [{ x: 2, y: 98.1 }, { x: 10, y: 92.0 }, { x: 20, y: 83.5 }, { x: 50, y: 65.5 }, { x: 100, y: 54.1 }],
        borderColor: "#ef6b6b",
        backgroundColor: "#ef6b6b"
      },
      {
        label: "Random guessing",
        data: [{ x: 0, y: 50 }, { x: 100, y: 50 }],
        borderColor: "#777f94",
        borderDash: [6, 6],  // dashed line: 6px line, 6px gap
        pointRadius: 0       // no dots on this one
      }
    ]
  },
  options: {
    maintainAspectRatio: false,  // lets the chart fill the box's height from the css
    elements: {
      point: { radius: 5 },
      line: { borderWidth: 3 }
    },
    scales: {
      x: { type: "linear", min: 0, max: 100, title: { display: true, text: "Number of gates" } },
      y: { min: 40, max: 100, title: { display: true, text: "% correct" } }
    }
  }
});


// =============== CHART 2: TRY IT YOURSELF ===============

const errorSlider = document.getElementById("error");
const gatesSlider = document.getElementById("gates");

// the formula: accuracy % = 50 + 50 * (1 - error)^gates
// Math.pow(a, b) means a to the power of b
function getAccuracy(error, gates) {
  return 50 + 50 * Math.pow(1 - error, gates);
}

// the data starts empty, update() fills it in down below
const tryChart = new Chart(document.getElementById("try-chart"), {
  type: "line",
  data: {
    datasets: [
      {
        label: "Predicted accuracy",
        data: [],
        borderColor: "#e3b04b",
        borderWidth: 3,
        pointRadius: 0
      },
      {
        label: "Your circuit",
        data: [],
        backgroundColor: "#4fd1e0",
        pointRadius: 8,
        showLine: false  // just one dot, not a line
      },
      {
        label: "Random guessing",
        data: [{ x: 0, y: 50 }, { x: 200, y: 50 }],
        borderColor: "#777f94",
        borderDash: [6, 6],
        pointRadius: 0
      }
    ]
  },
  options: {
    maintainAspectRatio: false,
    animation: false,  // turned this off bc it looked laggy while dragging the sliders
    scales: {
      x: { type: "linear", min: 0, max: 200, title: { display: true, text: "Number of gates" } },
      y: { min: 40, max: 100, title: { display: true, text: "Predicted % correct" } }
    }
  }
});

// runs every time either slider moves
function update() {
  const errorPercent = Number(errorSlider.value);  // like 1.5 (meaning 1.5%)
  const error = errorPercent / 100;                // the formula needs a decimal, so 1.5% -> 0.015
  const gates = Number(gatesSlider.value);
  const accuracy = getAccuracy(error, gates);

  // update the text (toFixed(1) rounds to 1 decimal place)
  document.getElementById("error-label").textContent = errorPercent.toFixed(1) + "%";
  document.getElementById("gates-label").textContent = gates;
  document.getElementById("accuracy").textContent = accuracy.toFixed(1) + "%";

  // make the whole curve by doing the formula for every gate count from 0 to 200
  const curve = [];
  for (let g = 0; g <= 200; g++) {
    curve.push({ x: g, y: getAccuracy(error, g) });
  }

  // datasets[0] is the curve and datasets[1] is the dot (same order as above)
  tryChart.data.datasets[0].data = curve;
  tryChart.data.datasets[1].data = [{ x: gates, y: accuracy }];
  tryChart.update();  // redraw it
}

errorSlider.oninput = update;
gatesSlider.oninput = update;
update();  // run it once at the start so the chart isn't empty
