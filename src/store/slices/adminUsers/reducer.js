import {
  FETCH_USERS_REQUEST, FETCH_USERS_SUCCESS, FETCH_USERS_FAILURE,
  BLOCK_USER, UNBLOCK_USER, SET_USER_ROLE,
} from './actions'

const initialState = {
  users: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
}

const adminUsersReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_USERS_REQUEST:
      return { ...state, status: 'loading', error: null }

    case FETCH_USERS_SUCCESS:
      return { ...state, status: 'succeeded', users: action.payload, error: null }

    case FETCH_USERS_FAILURE:
      return { ...state, status: 'failed', error: action.payload }

    case BLOCK_USER: {
      const { users } = state
      const idx = users.findIndex((u) => u.id === action.payload)
      if (idx === -1) return state
      return {
        ...state,
        users: [
          ...users.slice(0, idx),
          { ...users[idx], is_active: false },
          ...users.slice(idx + 1),
        ],
      }
    }

    case UNBLOCK_USER: {
      const { users } = state
      const idx = users.findIndex((u) => u.id === action.payload)
      if (idx === -1) return state
      return {
        ...state,
        users: [
          ...users.slice(0, idx),
          { ...users[idx], is_active: true },
          ...users.slice(idx + 1),
        ],
      }
    }

    case SET_USER_ROLE: {
        const { users } = state
        const idx = users.findIndex((u) => u.id === action.payload.id)
        if (idx === -1) return state
        return {
            ...state,
            users: [
            ...users.slice(0, idx),
            { ...users[idx], role: action.payload.role },  // ← мержим, а не заменяем
            ...users.slice(idx + 1),
            ],
        }
        }

    default:
      return state
  }
}

export default adminUsersReducer
