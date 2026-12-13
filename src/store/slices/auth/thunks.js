import { api, tokens } from '@/api/client'
import {
  loginRequest, loginSuccess, loginFailure,
  registerRequest, registerSuccess, registerFailure,
  meRequest, meSuccess, meFailure, logout,
} from './actions'

export const login = (email, password) => async (dispatch) => {
  dispatch(loginRequest())
  try {
    // OAuth2-форма: username играет роль email
    const form = new URLSearchParams({ username: email, password })
    const { data } = await api.post('/users/token', form)
    tokens.set(data)

    const { data: user } = await api.get('/users/me')
    dispatch(loginSuccess(user))
    return user
  } catch (error) {
    dispatch(loginFailure(error.message))
    throw error
  }
}

export const register = (payload) => async (dispatch) => {
  dispatch(registerRequest())
  try {
    const { data: user } = await api.post('/users', {
      email: payload.email,
      name: payload.name,
      surname: payload.surname,
      password: payload.password,
    })
    dispatch(registerSuccess(user))
    return user
  } catch (error) {
    dispatch(registerFailure(error.message))
    throw error
  }
}

export const fetchMe = () => async (dispatch) => {
  if (!tokens.access) return
  dispatch(meRequest())
  try {
    const { data: user } = await api.get('/users/me')
    dispatch(meSuccess(user))
  } catch {
    tokens.clear()
    dispatch(meFailure())
  }
}

export const logoutUser = () => async (dispatch) => {
  const refreshToken = tokens.refresh
  tokens.clear()
  dispatch(logout())
  if (refreshToken) {
    try {
      await api.post('/users/logout', { refresh_token: refreshToken })
    } catch {
      // сессия могла уже истечь — не страшно
    }
  }
}
