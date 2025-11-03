// Progress Line
const getMouseCoordinateX = (event) => event.clientX;
const getTouchCoordinateX = (event) => event.changedTouches[0].clientX;


const updateProgressLine = (xCoordinate = false) => {
  let progressRatio;
  
  if (xCoordinate === false) {
    progressRatio = (newCurrentTime !== null ? newCurrentTime : audioElementForTheBeginning.currentTime) / audioElementForTheBeginning.duration;
  } else {
    const { width, left } = timelineUserInteractionArea.getBoundingClientRect();
    xCoordinate -= left;
    if (xCoordinate < 0) xCoordinate = 0;
    if (xCoordinate > width) xCoordinate = width; 
    progressRatio = xCoordinate / width; 
  }
  
  if (mouseDownOnProgressLineClickTouchArea || touchStartOnProgressLineClickTouchArea) {
    updateDisplayedTimes(audioElementForTheBeginning.duration * progressRatio);
  } else if (audioElementForTheBeginning.paused && newCurrentTime !== null) {
    updateDisplayedTimes(newCurrentTime)
  } else {
    updateDisplayedTimes(audioElementForTheBeginning.currentTime);
  }
  
  const progressPercent = progressRatio * 100;
  timelineCurrentTime.style.width = `${progressPercent}%`;

  return progressRatio;
};

const updateProgressLineWithCurrentTime = () => {

};



// Time

const updateCurrentTimeByProgressRatio = (progressRatio) => {
  newCurrentTime = audioElementForTheBeginning.duration * progressRatio;
  if (!audioElementForTheBeginning.paused) {
    audioElementForTheBeginning.currentTime = newCurrentTime;
    newCurrentTime = null;
  }
};

const updateCurrentTimeByInterval = (intervalInSeconds) => {
  newCurrentTime = (newCurrentTime !== null ? newCurrentTime : audioElementForTheBeginning.currentTime) + intervalInSeconds;

  if (newCurrentTime < 0) newCurrentTime = 0;
  if (newCurrentTime > audioElementForTheBeginning.duration) newCurrentTime = audioElementForTheBeginning.duration;

  if (!audioElementForTheBeginning.paused) {
    audioElementForTheBeginning.currentTime = newCurrentTime;
    newCurrentTime = null;
  } else {
    updateProgressLine();
  }
};



// Control button event listeners



// Progress line event listeners
timelineUserInteractionArea.addEventListener('mousedown', (event) => {
  console.log(getMouseCoordinateX(event) - timelineUserInteractionArea.getBoundingClientRect().left)
  event.preventDefault();
  mouseDownOnProgressLineClickTouchArea = true;
  updateProgressLine(getMouseCoordinateX(event));
});

timelineUserInteractionArea.addEventListener('touchstart', (event) => {
  event.preventDefault();
  touchStartOnProgressLineClickTouchArea = true;
  updateProgressLine(getTouchCoordinateX(event));
});

window.addEventListener('mousemove', (event) => {
  event.preventDefault();
  if (mouseDownOnProgressLineClickTouchArea) updateProgressLine(getMouseCoordinateX(event));
});

window.addEventListener('touchmove', (event) => {
  event.preventDefault();
  if (touchStartOnProgressLineClickTouchArea) updateProgressLine(getTouchCoordinateX(event));
});

window.addEventListener('mouseup', (event) => {
  event.preventDefault();
  if (mouseDownOnProgressLineClickTouchArea) {
    const progressRatio = updateProgressLine(getMouseCoordinateX(event));
    updateCurrentTimeByProgressRatio(progressRatio);
    mouseDownOnProgressLineClickTouchArea = false;
  }
});

window.addEventListener('touchend', (event) => {
  event.preventDefault();
  if (touchStartOnProgressLineClickTouchArea) {
    const progressRatio = updateProgressLine(getTouchCoordinateX(event));
    updateCurrentTimeByProgressRatio(progressRatio);
    touchStartOnProgressLineClickTouchArea = false;
  }
});


audioElementForTheBeginning.addEventListener('ended', () => {
  playPauseButton.classList.add('paused');
  pauseIcon.style.display = 'none';
  playIcon.style.display = 'block'
  backgroundStop();
});
