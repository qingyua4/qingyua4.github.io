"use strict";

const { stories, gestures, symbol, readSaved, readPersonal, updatePersonal, personalKey } = yourTurnCourt;

const examples = [
  [0, 0, 17, 33, "Hi! Have you played here before?"],
  [0, 1, 74, 19, "We've got next. Want to join our team?"],
  [1, 2, 83, 42, "I'll take the corner. The lane is yours."],
  [2, 1, 34, 12, "Want a turn on the court this round?"],
  [3, 0, 33, 74, "Hey, glad you joined us."],
  [4, 1, 72, 77, "Stay for the next round. We'll call the timing together."],
  [5, 2, 16, 89, "Take your time choosing. We can swap roles."]
].map(([story, gesture, x, y, note]) => ({ story, gesture, x, y, note }));

const personalPositions = [[59, 58], [39, 36], [84, 89], [19, 62], [62, 32], [47, 85]];
const invitationKey = "your-turn.invitations.v1";
const invitationPositions = [
  [8, 9], [92, 65], [56, 9], [92, 9], [38, 55], [92, 27],
  [8, 49], [76, 59], [62, 91], [8, 75], [32, 91], [48, 23],
  [24, 47], [48, 69], [52, 43], [20, 17], [68, 45], [8, 23]
];

let personal = readPersonal();
let invited = readSaved(invitationKey);
let invitation = null;
const select = document.querySelector("#story-select");
const options = document.querySelector("#gestures");
const note = document.querySelector("#note");
const submit = document.querySelector("#place");
const inspection = document.querySelector("#inspection");
const markers = document.querySelector("#marks");
const sharing = document.querySelector("#sharing");
const invitationPanel = document.querySelector("#invitation");
const acceptInvitation = document.querySelector("#accept-invitation");
const respondInvitation = document.querySelector("#respond-invitation");
let selected = null;

function saveInvitations() {
  try { localStorage.setItem(invitationKey, JSON.stringify(invited)); }
  catch {
    document.querySelector(".privacy").textContent =
      "The court starts with example marks. Your browser keeps your additions for this visit.";
  }
}

function savePersonal(story, mark) {
  const result = updatePersonal(story, mark, personal);
  personal = result.marks;
  if (!result.saved) {
    document.querySelector(".privacy").textContent = "Your browser keeps these additions for this visit.";
  }
}

function showStory() {
  const index = Number(select.value);
  const story = stories[index];
  document.querySelector("#context").textContent = story.group + "  /  Fictional scene";
  document.querySelector("#story-title").textContent = story.title;
  document.querySelector("#story-body").textContent = story.scene;
  const saved = personal.find(mark => mark.story === index);
  const choice = saved ? saved.gesture : 0;
  options.querySelectorAll("input")[choice].checked = true;
  note.value = saved ? saved.note : "";
  submit.firstChild.textContent = saved ? "Update my mark " : "Place my mark ";
}

function writeInspection(message) {
  inspection.replaceChildren();
  const description = document.createElement("p");
  description.textContent = message;
  inspection.append(description);
}

function sameGesture(left, right) {
  return left.story === right.story && left.gesture === right.gesture;
}

function invitationLink(mark) {
  const url = location.protocol === "file:"
    ? new URL("https://qingyua4.github.io/your-turn/prototype/")
    : new URL(location.pathname, location.origin);
  url.hash = "invite/" + storyFragment(stories[mark.story]).slice(1) + "/" + gestures[mark.gesture].type;
  return url.href;
}

