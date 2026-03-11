const defaultBoard = {
  teamA: 'Team A',
  teamB: 'Team B',
  scoreA: 0,
  scoreB: 0,
  matchType: 'Kabaddi Match',
  visible: true
};

function getRoom(type) {
  return localStorage.getItem(type === 'display' ? 'kabaddiRoomDisplay' : 'kabaddiRoomControl') || '';
}
function setRoom(roomId, type) {
  localStorage.setItem(type === 'display' ? 'kabaddiRoomDisplay' : 'kabaddiRoomControl', roomId);
}

// -------- CONTROL PAGE --------
if(document.body.classList.contains('control-page')) {
  const roomInput = document.getElementById('roomIdInput');
  const createRoomBtn = document.getElementById('createRoomBtn');
  const joinedInfo = document.getElementById('joinedInfo');
  const joinedRoom = document.getElementById('joinedRoom');
  const leaveRoomBtn = document.getElementById('leaveRoomBtn');
  const controlFields = document.getElementById('controlFields');
  const scoreControlSection = document.getElementById('scoreControlSection');
  const actionsSection = document.getElementById('actionsSection');
  let board = {...defaultBoard};

  let dataKey = null;
  let channel = null;
  let roomId = getRoom('control');

  function setupRoomUI() {
    if (roomId) {
      roomInput.style.display = 'none';
      createRoomBtn.style.display = 'none';
      joinedInfo.style.display = 'block';
      joinedRoom.textContent = 'Joined Room: ' + roomId;
      controlFields.style.display = '';
      scoreControlSection.style.display = '';
      actionsSection.style.display = '';
    } else {
      roomInput.style.display = '';
      createRoomBtn.style.display = '';
      joinedInfo.style.display = 'none';
      controlFields.style.display = 'none';
      scoreControlSection.style.display = 'none';
      actionsSection.style.display = 'none';
    }
  }

  function setupRoom() {
    roomId = roomInput.value.trim();
    if(!roomId) {
      alert('Enter a valid Room ID!');
      return;
    }
    setRoom(roomId,'control');
    dataKey = 'kabaddi-scoreboard-' + roomId;
    channel = new BroadcastChannel('kabaddi-room-' + roomId);
    board = getBoardState();
    updateUI();
    setupRoomUI();
    listenBroadcast();
  }
  createRoomBtn.addEventListener('click', setupRoom);
  leaveRoomBtn.addEventListener('click', () => {
    setRoom('', 'control');
    roomId = '';
    setupRoomUI();
  });
  setupRoomUI();
  if(roomId) {
    dataKey = 'kabaddi-scoreboard-' + roomId;
    channel = new BroadcastChannel('kabaddi-room-' + roomId);
    board = getBoardState();
    updateUI();
    listenBroadcast();
  }

  function setBoardState(data) {
    if (dataKey) {
      localStorage.setItem(dataKey, JSON.stringify(data));
      if (channel) channel.postMessage(data);
    }
  }
  function getBoardState() {
    if (dataKey) {
      let b = localStorage.getItem(dataKey);
      return b ? JSON.parse(b) : {...defaultBoard};
    }
    return {...defaultBoard};
  }
  const teamAInput = document.getElementById('teamAInput');
  const teamBInput = document.getElementById('teamBInput');
  const matchTypeInput = document.getElementById('matchTypeInput');
  const showBoardToggle = document.getElementById('showBoardToggle');
  const scoreA = document.getElementById('scoreA');
  const scoreB = document.getElementById('scoreB');
  const incA = document.getElementById('incA');
  const decA = document.getElementById('decA');
  const incB = document.getElementById('incB');
  const decB = document.getElementById('decB');
  const resetBtn = document.getElementById('resetBtn');
  const openDisplayBtn = document.getElementById('openDisplayBtn');

  function updateUI() {
    teamAInput.value = board.teamA;
    teamBInput.value = board.teamB;
    matchTypeInput.value = board.matchType === 'Kabaddi Match' ? '' : board.matchType;
    showBoardToggle.checked = !!board.visible;
    scoreA.textContent = board.scoreA;
    scoreB.textContent = board.scoreB;
  }
  if(roomId) updateUI();

  [teamAInput, teamBInput, matchTypeInput].forEach(input => {
    input.addEventListener('input', () => {
      board.teamA = teamAInput.value.trim() || 'Team A';
      board.teamB = teamBInput.value.trim() || 'Team B';
      board.matchType = matchTypeInput.value.trim() ? matchTypeInput.value.trim() : 'Kabaddi Match';
      setBoardState(board);
      updateUI();
    });
  });

  showBoardToggle.addEventListener('change', () => {
    board.visible = showBoardToggle.checked;
    setBoardState(board);
  });

  incA.addEventListener('click', () => {
    board.scoreA++;
    setBoardState(board);
    updateUI();
  });
  decA.addEventListener('click', () => {
    if(board.scoreA > 0) board.scoreA--;
    setBoardState(board);
    updateUI();
  });
  incB.addEventListener('click', () => {
    board.scoreB++;
    setBoardState(board);
    updateUI();
  });
  decB.addEventListener('click', () => {
    if(board.scoreB > 0) board.scoreB--;
    setBoardState(board);
    updateUI();
  });
  resetBtn.addEventListener('click', () => {
    if(confirm('Reset scores?')) {
      board.scoreA = 0;
      board.scoreB = 0;
      setBoardState(board);
      updateUI();
    }
  });
  openDisplayBtn.addEventListener('click', () => {
    window.open('display.html', '_blank', 'width=950,height=650');
  });

  window.addEventListener('storage', () => {
    board = getBoardState();
    updateUI();
  });

  function listenBroadcast() {
    if(channel) {
      channel.onmessage = e => {
        board = e.data;
        updateUI();
      };
    }
  }
}

