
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
});


// Close music list
closemoreMusic.addEventListener("click", () => {
  moreMusicBtn.click();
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

// Make controls focusable
const tvControls = [
  repeatBtn,
  prevBtn,
  playPauseBtn,
  nextBtn,
  moreMusicBtn,
  slider1
];

tvControls.forEach((control) => {
  if (control) {
    control.setAttribute("tabindex", "0");
  }
});


// Make playlist items focusable
function preparePlaylistFocus() {
  if (closemoreMusic) {
    closemoreMusic.setAttribute("tabindex", "0");
  }

  ulTag.querySelectorAll("li").forEach((li) => {
    li.setAttribute("tabindex", "0");
  });
}

preparePlaylistFocus();


// Focus design
if (!document.getElementById("tv-remote-focus-style")) {
  const tvStyle = document.createElement("style");

  tvStyle.id = "tv-remote-focus-style";

  tvStyle.textContent = `
    .wrapper :focus {
      outline: 3px solid #00e5ff !important;
      outline-offset: 4px;
      border-radius: 8px;
    }

    .wrapper li:focus {
      background: rgba(0, 229, 255, 0.20) !important;
    }

    .wrapper button:focus,
    .wrapper input:focus {
      outline: 3px solid #00e5ff !important;
      outline-offset: 4px;
    }
  `;

  document.head.appendChild(tvStyle);
}


// Get available controls
function getTVItems() {
  preparePlaylistFocus();

  let items = tvControls.filter((el) => {
    return el &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== "hidden" &&
      !el.disabled;
  });

  // Add playlist controls when playlist is open
  if (musicList.classList.contains("show")) {

    if (
      closemoreMusic &&
      closemoreMusic.getClientRects().length > 0
    ) {
      items.push(closemoreMusic);
    }

    ulTag.querySelectorAll("li").forEach((li) => {
      if (
        li.getClientRects().length > 0 &&
        getComputedStyle(li).visibility !== "hidden"
      ) {
        items.push(li);
      }
    });
  }

  return items;
}


// Remote keyboard navigation
document.addEventListener("keydown", function (e) {

  const key = e.key;

  // Back / Escape button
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


  // Arrow navigation
  const arrowKeys = [
    "ArrowRight",
    "ArrowLeft",
    "ArrowUp",
    "ArrowDown"
  ];

  if (arrowKeys.includes(key)) {

    const activeElement = document.activeElement;

    // Do not interfere with elements outside the player
    if (
      activeElement !== document.body &&
      activeElement !== document.documentElement &&
      !wrapper.contains(activeElement)
    ) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    const items = getTVItems();

    if (!items.length) return;

    let currentIndex = items.indexOf(activeElement);

    if (currentIndex === -1) {
      currentIndex = 0;
    } else if (
      key === "ArrowRight" ||
      key === "ArrowDown"
    ) {
      currentIndex = (currentIndex + 1) % items.length;
    } else {
      currentIndex =
        (currentIndex - 1 + items.length) % items.length;
    }

    items[currentIndex].focus();

    return;
  }


  // OK / Enter button
  if (
    key === "Enter" ||
    key === "NumpadEnter" ||
    e.keyCode === 13
  ) {

    const activeElement = document.activeElement;

    // First OK focuses the first player control
    if (
      activeElement === document.body ||
      activeElement === document.documentElement
    ) {
      e.preventDefault();

      const items = getTVItems();

      if (items.length) {
        items[0].focus();
      }

      return;
    }

    // Activate selected player control
    if (wrapper.contains(activeElement)) {
      e.preventDefault();
      e.stopPropagation();

      if (typeof activeElement.click === "function") {
        activeElement.click();
      }
    }
  }

}, true);
