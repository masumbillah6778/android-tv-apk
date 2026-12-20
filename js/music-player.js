
/*=========== Audio ===========*/

const wrapper = document.querySelector(".wrapper"),
  musicImg = wrapper.querySelector(".img-area img"),
  musicName = wrapper.querySelector(".song-details .name"),
  musicArtist = wrapper.querySelector(".song-details .artist"),
  playPauseBtn = wrapper.querySelector(".play-pause"),
  prevBtn = wrapper.querySelector("#prev"),
  nextBtn = wrapper.querySelector("#next"),
  mainAudio = wrapper.querySelector("#mainaudio"),
  progressArea = wrapper.querySelector(".progress-area"),
  progressBar = progressArea.querySelector(".progress-bar"),
  musicList = wrapper.querySelector(".music-list"),
  moreMusicBtn = wrapper.querySelector("#more-music"),
  closemoreMusic = musicList.querySelector("#close");

let musicIndex = Math.floor(Math.random() * allMusic.length) + 1;
let isMusicPaused = true;
let isDragging = false;


/*=========== Background Animation ===========*/

function changeBackgroundColor() {
  if (!mainAudio.paused) {
    document.body.style.animation = "changeBackgroundColor 25s infinite";

    const headerTitle = document.getElementById("header-title");

    if (headerTitle) {
      headerTitle.style.animation = "changeColor 25s infinite";
    }
  } else {
    document.body.style.animation = "none";

    const headerTitle = document.getElementById("header-title");

    if (headerTitle) {
      headerTitle.style.animation = "none";
    }
  }
}

changeBackgroundColor();


/*=========== Control ===========*/

mainAudio.addEventListener("play", changeBackgroundColor);
mainAudio.addEventListener("pause", changeBackgroundColor);

window.addEventListener("load", () => {
  loadMusic(musicIndex);
  playingSong();
});


/*=========== Load Music ===========*/

function loadMusic(indexNumb) {
  const song = allMusic[indexNumb - 1];

  if (!song) return;

  musicName.innerText = song.name;
  musicArtist.innerText = song.artist;
  musicImg.src = song.img;
  mainAudio.src = song.src;
  mainAudio.load();
}


/*=========== Play Music ===========*/

function playMusic() {
  wrapper.classList.add("paused");
  playPauseBtn.querySelector("i").innerText = "pause";

  const playPromise = mainAudio.play();

  if (playPromise !== undefined) {
    playPromise.catch(() => {
      wrapper.classList.remove("paused");
      playPauseBtn.querySelector("i").innerText = "play_arrow";
    });
  }
}


/*=========== Pause Music ===========*/

function pauseMusic() {
  wrapper.classList.remove("paused");
  playPauseBtn.querySelector("i").innerText = "play_arrow";
  mainAudio.pause();
}


/*=========== Previous Music ===========*/

function prevMusic() {
  musicIndex--;

  if (musicIndex < 1) {
    musicIndex = allMusic.length;
  }

  loadMusic(musicIndex);
  playMusic();
  playingSong();
}


/*=========== Next Music ===========*/

function nextMusic() {
  musicIndex++;

  if (musicIndex > allMusic.length) {
    musicIndex = 1;
  }

  loadMusic(musicIndex);
  playMusic();
  playingSong();
}


/*=========== Play / Pause Button ===========*/

playPauseBtn.addEventListener("click", () => {
  const isMusicPlay = wrapper.classList.contains("paused");

  if (isMusicPlay) {
    pauseMusic();
  } else {
    playMusic();
  }

  playingSong();
});


/*=========== Previous / Next Buttons ===========*/

prevBtn.addEventListener("click", prevMusic);
nextBtn.addEventListener("click", nextMusic);


/*=========== Audio Duration ===========*/

mainAudio.addEventListener("loadedmetadata", () => {
  const duration = mainAudio.duration;

  if (Number.isFinite(duration) && duration > 0) {
    const totalMin = Math.floor(duration / 60);
    const totalSec = String(Math.floor(duration % 60)).padStart(2, "0");

    wrapper.querySelector(".max-duration").innerText =
      `${totalMin}:${totalSec}`;
  }
});


/*=========== Update Progress Bar ===========*/

function updateProgressBar(currentTime) {
  const duration = mainAudio.duration;

  if (!Number.isFinite(duration) || duration <= 0) return;

  const progressWidth = (currentTime / duration) * 100;

  progressBar.style.width = `${progressWidth}%`;

  const musicCurrentTime =
    wrapper.querySelector(".current-time");

  const currentMin = Math.floor(currentTime / 60);
  const currentSec = String(Math.floor(currentTime % 60)).padStart(2, "0");

  musicCurrentTime.innerText = `${currentMin}:${currentSec}`;
}


/*=========== Update Progress While Playing ===========*/

mainAudio.addEventListener("timeupdate", () => {
  if (!isDragging) {
    updateProgressBar(mainAudio.currentTime);
  }
});


/*=========== Seek Music ===========*/

progressArea.addEventListener("click", (e) => {
  const rect = progressArea.getBoundingClientRect();
  const songDuration = mainAudio.duration;

  if (!Number.isFinite(songDuration) || songDuration <= 0 || rect.width <= 0) {
    return;
  }

  const clickedOffsetX = e.clientX - rect.left;

  mainAudio.currentTime =
    Math.max(0, Math.min(1, clickedOffsetX / rect.width)) * songDuration;

  playMusic();
  playingSong();
});


/*=========== Drag Functionality ===========*/

progressBar.addEventListener("mousedown", (e) => {
  isDragging = true;
  mainAudio.pause();
});


