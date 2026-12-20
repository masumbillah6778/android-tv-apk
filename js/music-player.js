
/*=========== AUDIO PLAYER ===========*/

const wrapper = document.querySelector(".wrapper");

const musicImg = wrapper.querySelector(".img-area img");
const musicName = wrapper.querySelector(".song-details .name");
const musicArtist = wrapper.querySelector(".song-details .artist");

const playPauseBtn = wrapper.querySelector(".play-pause");
const prevBtn = wrapper.querySelector("#prev");
const nextBtn = wrapper.querySelector("#next");

const mainAudio = wrapper.querySelector("#mainaudio");

const progressArea = wrapper.querySelector(".progress-area");
const progressBar = progressArea.querySelector(".progress-bar");

const musicList = wrapper.querySelector(".music-list");
const moreMusicBtn = wrapper.querySelector("#more-music");
const closemoreMusic = musicList.querySelector("#close");

const ulTag = wrapper.querySelector("ul");

const repeatBtn = wrapper.querySelector("#repeat-plist");

const slider1 = document.getElementById("slider1");
const display1 = document.getElementById("display1");

let musicIndex = Math.floor(Math.random() * allMusic.length) + 1;

let isMusicPaused = true;
let isDragging = false;
let isChangingTrack = false;
let trackChangeToken = 0;


/*=========== BACKGROUND ANIMATION ===========*/

function changeBackgroundColor() {

  const headerTitle = document.getElementById("header-title");

  if (!mainAudio.paused) {

    document.body.style.animation =
      "changeBackgroundColor 25s infinite";

    if (headerTitle) {
      headerTitle.style.animation = "changeColor 25s infinite";
    }

  } else {

    document.body.style.animation = "none";

    if (headerTitle) {
      headerTitle.style.animation = "none";
    }

  }
}

changeBackgroundColor();


/*=========== AUDIO EVENTS ===========*/

mainAudio.loop = false;

mainAudio.addEventListener("play", changeBackgroundColor);
mainAudio.addEventListener("pause", changeBackgroundColor);


/*=========== INITIAL LOAD ===========*/

window.addEventListener("load", () => {

  if (!allMusic.length) return;

  loadMusic(musicIndex);

  playingSong();

});


/*=========== LOAD MUSIC ===========*/

function loadMusic(indexNumb, onReady = null, onError = null) {

  const song = allMusic[indexNumb - 1];

  if (!song) return;

  musicName.innerText = song.name;
  musicArtist.innerText = song.artist;

  musicImg.src = song.img;

  mainAudio.pause();

  mainAudio.loop = false;

  mainAudio.src = song.src;

  progressBar.style.width = "0%";

  wrapper.querySelector(".current-time").innerText = "0:00";

  wrapper.querySelector(".max-duration").innerText = "0:00";

  if (onReady) {

    const handleReady = () => {

      mainAudio.removeEventListener("error", handleError);

      onReady();

    };

    const handleError = () => {

      mainAudio.removeEventListener("canplay", handleReady);

      if (onError) onError();

    };

    mainAudio.addEventListener("canplay", handleReady, { once: true });

    mainAudio.addEventListener("error", handleError, { once: true });

  }

  mainAudio.load();

}


/*=========== PLAY MUSIC ===========*/

function playMusic() {

  wrapper.classList.add("paused");

  playPauseBtn.querySelector("i").innerText = "pause";

  isMusicPaused = false;

  try {

    const playPromise = mainAudio.play();

    if (playPromise !== undefined) {

      return playPromise.then(() => {

        return true;

      }).catch((error) => {

        wrapper.classList.remove("paused");

        playPauseBtn.querySelector("i").innerText = "play_arrow";

        isMusicPaused = true;

        console.warn("Audio playback failed:", error);

        return false;

      });

    }

    return Promise.resolve(true);

  } catch (error) {

    wrapper.classList.remove("paused");

    playPauseBtn.querySelector("i").innerText = "play_arrow";

    isMusicPaused = true;

    console.warn("Audio playback failed:", error);

    return Promise.resolve(false);

  }

}


/*=========== PAUSE MUSIC ===========*/

function pauseMusic() {

  wrapper.classList.remove("paused");

  playPauseBtn.querySelector("i").innerText = "play_arrow";

  isMusicPaused = true;

  mainAudio.pause();

}


