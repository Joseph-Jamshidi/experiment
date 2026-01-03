import { createSlice } from '@reduxjs/toolkit';

type InitialStateType = {
    value: boolean;
    force: boolean;
};

const initialState: InitialStateType = {
    value: false,
    force: false,
};

const loadingSlice = createSlice({
    name: 'loading',
    initialState,
    reducers: {
        setLoading(state, action) {
            state.value = action.payload;
        },
    },
});

export const { setLoading } = loadingSlice.actions;
export default loadingSlice.reducer;
