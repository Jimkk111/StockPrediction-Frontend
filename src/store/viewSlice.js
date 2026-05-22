import { createSlice } from '@reduxjs/toolkit'
import { VIEWS } from '../constants/views'

const viewSlice = createSlice({
  name: 'view',
  initialState: {
    activeView: VIEWS.PREDICTION_LIST,
  },
  reducers: {
    setActiveView(state, action) {
      state.activeView = action.payload
    },
  },
})

export const { setActiveView } = viewSlice.actions
export const selectActiveView = (state) => state.view.activeView
export default viewSlice.reducer
