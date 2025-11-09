import { backgroundStart, backgroundStop } from './background.js';
import Player from './PlayerClass.js';

window.addEventListener('load', () => {
  const playerForTheBeginning = new Player('the-beginning');
  const playerForViolaConcertoInEMinor1stMovement = new Player('electric-bass-concerto-in-e-minor-1st-movement');

  const allPlayers = [playerForTheBeginning, playerForViolaConcertoInEMinor1stMovement];
  allPlayers[0].isActive = true;

  let currentlyPlayingPlayer = null;

  const pauseAllOtherAudioPlayers = (player) => allPlayers.forEach((playerToPause) => {
    if (playerToPause !== player) playerToPause.pause();
  });

  const setActivePlayer = (player) => allPlayers.forEach((playerToMakeInactive) => {
    playerToMakeInactive.isActive = playerToMakeInactive === player ? true : false;
  });

  allPlayers.forEach((player) => {
    player.audioElement.addEventListener('play', () => {
      currentlyPlayingPlayer ? pauseAllOtherAudioPlayers(player) : backgroundStart();
      setActivePlayer(player);
      currentlyPlayingPlayer = player;
    });

    player.audioElement.addEventListener('pause', () => {
      if (player === currentlyPlayingPlayer) {
        currentlyPlayingPlayer = null;
        backgroundStop();
      };
    });
  });

  // Loading screen
  const loadingSplash = document.querySelector('#loading-splash');
  loadingSplash.style.display = 'none';
  
  // Screen reveal
  const loadingMask = document.querySelector('#loading-mask');
  loadingMask.style.backgroundColor = 'transparent'
  setTimeout(() => { loadingMask.style.display = 'none'}, 1000);
});