function offerSharing(mark) {
  sharing.replaceChildren();
  sharing.hidden = !mark;
  if (!mark) return;

  const explanation = document.createElement("p");
  explanation.textContent = "Pass this story and gesture to someone else. Your written words stay in this browser.";
  const share = document.createElement("button");
  share.type = "button";
  share.className = "share-action";
  share.textContent = "Share this gesture";
  const status = document.createElement("p");
  status.className = "copy-status";
  status.setAttribute("role", "status");
  sharing.append(explanation, share, status);
  share.addEventListener("click", async () => {
    const url = invitationLink(mark);
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Invitation link copied. Paste it wherever you want to share it.";
    } catch {
      status.textContent = "Copy the selected invitation link to share it.";
      let field = sharing.querySelector(".share-fallback input");
      if (!field) {
        const label = document.createElement("label");
        label.className = "share-fallback";
        label.append("Invitation link");
        field = document.createElement("input");
        field.type = "url";
        field.readOnly = true;
        field.value = url;
        label.append(field);
        if (!sharing.contains(share)) return;
        sharing.append(label);
      }
      field.focus();
      field.select();
    }
  });
}

function showInvitation() {
  invitationPanel.hidden = !invitation;
  if (!invitation) return;
  const gesture = gestures[invitation.gesture];
  const icon = document.querySelector("#invitation-icon");
  icon.dataset.type = gesture.type;
  icon.innerHTML = symbol(invitation.gesture, 31);
  document.querySelector("#invitation-title").textContent = gesture.label;
  const accepted = invited.some(mark => sameGesture(mark, invitation));
  const story = "“" + stories[invitation.story].title + "”";
  document.querySelector("#invitation-description").textContent = accepted
    ? "This gesture for " + story + " is on your court. Select its dashed ring to revisit it."
    : "Someone chose this gesture for " + story + ". Add it to your court to keep it beside your own response.";
  acceptInvitation.hidden = accepted;
  respondInvitation.hidden = !accepted;
}

function showMark(mark, button, placed) {
  if (selected) selected.setAttribute("aria-pressed", "false");
  selected = button;
  selected.setAttribute("aria-pressed", "true");
  const who = mark.origin === "personal" ? (placed ? "Mark placed" : "Your mark")
    : mark.origin === "invited" ? "Invited mark" : "Example";
  const text = mark.note ? "“" + mark.note + "”" : gestures[mark.gesture].label;
  const detail = document.createElement("div");
  detail.className = "mark-detail";
  const context = document.createElement("p");
  context.className = "mark-context";
  context.textContent = who + " · " + stories[mark.story].title;
  const wording = document.createElement("p");
  wording.className = "mark-wording";
  wording.textContent = text;
  detail.append(context, wording);
  inspection.replaceChildren(detail);
  offerSharing(mark.origin === "personal" ? mark : null);
  if (mark.origin === "example") return;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = mark.origin === "personal" ? "Remove my mark" : "Remove invited mark";
  remove.addEventListener("click", () => {
    if (mark.origin === "personal") {
      savePersonal(mark.story, null);
      showStory();
    } else {
      invited = invited.filter(item => !sameGesture(item, mark));
      saveInvitations();
    }
    drawCourt();
    showInvitation();
    writeInspection(mark.origin === "personal" ? "Your mark has been removed." : "The invited mark has been removed.");
    if (mark.origin === "invited" && invitation && sameGesture(invitation, mark)) {
      acceptInvitation.focus();
    } else {
      submit.focus();
    }
  });
  inspection.append(remove);
}

function drawCourt(highlight = null, placed = true) {
  markers.replaceChildren();
  selected = null;
  offerSharing(null);
  const allMarks = [
    ...examples.map(mark => ({ ...mark, origin: "example" })),
    ...invited.map(mark => {
      const [x, y] = invitationPositions[mark.story * gestures.length + mark.gesture];
      return { story: mark.story, gesture: mark.gesture, x, y, origin: "invited" };
    }),
    ...personal.map(mark => ({
      ...mark, x: personalPositions[mark.story][0], y: personalPositions[mark.story][1], origin: "personal"
    }))
  ];
  document.querySelector("#mark-count").textContent = allMarks.length + " marks";
  for (const mark of allMarks) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mark";
    button.dataset.type = gestures[mark.gesture].type;
    button.dataset.origin = mark.origin;
    button.setAttribute("aria-pressed", "false");
    const label = { personal: "Your mark", invited: "Invited mark", example: "Example mark" }[mark.origin];
    button.setAttribute("aria-label", [label, stories[mark.story].title, gestures[mark.gesture].label].join(", "));
    button.style.left = mark.x + "%";
    button.style.top = mark.y + "%";
    button.innerHTML = symbol(mark.gesture, 36);
    button.addEventListener("click", () => showMark(mark, button, false));
    markers.append(button);
    if (highlight && mark.origin === highlight.origin && sameGesture(mark, highlight)) {
      showMark(mark, button, placed);
      button.focus({ preventScroll: true });
      if (matchMedia("(max-width: 660px)").matches) button.scrollIntoView({ block: "center" });
    }
  }
  if (!highlight) writeInspection("Choose any mark to read the welcome behind it.");
}

