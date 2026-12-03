
/*=========================================
  GOOGLE TV REMOTE NAVIGATION - UPDATED
  CSS এবং Music Player-এর অন্য কোড অপরিবর্তিত
=========================================*/

(function () {

  // Player buttons
  const playerButtons = [
    repeatBtn,
    prevBtn,
    playPauseBtn,
    nextBtn,
    moreMusicBtn
  ].filter(Boolean);

  // Timeline focusable
  progressArea.setAttribute("tabindex", "0");

  // Volume focusable
  slider1.setAttribute("tabindex", "0");

  // Playlist focusable
  closemoreMusic.setAttribute("tabindex", "0");

  function getPlaylistItems() {
    const items = [];

    if (musicList.classList.contains("show")) {
      items.push(closemoreMusic);

      ulTag.querySelectorAll("li").forEach(li => {
        items.push(li);
      });
    }

    return items.filter(el =>
      el &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== "hidden"
    );
  }

  // Remember last selected player button
  let lastButton = playPauseBtn;

  function focusButton(button) {
    if (button && button.getClientRects().length > 0) {
      lastButton = button;
      button.focus();
    }
  }

  function seekMusic(seconds) {
    if (!Number.isFinite(mainAudio.duration)) return;

    const newTime = Math.max(
      0,
      Math.min(mainAudio.duration, mainAudio.currentTime + seconds)
    );

    mainAudio.currentTime = newTime;
    updateProgressBar(newTime);
  }

  document.addEventListener("keydown", function (e) {

    const key = e.key;

    const isArrow = [
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight"
    ].includes(key);

    const isOK =
      key === "Enter" ||
      key === "NumpadEnter" ||
      e.keyCode === 13;

    const isBack = [
      "Escape",
      "Backspace",
      "BrowserBack",
      "GoBack"
    ].includes(key);

    const active = document.activeElement;

    // Only control the player area
    if (
      active !== document.body &&
      active !== document.documentElement &&
      !wrapper.contains(active)
    ) return;


    /*--------- BACK BUTTON ---------*/

    if (isBack) {
      if (musicList.classList.contains("show")) {
        e.preventDefault();
        e.stopPropagation();

        musicList.classList.remove("show");
        focusButton(moreMusicBtn);
      }
      return;
    }


    /*--------- TIMELINE ---------*/

    if (active === progressArea) {

      if (key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();
        seekMusic(-5);
        return;
      }

      if (key === "ArrowRight") {
        e.preventDefault();
        e.stopPropagation();
        seekMusic(5);
        return;
      }

      if (key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        focusButton(lastButton);
        return;
      }

      if (key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        slider1.focus();
        return;
      }
    }


    /*--------- VOLUME SLIDER ---------*/

    if (active === slider1) {

      if (key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        focusButton(lastButton);
        return;
      }

      if (key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        progressArea.focus();
        return;
      }

      // Left / Right remain native:
      // Volume will increase or decrease normally.
      if (key === "ArrowLeft" || key === "ArrowRight") {
        return;
      }
    }


    /*--------- PLAYER BUTTONS ---------*/

    if (playerButtons.includes(active)) {

      if (key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();

        lastButton = active;
        progressArea.focus();
        return;
      }

      if (key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();

        lastButton = active;
        slider1.focus();
        return;
      }

      if (key === "ArrowRight" || key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();

        let index = playerButtons.indexOf(active);

        if (key === "ArrowRight") {
          index = (index + 1) % playerButtons.length;
        } else {
          index =
            (index - 1 + playerButtons.length) %
            playerButtons.length;
        }

        focusButton(playerButtons[index]);
        return;
      }
    }


    /*--------- PLAYLIST NAVIGATION ---------*/

    const playlistItems = getPlaylistItems();

    if (playlistItems.includes(active)) {

      let index = playlistItems.indexOf(active);

      if (key === "ArrowDown" || key === "ArrowRight") {
        e.preventDefault();
        e.stopPropagation();

        index = (index + 1) % playlistItems.length;
        playlistItems[index].focus();
        return;
      }

      if (key === "ArrowUp" || key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();

        if (index === 0) {
          focusButton(moreMusicBtn);
        } else {
          playlistItems[index - 1].focus();
        }
        return;
      }
    }


    /*--------- GENERAL ARROW ENTRY ---------*/

    if (isArrow) {
      e.preventDefault();
      e.stopPropagation();

      if (key === "ArrowUp") {
        progressArea.focus();
      } else if (key === "ArrowDown") {
        focusButton(lastButton);
      } else {
        focusButton(
          key === "ArrowRight"
            ? playerButtons[0]
            : playerButtons[playerButtons.length - 1]
        );
      }

      return;
    }


    /*--------- OK / ENTER ---------*/

    if (isOK) {

      if (
        active === document.body ||
        active === document.documentElement
      ) {
        e.preventDefault();
        playerButtons[2].focus();
        return;
      }

      if (wrapper.contains(active)) {
        e.preventDefault();
        e.stopPropagation();

        if (active === progressArea) {
          // Timeline can also be adjusted using Left/Right
          return;
        }

        if (typeof active.click === "function") {
          active.click();
        }
      }
    }

  }, true);

})();
