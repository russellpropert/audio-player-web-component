class AudioPlayer extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'src'];
  }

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

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    this.shadowRoot.innerHTML = `
      <style>

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
      
        .player {
          display: grid;
          grid-template-columns: 1fr;
          justify-items: center;
          row-gap: 1.5rem;
        }

        h2 {
          text-align: center;
        }

        h2 sup {
          font-size: .75rem;
          vertical-align: super;
          line-height: 0;
        }



        /* Progress Bar */
        .progress-bar {
          --progress-bar-height: 2.75rem;
          border-radius: calc(var(--progress-bar-height) / 2);
          background-color: white;
          color: black;
          padding-inline: 1.25rem;
          display: flex;
          align-items: center;
          column-gap: 1rem;
          z-index: 1;
        }



        /* Progress Bar Times */
        .progress-bar .play-time {
          padding-block-start: .125rem;
          display: flex;
          align-items: center;
          column-gap: .125rem;
        }

        .progress-bar .current-and-total-time {
          flex: 1 0 5rem;
          justify-content: end;
        }

        .progress-bar .remaining-time {
          flex: 1 0 3rem;
          justify-content: start;
        }

        .progress-bar .progress-bar-time {
          display: flex;
          align-items: center;
          font-size: 1rem;
        }



        /* Timeline */
        .progress-bar .timeline {
          --timeline-height: .5rem;
          --timeline-radius: calc(var(--timeline-height) / 2);
          --timeline-radius-negative: calc(-1 * var(--timeline-radius));
          --timeline-current-time-background-color: black;
          position: relative;
          width: 20rem;
          height: var(--progress-bar-height);
          display: flex;
          align-items: center;
        }

        .progress-bar .timeline .timeline-user-interaction-area {
          position: absolute;
          left: 0;
          top: 0;
          margin-inline: var(--timeline-radius);
          width: calc(100% - var(--timeline-height));
          height: 100%;
          background-color: transparent;
          z-index: 2;
        }

        .progress-bar .timeline .timeline-frame {
          position: relative;
          background-color: grey;
          width: 100%;
          height: var(--timeline-height);
          padding-inline: var(--timeline-radius);
          border-radius: var(--timeline-radius);
          overflow: hidden;
        }

        .progress-bar .timeline .timeline-frame .timeline-current-time {
          position: relative;
          width: 0;
          height: var(--timeline-height);
          background-color: var(--timeline-current-time-background-color);
        }

        .progress-bar .timeline .timeline-frame .timeline-current-time .timeline-point {
          position: absolute;
          width: var(--timeline-height);
          height: var(--timeline-height);
          background-color: var(--timeline-current-time-background-color);
          border-radius: 50%;
        }

        .progress-bar .timeline .timeline-frame .timeline-current-time .timeline-left-side-filler {
          left: var(--timeline-radius-negative);
          top: 0;
        }

        .progress-bar .timeline .timeline-frame .timeline-current-time .play-head {
          right: var(--timeline-radius-negative);
          top: 0;
        }



        /* Playback Controls */
        .playback-controls {
          display: flex;
          column-gap: 2rem;
          justify-content: center;
          align-items: center;
        }

        button {
          font-size: 1rem;
          border: 1px solid white;
          border-radius: 50%;
          background-color: rgb(211, 221, 244);
          display: grid;
          place-content: center;
          cursor: pointer;
          touch-action: manipulation;
          --webkit-ta-highlight-color: transparent;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
        }

        button.play-pause {
          width: 4rem;
          height: 4rem;
        }

        button.play-pause svg.play-icon {
          display: block;
          padding-inline-start: .4rem;
          width: 3rem;
          height: auto;
        }

        button.play-pause svg.pause-icon {
          display: none;
          width: 3rem;
          height: auto;
        }

        button.skip {
          width: 2.5rem;
          height: 2.5rem;
          overflow: hidden;
        }

        button svg {
          width: 2rem;
          height: auto;
        }

      </style>

      <div class="player">
        <h2 id="title"></h2>

        <!-- Audio for The Beginning -->
        <audio id="audio-track" type="'audio/mpeg">
          <p id="audioErrorMessage">Your browser does not support this audio format.  <a href="./audio/the_beginning.mp3">Link to "The Beginning".</a></p>
        </audio>

        <!-- Progress bar for The Beginning Audio Track -->
        <div class="progress-bar">

          <div class="play-time current-and-total-time">
            <div id="current-play-time" class="progress-bar-time">0:00</div>
            <div>/</div>
            <div id="total-play-time" class="progress-bar-time">0:00</div>
          </div>

          <div class="timeline">
            <div id="timeline-user-interaction-area" class="timeline-user-interaction-area"></div>
            <div class="timeline-frame">
              <div id="timeline-current-time" class="timeline-current-time">
                <div class="timeline-point timeline-left-side-filler"></div>
                <div class="timeline-point play-head"></div>
              </div>
            </div>
          </div>

          <div class="play-time remaining-time">
            <div>-</div>
            <div id="remaining-play-time" class="progress-bar-time">0:00</div>
          </div>

        </div>


        <!-- Playback controls for The Beginning -->
        <div class="playback-controls">
          <button id="skip-back-button" class="skip skip-back">
            <?xml version="1.0" encoding="utf-8"?>
            <svg class="skip-back-icon" width="800px" height="800px" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" stroke-width="3" stroke="#000000" fill="none">
              <polyline points="9.57 15.41 12.17 24.05 20.81 21.44" stroke-linecap="round"/>
              <path d="M26.93,41.41V23a.09.09,0,0,0-.16-.07s-2.58,3.69-4.17,4.78" stroke-linecap="round"/>
              <rect x="32.19" y="22.52" width="11.41" height="18.89" rx="5.7"/>
              <path d="M12.14,23.94a21.91,21.91,0,1,1-.91,13.25" stroke-linecap="round"/>
            </svg>
          </button>

          <button id="play-pause-button" class="play-pause paused">
            <?xml version="1.0"?><!DOCTYPE svg  PUBLIC '-//W3C//DTD SVG 1.1//EN'  'http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd'>
            <svg height="512px" class="play-icon" style="enable-background:new 0 0 512 512;" version="1.1" viewBox="0 0 512 512" width="512px" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
              <path d="M405.2,232.9L126.8,67.2c-3.4-2-6.9-3.2-10.9-3.2c-10.9,0-19.8,9-19.8,20H96v344h0.1c0,11,8.9,20,19.8,20  c4.1,0,7.5-1.4,11.2-3.4l278.1-165.5c6.6-5.5,10.8-13.8,10.8-23.1C416,246.7,411.8,238.5,405.2,232.9z"/>
            </svg>
            
            <?xml version="1.0"?>
            <svg height="32" class="pause-icon" viewBox="0 0 32 32" width="32" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <style>.cls-1{fill:none;}</style>
              </defs>
              <title/>
              <path d="M12,6H10A2,2,0,0,0,8,8V24a2,2,0,0,0,2,2h2a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2Z"/>
              <path d="M22,6H20a2,2,0,0,0-2,2V24a2,2,0,0,0,2,2h2a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2Z"/>
              <rect class="cls-1" data-name="&lt;Transparent Rectangle&gt;" height="32" id="_Transparent_Rectangle_" width="32"/>
            </svg>
          </button>

          <button id="skip-forward-button" class="skip skip-forward">
            <?xml version="1.0" encoding="utf-8"?>
            <svg class="skip-forward-icon" width="800px" height="800px" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" stroke-width="3" stroke="#000000" fill="none">
              <polyline points="54.43 15.41 51.83 24.05 43.19 21.44" stroke-linecap="round"/>
              <path d="M25,41.41V23a.09.09,0,0,0-.16-.07s-2.58,3.69-4.17,4.78" stroke-linecap="round"/>
              <rect x="30" y="22.52" width="11.41" height="18.89" rx="5.7"/>
              <path d="M51.86,23.94a21.91,21.91,0,1,0,.91,13.25" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

      </div>
      
    `;

    this.audioElement = this.shadowRoot.querySelector('#audio-track');

    this.#currentPlayTime = this.shadowRoot.querySelector('#current-play-time');
    this.#totalPlayTime = this.shadowRoot.querySelector('#total-play-time');
    this.#remainingPlayTime = this.shadowRoot.querySelector('#remaining-play-time');

    this.#timelineCurrentTime = this.shadowRoot.querySelector('#timeline-current-time');
    this.#timelineInteractionArea = this.shadowRoot.querySelector('#timeline-user-interaction-area');

    this.#playPauseButton = this.shadowRoot.querySelector('#play-pause-button');
    this.#playIcon = this.shadowRoot.querySelector('#play-pause-button svg.play-icon');
    this.#pauseIcon = this.shadowRoot.querySelector('#play-pause-button svg.pause-icon');

    this.#skipBackButton = this.shadowRoot.querySelector('#skip-back-button');
    this.#skipForwardButton = this.shadowRoot.querySelector('#skip-forward-button');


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
    this.#playPauseButton.addEventListener('click', (event) => {
      this.#playPauseToggle();
      try {
        if (event && event.pointerType && event.pointerType !== 'keyboard') this.#playPauseButton.blur();
      } catch (error) {
        console.error(error);
      }
    });


    this.#skipBackButton.addEventListener('click', (event) => {
      this.#addSubtractTime(-10);
      try {
        if (event && event.pointerType && event.pointerType !== 'keyboard') this.#skipBackButton.blur();
      } catch (error) {
        console.error(error);
      }
    });


    this.#skipForwardButton.addEventListener('click', (event) => {
      this.#addSubtractTime(10);
      try {
        if (event && event.pointerType && event.pointerType !== 'keyboard') this.#skipForwardButton.blur();
      } catch (error) {
        console.error(error);
      }
    });



    // Keyboard
    document.addEventListener('keydown', (event) => {
      if (this.isActive) {
        if (event.code === 'Space') {
          event.preventDefault(); 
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
  

  // Lifecycle Callbacks
  connectedCallback() {
    this.#updateFromAttributes();
  }

  attributeChangedCallback() {
    this.#updateFromAttributes();
  }

  #updateFromAttributes() {
    if (this.hasAttribute('title')) {
      const audioTitle = this.shadowRoot.querySelector('#title');
      audioTitle.innerHTML = this.getAttribute('title');
    }

    if (this.hasAttribute('src')) {
      this.audioElement.src = this.getAttribute('src');
    }
  }



  // Play and Pause
  flipPlayPauseButtonToPlay = () => {
    if (this.#playPauseButton.classList.contains('paused')) {
      this.#playPauseButton.classList.remove('paused');
      this.#playIcon.style.display = 'none';
      this.#pauseIcon.style.display = 'block';
    }
  };

  #play = () => {
    this.audioElement.play()
      .then(() => {
        requestAnimationFrame(() => this.#updateDisplayedTimesAndTimelineWhilePlaying());
      })
      .catch(error => {
        console.error(error);
      });
  };

  flipPlayPauseButtonToPause = () => {
    if (!this.#playPauseButton.classList.contains('paused')) {
      this.#playPauseButton.classList.add('paused');    
      this.#playIcon.style.display = 'block';
      this.#pauseIcon.style.display = 'none';
    }
  }

  pause = () => {
    if (!this.audioElement.ended) this.audioElement.pause();
  };

  #playPauseToggle = () => {
    this.#useNewCurrentTimeIfNotNull();
    
    if (this.#playPauseButton.classList.contains('paused')) {
      this.#play();
    } else {
      this.pause();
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
        this.audioElement.currentTime = this.#newCurrentTime !== this.#duration ? this.#timeWithinDuration(this.#newCurrentTime) : 0;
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

customElements.define('audio-player', AudioPlayer);
