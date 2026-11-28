const ships = [
  {
    id: "VSL-01",
    name: "MV Ocean Star",
    eta: "09:30",
    priority: "High",
    cargo: "Containers",
    status: "Approaching",
    load: 82
  },
  {
    id: "VSL-02",
    name: "MV Blue Horizon",
    eta: "10:15",
    priority: "Medium",
    cargo: "Machinery",
    status: "Scheduled",
    load: 64
  },
  {
    id: "VSL-03",
    name: "MV Eastern Pearl",
    eta: "11:05",
    priority: "High",
    cargo: "Containers",
    status: "Approaching",
    load: 91
  },
  {
    id: "VSL-04",
    name: "MV Coastal Wind",
    eta: "12:20",
    priority: "Low",
    cargo: "General",
    status: "Scheduled",
    load: 48
  }
];

const baseResources = {

  docks: [
    { id: "B1", available: false },
    { id: "B2", available: true },
    { id: "B3", available: true },
    { id: "B4", available: true }
  ],

  cranes: [
    {
      id: "C1",
      available: true,
      capacity: 95,
      health: 96
    },
    {
      id: "C2",
      available: true,
      capacity: 80,
      health: 91
    },
    {
      id: "C3",
      available: false,
      capacity: 90,
      health: 75
    }
  ],

  trucks: [
    {
      id: "T1",
      available: true,
      capacity: 90,
      fuel: 88
    },
    {
      id: "T2",
      available: true,
      capacity: 75,
      fuel: 72
    },
    {
      id: "T3",
      available: true,
      capacity: 95,
      fuel: 94
    }
  ],

  drivers: [
    { id: "D1", available: true, hours: 5 },
    { id: "D2", available: true, hours: 7 },
    { id: "D3", available: true, hours: 3 }
  ]

};

const containers = [

  {
    id: "CONT-1001",
    ship: "MV Ocean Star",
    stage: "Allocated",
    yard: "Yard A · Slot 14",
    updated: "09:18"
  },

  {
    id: "CONT-1002",
    ship: "MV Ocean Star",
    stage: "Waiting",
    yard: "Gate Queue · Q03",
    updated: "09:12"
  },

  {
    id: "CONT-1003",
    ship: "MV Blue Horizon",
    stage: "Loading",
    yard: "Berth B1 · Crane C1",
    updated: "09:25"
  },

  {
    id: "CONT-1004",
    ship: "MV Eastern Pearl",
    stage: "In Transit",
    yard: "Rail Corridor · Track 2",
    updated: "09:28"
  }

];

let activities = [
  "PortSync demo environment initialized.",
  "Simulated vessel schedule loaded.",
  "Resource availability synchronized."
];

const $ = id => document.getElementById(id);


function renderShips() {

  $("shipRows").innerHTML = ships.map(s => `
    <tr>
      <td>${s.name}</td>
      <td>${s.eta}</td>
      <td class="priority">${s.priority}</td>
      <td>${s.cargo}</td>
      <td>
        <span class="status ${s.status.toLowerCase()}">
          ${s.status}
        </span>
      </td>
    </tr>
  `).join("");

  $("shipSelect").innerHTML = ships.map(s => `
    <option value="${s.id}">
      ${s.name} · ${s.eta}
    </option>
  `).join("");

}


function addActivity(msg) {

  activities.unshift(msg);

  activities = activities.slice(0, 6);

  $("activityList").innerHTML = activities.map(a => `
    <li>${a}</li>
  `).join("");

}


function chooseBest(list, score) {

  return list
    .filter(x => x.available)
    .sort((a, b) => score(b) - score(a))[0] || null;

}


function allocate(ship, whatIf = false) {

  const r = JSON.parse(JSON.stringify(baseResources));

  if (whatIf) {

    r.docks.find(x => x.id === "B2").available = false;

    r.trucks.find(x => x.id === "T1").available = false;

  }

  const dock = chooseBest(
    r.docks,
    d => d.id === "B3" ? 4 : d.id === "B2" ? 3 : 2
  );

  const crane = chooseBest(
    r.cranes,
    c => c.health + c.capacity / 10
  );

  const truck = chooseBest(
    r.trucks,
    t => t.fuel + t.capacity / 10
  );

  const driver = chooseBest(
    r.drivers,
    d => d.hours < 8 ? 10 - d.hours : 0
  );

  if (!dock || !crane || !truck || !driver) {

    return {
      ok: false,
      message: "Not enough available resources for a complete assignment. Review the resource status."
    };

  }

  return {

    ok: true,

    ship: ship.name,

    dock: dock.id,

    crane: crane.id,

    truck: truck.id,

    driver: driver.id,

    eta: `${Math.max(12, Math.round(38 - ship.load / 6))} min`,

    reason:
      `${dock.id} is available; ${crane.id} has ${crane.health}% health and ${crane.capacity} capacity; ${truck.id} has ${truck.fuel}% fuel; ${driver.id} has ${driver.hours} duty hours recorded.`,

    whatIf

  };

}


