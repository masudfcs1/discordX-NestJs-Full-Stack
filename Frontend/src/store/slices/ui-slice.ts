import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  showMemberList: boolean;
  showAiAssistant: boolean;
  createServerModalOpen: boolean;
  activeVoiceChannelId: string | null;
  activeVoiceSessionId: string | null;
  activeVoiceChannelName: string | null;
  isMuted: boolean;
  isDeafened: boolean;
}

const initialState: UiState = {
  showMemberList: true,
  showAiAssistant: false,
  createServerModalOpen: false,
  activeVoiceChannelId: null,
  activeVoiceSessionId: null,
  activeVoiceChannelName: null,
  isMuted: false,
  isDeafened: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleMemberList(state) {
      state.showMemberList = !state.showMemberList;
    },
    toggleAiAssistant(state) {
      state.showAiAssistant = !state.showAiAssistant;
    },
    setCreateServerModalOpen(state, action: PayloadAction<boolean>) {
      state.createServerModalOpen = action.payload;
    },
    setActiveVoice(
      state,
      action: PayloadAction<{ channelId: string; sessionId: string; channelName: string } | null>,
    ) {
      if (action.payload) {
        state.activeVoiceChannelId = action.payload.channelId;
        state.activeVoiceSessionId = action.payload.sessionId;
        state.activeVoiceChannelName = action.payload.channelName;
      } else {
        state.activeVoiceChannelId = null;
        state.activeVoiceSessionId = null;
        state.activeVoiceChannelName = null;
      }
    },
    toggleMute(state) {
      state.isMuted = !state.isMuted;
    },
    toggleDeafen(state) {
      state.isDeafened = !state.isDeafened;
    },
  },
});

export const {
  toggleMemberList,
  toggleAiAssistant,
  setCreateServerModalOpen,
  setActiveVoice,
  toggleMute,
  toggleDeafen,
} = uiSlice.actions;
export default uiSlice.reducer;
