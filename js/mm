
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


// Background color animation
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


/*========== Control ===========*/

mainAudio.addEventListener("play", changeBackgroundColor);
mainAudio.addEventListener("pause", changeBackgroundColor);

window.addEventListener("load", () => {
  loadMusic(musicIndex);
  playingSong();
});


function loadMusic(indexNumb) {
  musicName.innerText = allMusic[indexNumb - 1].name;
  musicArtist.innerText = allMusic[indexNumb - 1].artist;
  musicImg.src = allMusic[indexNumb - 1].img;
  mainAudio.src = allMusic[indexNumb - 1].src;
}


// Play music
function playMusic() {
  wrapper.classList.add("paused");
  playPauseBtn.querySelector("i").innerText = "pause";
  mainAudio.play();
}


// Pause music
function pauseMusic() {
  wrapper.classList.remove("paused");
  playPauseBtn.querySelector("i").innerText = "play_arrow";
  mainAudio.pause();
}


// Previous music
function prevMusic() {
  musicIndex--;

  musicIndex < 1
    ? musicIndex = allMusic.length
    : musicIndex = musicIndex;

  loadMusic(musicIndex);
  playMusic();
  playingSong();
}


// Next music
function nextMusic() {
  musicIndex++;

  musicIndex > allMusic.length
    ? musicIndex = 1
    : musicIndex = musicIndex;

  loadMusic(musicIndex);
  playMusic();
  playingSong();
}


// Play / Pause button
playPauseBtn.addEventListener("click", () => {
  const isMusicPlay = wrapper.classList.contains("paused");

  isMusicPlay ? pauseMusic() : playMusic();

  playingSong();
});


// Previous button
prevBtn.addEventListener("click", () => {
  prevMusic();
});


// Next button
nextBtn.addEventListener("click", () => {
  nextMusic();
});


// Update progress bar
mainAudio.addEventListener("timeupdate", (e) => {
  const currentTime = e.target.currentTime;
  const duration = e.target.duration;

  let progressWidth = (currentTime / duration) * 100;
  progressBar.style.width = `${progressWidth}%`;

  let musicCurrentTime = wrapper.querySelector(".current-time"),
    musicDuartion = wrapper.querySelector(".max-duration");

  mainAudio.addEventListener("loadeddata", () => {
    let mainAdDuration = mainAudio.duration;
    let totalMin = Math.floor(mainAdDuration / 60);
    let totalSec = Math.floor(mainAdDuration % 60);

    if (totalSec < 10) {
      totalSec = `0${totalSec}`;
    }

    musicDuartion.innerText = `${totalMin}:${totalSec}`;
  });

  let currentMin = Math.floor(currentTime / 60);
  let currentSec = Math.floor(currentTime % 60);

  if (currentSec < 10) {
    currentSec = `0${currentSec}`;
  }

  musicCurrentTime.innerText = `${currentMin}:${currentSec}`;
});


// Seek music by clicking progress bar
progressArea.addEventListener("click", (e) => {
  let progressWidth = progressArea.clientWidth;
  let clickedOffsetX = e.offsetX;
  let songDuration = mainAudio.duration;

  mainAudio.currentTime =
    (clickedOffsetX / progressWidth) * songDuration;

  playMusic();
  playingSong();
});


// Drag functionality
let isDragging = false;
let offsetX = 0;


progressBar.addEventListener("mousedown", (e) => {
  isDragging = true;
  offsetX = e.clientX - progressBar.getBoundingClientRect().left;
  mainAudio.pause();
});


document.addEventListener("mousemove", (e) => {
  if (isDragging) {
    let progressWidth = progressArea.clientWidth;
    let clickX = e.clientX - progressArea.getBoundingClientRect().left;
    let songDuration = mainAudio.duration;

    let newTime = (clickX / progressWidth) * songDuration;

    if (newTime >= 0 && newTime <= songDuration) {
      mainAudio.currentTime = newTime;
      updateProgressBar(newTime);
    }
  }
});


document.addEventListener("mouseup", () => {
  if (isDragging) {
    mainAudio.play();
    isDragging = false;
  }
});


// Update progress bar function
function updateProgressBar(currentTime) {
  let duration = mainAudio.duration;
  let progressWidth = (currentTime / duration) * 100;

  progressBar.style.width = `${progressWidth}%`;

  let musicCurrentTime = wrapper.querySelector(".current-time");

  let currentMin = Math.floor(currentTime / 60);
  let currentSec = Math.floor(currentTime % 60);

  if (currentSec < 10) {
    currentSec = `0${currentSec}`;
  }

  musicCurrentTime.innerText = `${currentMin}:${currentSec}`;
}


// Update progress while playing
mainAudio.addEventListener("timeupdate", (e) => {
  if (!isDragging) {
    let currentTime = e.target.currentTime;
    updateProgressBar(currentTime);
  }
});


/*=========== Volume ===========*/

var mainaudio = document.getElementById("mainaudio");
var slider1 = document.getElementById("slider1");
var display1 = document.getElementById("display1");


slider1.addEventListener("input", sliderActions);


function sliderActions() {
  var newVolume = slider1.value;

  display1.innerText = newVolume;
  mainaudio.volume = newVolume / 100;
}


/*=========== Repeat / Shuffle ===========*/

const repeatBtn = wrapper.querySelector("#repeat-plist");

