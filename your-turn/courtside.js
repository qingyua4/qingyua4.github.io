"use strict";

(() => {
  const { stories, gestures, symbol, readPersonal, updatePersonal, personalKey } = yourTurnCourt;
  const words = [
    "Hi! Have you played here before?",
    "We've got next. Want to join our team?",
    "Come sit with us. There's room here."
  ];
  const after = ["You said hello.", "You invited them in.", "You made room."];
  const story = stories[0];
  const storyUrl = "prototype/#waiting-on-the-sideline";

  class CourtInvitation extends HTMLElement {
    connectedCallback() {
      this.marks = readPersonal();
      this.saved = true;
      this.innerHTML = `
        <p class="ci-caption">A fictional scene from the prototype</p>
        <p class="ci-scene"></p>
        <div class="ci-panel"></div>`;
      this.querySelector(".ci-scene").textContent = story.scene;
      this.panel = this.querySelector(".ci-panel");
      this.show();
      window.addEventListener("storage", this);
      window.addEventListener("pageshow", this);
    }

    disconnectedCallback() {
      window.removeEventListener("storage", this);
      window.removeEventListener("pageshow", this);
    }

    handleEvent(event) {
      if (event.type === "storage" && event.key !== personalKey && event.key !== null) return;
      const old = this.current();
      this.marks = readPersonal(this.marks);
      if (JSON.stringify(old) !== JSON.stringify(this.current())) {
        this.saved = true;
        this.show();
      }
    }

    current() {
      return this.marks.find(mark => mark.story === 0);
    }

    show() {
      if (this.current()) this.showMark(false);
      else this.showChoices(false);
    }

    showChoices(focus) {
      this.panel.innerHTML = `
        <fieldset class="ci-choices">
          <legend>What would you say?</legend>
          <div class="ci-rows"></div>
        </fieldset>`;
      const rows = this.querySelector(".ci-rows");
      const current = this.current();
      gestures.forEach((gesture, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ci-choice";
        button.innerHTML = '<span class="ci-glyph" data-gesture="' + gesture.type + '">' +
          symbol(index, 19) + '</span><span></span>';
        button.lastElementChild.textContent = "“" + words[index] + "”";
        button.addEventListener("click", () => this.place(index));
        rows.append(button);
      });
      if (current && current.note && !words.includes(current.note)) {
        const hint = document.createElement("p");
        hint.className = "ci-detail";
        hint.textContent = "Your written note stays with the mark.";
        this.panel.append(hint);
      }
      if (focus) rows.children[current ? current.gesture : 0].focus();
    }

    place(index) {
      const previous = readPersonal(this.marks).find(mark => mark.story === 0);
      const hasCustomNote = previous && previous.note && !words.includes(previous.note);
      const note = hasCustomNote ? previous.note : words[index];
      const result = updatePersonal(0, { story: 0, gesture: index, note }, this.marks);
      this.marks = result.marks;
      this.saved = result.saved;
      this.showMark(true);
    }

    showMark(focus) {
      const mark = this.current();
      const type = gestures[mark.gesture].type;
      // The preview shows just this visitor's mark, at its position on the full court.
      this.panel.innerHTML = `
        <div class="ci-result">
          <svg class="ci-court" viewBox="0 0 156 116" aria-hidden="true" focusable="false">
            <svg viewBox="0 0 460 440" width="156" height="116" preserveAspectRatio="none">
              <g fill="none" stroke="currentColor" stroke-width="3">
                <rect x="20" y="17" width="420" height="406"/>
                <path d="M20 220h420"/>
                <circle cx="230" cy="220" r="44"/>
                <path d="M175 17v85h110V17m-110 85a55 55 0 0 0 110 0M57 17v24a173 173 0 0 0 346 0V17M175 423v-85h110v85m-110-85a55 55 0 0 1 110 0M57 423v-24a173 173 0 0 1 346 0v24"/>
              </g>
            </svg>
            <g class="ci-painted" data-gesture="${type}" transform="translate(82 58) scale(.76)">${gestures[mark.gesture].icon}</g>
          </svg>
          <div class="ci-message">
            <p class="ci-after" tabindex="-1"></p>
            <p class="ci-detail"></p>
          </div>
        </div>
        <div class="ci-actions">
          <a class="ci-open"></a>
          <button type="button" class="ci-change">Change my response</button>
        </div>`;
      const heading = this.querySelector(".ci-after");
      heading.textContent = after[mark.gesture];
      this.querySelector(".ci-detail").textContent = this.saved
        ? "Your mark is on this browser’s court."
        : "Your mark is here for this visit.";
      const link = this.querySelector(".ci-open");
      link.href = this.saved ? "prototype/#my-mark/waiting-on-the-sideline" : storyUrl;
      link.textContent = this.saved ? "See my mark on the court" : "Open the full court";
      this.querySelector(".ci-change").addEventListener("click", () => this.showChoices(true));
      if (focus) heading.focus({ preventScroll: true });
    }
  }

  customElements.define("court-invitation", CourtInvitation);
})();
