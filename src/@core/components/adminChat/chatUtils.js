const GROUP_NAME_REGEX = /^(.*?)\s*#(\d+)$/

export const getGroupNameForUser = user => `${user.fullName} #${user.id}`

export const toList = res => {
  const raw = res?.data
  return Array.isArray(raw) ? raw : raw?.data ?? []
}

const roleNames = (roles = []) =>
  (Array.isArray(roles) ? roles : [])
    .map(r => (typeof r === 'string' ? r : r?.roleName ?? r?.name ?? ''))
    .filter(Boolean)

export const mapUser = u => ({
  id: u.id,
  fullName: `${u.fName ?? u.fname ?? ''} ${u.lName ?? u.lname ?? ''}`.trim() || u.gmail || `کاربر ${u.id}`,
  email: u.gmail || '',
  roles: roleNames(u.roles),
  image: u.currentPictureAddress || u.pictureAddress || null
})

export const mapGroupsToChats = (groups, usersById) =>
  groups
    .map(g => {
      const match = GROUP_NAME_REGEX.exec(g.name ?? g.groupName ?? '')
      if (!match) return null

      const userId = Number(match[2])
      const user = usersById[userId] || { id: userId, fullName: match[1] || `کاربر ${userId}`, email: '', roles: [] }

      return { id: g.id, userId, user, unread: 0 }
    })
    .filter(Boolean)