// -------- DISPLAY PAGE --------
if(document.body.classList.contains('display-page')) {
  const roomInput = document.getElementById('roomIdDisplayInput');
  const joinRoomBtn = document.getElementById('joinRoomBtn');
  const joinedDisplayInfo = document.getElementById('joinedDisplayInfo');
  const joinedRoomDisplay = document.getElementById('joinedRoomDisplay');
  const leaveRoomDisplayBtn = document.getElementById('leaveRoomDisplayBtn');
  const scoreboard = document.querySelector('.scoreboard');
  let board = {...defaultBoard};

  let dataKey = null;
  let channel = null;
  let roomId = getRoom('display');

  function setupRoomUI() {
    if (roomId) {
      roomInput.style.display = 'none';
      joinRoomBtn.style.display = 'none';
      joinedDisplayInfo.style.display = 'block';
      joinedRoomDisplay.textContent = 'Joined Room: ' + roomId;
      scoreboard.style.display = 'flex';
    } else {
      roomInput.style.display = '';
      joinRoomBtn.style.display = '';
      joinedDisplayInfo.style.display = 'none';
      scoreboard.style.display = 'none';
    }
  }

  function setupRoom() {
    roomId = roomInput.value.trim();
    if(!roomId) {
      alert('Enter a valid Room ID!');
      return;
    }
    setRoom(roomId, 'display');
    dataKey = 'kabaddi-scoreboard-' + roomId;
    channel = new BroadcastChannel('kabaddi-room-' + roomId);
    board = getBoardState();
    updateDisplay();
    setupRoomUI();
    listenBroadcast();
  }
  joinRoomBtn.addEventListener('click', setupRoom);
  leaveRoomDisplayBtn.addEventListener('click', () => {
    setRoom('', 'display');
    roomId = '';
    setupRoomUI();
  });
  setupRoomUI();
  if(roomId) {
    dataKey = 'kabaddi-scoreboard-' + roomId;
    channel = new BroadcastChannel('kabaddi-room-' + roomId);
    board = getBoardState();
    updateDisplay();
    listenBroadcast();
  }

  function getBoardState() {
    if (dataKey) {
      let b = localStorage.getItem(dataKey);
      return b ? JSON.parse(b) : {...defaultBoard};
    }
    return {...defaultBoard};
  }

  const teamAName = document.getElementById('teamAName');
  const teamBName = document.getElementById('teamBName');
  const scoreAValue = document.getElementById('scoreAValue');
  const scoreBValue = document.getElementById('scoreBValue');
  const matchTypeLabel = document.getElementById('matchTypeLabel');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const toggleBgBtn = document.getElementById('toggleBgBtn');

  function updateDisplay() {
    teamAName.textContent = board.teamA;
    teamBName.textContent = board.teamB;
    scoreAValue.textContent = board.scoreA;
    scoreBValue.textContent = board.scoreB;
    matchTypeLabel.textContent = board.matchType;
    scoreboard.style.display = board.visible ? 'flex' : 'none';
  }
  if(roomId) updateDisplay();

  window.addEventListener('storage', () => {
    board = getBoardState();
    updateDisplay();
  });

  function listenBroadcast() {
    if(channel) {
      channel.onmessage = e => {
        board = e.data;
        updateDisplay();
      };
    }
  }

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  });

  toggleBgBtn.addEventListener('click', () => {
    document.body.classList.toggle('transparent-bg');
  });
}