/*=========== CHANGE TRACK ===========*/

function changeTrack(index) {

  if (!allMusic.length || isChangingTrack) return;

  if (index < 1 || index > allMusic.length) return;

  isChangingTrack = true;

  const currentToken = ++trackChangeToken;

  musicIndex = index;

  playingSong();

  loadMusic(

    musicIndex,

    () => {

      if (currentToken !== trackChangeToken) return;

      playMusic().finally(() => {

        if (currentToken === trackChangeToken) {

          isChangingTrack = false;

        }

      });

    },

    () => {

      if (currentToken === trackChangeToken) {

        isChangingTrack = false;

        console.warn("Unable to load song:", musicIndex);

      }

    }

  );

}


/*=========== PREVIOUS MUSIC ===========*/

function prevMusic() {

  let newIndex = musicIndex - 1;

  if (newIndex < 1) {

    newIndex = allMusic.length;

  }

  changeTrack(newIndex);

}


/*=========== NEXT MUSIC ===========*/

function nextMusic() {

  let newIndex = musicIndex + 1;

  if (newIndex > allMusic.length) {

    newIndex = 1;

  }

  changeTrack(newIndex);

}


/*=========== PLAY / PAUSE BUTTON ===========*/

playPauseBtn.addEventListener("click", () => {

  if (mainAudio.paused) {

    playMusic();

  } else {

    pauseMusic();

  }

  playingSong();

});


/*=========== PREVIOUS / NEXT BUTTONS ===========*/

prevBtn.addEventListener("click", prevMusic);

nextBtn.addEventListener("click", nextMusic);


/*=========== AUDIO DURATION ===========*/

mainAudio.addEventListener("loadedmetadata", () => {

  const duration = mainAudio.duration;

  if (Number.isFinite(duration) && duration > 0) {

    const totalMin = Math.floor(duration / 60);

    const totalSec = String(
      Math.floor(duration % 60)
    ).padStart(2, "0");

    wrapper.querySelector(".max-duration").innerText =
      `${totalMin}:${totalSec}`;

  }

});


/*=========== UPDATE PROGRESS BAR ===========*/

function updateProgressBar(currentTime) {

  const duration = mainAudio.duration;

  if (!Number.isFinite(duration) || duration <= 0) return;

  const progressWidth = (currentTime / duration) * 100;

  progressBar.style.width = `${progressWidth}%`;

  const musicCurrentTime =
    wrapper.querySelector(".current-time");

  const currentMin = Math.floor(currentTime / 60);

  const currentSec = String(
    Math.floor(currentTime % 60)
  ).padStart(2, "0");

  musicCurrentTime.innerText =
    `${currentMin}:${currentSec}`;

  progressBar.setAttribute(
    "aria-valuemax",
    Math.floor(duration)
  );

  progressBar.setAttribute(
    "aria-valuenow",
    Math.floor(currentTime)
  );

}


/*=========== UPDATE PROGRESS WHILE PLAYING ===========*/

mainAudio.addEventListener("timeupdate", () => {

  if (!isDragging) {

    updateProgressBar(mainAudio.currentTime);

  }

});


/*=========== SEEK MUSIC ===========*/

progressArea.addEventListener("click", (e) => {

  const rect = progressArea.getBoundingClientRect();

  const songDuration = mainAudio.duration;

  if (
    !Number.isFinite(songDuration) ||
    songDuration <= 0 ||
    rect.width <= 0
  ) {
    return;
  }

  const clickedOffsetX = e.clientX - rect.left;

  mainAudio.currentTime =
    Math.max(
      0,
      Math.min(1, clickedOffsetX / rect.width)
    ) * songDuration;

  playMusic();

  playingSong();

});


/*=========== DRAG FUNCTIONALITY ===========*/

progressBar.addEventListener("mousedown", (e) => {

  isDragging = true;

  mainAudio.pause();

});


document.addEventListener("mousemove", (e) => {

  if (!isDragging) return;

  const rect = progressArea.getBoundingClientRect();

  const duration = mainAudio.duration;

  if (
    !Number.isFinite(duration) ||
    duration <= 0 ||
    rect.width <= 0
  ) {
    return;
  }

  const clickX = e.clientX - rect.left;

  const newTime =
    Math.max(
      0,
      Math.min(1, clickX / rect.width)
    ) * duration;

  mainAudio.currentTime = newTime;

  updateProgressBar(newTime);

});