function renderAllocation(a) {

  if (!a.ok) {

    $("allocationResult").innerHTML = `
      <p class="muted">${a.message}</p>
    `;

    return;

  }

  $("allocationResult").innerHTML = `

    <h3>Recommended assignment · ${a.ship}</h3>

    <div class="assignment-grid">

      <div class="assignment">
        <small>Dock</small>
        <b>${a.dock}</b>
      </div>

      <div class="assignment">
        <small>Crane</small>
        <b>${a.crane}</b>
      </div>

      <div class="assignment">
        <small>Vehicle</small>
        <b>${a.truck}</b>
      </div>

      <div class="assignment">
        <small>Driver</small>
        <b>${a.driver}</b>
      </div>

    </div>

    <p class="reason">
      Estimated dispatch readiness:
      <b>${a.eta}</b>
      <br>
      ${a.reason}
    </p>

    <p class="reason">

      <b>
        ${a.whatIf ? "What-if scenario:" : "Baseline scenario:"}
      </b>

      ${
        a.whatIf
          ? "B2 and T1 are treated as unavailable."
          : "All demo resources use their default availability."
      }

      Operator approval is required before any real-world action.

    </p>

  `;

  localStorage.setItem(
    "portsyncLastAllocation",
    JSON.stringify(a)
  );

  $("berthB2").classList.toggle("closed", a.whatIf);

  $("berthB2").classList.toggle("available", !a.whatIf);

  $("berthB2").querySelector("small").textContent =
    a.whatIf ? "CLOSED" : "AVAILABLE";

}


function trackContainer() {

  const id = $("containerSearch").value.trim().toUpperCase();

  const c = containers.find(x => x.id === id);

  $("trackingResult").innerHTML = c
    ? `
      <b>${c.id}</b>

      <p class="muted">
        Vessel: ${c.ship}
        <br>
        Current stage: <b>${c.stage}</b>
        <br>
        Location: ${c.yard}
        <br>
        Last update: ${c.updated}
      </p>
    `
    : `
      <p class="muted">
        No demo record found for
        <b>${id || "that ID"}</b>.

        Try CONT-1001 to CONT-1004.
      </p>
    `;

  if (c) {

    addActivity(
      `Container ${c.id} lookup completed (${c.stage}).`
    );

  }

}


$("allocateBtn").addEventListener("click", async () => {

  const ship = ships.find(
    s => s.id === $("shipSelect").value
  );

  const whatIf = $("whatIfToggle").checked;

  const button = $("allocateBtn");

  button.disabled = true;

  button.innerHTML = "Checking resources…";

  let a;

  try {

    const response = await fetch(
      "http://127.0.0.1:8000/api/allocate",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          ship_id: ship.id,
          what_if: whatIf
        })
      }
    );

    if (!response.ok) {
      throw new Error("API unavailable");
    }

    const data = await response.json();

    a = {

      ok: data.ok,

      ship: data.ship,

      dock: data.dock,

      crane: data.crane,

      truck: data.truck,

      driver: data.driver,

      eta: `${data.estimated_readiness_minutes} min`,

      reason: data.explanation,

      whatIf: data.what_if

    };

  } catch (error) {

    // Browser-only allocator keeps the demo usable
    // when the optional API is offline.

    a = allocate(ship, whatIf);

  }

  renderAllocation(a);

  if (a.ok) {

    addActivity(
      `${ship.name}: recommended ${a.dock}, ${a.crane}, ${a.truck} and ${a.driver}.`
    );

  }

  button.disabled = false;

  button.innerHTML = 'Recommend resources <span>→</span>';

});


$("trackBtn").addEventListener("click", trackContainer);


$("containerSearch").addEventListener("keydown", e => {

  if (e.key === "Enter") {
    trackContainer();
  }

});


$("resetBtn").addEventListener("click", () => {

  $("whatIfToggle").checked = false;

  $("berthB2").classList.remove("closed");

  $("berthB2").classList.add("available");

  $("berthB2").querySelector("small").textContent =
    "AVAILABLE";

  $("allocationResult").innerHTML = `

    <p class="muted">
      Choose a ship and run the recommendation to see the suggested berth, crane, truck and driver.
    </p>

  `;

  $("trackingResult").innerHTML = `

    <p class="muted">
      Search a demo container to view its current stage and yard location.
    </p>

  `;

  addActivity(
    "Demo state reset to default simulated resources."
  );

});


renderShips();

$("activityList").innerHTML = activities.map(a => `
  <li>${a}</li>
`).join("");
