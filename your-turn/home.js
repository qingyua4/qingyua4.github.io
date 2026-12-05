"use strict";

(() => {
  const { stories, gestures, personalKey, readPersonal, readSaved } = yourTurnCourt;
  const invitationKey = "your-turn.invitations.v1";
  const dialog = document.querySelector("#project-dialog");
  const content = document.querySelector("#dialog-content");
  const menu = document.querySelector("#menu-toggle");
  const mobileNav = document.querySelector("#mobile-nav");
  const panelNames = new Set([...document.querySelectorAll("template[id^='panel-']")].map(t => t.id.slice(6)));
  const aliases = { "voice-card": "voice", "voice-title": "voice", "court-title": "marks", "film-44": "walkthrough" };
  const caseAnchors = new Set(["process", "pitch", "sketch-title", "field-title", "where-title", "record-title"]);
  const slug = index => stories[index].title.toLowerCase().replaceAll(" ", "-");
  const prototype = "prototype/index.html";
  let currentPanel = "";
  let lastTrigger = null;
  let notebookIndex = 0;

  const notebook = [
    {
      title: "Waiting at the sideline",
      text: "At PW Basketball Gym in Shenzhen, players signed up through WeChat. My photographs show where they waited. I still wanted to know how they found their way into the game.",
      image: "media/sideline.jpg", alt: "Shoes and a basketball along the sideline at PW Basketball Gym.",
      href: "field-notes.html#process", link: "Read the field notes"
    },
    {
      title: "Before the court",
      text: "In my October drawing, a visitor read a story, chose a color and a shape, then saw their mark among the others.",
      image: "media/visitor-flow-mobile.webp", alt: "The October drawing shows the visitor reading a story, leaving a response and previewing a mark.",
      href: "study/index.html", link: "Try the early version"
    },
    {
      title: "What a star means",
      text: "The finished response starts with a verb. A star means “Invite in.” You can leave the star by itself, or add the words you would actually say.",
      image: "media/evolution/decision-wide.webp", alt: "The October response box, the final gesture buttons and a selected invitation star.",
      href: "field-notes.html#sketch-title", link: "Compare the versions"
    },
    {
      title: "A card for the bench",
      text: "下一场，一起上。 Let’s play the next one together. I put that line on a bilingual card with a QR code so a player waiting at the gym could open the project on their phone.",
      image: "media/courtside-card.webp", alt: "A printable bilingual invitation with a sideline photograph and a QR code leading to Your Turn.",
      href: "media/courtside-card.pdf", link: "Open the printable card"
    }
  ];

  const sources = [
    ["The bench","Project film","24 seconds short film captions video photographs documentary","#film"],
    ["From the pitch to the court","Process film","44 seconds earlier screen recording prototype walkthrough captions transcript","#walkthrough"],
    ["Qingyuan’s October recording","Audio","12 seconds original voice motivation belonging loneliness","#voice"],
    ["Play Your Turn","Interactive prototype","play full court six stories add note welcome gesture",prototype],
    ["At PW Basketball Gym","Field notes","Shenzhen field research WeChat signed up sideline observation IDEO","field-notes.html#process"],
    ["The October plan","Original PDF","sketch timeline technology materials process project plan","study/october-project-plan.pdf"],
    ["Step through the first sketch","Early version","iteration reconstruction design process color shape","study/index.html"],
    ["What a star means","Design comparison","SVG invitation diagram before after decision early draft","field-notes.html#sketch-title"],
    ["Courtside QR card","Printable PDF","bilingual Chinese English 下一场 invitation card gym bench phone","media/courtside-card.pdf"],
    ["The original October pitch","Audio archive","90 seconds recording transcript October","field-notes.html#pitch"],
    ["Build notes","Case study","materials technologies HTML CSS JavaScript SVG local storage acknowledgments","field-notes.html#record-title"],
    ["Why I made Your Turn","Concept","Qingyuan Bai about rationale audience basketball League of Legends motivation","#about"],
    ["Invitations","Sharing","copy link share received accepted friends","#invitations"],
    ["My marks","Court","change remove saved reply my notes this browser","#marks"],
    ["Project activity","Project record","timeline milestones process history","#activity"],
    ["Notes from the project","Notebook","process records observation early sketch comparisons QR card","#notebook"],
    ["Preferences","Settings","English captions subtitles reduce motion accessibility","#settings"],
    ["Help","Guide","change remove private words how to play","#help"]
  ];
  const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[’']/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const searchIndex = [
    ...stories.map((story,i) => [story.title,story.group,story.scene,prototype+"#"+slug(i)]),
    ...sources
  ].map(([title,kind,description,href]) => ({
    title, kind, href, titleKey: normalize(title), words: normalize([title,kind,description].join(" "))
  }));

  function openMenu(open, returnFocus = false) {
    if (!menu || !mobileNav) return;
    menu.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
    if (!open && returnFocus) menu.focus({preventScroll:true});
  }
  menu?.addEventListener("click", () => openMenu(mobileNav.hidden));
  document.addEventListener("pointerdown", event => {
    if (mobileNav && !mobileNav.hidden && !mobileNav.contains(event.target) && !menu.contains(event.target)) openMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mobileNav && !mobileNav.hidden && !dialog.open) openMenu(false,true);
  });
  const resize = new ResizeObserver(() => {
    if (mobileNav && !mobileNav.hidden && !menu.getClientRects().length) openMenu(false);
  });
  if (menu) resize.observe(menu);

  const groupButtons = [...document.querySelectorAll("[data-group]")];
  const storyRows = [...document.querySelectorAll("[data-story-group]")];
  function filterStories(group) {
    let count = 0;
    for (const row of storyRows) {
      row.hidden = group !== "all" && group !== row.dataset.storyGroup;
      if (!row.hidden) count++;
    }
    groupButtons.forEach(button => button.setAttribute("aria-pressed",String(button.dataset.group === group)));
    const status = document.querySelector("#filter-status");
    if (status) status.textContent = count + (count === 1 ? " story shown." : " stories shown.");
  }
  groupButtons.forEach(button => button.addEventListener("click", () => filterStories(button.dataset.group)));

  function refreshCounts() {
    const count = new Set(readPersonal().map(mark => mark.story)).size;
    document.querySelectorAll("[data-mark-count]").forEach(node => {node.textContent = String(count)});
  }
  function markList(target, marks, kind) {
    target.replaceChildren();
    if (!marks.length) {
      const p = document.createElement("p");
      p.textContent = {
        mark: "Your court is empty. Try a story to leave your first mark.",
        share: "Leave a welcome and its invitation link will appear here.",
        received: "Open an invitation from someone else and choose “Add this mark to my court.”"
      }[kind];
      target.append(p);
      return;
    }
    for (const mark of marks) {
      const row = document.createElement("div");
      row.className = "dialog-row";
      const link = document.createElement("a");
      const invite = "#invite/" + slug(mark.story) + "/" + gestures[mark.gesture].type;
      link.href = prototype + (kind === "mark" ? "#my-mark/"+slug(mark.story) : invite);
      link.textContent = stories[mark.story].title + " · " + gestures[mark.gesture].label;
      row.append(link);
      if (kind === "share") {
        const copy = document.createElement("button");
        copy.type = "button";
        copy.textContent = "Copy link";
        copy.setAttribute("aria-label","Copy invitation for "+stories[mark.story].title);
        copy.addEventListener("click", async () => {
          const href = location.protocol === "file:"
            ? "https://qingyua4.github.io/your-turn/prototype/"+invite
            : link.href;
          try {
            await navigator.clipboard.writeText(href);
            copy.textContent = "Copied";
            const status = content.querySelector("#invitation-status");
            if (status) status.textContent = "Invitation link copied.";
          } catch {
            if (!row.isConnected) return;
            let input = row.querySelector("input");
            if (!input) {
              input = document.createElement("input");
              input.readOnly = true;
              input.setAttribute("aria-label","Invitation link to copy");
              row.append(input);
            }
            input.value = href;
            input.focus();
            input.select();
          }
        });
        row.append(copy);
      }
      target.append(row);
    }
  }
  function refreshMarks() {
    refreshCounts();
    if (currentPanel === "invitations") {
      markList(content.querySelector("#my-invites"),readPersonal(),"share");
      markList(content.querySelector("#received-invites"),readSaved(invitationKey),"received");
    } else if (currentPanel === "marks") {
      markList(content.querySelector("#saved-marks"),readPersonal(),"mark");
    }
  }
  window.addEventListener("storage", event => {
    if (!event.key || event.key === personalKey || event.key === invitationKey) refreshMarks();
  });
  window.addEventListener("pageshow",refreshMarks);
  dialog.addEventListener("click", event => {if (event.target.closest(".ci-choice")) refreshCounts()});

  function syncSettings() {
    if (currentPanel !== "settings") return;
    const prefs = window.yourTurnPreferences.get();
    for (const input of content.querySelectorAll("[data-option]")) input.checked = prefs[input.dataset.option];
  }
  window.addEventListener("yt-preferences",syncSettings);
  content.addEventListener("change", event => {
    const name = event.target.dataset.option;
    if (currentPanel !== "settings" || !name) return;
    const saved = window.yourTurnPreferences.set(name,event.target.checked);
    content.querySelector("#settings-status").textContent = saved ? "Saved on this device." : "Applied for this visit.";
  });

  function showNote(step = 0) {
    notebookIndex = (notebookIndex + step + notebook.length) % notebook.length;
    const note = notebook[notebookIndex];
    content.querySelector("#notebook-title").textContent = note.title;
    content.querySelector("#notebook-text").textContent = note.text;
    content.querySelector("#notebook-count").textContent = "Note "+(notebookIndex+1)+" of "+notebook.length;
    content.querySelector("#notebook-caption").textContent = note.link;
    content.querySelector("#notebook-source").href = note.href;
    const image = content.querySelector("#notebook-image");
    image.src = note.image;
    image.alt = note.alt;
  }
  content.addEventListener("click", event => {
    const button = event.target.closest("[data-note-step]");
    if (button) showNote(Number(button.dataset.noteStep));
  });

  function setupSearch() {
    const form = content.querySelector("#project-search");
    const input = content.querySelector("#site-search");
    const list = content.querySelector("#search-results");
    const summary = content.querySelector("#search-summary");
    function results() {
      const query = normalize(input.value);
      const terms = query.split(" ").filter(Boolean);
      const matches = terms.length ? searchIndex.filter(entry => terms.every(word => entry.words.includes(word))) : searchIndex;
      const chosen = terms.length
        ? matches.sort((a,b) => Number(b.titleKey.includes(query))-Number(a.titleKey.includes(query)))
        : [sources[0][0],sources[3][0],sources[4][0],sources[5][0]].map(title => matches.find(entry => entry.title === title));
      summary.textContent = terms.length ? (matches.length ? matches.length+" result"+(matches.length===1?"":"s")+"." : "No matches. Try “basketball,” “film” or “October.”") : "Places to start";
      list.replaceChildren();
      for (const item of chosen) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "search-result";
        a.href = item.href;
        const title = document.createElement("strong");
        const kind = document.createElement("small");
        title.textContent = item.title;
        kind.textContent = item.kind;
        a.append(title,kind);
        li.append(a);
        list.append(li);
      }
    }
    input.addEventListener("input",results);
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (input.value.trim()) list.querySelector("a")?.click();
    });
    content.addEventListener("keydown", searchKeys, {signal: panelEvents.signal});
    function searchKeys(event) {
      if (event.isComposing || !["ArrowDown","ArrowUp"].includes(event.key)) return;
      const links = [...list.querySelectorAll("a")];
      if (!links.length) return;
      const idx = links.indexOf(document.activeElement);
      if (document.activeElement !== input && idx === -1) return;
      event.preventDefault();
      const next = event.key === "ArrowDown" ? idx+1 : idx-1;
      if (next < 0 || next >= links.length) input.focus();
      else links[next].focus();
    }
    results();
  }

  const panelFromHash = () => {
    const name = location.hash.slice(1);
    return Object.hasOwn(aliases,name) ? aliases[name] : name;
  };
  let panelEvents = new AbortController();
  function releasePanel() {
    panelEvents.abort();
    panelEvents = new AbortController();
    for (const media of content.querySelectorAll("video,audio")) media.pause();
    content.replaceChildren();
    currentPanel = "";
  }
  function restoreFocus() {
    const fallback = document.querySelector('main a[href="#film"], main a[href], #menu-toggle');
    const target = lastTrigger?.isConnected && lastTrigger.getClientRects().length ? lastTrigger : fallback;
    target?.focus({preventScroll:true});
    lastTrigger = null;
  }
  function hideDialog(focus) {
    if (!dialog.open) return;
    releasePanel();
    dialog.close();
    document.documentElement.classList.remove("dialog-open");
    refreshCounts();
    if (focus) restoreFocus();
  }
  function renderPanel(shouldPlay = false) {
    const name = panelFromHash();
    if (caseAnchors.has(name)) { location.replace("field-notes.html#"+name); return; }
    if (!panelNames.has(name)) {
      hideDialog(true);
      return;
    }
    openMenu(false);
    if (dialog.open && currentPanel === name) return;
    releasePanel();
    currentPanel = name;
    content.append(document.querySelector("#panel-"+name).content.cloneNode(true));
    dialog.setAttribute("aria-labelledby","panel-title");
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add("dialog-open");
    dialog.scrollTop = 0;
    content.scrollTop = 0;
    if (name === "search") setupSearch();
    if (name === "notebook") showNote();
    refreshMarks();
    syncSettings();
    window.yourTurnPreferences.apply();
    (name === "search" ? content.querySelector("#site-search") : content.querySelector("#panel-title")).focus({preventScroll:true});
    if (shouldPlay && ["film","walkthrough","voice"].includes(name)) content.querySelector("audio,video").play().catch(() => {});
  }
  function dismiss() {
    hideDialog(true);
    const depth = history.state?.ytPanelDepth;
    if (Number.isInteger(depth) && depth > 0) history.go(-depth);
    else history.replaceState(null,"",location.pathname+location.search);
  }
  function navigatePanel(name,trigger) {
    if (!dialog.open) lastTrigger = trigger;
    if (location.hash !== "#"+name) {
      const depth = dialog.open ? history.state?.ytPanelDepth || 0 : 0;
      history.pushState({ytPanelDepth:depth+1},"","#"+name);
    }
    renderPanel(true);
  }
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target && link.target !== "_self") return;
    if (mobileNav?.contains(link)) openMenu(false);
    if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
    const raw = link.hash.slice(1);
    const name = Object.hasOwn(aliases,raw) ? aliases[raw] : raw;
    if (!panelNames.has(name)) return;
    event.preventDefault();
    navigatePanel(name, menu && mobileNav?.contains(link) ? menu : link);
  });
  dialog.querySelector("[data-close]").addEventListener("click",dismiss);
  dialog.addEventListener("cancel",event => {event.preventDefault();dismiss()});
  dialog.addEventListener("click",event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dismiss();
  });
  window.addEventListener("popstate",() => renderPanel());
  window.addEventListener("hashchange",() => renderPanel());
  if (panelNames.has(panelFromHash()) && !history.state?.ytPanelDepth) {
    const initial = location.href;
    history.replaceState(history.state,"",location.pathname+location.search);
    history.pushState({ytPanelDepth:1},"",initial);
  }
  refreshCounts();
  renderPanel();
})();
