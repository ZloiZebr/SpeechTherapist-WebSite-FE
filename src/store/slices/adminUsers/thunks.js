import { api } from '@/api/client'

import {
  fetchUsersRequest, fetchUsersSuccess, fetchUsersFailure,
  blockUser as blockUserAction,
  unblockUser as unblockUserAction,
  setUserRole as setUserRoleAction,
} from './actions'

export const fetchUsers = () => async (dispatch) => {
  dispatch(fetchUsersRequest())
  try {
    const { data } = await api.get('/users')
    dispatch(fetchUsersSuccess(data))
  } catch (e) {
    dispatch(fetchUsersFailure(e.response?.data?.detail || 'Не удалось загрузить пользователей'))
  }
}

export const blockUser = (userId) => async (dispatch) => {
  try {
    await api.patch(`/users/${userId}/status`, { is_active: false })
    dispatch(blockUserAction(userId))
  } catch (e) {
    throw new Error(e.response?.data?.detail || 'Не удалось заблокировать пользователя')
  }
}

export const unblockUser = (userId) => async (dispatch) => {
  try {
    await api.patch(`/users/${userId}/status`, { is_active: true })
    dispatch(unblockUserAction(userId))
  } catch (e) {
    throw new Error(e.response?.data?.detail || 'Не удалось разблокировать пользователя')
  }
}

export const setUserRole = ({ userId, role }) => async (dispatch) => {
  try {
    const { data } = await api.patch(`/users/${userId}/role`, { role })
    dispatch(setUserRoleAction(data))
  } catch (e) {
    throw new Error(e.response?.data?.detail || 'Не удалось изменить роль пользователя')
  }
}
