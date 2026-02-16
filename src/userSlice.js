import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    userId: null,
    userName: null,
    role: null,
    isAuthenticated: false
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUserInfo: (state, action) => {
            const { userId, userName, role } = action.payload;
            state.userId = userId;
            state.userName = userName;
            state.role = role;
            state.isAuthenticated = true;
        },
        clearUserInfo: (state) => {
            state.userId = null;
            state.userName = null;
            state.role = null;
            state.isAuthenticated = false;
        }
    }
});

export const { setUserInfo, clearUserInfo } = userSlice.actions;
export const logout = clearUserInfo;
export default userSlice.reducer;