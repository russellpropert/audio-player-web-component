const backgroundMask = document.querySelector('#background-mask');
const backgroundContainers = document.querySelectorAll('.background-container');
const backgrounds = document.querySelectorAll('.background');

let backgroundContainerTimeout;
let backgroundTimeout;

const backgroundStart = () => {
  clearTimeout(backgroundContainerTimeout);
  clearTimeout(backgroundTimeout);
  backgroundContainers.forEach(backgroundContainer => backgroundContainer.style.animationPlayState = 'running');
  backgrounds.forEach(background => background.style.animationPlayState = 'running');
  backgroundMask.style.opacity = 0;
};

const backgroundStop = () => {
  backgroundMask.style.opacity = .8;
  backgroundContainerTimeout = setTimeout(() => {
      backgroundContainers.forEach(backgroundContainer => backgroundContainer.style.animationPlayState = 'paused');
    }, 5000
  );
  backgroundTimeout = setTimeout(() => {
      backgrounds.forEach(background => background.style.animationPlayState = 'paused');
    }, 5000
  );
};

export { backgroundStart, backgroundStop };