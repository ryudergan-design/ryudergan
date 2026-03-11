import { describe, it } from 'vitest'

describe('admin-users actions', () => {
  it.todo('listUsers returns users with profiles and auth data')
  it.todo('createUser with invite mode calls inviteUserByEmail')
  it.todo('createUser with direct mode calls auth.admin.createUser with temp password')
  it.todo('createUser also creates user_profile row')
  it.todo('updateUser changes role with audit log')
  it.todo('toggleUserActive sets is_active flag')
})
