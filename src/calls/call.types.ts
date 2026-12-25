import type { Timestamp } from 'firebase/firestore';

export interface CallDialogProps {
  ownId: string;
}

export interface CallDialogEmits {
  close: [];
  dial: [recipientId: string];
}

export interface CallCenterProps {
  uid: string;
  ownId: string;
}

export interface CallInvitation {
  callerUid: string;
  receiverUid: string;
  callerId: string;
  receiverId: string;
  offer: string;
}

export interface IncomingCall extends CallInvitation {
  id: string;
  createdAt: Timestamp;
  expiresAt: Timestamp;
}

export type CallStage = 'preparing' | 'ringing' | 'connecting' | 'connected' | 'reconnecting';

export interface CallScreenProps {
  otherId: string;
  stage: CallStage;
  microphoneSender: RTCRtpSender | null;
  remoteStream: MediaStream | null;
}

export interface CallScreenEmits {
  hangUp: [];
}

export interface PeerEvents {
  onRemoteStream: (stream: MediaStream) => void;
  onConnectionChange: (state: RTCPeerConnectionState) => void;
}

export interface CallSession {
  id: string;
  otherId: string;
  incoming: boolean;
  published: boolean;
  answer: string | null;
  peer: RTCPeerConnection;
  unsubscribe?: () => void;
}