repeatBtn.addEventListener("click", () => {
  let getText = repeatBtn.innerText;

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


// What to do after song ended
mainAudio.addEventListener("ended", () => {
  let getText = repeatBtn.innerText;

  switch (getText) {
    case "repeat":
      nextMusic();
      break;

    case "repeat_one":
      mainAudio.currentTime = 0;
      loadMusic(musicIndex);
      playMusic();
      break;

    case "shuffle":
      let randIndex;

      do {
        randIndex = Math.floor(Math.random() * allMusic.length) + 1;
      } while (musicIndex == randIndex);

      musicIndex = randIndex;

      loadMusic(musicIndex);
      playMusic();
      playingSong();
      break;
  }
});


/*=========== Music List ===========*/

// Show music list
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


// Close music list
closemoreMusic.addEventListener("click", () => {
  musicList.classList.remove("show");
  moreMusicBtn.focus();
});


const ulTag = wrapper.querySelector("ul");


// Create music list
for (let i = 0; i < allMusic.length; i++) {

  let liTag = `<li li-index="${i + 1}">
                <div class="row">
                  <span>${allMusic[i].name}</span>
                  <p>${allMusic[i].artist}</p>
                </div>
                <span id="${allMusic[i].img}" class="audio-duration"></span>
                <audio class="${allMusic[i].src}" src="songs/${allMusic[i].src}.mp3"></audio>
              </li>`;

  ulTag.insertAdjacentHTML("beforeend", liTag);

  let liAudioDuartionTag =
    ulTag.querySelector(`li[li-index="${i + 1}"] .audio-duration`);

  let liAudioTag =
    ulTag.querySelector(`li[li-index="${i + 1}"] .audio-duration`);

  liAudioTag.addEventListener("loadeddata", () => {
    let duration = liAudioTag.duration;
    let totalMin = Math.floor(duration / 60);
    let totalSec = Math.floor(duration % 60);

    if (totalSec < 10) {
      totalSec = `0${totalSec}`;
    }

    liAudioDuartionTag.innerText = `${totalMin}:${totalSec}`;

    liAudioDuartionTag.setAttribute(
      "t-duration",
      `${totalMin}:${totalSec}`
    );
  });
}


// Update currently playing song in list
function playingSong() {
  const allLiTag = ulTag.querySelectorAll("li");

  for (let j = 0; j < allLiTag.length; j++) {
    let audioTag = allLiTag[j].querySelector(".audio-duration");

    if (allLiTag[j].classList.contains("playing")) {
      allLiTag[j].classList.remove("playing");

      let adDuration = audioTag.getAttribute("t-duration");
      audioTag.innerText = adDuration;
    }

    if (allLiTag[j].getAttribute("li-index") == musicIndex) {
      allLiTag[j].classList.add("playing");
      audioTag.innerText = "▶";
    }

    allLiTag[j].setAttribute("onclick", "clicked(this)");
  }
}


// Play selected song from list
function clicked(element) {
  let getLiIndex = element.getAttribute("li-index");

  musicIndex = getLiIndex;

  loadMusic(musicIndex);
  playMusic();
  playingSong();
}


/*================================================
  GOOGLE TV / ANDROID TV REMOTE NAVIGATION
================================================*/


// Player controls
const tvControls = [
  repeatBtn,
  prevBtn,
  playPauseBtn,
  nextBtn,
  moreMusicBtn
].filter(Boolean);


// Make player controls focusable
tvControls.forEach(control => {
  control.setAttribute("tabindex", "0");
});


// Volume scale focus
slider1.setAttribute("tabindex", "0");


// Focus the complete timeline area, not the time labels
progressArea.setAttribute("tabindex", "0");
progressBar.setAttribute("tabindex", "-1");

progressArea.setAttribute("role", "group");
progressArea.setAttribute("aria-label", "Music timeline");


// Prevent time labels from receiving focus
progressArea.querySelectorAll(".current-time, .max-duration").forEach(el => {
  el.setAttribute("tabindex", "-1");
});


// Playlist focus
function preparePlaylistFocus() {
  closemoreMusic.setAttribute("tabindex", "0");

  ulTag.querySelectorAll("li").forEach(li => {
    li.setAttribute("tabindex", "0");
  });
}

preparePlaylistFocus();


// Focus Play button
function focusPlayButton() {
  playPauseBtn.focus();
}


// Get visible playlist items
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


// Remote keyboard navigation
document.addEventListener("keydown", function(e) {

  const key = e.key;
  const active = document.activeElement;


  // Back / Escape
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


  // Do not interfere with elements outside player
  if (
    active !== document.body &&
    active !== document.documentElement &&
    !wrapper.contains(active)
  ) {
    return;
  }


  /*--------------------------------
    TIMELINE / PROGRESS AREA
  --------------------------------*/

  if (active === progressArea) {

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


    // Timeline Down -> Play button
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

    // Volume Up -> Complete timeline area
    if (key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();

      progressArea.focus();
      return;
    }


    // Volume Down -> Play button
    if (key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();

      focusPlayButton();
      return;
    }

    // Left / Right handled by native volume slider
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


    // Up / Down -> Select playlist item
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


    // OK / Enter -> Play selected song or close list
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

    // Any player button Up -> Volume scale
    if (key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();

      slider1.focus();
      return;
    }


    // Left / Right -> Other player buttons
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


    // Activate selected player control
    if (
      wrapper.contains(active) &&
      active !== progressArea &&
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
