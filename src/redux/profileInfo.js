import { createSlice } from "@reduxjs/toolkit";

export const profileSlice = createSlice({
    name: "profileDetails",
    initialState: {
        profileDetails: {}
    },
    reducers: {
        setProfileDetails: (state , action) => {
            state.profileDetails = action.payload
        }
    }
})

export const {setProfileDetails} = profileSlice.actions

export default profileSlice.reducer