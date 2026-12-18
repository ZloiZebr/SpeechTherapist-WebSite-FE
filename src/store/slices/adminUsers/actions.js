export const FETCH_USERS_REQUEST = 'adminUsers/fetchRequest'
export const FETCH_USERS_SUCCESS = 'adminUsers/fetchSuccess'
export const FETCH_USERS_FAILURE = 'adminUsers/fetchFailure'

export const BLOCK_USER = 'adminUsers/blockUser'
export const UNBLOCK_USER = 'adminUsers/unblockUser'
export const SET_USER_ROLE = 'adminUsers/setUserRole'

export const fetchUsersRequest = () => ({ type: FETCH_USERS_REQUEST })
export const fetchUsersSuccess = (users) => ({ type: FETCH_USERS_SUCCESS, payload: users })
export const fetchUsersFailure = (message) => ({ type: FETCH_USERS_FAILURE, payload: message })

export const blockUser = (userId) => ({ type: BLOCK_USER, payload: userId })
export const unblockUser = (userId) => ({ type: UNBLOCK_USER, payload: userId })
export const setUserRole = (user) => ({ type: SET_USER_ROLE, payload: user })
