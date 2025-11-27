import './AudioPlayerClass.js';
import { backgroundStart, backgroundStop } from './background.js';

window.addEventListener('load', () => {
  const playerForTheBeginning = document.querySelector('#player-for-the-beginning')
  const playerForSlapBassSolo = document.querySelector('#player-for-slap-bass-solo')
  const playerForViolaConcertoInEMinor1stMovement = document.querySelector('#player-for-electric-bass-concerto-in-e-minor-1st-movement');

  const allPlayers = [playerForTheBeginning, playerForSlapBassSolo, playerForViolaConcertoInEMinor1stMovement];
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
      player.flipPlayPauseButtonToPlay();
      currentlyPlayingPlayer ? pauseAllOtherAudioPlayers(player) : backgroundStart();
      setActivePlayer(player);
      currentlyPlayingPlayer = player;
    });

    player.audioElement.addEventListener('pause', () => {
      player.flipPlayPauseButtonToPause();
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