document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;

  const rect = progressArea.getBoundingClientRect();
  const duration = mainAudio.duration;

  if (!Number.isFinite(duration) || duration <= 0 || rect.width <= 0) {
    return;
  }

  const clickX = e.clientX - rect.left;
  const newTime = Math.max(0, Math.min(1, clickX / rect.width)) * duration;

  mainAudio.currentTime = newTime;
  updateProgressBar(newTime);
});


document.addEventListener("mouseup", () => {
  if (isDragging) {
    isDragging = false;
    playMusic();
  }
});


/*=========== Volume ===========*/

var mainaudio = document.getElementById("mainaudio");
var slider1 = document.getElementById("slider1");
var display1 = document.getElementById("display1");

slider1.addEventListener("input", sliderActions);

function sliderActions() {
  const newVolume = slider1.value;
  display1.innerText = newVolume;
  mainaudio.volume = newVolume / 100;
}


/*=========== Repeat / Shuffle ===========*/

const repeatBtn = wrapper.querySelector("#repeat-plist");

repeatBtn.addEventListener("click", () => {
  const getText = repeatBtn.innerText;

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


/*=========== What To Do After Song Ended ===========*/

mainAudio.addEventListener("ended", () => {
  const getText = repeatBtn.innerText;

  switch (getText) {
    case "repeat":
      nextMusic();
      break;

    case "repeat_one":
      mainAudio.currentTime = 0;
      playMusic();
      break;

    case "shuffle": {
      let randIndex;

      if (allMusic.length > 1) {
        do {
          randIndex = Math.floor(Math.random() * allMusic.length) + 1;
        } while (musicIndex === randIndex);
      } else {
        randIndex = 1;
      }

      musicIndex = randIndex;
      loadMusic(musicIndex);
      playMusic();
      playingSong();
      break;
    }
  }
});


/*=========== Music List ===========*/

/* Show Music List */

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


/* Close Music List */

closemoreMusic.addEventListener("click", () => {
  musicList.classList.remove("show");
  moreMusicBtn.focus();
});


const ulTag = wrapper.querySelector("ul");


/*=========== Create Music List ===========*/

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
    const totalSec = String(Math.floor(duration % 60)).padStart(2, "0");

    const formattedDuration = `${totalMin}:${totalSec}`;

    liAudioDurationTag.innerText = formattedDuration;
    liAudioDurationTag.setAttribute("t-duration", formattedDuration);
  });
}


/*=========== Update Currently Playing Song ===========*/

function playingSong() {
  const allLiTag = ulTag.querySelectorAll("li");

  for (let j = 0; j < allLiTag.length; j++) {
    const audioTag = allLiTag[j].querySelector(".audio-duration");

    if (allLiTag[j].classList.contains("playing")) {
      allLiTag[j].classList.remove("playing");

      const adDuration = audioTag.getAttribute("t-duration");
      audioTag.innerText = adDuration || "";
    }

    if (Number(allLiTag[j].getAttribute("li-index")) === musicIndex) {
      allLiTag[j].classList.add("playing");
      audioTag.innerText = "▶";
    }

    allLiTag[j].setAttribute("onclick", "clicked(this)");
  }
}


/*=========== Play Selected Song ===========*/

function clicked(element) {
  const getLiIndex = Number(element.getAttribute("li-index"));

  if (!getLiIndex) return;

  musicIndex = getLiIndex;

  loadMusic(musicIndex);
  playMusic();
  playingSong();
}


/*================================================
  GOOGLE TV / ANDROID TV REMOTE NAVIGATION
================================================*/


/* Player Controls */

const tvControls = [
  repeatBtn,
  prevBtn,
  playPauseBtn,
  nextBtn,
  moreMusicBtn
].filter(Boolean);


/* Make Player Controls Focusable */

tvControls.forEach(control => {
  control.setAttribute("tabindex", "0");
});


/* Volume Focus */

slider1.setAttribute("tabindex", "0");


/*=========== PROGRESS BAR ONLY FOCUS ===========*/

// Progress Area will NOT receive focus
progressArea.setAttribute("tabindex", "-1");

// Only the progress bar receives focus
progressBar.setAttribute("tabindex", "0");

progressBar.setAttribute("role", "slider");
progressBar.setAttribute("aria-label", "Music timeline");

progressBar.setAttribute("aria-valuemin", "0");


/* Prevent Timer Labels From Receiving Focus */

progressArea.querySelectorAll(".current-time, .max-duration").forEach(el => {
  el.setAttribute("tabindex", "-1");
});


/* Playlist Focus */

function preparePlaylistFocus() {
  closemoreMusic.setAttribute("tabindex", "0");

  ulTag.querySelectorAll("li").forEach(li => {
    li.setAttribute("tabindex", "0");
  });
}

preparePlaylistFocus();


/* Focus Play Button */

function focusPlayButton() {
  playPauseBtn.focus();
}


/* Get Visible Playlist Items */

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


/*=========== Remote Keyboard Navigation ===========*/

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


  /* Do Not Interfere Outside Player */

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
        const step = key === "ArrowRight" ? 10 : -10;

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


    /* Timeline Down -> Play Button */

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
        const direction = key === "ArrowDown" ? 1 : -1;

        const nextIndex = Math.max(
          0,
          Math.min(listItems.length - 1, current + direction)
        );

        listItems[nextIndex].focus();
      }

      return;
    }


    /* OK / Enter */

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

      slider1.focus();
      return;
    }

    if (
      key === "ArrowRight" ||
      key === "ArrowLeft"
    ) {
      e.preventDefault();
      e.stopPropagation();

      const direction = key === "ArrowRight" ? 1 : -1;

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