acceptInvitation.addEventListener("click", () => {
  if (!invitation) return;
  if (!invited.some(mark => sameGesture(mark, invitation))) {
    invited.push({ ...invitation });
    saveInvitations();
  }
  showInvitation();
  drawCourt({ ...invitation, origin: "invited" });
});
respondInvitation.addEventListener("click", () => options.querySelector(":checked").focus());

document.querySelector(".prototype-skip").addEventListener("click", event => {
  event.preventDefault();
  document.querySelector("#artwork-title").focus();
});

for (const group of ["Basketball", "Team games"]) {
  const groupElement = document.createElement("optgroup");
  groupElement.label = group;
  stories.forEach((story, index) => {
    if (story.group === group) groupElement.append(new Option(story.title, index));
  });
  select.append(groupElement);
}

gestures.forEach((gesture, index) => {
  const label = document.createElement("label");
  label.className = "option";
  const radio = document.createElement("input");
  radio.type = "radio";
  radio.name = "gesture";
  radio.value = index;
  const content = document.createElement("span");
  content.innerHTML = symbol(index, 18);
  content.append(document.createTextNode(gesture.label));
  label.append(radio, content);
  options.append(label);
});

function storyFragment(story) {
  return "#" + story.title.toLowerCase().replaceAll(" ", "-");
}

function restoreStoryLink() {
  const parts = location.hash.slice(1).split("/");
  const isInvite = parts[0] === "invite";
  const ownMark = parts[0] === "my-mark" && parts.length === 2;
  const slug = isInvite || ownMark ? parts[1] : parts[0];
  const index = stories.findIndex(story => storyFragment(story) === "#" + slug);
  const gesture = gestures.findIndex(item => item.type === parts[2]);
  invitation = isInvite && parts.length === 3 && index >= 0 && gesture >= 0
    ? { story: index, gesture } : null;
  document.querySelector("#invalid-invitation").hidden = !isInvite || Boolean(invitation);
  select.value = String(Math.max(0, index));
  showStory();
  showInvitation();
  const mark = ownMark && personal.find(item => item.story === index);
  drawCourt(mark ? { ...mark, origin: "personal" } : null, false);
}

select.addEventListener("change", () => {
  location.hash = storyFragment(stories[Number(select.value)]);
});
window.addEventListener("hashchange", restoreStoryLink);
function syncPersonal() {
  const latest = readPersonal(personal);
  if (JSON.stringify(latest) === JSON.stringify(personal)) return;
  const story = Number(select.value);
  const oldMark = personal.find(item => item.story === story);
  const newMark = latest.find(item => item.story === story);
  personal = latest;
  if (JSON.stringify(oldMark) !== JSON.stringify(newMark) && !document.querySelector("#response").contains(document.activeElement)) {
    showStory();
  }
  drawCourt();
}
window.addEventListener("pageshow", syncPersonal);
window.addEventListener("storage", event => {
  if (event.key === personalKey || event.key === null) syncPersonal();
});
document.querySelector("#response").addEventListener("submit", event => {
  event.preventDefault();
  const story = Number(select.value);
  const mark = { story, gesture: Number(options.querySelector(":checked").value), note: note.value.trim() };
  savePersonal(story, mark);
  showStory();
  drawCourt({ ...mark, origin: "personal" });
});

restoreStoryLink();