document.addEventListener("mouseup", () => {

  if (isDragging) {

    isDragging = false;

    playMusic();

  }

});


/*=========== TOUCH DRAG SUPPORT ===========*/

progressBar.addEventListener("touchstart", () => {

  isDragging = true;

  mainAudio.pause();

}, { passive: true });


document.addEventListener("touchmove", (e) => {

  if (!isDragging) return;

  const rect = progressArea.getBoundingClientRect();

  const duration = mainAudio.duration;

  if (
    !Number.isFinite(duration) ||
    duration <= 0 ||
    rect.width <= 0
  ) {
    return;
  }

  const touchX = e.touches[0].clientX - rect.left;

  const newTime =
    Math.max(
      0,
      Math.min(1, touchX / rect.width)
    ) * duration;

  mainAudio.currentTime = newTime;

  updateProgressBar(newTime);

}, { passive: true });


document.addEventListener("touchend", () => {

  if (isDragging) {

    isDragging = false;

    playMusic();

  }

});


/*=========== VOLUME ===========*/

if (slider1 && display1) {

  slider1.addEventListener("input", sliderActions);

  function sliderActions() {

    const newVolume = slider1.value;

    display1.innerText = newVolume;

    mainAudio.volume = newVolume / 100;

  }

}


/*=========== REPEAT / SHUFFLE ===========*/

repeatBtn.addEventListener("click", () => {

  const getText = repeatBtn.innerText.trim();

  switch (getText) {

    case "repeat":

      repeatBtn.innerText = "repeat_one";

      repeatBtn.setAttribute("title", "Song looped");

      break;

    case "repeat_one":

      repeatBtn.innerText = "shuffle";

      repeatBtn.setAttribute("title", "Playback shuffled");

      break;

    case "shuffle":

      repeatBtn.innerText = "repeat";

      repeatBtn.setAttribute("title", "Playlist looped");

      break;

  }

});


/*=========== AUTO PLAY NEXT MUSIC ===========*/

mainAudio.addEventListener("ended", () => {

  if (isChangingTrack) return;

  if (!allMusic.length) return;

  const getText = repeatBtn.innerText.trim();

  switch (getText) {

    /* NORMAL REPEAT */

    case "repeat":

      nextMusic();

      break;


    /* REPEAT CURRENT SONG */

    case "repeat_one":

      mainAudio.currentTime = 0;

      playMusic();

      break;


    /* SHUFFLE */

    case "shuffle": {

      let randIndex = musicIndex;

      if (allMusic.length > 1) {

        do {

          randIndex =
            Math.floor(Math.random() * allMusic.length) + 1;

        } while (randIndex === musicIndex);

      }

      changeTrack(randIndex);

      break;

    }


    default:

      nextMusic();

      break;

  }

});


/*=========== MUSIC LIST ===========*/


/* SHOW MUSIC LIST */

moreMusicBtn.addEventListener("click", () => {

  musicList.classList.toggle("show");

  if (musicList.classList.contains("show")) {

    preparePlaylistFocus();

    const firstSong = ulTag.querySelector("li");

    if (firstSong) {

      firstSong.focus();

    } else {

      closemoreMusic.focus();

    }

  } else {

    moreMusicBtn.focus();

  }

});


/* CLOSE MUSIC LIST */

closemoreMusic.addEventListener("click", () => {

  musicList.classList.remove("show");

  moreMusicBtn.focus();

});


/*=========== CREATE MUSIC LIST ===========*/

for (let i = 0; i < allMusic.length; i++) {

  const liTag = `
    <li li-index="${i + 1}">
      <div class="row">
        <span>${allMusic[i].name}</span>
        <p>${allMusic[i].artist}</p>
      </div>

      <span id="${allMusic[i].img}" class="audio-duration"></span>

      <audio
        class="${allMusic[i].src}"
        src="songs/${allMusic[i].src}.mp3"
        preload="metadata">
      </audio>
    </li>
  `;

  ulTag.insertAdjacentHTML("beforeend", liTag);

  const currentLi =
    ulTag.querySelector(`li[li-index="${i + 1}"]`);

  const liAudioDurationTag =
    currentLi.querySelector(".audio-duration");

  const liAudioTag =
    currentLi.querySelector("audio");

  liAudioTag.addEventListener("loadedmetadata", () => {

    const duration = liAudioTag.duration;

    if (!Number.isFinite(duration) || duration <= 0) return;

    const totalMin = Math.floor(duration / 60);

    const totalSec = String(
      Math.floor(duration % 60)
    ).padStart(2, "0");

    const formattedDuration =
      `${totalMin}:${totalSec}`;

    liAudioDurationTag.innerText = formattedDuration;

    liAudioDurationTag.setAttribute(
      "t-duration",
      formattedDuration
    );

  });

}


