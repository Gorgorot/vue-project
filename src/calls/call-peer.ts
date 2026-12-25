import type { PeerEvents } from './call.types';

const iceServers = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export function createPeer(events: PeerEvents) {
  const peer = new RTCPeerConnection({ iceServers });
  const remoteStream = new MediaStream();

  peer.ontrack = ({ track }) => {
    if (track.kind !== 'audio') {
      return;
    }

    remoteStream.addTrack(track);
    events.onRemoteStream(remoteStream);
  };

  peer.onconnectionstatechange = () => {
    events.onConnectionChange(peer.connectionState);
  };

  return peer;
}

export async function openMicrophone(deviceId?: string) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      deviceId: deviceId ? { exact: deviceId } : undefined,
    },
  });

  const [track] = stream.getAudioTracks();

  if (!track) {
    throw new DOMException('Микрофон не найден.', 'NotFoundError');
  }

  return track;
}

export async function connectMicrophone(peer: RTCPeerConnection) {
  const track = await openMicrophone();

  try {
    return peer.addTrack(track);
  } catch (error) {
    // Звонок мог завершиться, пока браузер запрашивал разрешение.
    track.stop();
    throw error;
  }
}

function waitForCandidates(peer: RTCPeerConnection): Promise<void> {
  if (peer.iceGatheringState === 'complete') {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    // Если один из STUN-серверов недоступен, используем уже собранные адреса.
    const timeout = window.setTimeout(finish, 6000);

    function finish() {
      window.clearTimeout(timeout);
      peer.removeEventListener('icegatheringstatechange', checkState);
      resolve();
    }

    function checkState() {
      if (peer.iceGatheringState === 'complete') {
        finish();
      }
    }

    peer.addEventListener('icegatheringstatechange', checkState);
  });
}

export async function createLocalDescription(peer: RTCPeerConnection) {
  // При наличии удалённого offer браузер создаст answer, иначе создаст offer.
  await peer.setLocalDescription();
  await waitForCandidates(peer);

  const sdp = peer.localDescription?.sdp;

  if (!sdp || !sdp.includes('a=candidate:')) {
    throw new DOMException('Нет доступных ICE-кандидатов.', 'NetworkError');
  }

  return sdp;
}

export function closePeer(peer: RTCPeerConnection) {
  peer.ontrack = null;
  peer.onconnectionstatechange = null;

  for (const sender of peer.getSenders()) {
    sender.track?.stop();
  }

  peer.close();
}
