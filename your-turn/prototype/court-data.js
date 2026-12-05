"use strict";

const yourTurnCourt = (() => {
  const stories = [
    { title: "Waiting on the sideline", group: "Basketball", scene: "You spot a player at the edge of the court. They signed up in the group chat, but everyone here already seems to know whose turn comes next. They keep their jacket on." },
    { title: "The first pass", group: "Basketball", scene: "A teammate in their first pickup game passes the ball as soon as they catch it. When the next possession starts, they drift back toward the corner. You catch their eye." },
    { title: "One more game", group: "Basketball", scene: "The game ends and two players start choosing teams for another round. Someone who has been keeping score sets down the pencil. There is still a place on your team." },
    { title: "A quiet lobby", group: "Team games", scene: "A new player enters the voice channel. Three friends are laughing about last night's match. The new player's microphone lights up for a moment, then goes dark." },
    { title: "After the missed play", group: "Team games", scene: "A teammate misses a signal during their first match with your group. In the chat they type, “My bad. I can sit the next one out.” The next round is about to start." },
    { title: "Picking a role", group: "Team games", scene: "Your group is choosing roles for a team game. The newest player scrolls through the choices while the others claim their favorites. One slot is open, but nobody has explained what it does." }
  ];

  const gestures = [
    { type: "wave", label: "Say hello", icon: '<path d="M3 13c3-6 5-6 8 0s5 6 10-1m-18 8c3-6 5-6 8 0s5 6 10-1" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' },
    { type: "invite", label: "Invite in", icon: '<path d="m13 1 2.6 7.2 7.4-2.8-4 7 6 4.7-8-.2L15.6 25l-4.1-6.8L4.6 22l2.9-7.3L.5 11l8-1.4Z" fill="currentColor"/>' },
    { type: "room", label: "Make room", icon: '<path d="M4 21V10a8 8 0 0 1 16 0v11m-11 0V11a3 3 0 0 1 6 0v10" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round"/>' }
  ];

  function symbol(gesture, size) {
    return '<svg viewBox="0 0 26 26" aria-hidden="true" width="' + size + '" height="' + size + '">' + gestures[gesture].icon + '</svg>';
  }

  function readSaved(storageKey, fallback = []) {
    try {
      const records = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(records)) {
        return records.filter(record => record && Number.isInteger(record.story) && stories[record.story] &&
          Number.isInteger(record.gesture) && gestures[record.gesture]);
      }
    } catch { return fallback; }
    return [];
  }

  const personalKey = "your-turn.court.v1";
  let unsavedMarks = null;

  function readPersonal(fallback = []) {
    return unsavedMarks || readSaved(personalKey, fallback).filter(mark => typeof mark.note === "string");
  }

  function updatePersonal(story, mark, fallback = []) {
    const marks = readPersonal(fallback).filter(item => item.story !== story);
    if (mark) marks.push(mark);
    try {
      localStorage.setItem(personalKey, JSON.stringify(marks));
      unsavedMarks = null;
      return { marks, saved: true };
    } catch {
      unsavedMarks = marks;
      return { marks, saved: false };
    }
  }

  return { stories, gestures, symbol, readSaved, readPersonal, updatePersonal, personalKey };
})();
