// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2507"; // Make sure to change this!
const API = BASE + COHORT;

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

/** Updates state with all parties from the API */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with a single party from the API */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all RSVPs from the API */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all guests from the API */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

// Creates party
async function createParty(party) {
  try {
    const response = await fetch(API + "/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(party),
    });
    const result = await response.json();
    await getParties();
    return result.data;
  } catch (e) {
    console.error(e);
  }
}

// Deletes Party
async function deleteParty(id) {
  try {
    await fetch(API + "/events/" + id, {
      method: "DELETE",
    });
    selectedParty = undefined;
    await getParties();
  } catch (e) {
    console.error(e);
  }
}

// === Components ===

/** Party name that shows more details about the party when clicked */
function PartyListItem(party) {
  const $li = document.createElement("li");

  if (party.id === selectedParty?.id) {
    $li.classList.add("selected");
  }

  $li.innerHTML = `
    <a href="#selected">${party.name}</a>
  `;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <GuestList></GuestList>
    <button>Delete Party</button>
  `;
  $party.querySelector("GuestList").replaceWith(GuestList());

  const deleteButton = $party.querySelector("button");
  deleteButton.addEventListener("click", () => deleteParty(selectedParty.id));

  return $party;
}

/** List of guests attending the selected party */
function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );

  // Simple components can also be created anonymously:
  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });
  $ul.replaceChildren(...$guests);

  return $ul;
}

function partyForm() {
  const form = document.createElement("form");

  // Name
  const nameLabel = document.createElement("label");
  nameLabel.innerText = "Name";
  const nameInput = document.createElement("input");
  nameInput.name = "name";
  nameInput.required = true;
  nameLabel.appendChild(nameInput);
  form.appendChild(nameLabel);

  // Description
  const descriptionLabel = document.createElement("label");
  descriptionLabel.innerText = "Description";
  const descriptionInput = document.createElement("input");
  descriptionInput.name = "description";
  descriptionInput.required = true;
  descriptionLabel.appendChild(descriptionInput);
  form.appendChild(descriptionLabel);

  // Date
  const dateLabel = document.createElement("label");
  dateLabel.textContent = " Date ";
  const dateInput = document.createElement("input");
  dateInput.name = "date";
  dateInput.type = "date";
  dateInput.required = true;
  dateLabel.appendChild(dateInput);
  form.appendChild(dateLabel);

  // Location
  const locationLabel = document.createElement("label");
  locationLabel.textContent = " Location ";
  const locationInput = document.createElement("input");
  locationInput.name = "location";
  locationInput.required = true;
  locationLabel.appendChild(locationInput);
  form.appendChild(locationLabel);

  // Button
  const button = document.createElement("button");
  button.textContent = "Add party";
  form.appendChild(button);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const date = new Date(data.get("date")).toISOString();

    createParty({
      name: data.get("name"),
      description: data.get("description"),
      date,
      location: data.get("location"),
    });
  });

  return form;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
        <h3>Add a new party</h3>
        <partyform></partyform>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
    </main>
  `;

  $app.querySelector("PartyList").replaceWith(PartyList());
  $app.querySelector("SelectedParty").replaceWith(SelectedParty());
  $app.querySelector("partyform").replaceWith(partyForm());
}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
