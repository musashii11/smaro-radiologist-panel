import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type SettingsState = {
  profile: {
    navigation: string;
    templates: boolean;
  };
  sidebar: {
    collapse: boolean;
    dropdown: {
      route: string;
    };
  };
};

const initialState: SettingsState = {
  profile: {
    navigation: "edit-profile",
    templates: true,
  },
  sidebar: {
    collapse: false,
    dropdown: {
      route: "",
    },
  },
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setCollapse: (state) => {
      state.sidebar.collapse = !state.sidebar.collapse;
    },
    setEditProfile: (state, action: PayloadAction<string>) => {
      state.profile.navigation = action.payload;
    },
    setDropDown: (state, action: PayloadAction<{ route: string }>) => {
      const { route } = action.payload;
      state.sidebar.dropdown.route = route;
    },
    setTemplates : (state, action : PayloadAction<boolean>) => {
      state.profile.templates = action.payload;
    }
  },
});

export const { setCollapse, setEditProfile, setDropDown , setTemplates} =
  settingsSlice.actions;

export default settingsSlice.reducer;