/*=========== UPDATE CURRENTLY PLAYING SONG ===========*/

function playingSong() {

  const allLiTag = ulTag.querySelectorAll("li");

  for (let j = 0; j < allLiTag.length; j++) {

    const audioTag =
      allLiTag[j].querySelector(".audio-duration");

    if (allLiTag[j].classList.contains("playing")) {

      allLiTag[j].classList.remove("playing");

      const adDuration =
        audioTag.getAttribute("t-duration");

      audioTag.innerText = adDuration || "";

    }

    if (
      Number(allLiTag[j].getAttribute("li-index")) === musicIndex
    ) {

      allLiTag[j].classList.add("playing");

      audioTag.innerText = "▶";

    }

    allLiTag[j].setAttribute(
      "onclick",
      "clicked(this)"
    );

  }

}


/*=========== PLAY SELECTED SONG ===========*/

function clicked(element) {

  const getLiIndex =
    Number(element.getAttribute("li-index"));

  if (!getLiIndex) return;

  changeTrack(getLiIndex);

}


/*================================================
  GOOGLE TV / ANDROID TV REMOTE NAVIGATION
================================================*/


/* PLAYER CONTROLS */

const tvControls = [
  repeatBtn,
  prevBtn,
  playPauseBtn,
  nextBtn,
  moreMusicBtn
].filter(Boolean);


/* MAKE PLAYER CONTROLS FOCUSABLE */

tvControls.forEach(control => {

  control.setAttribute("tabindex", "0");

});


/* VOLUME FOCUS */

if (slider1) {

  slider1.setAttribute("tabindex", "0");

}


/*=========== PROGRESS BAR ONLY FOCUS ===========*/


// Progress Area will NOT receive focus

progressArea.setAttribute("tabindex", "-1");


// Only Progress Bar receives focus

progressBar.setAttribute("tabindex", "0");

progressBar.setAttribute("role", "slider");

progressBar.setAttribute("aria-label", "Music timeline");

progressBar.setAttribute("aria-valuemin", "0");


/* PREVENT TIMER LABELS FROM RECEIVING FOCUS */

progressArea.querySelectorAll(
  ".current-time, .max-duration"
).forEach(el => {

  el.setAttribute("tabindex", "-1");

});


/*=========== PLAYLIST FOCUS ===========*/

function preparePlaylistFocus() {

  closemoreMusic.setAttribute("tabindex", "0");

  ulTag.querySelectorAll("li").forEach(li => {

    li.setAttribute("tabindex", "0");

  });

}

preparePlaylistFocus();


/*=========== FOCUS PLAY BUTTON ===========*/

function focusPlayButton() {

  playPauseBtn.focus();

}


/*=========== GET VISIBLE PLAYLIST ITEMS ===========*/

function getPlaylistItems() {

  preparePlaylistFocus();

  const items = [];

  if (
    closemoreMusic &&
    closemoreMusic.getClientRects().length > 0
  ) {

    items.push(closemoreMusic);

  }

  ulTag.querySelectorAll("li").forEach(li => {

    if (
      li.getClientRects().length > 0 &&
      getComputedStyle(li).visibility !== "hidden"
    ) {

      items.push(li);

    }

  });

  return items;

}


/*=========== REMOTE KEYBOARD NAVIGATION ===========*/

