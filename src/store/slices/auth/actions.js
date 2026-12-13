export const LOGIN_REQUEST = 'auth/loginRequest'
export const LOGIN_SUCCESS = 'auth/loginSuccess'
export const LOGIN_FAILURE = 'auth/loginFailure'

export const REGISTER_REQUEST = 'auth/registerRequest'
export const REGISTER_SUCCESS = 'auth/registerSuccess'
export const REGISTER_FAILURE = 'auth/registerFailure'

export const ME_REQUEST = 'auth/meRequest'
export const ME_SUCCESS = 'auth/meSuccess'
export const ME_FAILURE = 'auth/meFailure'

export const LOGOUT = 'auth/logout'

export const loginRequest = () => ({ type: LOGIN_REQUEST })
export const loginSuccess = (user) => ({ type: LOGIN_SUCCESS, payload: user })
export const loginFailure = (message) => ({ type: LOGIN_FAILURE, payload: message })

export const registerRequest = () => ({ type: REGISTER_REQUEST })
export const registerSuccess = (user) => ({ type: REGISTER_SUCCESS, payload: user })
export const registerFailure = (message) => ({ type: REGISTER_FAILURE, payload: message })

export const meRequest = () => ({ type: ME_REQUEST })
export const meSuccess = (user) => ({ type: ME_SUCCESS, payload: user })
export const meFailure = () => ({ type: ME_FAILURE })

export const logout = () => ({ type: LOGOUT })
