class Player {
  isActive = false;

  #currentPlayTime;
  #totalPlayTime;
  #remainingPlayTime;

  #timelineCurrentTime;
  #timelineInteractionArea;

  #playPauseButton;
  #playIcon;
  #pauseIcon;

  #skipBackButton ;
  #skipForwardButton;

  #duration;
  #durationFloor;

  #pointerDownOnTimeLineInteractionArea = false;

  #newCurrentTime = null;
  #pendingSeeks = [];
  #processingSeeks = false;

  constructor(audioTitle) {
    this.audioTitle = audioTitle;
    this.audioElement = document.querySelector(`#${audioTitle}-audio-track`);

    this.#currentPlayTime = document.querySelector(`#current-play-time-for-${audioTitle}-audio-track`);
    this.#totalPlayTime = document.querySelector(`#total-play-time-for-${audioTitle}-audio-track`);
    this.#remainingPlayTime = document.querySelector(`#remaining-play-time-for-${audioTitle}-audio-track`);

    this.#timelineCurrentTime = document.querySelector(`#timeline-current-time-for-${audioTitle}-audio-track`);
    this.#timelineInteractionArea = document.querySelector(`#timeline-user-interaction-area-for-${audioTitle}-audio-track`);

    this.#playPauseButton = document.querySelector(`#play-pause-button-for-${audioTitle}-audio-track`);
    this.#playIcon = document.querySelector(`#play-pause-button-for-${audioTitle}-audio-track svg.play-icon`);
    this.#pauseIcon = document.querySelector(`#play-pause-button-for-${audioTitle}-audio-track svg.pause-icon`);

    this.#skipBackButton = document.querySelector(`#skip-back-button-for-${audioTitle}-audio-track`);
    this.#skipForwardButton = document.querySelector(`#skip-forward-button-for-${audioTitle}-audio-track`);

    //// Event Listeners ////

    // Timeline
    this.#timelineInteractionArea.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.#pointerDownOnTimeLineInteractionArea = true;
      const time = this.#getNewTimeFromTimelinePointerPosition(event);
      this.#updateDisplayedTimesAndTimeline(time);
    });
    
    window.addEventListener('pointermove', (event) => {
      event.preventDefault();
      if (this.#pointerDownOnTimeLineInteractionArea) {
        const time = this.#getNewTimeFromTimelinePointerPosition(event);
        this.#updateDisplayedTimesAndTimeline(time);
      };
    });
    
    window.addEventListener('pointerup', (event) => {
      event.preventDefault();
      if (this.#pointerDownOnTimeLineInteractionArea) {
        const time = this.#getNewTimeFromTimelinePointerPosition(event);
        this.#updateDisplayedTimesAndTimeline(time);
        this.#audioIsStopped() ? this.#newCurrentTime = time : this.#addPendingSeek('newTime', time);
        this.#pointerDownOnTimeLineInteractionArea = false;
      }
    });


    // Control Buttons
    this.#playPauseButton.addEventListener('pointerup', () => {
      this.#playPauseToggle();
    });

    this.#skipBackButton.addEventListener('pointerup', () => {
      this.#addSubtractTime(-10);
    });

    this.#skipForwardButton.addEventListener('pointerup', () => {
      this.#addSubtractTime(10);
    });


    // Keyboard
    document.addEventListener('keydown', (event) => {
      if (this.isActive) {
        if (event.code === 'Space') {
          this.#playPauseToggle();
        } else if (event.code === 'ArrowLeft') {
          this.#addSubtractTime(-10);
        } else if (event.code === 'ArrowRight') {
          this.#addSubtractTime(10);
        }
      }
    });

    
    
    // Audio
    this.audioElement.addEventListener('ended', () => this.pause());
    
    const initializeTimesStartTimeTimeout = performance.now() + 5000;
    const initializeTimes = () => {
      if (initializeTimesStartTimeTimeout >= performance.now()) {
        if (this.audioElement.duration) {
          this.#setInitialTimes();
        } else {
          requestAnimationFrame(initializeTimes);
        }
      } else {
        console.error('Time duration failed to initialize.');
      }
    }
    requestAnimationFrame(initializeTimes);
  }
  
  

  // Play and Pause
  #play = (toggleButtonIcon = true) => {
    this.audioElement.play()
      .then(() => {
        if (toggleButtonIcon) {
          this.#playPauseButton.classList.remove('paused');
          this.#playIcon.style.display = 'none';
          this.#pauseIcon.style.display = 'block';
        }
        requestAnimationFrame(() => this.#updateDisplayedTimesAndTimelineWhilePlaying());
      })
      .catch(error => {
        console.error(error);
        return
      });
  };

  pause = (toggleButtonIcon = true) => {
    if (toggleButtonIcon) {
      this.#playPauseButton.classList.add('paused');    
      this.#playIcon.style.display = 'block';
      this.#pauseIcon.style.display = 'none';
    }
    if (!this.audioElement.ended) this.audioElement.pause();
  };

  #playPauseToggle = (toggleButtonIcon) => {
    this.#useNewCurrentTimeIfNotNull();
    
    if (this.#playPauseButton.classList.contains('paused')) {
      this.#play(toggleButtonIcon);
    } else {
      this.pause(toggleButtonIcon);
    }
  };

  #audioIsStopped = () => this.audioElement.paused || this.audioElement.ended;



  //Time Calculations
  #calculateMinutesAndSeconds = (time) => {
    if (time < 0) time = 0;
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return { minutes, seconds };
  };

  #createTimeText = (time) => `${String(time.minutes)}:${String(time.seconds).padStart(2, '0')}`;

  #setInitialTimes = () => {
    this.#duration = this.audioElement.duration;
    this.#durationFloor = Math.floor(this.#duration);
    const totalTimeFloor = this.#calculateMinutesAndSeconds(this.#durationFloor);
    this.#totalPlayTime.innerText = this.#createTimeText(totalTimeFloor);
    this.#remainingPlayTime.innerText = this.#createTimeText(totalTimeFloor);
  };



  // Time and Timeline
  #getNewTimeFromTimelinePointerPosition = (event) => {
    const { left, width } = this.#timelineInteractionArea.getBoundingClientRect();
    if (!width) return 0;

    const timelineCoordinateX = event.clientX - left;
    const duration = Number.isFinite(this.#duration) ? this.#duration : 0;
    const time = timelineCoordinateX * duration / width;
    return this.#timeWithinDuration(time);
  }
  
  #updateDisplayedTimes = (time) => {
    const seconds = Math.floor(time);

    const displayedCurrentTime = this.#calculateMinutesAndSeconds(seconds);
    this.#currentPlayTime.innerText = this.#createTimeText(displayedCurrentTime);
    
    const displayedRemainingTime = this.#calculateMinutesAndSeconds(this.#durationFloor - seconds);
    this.#remainingPlayTime.innerText = this.#createTimeText(displayedRemainingTime);
  }

  #updateTimeline = (timelinePercent) => {
    this.#timelineCurrentTime.style.width = `${timelinePercent}%`;
  }

  #updateDisplayedTimesAndTimeline = (time) => {
    this.#updateDisplayedTimes(time);

    const timelinePercent = Number.isFinite(this.#duration) && this.#duration > 0 ? time / this.#duration * 100 : 0;
    this.#updateTimeline(timelinePercent);
  };

  #timeWithinDuration = (time) => {
    if (!Number.isFinite(time)) return 0;

    const duration = Number.isFinite(this.#duration) ? this.#duration : 0;

    if (time < 0) return 0;
    if (time > duration) return duration;
    return time;
  };
  
  #updateNewCurrentTime = (newTime) => {
    this.#newCurrentTime = this.#timeWithinDuration(newTime);
    this.#updateDisplayedTimesAndTimeline(this.#newCurrentTime);
  };
  
  #addPendingSeek = (type, time) => {
    const newSeek = { type, time };
    this.#pendingSeeks.push(newSeek);
  };

  #waitForNextSeek = () => {
    return new Promise((resolve) => {
      // Timeout if seeked event does not fire.
      const timeout = setTimeout(() => {
        this.audioElement.removeEventListener('seeked', onSeeked);
        resolve();
      }, 300);

      const onSeeked = () => {
        clearTimeout(timeout);
        resolve();
      }

      this.audioElement.addEventListener('seeked', onSeeked, { once: true });
    }); 
  };
  
  #usePendingSeek = async () => {
    if (this.#processingSeeks || this.#pendingSeeks.length === 0) return;
    this.#processingSeeks = true;

    try {
      while (this.#pendingSeeks.length > 0) {
        const currentSeek = this.#pendingSeeks.shift();
        const numericTime = currentSeek?.time;

        if (!Number.isFinite(numericTime)) {
          console.warn(`Seek time was invalid: ${numericTime}`);
          continue;
        } 

        switch (currentSeek.type) {
          case 'addSubtract':
            this.audioElement.currentTime = this.#timeWithinDuration(this.audioElement.currentTime + numericTime);
            break;
          case 'newTime':
            this.audioElement.currentTime = this.#timeWithinDuration(numericTime);
            break;
        }
        
        // Pending seeks are removed after seek confirmation to prevent currentTime from reverting back to previous
        // currentTime due to Safari desktop audio buffering. This was not necessary for Chrome or Firefox.
        await this.#waitForNextSeek();
      }
    } catch (error) {
      console.error(`There was a problem processing pending seeks:\n ${error}`);
    } finally {
      this.#processingSeeks = false;
    }
  };

  #addSubtractTime = (timeToAddOrSubtract) => {
    if (this.#audioIsStopped()) {
      const newTime = (this.#newCurrentTime === null ? this.audioElement.currentTime : this.#newCurrentTime) + timeToAddOrSubtract;
      this.#updateNewCurrentTime(newTime);
    } else {
      this.#addPendingSeek('addSubtract', timeToAddOrSubtract);
    }
  };
  
  #useNewCurrentTimeIfNotNull = () => {
    if (this.#newCurrentTime !== null) {
      if (!Number.isFinite(this.#newCurrentTime)) {
        console.warn(`newCurrentTime was not valid: ${this.#newCurrentTime}`);
        this.#newCurrentTime = null;
        return;
      }

      if (this.audioElement) {
        this.audioElement.currentTime = this.#timeWithinDuration(this.#newCurrentTime);
      }
      this.#newCurrentTime = null;
    }
  };
  
  #updateDisplayedTimesAndTimelineWhilePlaying = () => {
    this.#usePendingSeek();
    if (!this.#pointerDownOnTimeLineInteractionArea) this.#updateDisplayedTimesAndTimeline(this.audioElement.currentTime);
    if (!this.#audioIsStopped()) requestAnimationFrame(() => this.#updateDisplayedTimesAndTimelineWhilePlaying());
  };
}

export default Player;