document.addEventListener("keydown", function(e) {

  const key = e.key;

  const active = document.activeElement;


  /* BACK / ESCAPE */

  if (
    key === "Escape" ||
    key === "Backspace" ||
    key === "BrowserBack" ||
    key === "GoBack"
  ) {

    if (musicList.classList.contains("show")) {

      e.preventDefault();

      e.stopPropagation();

      musicList.classList.remove("show");

      moreMusicBtn.focus();

    }

    return;

  }


  /* DO NOT INTERFERE OUTSIDE PLAYER */

  if (
    active !== document.body &&
    active !== document.documentElement &&
    !wrapper.contains(active)
  ) {

    return;

  }


  /*--------------------------------
    TIMELINE / PROGRESS BAR ONLY
  --------------------------------*/

  if (active === progressBar) {

    if (
      key === "ArrowLeft" ||
      key === "ArrowRight"
    ) {

      e.preventDefault();

      e.stopPropagation();

      if (
        Number.isFinite(mainAudio.duration) &&
        mainAudio.duration > 0
      ) {

        const step =
          key === "ArrowRight" ? 10 : -10;

        mainAudio.currentTime = Math.max(
          0,
          Math.min(
            mainAudio.duration,
            mainAudio.currentTime + step
          )
        );

        updateProgressBar(mainAudio.currentTime);

      }

      return;

    }


    /* TIMELINE DOWN -> PLAY BUTTON */

    if (key === "ArrowDown") {

      e.preventDefault();

      e.stopPropagation();

      focusPlayButton();

      return;

    }

    return;

  }


  /*--------------------------------
    VOLUME SCALE
  --------------------------------*/

  if (active === slider1) {

    if (key === "ArrowUp") {

      e.preventDefault();

      e.stopPropagation();

      progressBar.focus();

      return;

    }

    if (key === "ArrowDown") {

      e.preventDefault();

      e.stopPropagation();

      focusPlayButton();

      return;

    }

    return;

  }


  /*--------------------------------
    PLAYLIST NAVIGATION
  --------------------------------*/

  if (
    musicList.classList.contains("show") &&
    musicList.contains(active)
  ) {

    const listItems = getPlaylistItems();

    const current = listItems.indexOf(active);

    if (
      key === "ArrowDown" ||
      key === "ArrowUp"
    ) {

      e.preventDefault();

      e.stopPropagation();

      if (listItems.length) {

        const direction =
          key === "ArrowDown" ? 1 : -1;

        const nextIndex = Math.max(
          0,
          Math.min(
            listItems.length - 1,
            current + direction
          )
        );

        listItems[nextIndex].focus();

      }

      return;

    }


    /* OK / ENTER */

    if (
      key === "Enter" ||
      key === "NumpadEnter" ||
      e.keyCode === 13
    ) {

      e.preventDefault();

      e.stopPropagation();

      if (active.matches("li[li-index]")) {

        clicked(active);

      } else if (active === closemoreMusic) {

        musicList.classList.remove("show");

        moreMusicBtn.focus();

      }

      return;

    }

  }


  /*--------------------------------
    PLAYER CONTROL BUTTONS
  --------------------------------*/

  const currentIndex = tvControls.indexOf(active);

  if (currentIndex !== -1) {

    if (key === "ArrowUp") {

      e.preventDefault();

      e.stopPropagation();

      if (slider1) slider1.focus();

      return;

    }

    if (
      key === "ArrowRight" ||
      key === "ArrowLeft"
    ) {

      e.preventDefault();

      e.stopPropagation();

      const direction =
        key === "ArrowRight" ? 1 : -1;

      const nextIndex =
        (currentIndex + direction + tvControls.length) %
        tvControls.length;

      tvControls[nextIndex].focus();

      return;

    }

  }


  /*--------------------------------
    INITIAL FOCUS
  --------------------------------*/

  if (
    key === "ArrowDown" &&
    (
      active === document.body ||
      active === document.documentElement
    )
  ) {

    e.preventDefault();

    e.stopPropagation();

    playPauseBtn.focus();

    return;

  }


  /*--------------------------------
    OK / ENTER
  --------------------------------*/

  if (
    key === "Enter" ||
    key === "NumpadEnter" ||
    e.keyCode === 13
  ) {

    if (
      active === document.body ||
      active === document.documentElement
    ) {

      e.preventDefault();

      playPauseBtn.focus();

      return;

    }

    if (
      wrapper.contains(active) &&
      active !== progressBar &&
      active !== slider1
    ) {

      e.preventDefault();

      e.stopPropagation();

      if (typeof active.click === "function") {

        active.click();

      }

    }

  }

}, true);
