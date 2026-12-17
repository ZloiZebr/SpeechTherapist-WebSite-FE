// src/store/slices/auth/reducer.js
import {
  LOGIN_REQUEST, LOGIN_SUCCESS, LOGIN_FAILURE,
  REGISTER_REQUEST, REGISTER_SUCCESS, REGISTER_FAILURE,
  ME_REQUEST, ME_SUCCESS, ME_FAILURE, LOGOUT,
} from './actions'

const initialState = {
  user: null,
  isAuthenticated: false,
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
}

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case LOGIN_REQUEST:
    case REGISTER_REQUEST:
    case ME_REQUEST:
      return { ...state, status: 'loading', error: null }

    case LOGIN_SUCCESS:
    case REGISTER_SUCCESS:
    case ME_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        status: 'succeeded',
        error: null,
      }

    case LOGIN_FAILURE:
    case REGISTER_FAILURE:
      return {
        ...state,
        status: 'failed',
        error: action.payload,
        user: null,
        isAuthenticated: false,
      }

    case ME_FAILURE:
      return { ...state, status: 'failed', user: null, isAuthenticated: false, error: null };

    case LOGOUT:
      return { ...initialState }

    case 'auth/login/pending':
      return { ...state, status: 'loading', error: null }

    case 'auth/login/fulfilled': {
      const { tokens, user } = action.payload
      localStorage.setItem('access_token', tokens.access_token)
      localStorage.setItem('refresh_token', tokens.refresh_token)
      return {
        ...state,
        user,
        isAuthenticated: true,
        status: 'succeeded',
        error: null,
      }
    }

    case 'auth/login/rejected':
      return {
        ...state,
        status: 'failed',
        error: action.payload || 'Ошибка входа',
        isAuthenticated: false,
      }

    case 'auth/logout/fulfilled':
      return { ...initialState }

    case 'auth/fetchMe/pending':
      return { ...state, status: 'loading', error: null }

    case 'auth/fetchMe/fulfilled':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        status: 'succeeded',
        error: null,
      }

    case 'auth/fetchMe/rejected':
      return { ...state, status: 'idle', isAuthenticated: false, error: null }

    // Обновление профиля из слайса profile: thunk возвращает полный UserResponse
    // (id, email, name, surname, is_active, role) — мержим в текущего пользователя
    case 'profile/updateProfile/fulfilled':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      }

    default:
      return state
  }
}

export default authReducer
