// Progress Line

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

