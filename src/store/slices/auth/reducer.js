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
      return { ...state, status: 'failed', user: null, isAuthenticated: false, error: null }

    case LOGOUT:
      return { ...initialState }

    default:
      return state
  }
}

export default authReducer
